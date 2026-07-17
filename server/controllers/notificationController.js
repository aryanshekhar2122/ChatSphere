import Notification from '../models/Notification.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ receiver: req.user._id })
    .sort({ createdAt: -1 });

  res.status(200).json(new ApiResponse(200, notifications, 'Notifications retrieved successfully'));
});

export const markNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { receiver: req.user._id, read: false },
    { $set: { read: true } }
  );

  res.status(200).json(new ApiResponse(200, {}, 'All notifications marked as read'));
});
