import { Router } from 'express';
import { updateProfile, uploadAvatar, searchUsers, getUserDetails } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = Router();

router.use(protect);

router.put('/profile', updateProfile);
router.post('/avatar', upload.single('avatar'), uploadAvatar);
router.get('/', searchUsers);
router.get('/:id', getUserDetails);

export default router;
