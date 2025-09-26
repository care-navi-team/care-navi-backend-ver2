import { Request, Response } from 'express';
import { prisma } from '@/utils/database';
import { generateToken } from '@/utils/jwt';
import { hashPassword, comparePassword } from '@/utils/password';
import { sendSuccess, sendError } from '@/utils/response';
import { LoginRequest, RegisterRequest } from '@/types';

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: 사용자 회원가입
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 minLength: 6
 *               name:
 *                 type: string
 *               phoneNumber:
 *                 type: string
 *     responses:
 *       201:
 *         description: 회원가입 성공
 *       400:
 *         description: 잘못된 요청
 *       409:
 *         description: 이미 존재하는 이메일
 */
export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, name, phoneNumber }: RegisterRequest = req.body;

    // 입력 값 검증
    if (!email || !password) {
      return sendError(res, '이메일과 비밀번호는 필수입니다', 400);
    }

    if (password.length < 6) {
      return sendError(res, '비밀번호는 최소 6자 이상이어야 합니다', 400);
    }

    // 이메일 중복 체크
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return sendError(res, '이미 존재하는 이메일입니다', 409);
    }

    // 비밀번호 해시화
    const hashedPassword = await hashPassword(password);

    // 사용자 생성
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        phoneNumber
      },
      select: {
        id: true,
        email: true,
        name: true,
        phoneNumber: true,
        profileImage: true,
        createdAt: true
      }
    });

    // JWT 토큰 생성
    const token = generateToken({
      userId: user.id,
      email: user.email
    });

    return sendSuccess(res, {
      user,
      token
    }, '회원가입이 완료되었습니다', 201);

  } catch (error) {
    console.error('Register error:', error);
    return sendError(res, '서버 오류가 발생했습니다', 500);
  }
};

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: 사용자 로그인
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: 로그인 성공
 *       400:
 *         description: 잘못된 요청
 *       401:
 *         description: 인증 실패
 */
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password }: LoginRequest = req.body;

    // 입력 값 검증
    if (!email || !password) {
      return sendError(res, '이메일과 비밀번호를 입력해주세요', 400);
    }

    // 사용자 찾기
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return sendError(res, '이메일 또는 비밀번호가 잘못되었습니다', 401);
    }

    if (!user.isActive) {
      return sendError(res, '비활성화된 계정입니다', 401);
    }

    // 비밀번호 확인
    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      return sendError(res, '이메일 또는 비밀번호가 잘못되었습니다', 401);
    }

    // JWT 토큰 생성
    const token = generateToken({
      userId: user.id,
      email: user.email
    });

    const userResponse = {
      id: user.id,
      email: user.email,
      name: user.name,
      phoneNumber: user.phoneNumber,
      profileImage: user.profileImage
    };

    return sendSuccess(res, {
      user: userResponse,
      token
    }, '로그인되었습니다');

  } catch (error) {
    console.error('Login error:', error);
    return sendError(res, '서버 오류가 발생했습니다', 500);
  }
};

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: 현재 사용자 정보 조회
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 사용자 정보
 *       401:
 *         description: 인증 실패
 */
export const getProfile = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return sendError(res, '인증이 필요합니다', 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        phoneNumber: true,
        profileImage: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!user) {
      return sendError(res, '사용자를 찾을 수 없습니다', 404);
    }

    return sendSuccess(res, user);

  } catch (error) {
    console.error('Get profile error:', error);
    return sendError(res, '서버 오류가 발생했습니다', 500);
  }
};