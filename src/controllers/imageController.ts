import { Request, Response } from 'express';
import { prisma } from '@/utils/database';
import { sendSuccess, sendError } from '@/utils/response';
import { uploadFileToS3, deleteFileFromS3 } from '@/services/s3Service';

/**
 * @swagger
 * /api/images/upload:
 *   post:
 *     summary: 이미지 업로드
 *     tags: [Images]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *               postId:
 *                 type: integer
 *                 description: 게시글 ID (선택사항)
 *     responses:
 *       201:
 *         description: 이미지 업로드 성공
 *       400:
 *         description: 잘못된 요청
 *       401:
 *         description: 인증 실패
 */
export const uploadImage = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return sendError(res, '인증이 필요합니다', 401);
    }

    const file = req.file;
    if (!file) {
      return sendError(res, '파일이 제공되지 않았습니다', 400);
    }

    // 이미지 파일 타입 검증
    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedMimes.includes(file.mimetype)) {
      return sendError(res, '지원하지 않는 이미지 형식입니다', 400);
    }

    // 파일 크기 검증 (10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return sendError(res, '파일 크기는 10MB를 초과할 수 없습니다', 400);
    }

    // S3에 파일 업로드
    const uploadResult = await uploadFileToS3(file, 'images');

    // 게시글 ID 확인 (선택사항)
    const postId = req.body.postId ? Number(req.body.postId) : null;
    if (postId) {
      const post = await prisma.post.findUnique({
        where: { id: postId }
      });

      if (!post) {
        return sendError(res, '존재하지 않는 게시글입니다', 404);
      }

      if (post.authorId !== userId) {
        return sendError(res, '게시글에 대한 권한이 없습니다', 403);
      }
    }

    // 데이터베이스에 이미지 정보 저장
    const image = await prisma.image.create({
      data: {
        filename: uploadResult.key.split('/').pop() || '',
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        s3Url: uploadResult.url,
        s3Key: uploadResult.key,
        userId,
        postId
      }
    });

    return sendSuccess(res, image, '이미지가 업로드되었습니다', 201);

  } catch (error) {
    console.error('Upload image error:', error);
    return sendError(res, '이미지 업로드에 실패했습니다', 500);
  }
};

/**
 * @swagger
 * /api/images/{id}:
 *   delete:
 *     summary: 이미지 삭제
 *     tags: [Images]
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
 *         description: 이미지 삭제 성공
 *       403:
 *         description: 권한 없음
 *       404:
 *         description: 이미지를 찾을 수 없음
 */
export const deleteImage = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return sendError(res, '인증이 필요합니다', 401);
    }

    // 이미지 존재 및 권한 확인
    const image = await prisma.image.findUnique({
      where: { id: Number(id) }
    });

    if (!image) {
      return sendError(res, '이미지를 찾을 수 없습니다', 404);
    }

    if (image.userId !== userId) {
      return sendError(res, '이미지를 삭제할 권한이 없습니다', 403);
    }

    // S3에서 파일 삭제
    if (image.s3Key) {
      await deleteFileFromS3(image.s3Key);
    }

    // 데이터베이스에서 이미지 정보 삭제
    await prisma.image.delete({
      where: { id: Number(id) }
    });

    return sendSuccess(res, null, '이미지가 삭제되었습니다');

  } catch (error) {
    console.error('Delete image error:', error);
    return sendError(res, '이미지 삭제에 실패했습니다', 500);
  }
};

/**
 * @swagger
 * /api/images:
 *   get:
 *     summary: 사용자 이미지 목록 조회
 *     tags: [Images]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: postId
 *         schema:
 *           type: integer
 *         description: 특정 게시글의 이미지만 조회
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: 이미지 목록
 */
export const getImages = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return sendError(res, '인증이 필요합니다', 401);
    }

    const {
      postId,
      page = 1,
      limit = 20
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    const where: any = { userId };

    if (postId) {
      where.postId = Number(postId);
    }

    const [images, total] = await Promise.all([
      prisma.image.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          post: {
            select: {
              id: true,
              title: true
            }
          }
        }
      }),
      prisma.image.count({ where })
    ]);

    const pagination = {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit))
    };

    return sendSuccess(res, {
      images,
      pagination
    });

  } catch (error) {
    console.error('Get images error:', error);
    return sendError(res, '이미지 목록 조회에 실패했습니다', 500);
  }
};