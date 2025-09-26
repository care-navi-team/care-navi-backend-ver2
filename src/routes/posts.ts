import { Router } from 'express';
import { getPosts, getPost, createPost, updatePost, deletePost } from '@/controllers/postController';
import { authenticateToken, optionalAuth } from '@/middlewares/auth';

const router = Router();

// GET /api/posts - 게시글 목록 조회 (인증 선택사항)
router.get('/', optionalAuth, getPosts);

// GET /api/posts/:id - 게시글 상세 조회
router.get('/:id', getPost);

// POST /api/posts - 게시글 생성 (인증 필요)
router.post('/', authenticateToken, createPost);

// PUT /api/posts/:id - 게시글 수정 (인증 필요)
router.put('/:id', authenticateToken, updatePost);

// DELETE /api/posts/:id - 게시글 삭제 (인증 필요)
router.delete('/:id', authenticateToken, deletePost);

export default router;