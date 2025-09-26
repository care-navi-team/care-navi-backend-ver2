import { Request, Response } from 'express';
import { prisma } from '@/utils/database';
import { sendSuccess, sendError } from '@/utils/response';
import { CreatePostRequest, UpdatePostRequest, PostQuery } from '@/types';

/**
 * @swagger
 * /api/posts:
 *   get:
 *     summary: 게시글 목록 조회
 *     tags: [Posts]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: authorId
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: 게시글 목록
 */
export const getPosts = async (req: Request, res: Response) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      authorId,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    }: PostQuery = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    // 검색 조건 구성
    const where: any = {
      isPublic: true, // 공개 게시글만 조회
    };

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { content: { contains: search } }
      ];
    }

    if (authorId) {
      where.authorId = Number(authorId);
    }

    // 정렬 조건
    const orderBy: any = {};
    orderBy[sortBy] = sortOrder;

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        skip,
        take,
        orderBy,
        include: {
          author: {
            select: {
              id: true,
              name: true,
              email: true,
              profileImage: true
            }
          },
          images: {
            select: {
              id: true,
              filename: true,
              s3Url: true,
              mimeType: true
            }
          },
          _count: {
            select: { images: true }
          }
        }
      }),
      prisma.post.count({ where })
    ]);

    const pagination = {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit))
    };

    return sendSuccess(res, {
      posts,
      pagination
    });

  } catch (error) {
    console.error('Get posts error:', error);
    return sendError(res, '서버 오류가 발생했습니다', 500);
  }
};

/**
 * @swagger
 * /api/posts/{id}:
 *   get:
 *     summary: 게시글 상세 조회
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: 게시글 상세
 *       404:
 *         description: 게시글을 찾을 수 없음
 */
export const getPost = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const post = await prisma.post.findUnique({
      where: { id: Number(id) },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            profileImage: true
          }
        },
        images: {
          select: {
            id: true,
            filename: true,
            originalName: true,
            s3Url: true,
            mimeType: true,
            size: true,
            createdAt: true
          }
        }
      }
    });

    if (!post) {
      return sendError(res, '게시글을 찾을 수 없습니다', 404);
    }

    return sendSuccess(res, post);

  } catch (error) {
    console.error('Get post error:', error);
    return sendError(res, '서버 오류가 발생했습니다', 500);
  }
};

/**
 * @swagger
 * /api/posts:
 *   post:
 *     summary: 게시글 생성
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - content
 *             properties:
 *               title:
 *                 type: string
 *               content:
 *                 type: string
 *               isPublic:
 *                 type: boolean
 *                 default: true
 *     responses:
 *       201:
 *         description: 게시글 생성 성공
 *       400:
 *         description: 잘못된 요청
 *       401:
 *         description: 인증 실패
 */
export const createPost = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return sendError(res, '인증이 필요합니다', 401);
    }

    const { title, content, isPublic = true }: CreatePostRequest = req.body;

    if (!title || !content) {
      return sendError(res, '제목과 내용은 필수입니다', 400);
    }

    const post = await prisma.post.create({
      data: {
        title,
        content,
        isPublic,
        authorId: userId
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            profileImage: true
          }
        }
      }
    });

    return sendSuccess(res, post, '게시글이 생성되었습니다', 201);

  } catch (error) {
    console.error('Create post error:', error);
    return sendError(res, '서버 오류가 발생했습니다', 500);
  }
};

/**
 * @swagger
 * /api/posts/{id}:
 *   put:
 *     summary: 게시글 수정
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               content:
 *                 type: string
 *               isPublic:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: 게시글 수정 성공
 *       403:
 *         description: 권한 없음
 *       404:
 *         description: 게시글을 찾을 수 없음
 */
export const updatePost = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return sendError(res, '인증이 필요합니다', 401);
    }

    // 게시글 존재 및 권한 확인
    const existingPost = await prisma.post.findUnique({
      where: { id: Number(id) }
    });

    if (!existingPost) {
      return sendError(res, '게시글을 찾을 수 없습니다', 404);
    }

    if (existingPost.authorId !== userId) {
      return sendError(res, '게시글을 수정할 권한이 없습니다', 403);
    }

    const { title, content, isPublic }: UpdatePostRequest = req.body;

    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (content !== undefined) updateData.content = content;
    if (isPublic !== undefined) updateData.isPublic = isPublic;

    const post = await prisma.post.update({
      where: { id: Number(id) },
      data: updateData,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            profileImage: true
          }
        },
        images: {
          select: {
            id: true,
            filename: true,
            s3Url: true,
            mimeType: true
          }
        }
      }
    });

    return sendSuccess(res, post, '게시글이 수정되었습니다');

  } catch (error) {
    console.error('Update post error:', error);
    return sendError(res, '서버 오류가 발생했습니다', 500);
  }
};

/**
 * @swagger
 * /api/posts/{id}:
 *   delete:
 *     summary: 게시글 삭제
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: 게시글 삭제 성공
 *       403:
 *         description: 권한 없음
 *       404:
 *         description: 게시글을 찾을 수 없음
 */
export const deletePost = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return sendError(res, '인증이 필요합니다', 401);
    }

    // 게시글 존재 및 권한 확인
    const existingPost = await prisma.post.findUnique({
      where: { id: Number(id) }
    });

    if (!existingPost) {
      return sendError(res, '게시글을 찾을 수 없습니다', 404);
    }

    if (existingPost.authorId !== userId) {
      return sendError(res, '게시글을 삭제할 권한이 없습니다', 403);
    }

    await prisma.post.delete({
      where: { id: Number(id) }
    });

    return sendSuccess(res, null, '게시글이 삭제되었습니다');

  } catch (error) {
    console.error('Delete post error:', error);
    return sendError(res, '서버 오류가 발생했습니다', 500);
  }
};