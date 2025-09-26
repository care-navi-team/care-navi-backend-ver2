# AWS 배포 가이드

## 1. AWS RDS MySQL 데이터베이스 설정

### RDS 인스턴스 생성
1. AWS Console에서 RDS 서비스로 이동
2. "데이터베이스 생성" 클릭
3. 다음 설정으로 MySQL 데이터베이스 생성:
   - 엔진: MySQL 8.0
   - 템플릿: 프리 티어 (개발용) 또는 프로덕션
   - DB 인스턴스 식별자: `care-navi2-db`
   - 마스터 사용자 이름: `admin`
   - 마스터 암호: 강력한 암호 설정
   - DB 인스턴스 클래스: db.t3.micro (프리 티어)
   - 스토리지: 20GB (필요에 따라 조정)

### 보안 그룹 설정
1. RDS 인스턴스의 보안 그룹 편집
2. MySQL/Aurora (포트 3306)에 대한 인바운드 규칙 추가
3. 소스: EC2 보안 그룹 또는 0.0.0.0/0 (개발용만)

### 데이터베이스 연결 문자열
```
mysql://admin:your-password@your-rds-endpoint:3306/care_navi2
```

## 2. AWS S3 버킷 설정

### S3 버킷 생성
1. AWS Console에서 S3 서비스로 이동
2. "버킷 생성" 클릭
3. 버킷 설정:
   - 버킷 이름: `care-navi2-images` (고유한 이름)
   - 리전: ap-northeast-2 (서울)
   - 퍼블릭 액세스 차단: 해제 (이미지 공개 접근용)

### 버킷 정책 설정
```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::care-navi2-images/*"
        }
    ]
}
```

### CORS 설정
```json
[
    {
        "AllowedHeaders": ["*"],
        "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
        "AllowedOrigins": ["*"],
        "ExposeHeaders": []
    }
]
```

## 3. IAM 사용자 및 권한 설정

### IAM 사용자 생성
1. AWS Console에서 IAM 서비스로 이동
2. "사용자 추가" 클릭
3. 사용자 이름: `care-navi2-app`
4. 액세스 유형: 프로그래밍 방식 액세스

### 권한 정책 연결
S3 버킷에 대한 다음 정책 연결:
```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "s3:GetObject",
                "s3:PutObject",
                "s3:DeleteObject"
            ],
            "Resource": "arn:aws:s3:::care-navi2-images/*"
        }
    ]
}
```

## 4. AWS Elastic Beanstalk 배포

### Elastic Beanstalk 애플리케이션 생성
1. AWS Console에서 Elastic Beanstalk 서비스로 이동
2. "애플리케이션 생성" 클릭
3. 설정:
   - 애플리케이션 이름: `care-navi2`
   - 플랫폼: Node.js
   - 플랫폼 버전: Node.js 18
   - 애플리케이션 코드: 코드 업로드

### 환경 변수 설정
Elastic Beanstalk 환경 설정에서 다음 환경 변수 추가:
```
NODE_ENV=production
PORT=3000
DATABASE_URL=mysql://admin:password@your-rds-endpoint:3306/care_navi2
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=ap-northeast-2
AWS_S3_BUCKET_NAME=care-navi2-images
CORS_ORIGIN=https://your-frontend-domain.com
```

## 5. 배포 명령어

### 로컬에서 빌드 및 테스트
```bash
# 의존성 설치
npm install

# 환경 변수 설정 (.env 파일 생성)
cp .env.example .env

# Prisma 클라이언트 생성
npm run db:generate

# 데이터베이스 마이그레이션 (로컬 테스트용)
npm run db:push

# 빌드
npm run build

# 개발 서버 실행
npm run dev
```

### Elastic Beanstalk CLI 배포 (선택사항)
```bash
# EB CLI 설치
pip install awsebcli

# EB 초기화
eb init

# 배포
eb deploy
```

## 6. 데이터베이스 마이그레이션

배포 후 데이터베이스 스키마 적용:
```bash
# Prisma Studio를 통한 관리 (로컬에서)
npm run db:studio

# 또는 직접 MySQL 접속하여 스키마 확인
mysql -h your-rds-endpoint -u admin -p care_navi2
```

## 7. 도메인 및 SSL 설정

### Route 53 (선택사항)
1. 도메인 구매 및 호스팅 존 생성
2. Elastic Beanstalk 환경과 연결

### SSL 인증서
1. AWS Certificate Manager에서 SSL 인증서 발급
2. Load Balancer에 인증서 적용

## 8. 모니터링 및 로그

### CloudWatch 로그
- Elastic Beanstalk에서 자동으로 애플리케이션 로그 수집
- 에러 및 성능 모니터링 가능

### 상태 확인
```bash
# API 상태 확인
curl https://your-app-domain.com/health

# Swagger 문서 확인
curl https://your-app-domain.com/api-docs
```

## 주의사항

1. **보안**: 프로덕션 환경에서는 데이터베이스 접근을 특정 IP/보안 그룹으로 제한
2. **백업**: RDS 자동 백업 활성화
3. **스케일링**: 트래픽 증가 시 Auto Scaling 설정
4. **비용 관리**: AWS Cost Explorer로 비용 모니터링
5. **환경 변수**: 민감한 정보는 AWS Systems Manager Parameter Store 사용 고려