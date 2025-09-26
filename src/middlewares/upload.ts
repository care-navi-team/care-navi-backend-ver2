import multer from 'multer';
import { Request } from 'express';

// 메모리 스토리지 사용 (파일을 메모리에 버퍼로 저장)
const storage = multer.memoryStorage();

// 파일 필터 함수
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // 이미지 파일만 허용
  const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('지원하지 않는 파일 형식입니다. JPEG, PNG, GIF, WebP 파일만 업로드 가능합니다.'));
  }
};

// Multer 설정
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB 제한
    files: 1 // 한 번에 하나의 파일만
  }
});

// 단일 파일 업로드 미들웨어
export const uploadSingle = upload.single('image');

// 여러 파일 업로드 미들웨어 (최대 5개)
export const uploadMultiple = upload.array('images', 5);

// 에러 핸들링 미들웨어
export const handleMulterError = (error: any, req: Request, res: any, next: any) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: '파일 크기가 너무 큽니다. 최대 10MB까지 업로드 가능합니다.'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        error: '파일 개수가 제한을 초과했습니다.'
      });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        error: '예상치 못한 필드에서 파일이 업로드되었습니다.'
      });
    }
  }

  if (error.message) {
    return res.status(400).json({
      success: false,
      error: error.message
    });
  }

  next(error);
};