import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

import { connectDatabase } from '@/utils/database';
import { setupSwagger } from '@/utils/swagger';
import { sendSuccess, sendError } from '@/utils/response';
import routes from '@/routes';

// 환경변수 로드
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// 보안 미들웨어
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS 설정
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
}));

// 로깅 미들웨어
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Body 파싱 미들웨어
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Swagger 문서 설정
setupSwagger(app);

// 루트 경로
app.get('/', (req, res) => {
  sendSuccess(res, {
    message: 'Care Navi 2 API Server',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// 헬스체크 엔드포인트
app.get('/health', (req, res) => {
  sendSuccess(res, {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API 라우트
app.use('/api', routes);

// 404 핸들러
app.use((req, res) => {
  sendError(res, `경로를 찾을 수 없습니다: ${req.originalUrl}`, 404);
});

// 글로벌 에러 핸들러
app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Global error handler:', error);

  // Multer 에러 처리
  if (error.code === 'LIMIT_FILE_SIZE') {
    return sendError(res, '파일 크기가 너무 큽니다', 400);
  }

  if (error.code === 'LIMIT_FILE_COUNT') {
    return sendError(res, '파일 개수 제한을 초과했습니다', 400);
  }

  // JWT 에러 처리
  if (error.name === 'JsonWebTokenError') {
    return sendError(res, '유효하지 않은 토큰입니다', 401);
  }

  if (error.name === 'TokenExpiredError') {
    return sendError(res, '토큰이 만료되었습니다', 401);
  }

  // Prisma 에러 처리
  if (error.code === 'P2002') {
    return sendError(res, '중복된 데이터입니다', 409);
  }

  if (error.code === 'P2025') {
    return sendError(res, '요청한 리소스를 찾을 수 없습니다', 404);
  }

  // 기본 에러 응답
  const statusCode = error.statusCode || error.status || 500;
  const message = error.message || '서버 내부 오류가 발생했습니다';

  sendError(res, message, statusCode);
});

// 서버 시작
const startServer = async () => {
  try {
    // 데이터베이스 연결
    await connectDatabase();

    // 서버 시작
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(`📚 API Documentation: http://localhost:${PORT}/api-docs`);
      console.log(`🏥 Health Check: http://localhost:${PORT}/health`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    });

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// 그레이스풀 셧다운
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...');
  process.exit(0);
});

// 서버 시작
startServer();

export default app;