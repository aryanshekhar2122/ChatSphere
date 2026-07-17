import Message from '../models/Message.js';
import Chat from '../models/Chat.js';
import Group from '../models/Group.js';
import User from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { uploadToCloudinary } from '../services/cloudinaryService.js';

export const sendMessage = asyncHandler(async (req, res) => {
  const { text, chatId, replyTo, receiverId } = req.body;

  if (!chatId) {
    throw new ApiError(400, 'Chat ID is required');
  }

  // Determine if it is a Chat (direct) or Group conversation
  let isGroup = false;
  let chat = await Chat.findById(chatId);
  if (!chat) {
    chat = await Group.findById(chatId);
    if (!chat) {
      throw new ApiError(404, 'Conversation room not found');
    }
    isGroup = true;
  }

  // Verify access authorization
  const participantsList = isGroup ? chat.members : chat.participants;
  if (!participantsList.includes(req.user._id)) {
    throw new ApiError(403, 'You are not authorized to send messages in this room');
  }

  let imageUrl = '';
  let fileUrl = '';

  if (req.files && req.files.length > 0) {
    const uploadPromises = req.files.map((file) =>
      uploadToCloudinary(file.buffer, 'chatsphere/attachments')
    );
    const uploadedFiles = await Promise.all(uploadPromises);

    uploadedFiles.forEach((file) => {
      const isImg = file.url.match(/\.(jpeg|jpg|gif|png|webp)/i) || file.url.includes('cloudinary');
      if (isImg) {
        imageUrl = file.url;
      } else {
        fileUrl = file.url;
      }
    });
  }

  const newMessage = {
    sender: req.user._id,
    chatId: chatId,
    text: text || '',
    image: imageUrl || undefined,
    file: fileUrl || undefined,
    replyTo: replyTo || undefined,
    status: 'sent',
  };

  if (!isGroup) {
    // If direct chat, locate receiver ID
    const otherParticipant = chat.participants.find((id) => id.toString() !== req.user._id.toString());
    if (otherParticipant) {
      newMessage.receiver = otherParticipant;
    }
  }

  let message = await Message.create(newMessage);

  message = await message.populate('sender', 'name avatar email');
  if (replyTo) {
    message = await message.populate({
      path: 'replyTo',
      populate: { path: 'sender', select: 'name avatar email' },
    });
  }

  if (!isGroup) {
    // Update direct chat metadata (updates updatedAt automatically)
    await Chat.findByIdAndUpdate(chatId, { 
      lastMessage: message._id,
    });
  } else {
    // Touch group updatedAt so it reappears for users who cleared it
    await Group.findByIdAndUpdate(chatId, {
      updatedAt: new Date(),
    });
  }



  res.status(201).json(new ApiResponse(201, message, 'Message sent successfully'));
});

export const allMessages = asyncHandler(async (req, res) => {
  const { chatId } = req.params;
  const userIdStr = req.user._id.toString();

  // Find if there is a deletion/clear checkpoint for this user
  let deletedAt = null;
  const chat = await Chat.findById(chatId);
  if (chat && chat.deletedBy) {
    const deleteRecord = chat.deletedBy.find((d) => d.userId.toString() === userIdStr);
    if (deleteRecord) {
      deletedAt = deleteRecord.deletedAt;
    }
  } else {
    const group = await Group.findById(chatId);
    if (group && group.deletedBy) {
      const deleteRecord = group.deletedBy.find((d) => d.userId.toString() === userIdStr);
      if (deleteRecord) {
        deletedAt = deleteRecord.deletedAt;
      }
    }
  }

  const query = { chatId };
  if (deletedAt) {
    query.createdAt = { $gt: deletedAt };
  }

  const messages = await Message.find(query)
    .populate('sender', 'name avatar email')
    .populate({
      path: 'replyTo',
      populate: { path: 'sender', select: 'name avatar email' },
    })
    .sort({ createdAt: 1 });

  res.status(200).json(new ApiResponse(200, messages, 'Messages retrieved successfully'));
});


export const deleteMessage = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const message = await Message.findById(id);
  if (!message) {
    throw new ApiError(404, 'Message not found');
  }

  if (message.sender.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You cannot delete another user\'s message');
  }

  await Message.findByIdAndDelete(id);

  res.status(200).json(new ApiResponse(200, {}, 'Message deleted successfully'));
});

export const editMessage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { text } = req.body;

  if (!text) {
    throw new ApiError(400, 'Text content is required to edit');
  }

  const message = await Message.findById(id);
  if (!message) {
    throw new ApiError(404, 'Message not found');
  }

  if (message.sender.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You cannot edit another user\'s message');
  }

  message.text = text;
  message.edited = true;
  await message.save();

  const updatedMessage = await Message.findById(id)
    .populate('sender', 'name avatar email')
    .populate({
      path: 'replyTo',
      populate: { path: 'sender', select: 'name avatar email' },
    });

  res.status(200).json(new ApiResponse(200, updatedMessage, 'Message edited successfully'));
});

export const markAsRead = asyncHandler(async (req, res) => {
  const { chatId } = req.params;

  await Message.updateMany(
    { chatId, sender: { $ne: req.user._id } },
    { $set: { status: 'read' } }
  );

  res.status(200).json(new ApiResponse(200, {}, 'Messages marked as read'));
});
