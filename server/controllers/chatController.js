import Chat from '../models/Chat.js';
import Group from '../models/Group.js';
import User from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const accessChat = asyncHandler(async (req, res) => {
  const { userId } = req.body;

  if (!userId) {
    throw new ApiError(400, 'UserId parameter is required');
  }

  let isChat = await Chat.find({
    $and: [
      { participants: { $elemMatch: { $eq: req.user._id } } },
      { participants: { $elemMatch: { $eq: userId } } },
    ],
  })
    .populate('participants', '-password')
    .populate('lastMessage');

  isChat = await User.populate(isChat, {
    path: 'lastMessage.sender',
    select: 'name avatar email',
  });

  if (isChat.length > 0) {
    const chat = isChat[0];
    chat.updatedAt = new Date();
    await chat.save();
    res.status(200).json(new ApiResponse(200, chat, 'Chat retrieved successfully'));
  } else {
    const chatData = {
      participants: [req.user._id, userId],
      unreadCount: new Map([[req.user._id.toString(), 0], [userId.toString(), 0]]),
    };

    const createdChat = await Chat.create(chatData);
    const fullChat = await Chat.findById(createdChat._id).populate('participants', '-password');
    res.status(201).json(new ApiResponse(201, fullChat, 'Chat created successfully'));
  }
});

export const fetchChats = asyncHandler(async (req, res) => {
  let directChats = await Chat.find({
    participants: { $elemMatch: { $eq: req.user._id } },
  })
    .populate('participants', '-password')
    .populate('lastMessage')
    .sort({ updatedAt: -1 });

  directChats = await User.populate(directChats, {
    path: 'lastMessage.sender',
    select: 'name avatar email status lastSeen',
  });

  directChats = directChats.filter((chat) => {
    const deleteRecord = chat.deletedBy?.find((d) => d.userId.toString() === req.user._id.toString());
    if (!deleteRecord) return true;
    return new Date(chat.updatedAt) > new Date(deleteRecord.deletedAt);
  });

  let groups = await Group.find({
    members: { $elemMatch: { $eq: req.user._id } },
  })
    .populate('admin', '-password')
    .populate('members', '-password')
    .sort({ updatedAt: -1 });

  groups = groups.filter((group) => {
    const deleteRecord = group.deletedBy?.find((d) => d.userId.toString() === req.user._id.toString());
    if (!deleteRecord) return true;
    return new Date(group.updatedAt) > new Date(deleteRecord.deletedAt);
  });

  res.status(200).json(
    new ApiResponse(
      200,
      { chats: directChats, groups },
      'Conversations fetched successfully'
    )
  );
});

export const createGroupChat = asyncHandler(async (req, res) => {
  let { users, name } = req.body;

  if (!users || !name) {
    throw new ApiError(400, 'Please fill all fields');
  }

  if (typeof users === 'string') {
    users = JSON.parse(users);
  }

  if (users.length < 1) {
    throw new ApiError(400, 'At least 1 other user is required to form a group chat');
  }

  if (!users.includes(req.user._id.toString())) {
    users.push(req.user._id);
  }

  const group = await Group.create({
    name,
    admin: req.user._id,
    members: users,
  });

  const fullGroup = await Group.findById(group._id)
    .populate('admin', '-password')
    .populate('members', '-password');

  res.status(201).json(new ApiResponse(201, fullGroup, 'Group chat created successfully'));
});

export const renameGroup = asyncHandler(async (req, res) => {
  const { groupId, name } = req.body;

  if (!groupId || !name) {
    throw new ApiError(400, 'groupId and name are required');
  }

  const group = await Group.findById(groupId);
  if (!group) {
    throw new ApiError(404, 'Group not found');
  }

  if (group.admin.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Only admins can rename the group');
  }

  group.name = name;
  await group.save();

  const updatedGroup = await Group.findById(groupId)
    .populate('admin', '-password')
    .populate('members', '-password');

  res.status(200).json(new ApiResponse(200, updatedGroup, 'Group renamed successfully'));
});

export const addToGroup = asyncHandler(async (req, res) => {
  const { groupId, userId } = req.body;

  if (!groupId || !userId) {
    throw new ApiError(400, 'groupId and userId are required');
  }

  const group = await Group.findById(groupId);
  if (!group) {
    throw new ApiError(404, 'Group not found');
  }

  if (group.admin.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Only group admins can add members');
  }

  if (group.members.includes(userId)) {
    throw new ApiError(400, 'User already in group');
  }

  group.members.push(userId);
  await group.save();

  const updated = await Group.findById(groupId)
    .populate('admin', '-password')
    .populate('members', '-password');

  res.status(200).json(new ApiResponse(200, updated, 'Member added successfully'));
});

export const removeFromGroup = asyncHandler(async (req, res) => {
  const { groupId, userId } = req.body;

  if (!groupId || !userId) {
    throw new ApiError(400, 'groupId and userId are required');
  }

  const group = await Group.findById(groupId);
  if (!group) {
    throw new ApiError(404, 'Group not found');
  }

  const isAdmin = group.admin.toString() === req.user._id.toString();
  const isSelf = userId.toString() === req.user._id.toString();

  if (!isAdmin && !isSelf) {
    throw new ApiError(403, 'Only admins can remove members, or members can leave group themselves');
  }

  group.members = group.members.filter((id) => id.toString() !== userId.toString());
  await group.save();

  const updated = await Group.findById(groupId)
    .populate('admin', '-password')
    .populate('members', '-password');

  res.status(200).json(new ApiResponse(200, updated, 'Member removed successfully'));
});

export const deleteChat = asyncHandler(async (req, res) => {
  const { chatId } = req.params;
  const userId = req.user._id;

  const chat = await Chat.findById(chatId);
  if (chat) {
    if (!chat.participants.includes(userId)) {
      throw new ApiError(403, 'You are not a participant in this chat');
    }
    const userIdStr = userId.toString();
    const existingIndex = chat.deletedBy.findIndex((d) => d.userId.toString() === userIdStr);
    if (existingIndex !== -1) {
      chat.deletedBy[existingIndex].deletedAt = new Date();
    } else {
      chat.deletedBy.push({ userId, deletedAt: new Date() });
    }
    await chat.save();
    return res.status(200).json(new ApiResponse(200, null, 'Chat deleted successfully'));
  }

  const group = await Group.findById(chatId);
  if (group) {
    if (!group.members.includes(userId)) {
      throw new ApiError(403, 'You are not a member of this group');
    }
    const userIdStr = userId.toString();
    const existingIndex = group.deletedBy.findIndex((d) => d.userId.toString() === userIdStr);
    if (existingIndex !== -1) {
      group.deletedBy[existingIndex].deletedAt = new Date();
    } else {
      group.deletedBy.push({ userId, deletedAt: new Date() });
    }
    await group.save();
    return res.status(200).json(new ApiResponse(200, null, 'Group chat deleted successfully'));
  }

  throw new ApiError(404, 'Chat not found');
});

