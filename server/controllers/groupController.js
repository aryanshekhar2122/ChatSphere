import Group from '../models/Group.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { uploadToCloudinary } from '../services/cloudinaryService.js';

export const createGroup = asyncHandler(async (req, res) => {
  const { name, members } = req.body;

  if (!name) {
    throw new ApiError(400, 'Group name is required');
  }

  let membersList = [];
  if (members) {
    membersList = typeof members === 'string' ? JSON.parse(members) : members;
  }

  if (!membersList.includes(req.user._id.toString())) {
    membersList.push(req.user._id.toString());
  }

  const group = await Group.create({
    name,
    admin: req.user._id,
    members: membersList,
  });

  const fullGroup = await Group.findById(group._id)
    .populate('admin', 'name email avatar')
    .populate('members', 'name email avatar');

  res.status(201).json(new ApiResponse(201, fullGroup, 'Group created successfully'));
});

export const fetchGroups = asyncHandler(async (req, res) => {
  const groups = await Group.find({ members: req.user._id })
    .populate('admin', 'name email avatar')
    .populate('members', 'name email avatar')
    .sort({ updatedAt: -1 });

  res.status(200).json(new ApiResponse(200, groups, 'Groups retrieved successfully'));
});

export const updateGroup = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, members } = req.body;

  const group = await Group.findById(id);
  if (!group) {
    throw new ApiError(404, 'Group not found');
  }

  if (group.admin.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Only administrators can edit the group settings');
  }

  if (name) {
    group.name = name;
  }

  if (members) {
    const membersList = typeof members === 'string' ? JSON.parse(members) : members;
    if (!membersList.includes(group.admin.toString())) {
      membersList.push(group.admin.toString());
    }
    group.members = membersList;
  }

  if (req.file) {
    const result = await uploadToCloudinary(req.file.buffer, 'chatsphere/groups');
    group.avatar = result.url;
  }

  await group.save();

  const updatedGroup = await Group.findById(id)
    .populate('admin', 'name email avatar')
    .populate('members', 'name email avatar');

  res.status(200).json(new ApiResponse(200, updatedGroup, 'Group updated successfully'));
});

export const deleteGroup = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const group = await Group.findById(id);
  if (!group) {
    throw new ApiError(404, 'Group not found');
  }

  const isAdmin = group.admin.toString() === req.user._id.toString();

  if (isAdmin) {
    await Group.findByIdAndDelete(id);
    res.status(200).json(new ApiResponse(200, {}, 'Group deleted successfully by admin'));
  } else {
    group.members = group.members.filter((memberId) => memberId.toString() !== req.user._id.toString());
    await group.save();
    res.status(200).json(new ApiResponse(200, {}, 'Left group successfully'));
  }
});
