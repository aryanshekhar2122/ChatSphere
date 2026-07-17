import { body } from 'express-validator';
import { validateResult } from './authValidator.js';

export const sendMessageValidator = [
  body('chatId')
    .trim()
    .notEmpty()
    .withMessage('Chat ID is required')
    .isMongoId()
    .withMessage('Invalid Chat ID format'),
  body('text')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Message content text cannot be empty'),
  validateResult,
];

export const editMessageValidator = [
  body('text')
    .trim()
    .notEmpty()
    .withMessage('Message text is required to edit'),
  validateResult,
];
