import { Router } from 'express';
import { uploadImage, deleteImage, getImages } from '@/controllers/imageController';
import { authenticateToken } from '@/middlewares/auth';
import { uploadSingle, handleMulterError } from '@/middlewares/upload';

const router = Router();

// POST /api/images/upload - 이미지 업로드 (인증 필요)
router.post('/upload', authenticateToken, uploadSingle, handleMulterError, uploadImage);

// GET /api/images - 사용자 이미지 목록 조회 (인증 필요)
router.get('/', authenticateToken, getImages);

// DELETE /api/images/:id - 이미지 삭제 (인증 필요)
router.delete('/:id', authenticateToken, deleteImage);

export default router;