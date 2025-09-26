import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '@/utils/jwt';
import { sendError } from '@/utils/response';
import { AuthUser } from '@/types';

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export const authenticateToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return sendError(res, '액세스 토큰이 필요합니다', 401);
    }

    const decoded = verifyToken(token);

    // 사용자 정보를 req.user에 저장
    req.user = {
      id: decoded.userId,
      email: decoded.email,
    } as AuthUser;

    next();
  } catch (error) {
    return sendError(res, '유효하지 않은 토큰입니다', 401);
  }
};

export const optionalAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = verifyToken(token);
      req.user = {
        id: decoded.userId,
        email: decoded.email,
      } as AuthUser;
    }

    next();
  } catch (error) {
    // 토큰이 유효하지 않아도 계속 진행
    next();
  }
};