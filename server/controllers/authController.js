import User from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import generateToken from '../utils/generateToken.js';

export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    throw new ApiError(400, 'User with this email already exists');
  }

  const user = await User.create({ name, email, password, status: 'online' });
  if (!user) {
    throw new ApiError(500, 'Something went wrong while registering the user');
  }

  const token = generateToken(user._id);

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'none',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  };

  res
    .status(201)
    .cookie('token', token, cookieOptions)
    .json(
      new ApiResponse(
        201,
        {
          _id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          status: user.status,
          token,
        },
        'User registered successfully'
      )
    );
});

export const loginUser = asyncHandler(async (req, res) => {
  const { name, password } = req.body;

  const user = await User.findOne({ name }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid name or password');
  }

  const isPasswordCorrect = await user.comparePassword(password);
  if (!isPasswordCorrect) {
    throw new ApiError(401, 'Invalid name or password');
  }

  const token = generateToken(user._id);

  user.status = 'online';
  await user.save();

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'none',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  };

  const loggedInUser = await User.findById(user._id);

  res
    .status(200)
    .cookie('token', token, cookieOptions)
    .json(
      new ApiResponse(
        200,
        {
          _id: loggedInUser._id,
          name: loggedInUser.name,
          email: loggedInUser.email,
          avatar: loggedInUser.avatar,
          status: loggedInUser.status,
          token,
        },
        'Login successful'
      )
    );
});

export const logoutUser = asyncHandler(async (req, res) => {
  if (req.user) {
    const user = await User.findById(req.user._id);
    if (user) {
      user.status = 'offline';
      user.lastSeen = new Date();
      await user.save();
    }
  }

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'none',
  };

  res
    .status(200)
    .clearCookie('token', cookieOptions)
    .json(new ApiResponse(200, {}, 'Logged out successfully'));
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  res.status(200).json(new ApiResponse(200, user, 'Current user details retrieved successfully'));
});
