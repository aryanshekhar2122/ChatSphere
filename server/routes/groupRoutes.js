import { Router } from 'express';
import { createGroup, fetchGroups, updateGroup, deleteGroup } from '../controllers/groupController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = Router();

router.use(protect);

router.post('/', createGroup);
router.get('/', fetchGroups);
router.put('/:id', upload.single('avatar'), updateGroup);
router.delete('/:id', deleteGroup);

export default router;
