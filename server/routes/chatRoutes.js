import { Router } from 'express';
import {
  accessChat,
  fetchChats,
  createGroupChat,
  renameGroup,
  addToGroup,
  removeFromGroup,
  deleteChat,
} from '../controllers/chatController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.post('/', accessChat);
router.get('/', fetchChats);
router.post('/group', createGroupChat);
router.put('/rename', renameGroup);
router.put('/groupadd', addToGroup);
router.put('/groupremove', removeFromGroup);
router.delete('/:chatId', deleteChat);


export default router;
