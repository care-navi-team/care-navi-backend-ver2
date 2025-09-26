import { Router } from 'express';
import authRoutes from './auth';
import postRoutes from './posts';
import imageRoutes from './images';

const router = Router();

// API 라우트 등록
router.use('/auth', authRoutes);
router.use('/posts', postRoutes);
router.use('/images', imageRoutes);

export default router;