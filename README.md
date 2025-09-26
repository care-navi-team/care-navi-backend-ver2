# Care Navi 2 Backend API

MySQL을 사용한 Care Navi 2의 백엔드 API 서버입니다.

## 🚀 주요 기능

- **인증 시스템**: JWT 기반 회원가입/로그인
- **게시글 관리**: CRUD 기능 포함 텍스트 게시 시스템
- **이미지 업로드**: AWS S3 연동 이미지 업로드 및 관리
- **API 문서화**: Swagger/OpenAPI 3.0 자동 문서 생성
- **AWS 배포**: RDS MySQL + S3 + Elastic Beanstalk 지원

## 📋 기술 스택

### 백엔드
- **Node.js 18** + **TypeScript**
- **Express.js** - 웹 프레임워크
- **Prisma** - ORM (MySQL)
- **JWT** - 인증
- **AWS SDK** - S3 이미지 업로드
- **Swagger** - API 문서화

### 데이터베이스
- **MySQL 8.0** (AWS RDS)

### 배포
- **AWS Elastic Beanstalk**
- **AWS RDS MySQL**
- **AWS S3**

## 🛠 설치 및 실행

### 1. 프로젝트 클론 및 의존성 설치

```bash
cd care_navi2
npm install
```

### 2. 환경 변수 설정

`.env` 파일을 생성하고 다음 내용을 설정하세요:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DATABASE_URL="mysql://username:password@localhost:3306/care_navi2"

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=7d

# AWS Configuration
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=ap-northeast-2
AWS_S3_BUCKET_NAME=your-s3-bucket-name

# CORS Configuration
CORS_ORIGIN=http://localhost:3000
```

### 3. 데이터베이스 설정

```bash
# Prisma 클라이언트 생성
npm run db:generate

# 데이터베이스 스키마 적용
npm run db:push

# Prisma Studio 실행 (선택사항)
npm run db:studio
```

### 4. 서버 실행

```bash
# 개발 모드
npm run dev

# 프로덕션 빌드
npm run build

# 프로덕션 실행
npm start
```

## 📚 API 문서

서버 실행 후 다음 URL에서 Swagger API 문서를 확인할 수 있습니다:

```
http://localhost:3000/api-docs
```

## 🔗 API 엔드포인트

### 인증 (Auth)
```
POST   /api/auth/register    # 회원가입
POST   /api/auth/login       # 로그인
GET    /api/auth/me          # 현재 사용자 정보
```

### 게시글 (Posts)
```
GET    /api/posts            # 게시글 목록 조회
GET    /api/posts/:id        # 게시글 상세 조회
POST   /api/posts            # 게시글 생성 (인증 필요)
PUT    /api/posts/:id        # 게시글 수정 (인증 필요)
DELETE /api/posts/:id        # 게시글 삭제 (인증 필요)
```

### 이미지 (Images)
```
POST   /api/images/upload    # 이미지 업로드 (인증 필요)
GET    /api/images           # 이미지 목록 조회 (인증 필요)
DELETE /api/images/:id       # 이미지 삭제 (인증 필요)
```

### 기타
```
GET    /                     # 서버 정보
GET    /health               # 헬스체크
```

## 📄 데이터베이스 스키마

### User (사용자)
- `id`: 자동 증가 ID
- `email`: 이메일 (고유)
- `password`: 암호화된 비밀번호
- `name`: 이름 (선택사항)
- `phoneNumber`: 전화번호 (선택사항)
- `profileImage`: 프로필 이미지 URL (선택사항)
- `isActive`: 활성 상태
- `createdAt`, `updatedAt`: 생성/수정 시간

### Post (게시글)
- `id`: 자동 증가 ID
- `title`: 제목
- `content`: 내용
- `authorId`: 작성자 ID
- `isPublic`: 공개 여부
- `createdAt`, `updatedAt`: 생성/수정 시간

### Image (이미지)
- `id`: 자동 증가 ID
- `filename`: 파일명
- `originalName`: 원본 파일명
- `mimeType`: 파일 타입
- `size`: 파일 크기
- `s3Url`: S3 URL
- `s3Key`: S3 키
- `postId`: 연관 게시글 ID (선택사항)
- `userId`: 업로드 사용자 ID
- `createdAt`: 업로드 시간

## 🌐 AWS 배포

AWS 배포 가이드는 [AWS_DEPLOYMENT.md](./AWS_DEPLOYMENT.md) 파일을 참조하세요.

### 배포 과정 요약
1. AWS RDS MySQL 인스턴스 생성
2. AWS S3 버킷 생성 및 설정
3. IAM 사용자 및 권한 설정
4. Elastic Beanstalk 애플리케이션 배포
5. 환경 변수 설정
6. 도메인 및 SSL 설정 (선택사항)

## 🧪 테스트

```bash
# API 테스트 예시
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"123456","name":"테스트 사용자"}'

curl -X GET http://localhost:3000/api/posts

curl -X GET http://localhost:3000/health
```

## 📁 프로젝트 구조

```
care_navi2/
├── src/
│   ├── controllers/     # API 컨트롤러
│   ├── middlewares/     # 미들웨어 (인증, 업로드 등)
│   ├── routes/          # 라우트 정의
│   ├── services/        # 비즈니스 로직 (S3 등)
│   ├── utils/           # 유틸리티 함수
│   ├── types/           # TypeScript 타입 정의
│   └── app.ts           # 메인 애플리케이션 파일
├── prisma/
│   └── schema.prisma    # 데이터베이스 스키마
├── uploads/             # 로컬 업로드 폴더 (개발용)
├── .ebextensions/       # Elastic Beanstalk 설정
├── Dockerfile           # Docker 설정
├── AWS_DEPLOYMENT.md    # AWS 배포 가이드
└── README.md
```

## 🔒 보안 고려사항

- JWT 토큰을 사용한 API 인증
- bcrypt를 사용한 패스워드 해시화
- Helmet.js를 사용한 보안 헤더 설정
- 파일 업로드 시 타입 및 크기 검증
- CORS 설정으로 허용된 도메인에서만 접근 가능

## 📝 API 응답 형식

### 성공 응답
```json
{
  "success": true,
  "data": {...},
  "message": "요청이 성공했습니다"
}
```

### 에러 응답
```json
{
  "success": false,
  "error": "에러 메시지"
}
```

## 🤝 기여

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📞 문의

프로젝트 관련 문의사항이 있으시면 언제든지 연락주세요!