import { Router } from 'express';
import {
  sendMessage,
  allMessages,
  deleteMessage,
  editMessage,
  markAsRead,
} from '../controllers/messageController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';
import { sendMessageValidator, editMessageValidator } from '../validators/messageValidator.js';

const router = Router();

router.use(protect);

router.post('/', upload.array('attachments', 5), sendMessageValidator, sendMessage);
router.get('/:chatId', allMessages);
router.delete('/:id', deleteMessage);
router.put('/:id', editMessageValidator, editMessage);
router.put('/read/:chatId', markAsRead);

export default router;
