import User from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../services/cloudinaryService.js';

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, email, status } = req.body;

  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (name) {
    user.name = name;
  }

  if (email && email !== user.email) {
    const emailTaken = await User.findOne({ email });
    if (emailTaken) {
      throw new ApiError(400, 'Email already registered');
    }
    user.email = email;
  }

  if (status) {
    if (!['online', 'offline', 'busy'].includes(status)) {
      throw new ApiError(400, 'Invalid status value');
    }
    user.status = status;
  }

  await user.save();

  res
    .status(200)
    .json(new ApiResponse(200, user, 'Profile updated successfully'));
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please upload an image file');
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  // Delete previous avatar from Cloudinary if it exists
  if (user.avatar && user.avatar.includes('cloudinary')) {
    // Extract public id to delete, but for simplicity we will just upload new one
  }

  const result = await uploadToCloudinary(req.file.buffer, 'chatsphere/avatars');

  user.avatar = result.url;
  await user.save();

  res
    .status(200)
    .json(new ApiResponse(200, user, 'Avatar uploaded successfully'));
});

export const searchUsers = asyncHandler(async (req, res) => {
  const keyword = req.query.search
    ? {
        $or: [
          { name: { $regex: req.query.search, $options: 'i' } },
          { email: { $regex: req.query.search, $options: 'i' } },
        ],
      }
    : {};

  const users = await User.find(keyword)
    .find({ _id: { $ne: req.user._id } })
    .select('-password');

  res
    .status(200)
    .json(new ApiResponse(200, users, 'Users retrieved successfully'));
});

export const getUserDetails = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id || req.user._id).select('-password');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  res
    .status(200)
    .json(new ApiResponse(200, user, 'User details retrieved successfully'));
});
