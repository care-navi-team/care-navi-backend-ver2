# GitHub Actions + AWS EC2 자동 배포 설정 가이드

## 📋 필요한 AWS 리소스

### 1. AWS RDS MySQL
- **엔진**: MySQL 8.0
- **인스턴스 클래스**: db.t3.micro (프리 티어)
- **데이터베이스 이름**: care_navi2
- **보안 그룹**: EC2에서 접근 가능하도록 설정

### 2. AWS S3 버킷
- **버킷 이름**: care-navi2-images-[유니크ID]
- **리전**: ap-northeast-2
- **퍼블릭 액세스**: 허용 (이미지 공개용)

### 3. AWS EC2 인스턴스
- **AMI**: Ubuntu Server 22.04 LTS
- **인스턴스 타입**: t2.micro (프리 티어)
- **보안 그룹 인바운드 규칙**:
  - SSH (22) - 내 IP
  - HTTP (80) - 0.0.0.0/0
  - HTTPS (443) - 0.0.0.0/0
  - Custom TCP (3000) - 0.0.0.0/0

## 🔐 GitHub Secrets 설정

GitHub 저장소 → Settings → Secrets and variables → Actions 에서 다음 시크릿 추가:

### 필수 Secrets

| Secret 이름 | 설명 | 예시 값 |
|------------|------|---------|
| `EC2_HOST` | EC2 퍼블릭 IP 또는 도메인 | `13.125.xxx.xxx` |
| `EC2_USERNAME` | EC2 사용자명 | `ubuntu` |
| `EC2_SSH_KEY` | EC2 프라이빗 키 (.pem 파일 내용) | `-----BEGIN RSA PRIVATE KEY-----...` |
| `EC2_PORT` | SSH 포트 (기본값: 22) | `22` |

### 환경 변수 Secrets (선택사항)

| Secret 이름 | 설명 |
|------------|------|
| `DB_HOST` | RDS 엔드포인트 |
| `DB_PASSWORD` | 데이터베이스 비밀번호 |
| `AWS_ACCESS_KEY_ID` | AWS 액세스 키 |
| `AWS_SECRET_ACCESS_KEY` | AWS 시크릿 키 |
| `JWT_SECRET` | JWT 토큰 시크릿 |

## 🚀 EC2 초기 설정

EC2 인스턴스에 처음 접속 후:

```bash
# 1. EC2 접속
ssh -i your-key.pem ubuntu@your-ec2-ip

# 2. 설정 스크립트 실행
curl -O https://raw.githubusercontent.com/care-navi-team/care-navi-backend-ver2/main/scripts/setup-ec2.sh
chmod +x setup-ec2.sh
./setup-ec2.sh

# 3. 환경 변수 파일 생성
cd ~/care-navi2
nano .env
```

`.env` 파일 내용:
```env
NODE_ENV=production
PORT=3000
DATABASE_URL="mysql://admin:password@your-rds-endpoint:3306/care_navi2"
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=ap-northeast-2
AWS_S3_BUCKET_NAME=your-s3-bucket-name
CORS_ORIGIN=*
```

## 📝 배포 프로세스

1. **코드 변경 후 커밋**
```bash
git add .
git commit -m "feat: 새 기능 추가"
git push origin main
```

2. **GitHub Actions 자동 실행**
- 빌드 → 테스트 → EC2 배포
- Actions 탭에서 진행 상황 확인

3. **배포 확인**
```bash
# EC2에서 로그 확인
pm2 logs care-navi2
pm2 status

# 헬스체크
curl http://your-ec2-ip:3000/health
```

## 🔄 롤백

배포 실패 시 자동 롤백되지만, 수동 롤백이 필요한 경우:

```bash
# EC2 접속
ssh -i your-key.pem ubuntu@your-ec2-ip

# 백업 목록 확인
ls -la ~/backups/

# 특정 백업으로 롤백
tar -xzf ~/backups/backup-20240926-120000.tar.gz -C ~/
cd ~/care-navi2
pm2 restart care-navi2
```

## 🛠️ 문제 해결

### PM2 프로세스가 시작되지 않을 때
```bash
pm2 delete care-navi2
cd ~/care-navi2
pm2 start dist/app.js --name care-navi2
pm2 save
```

### 데이터베이스 연결 실패
```bash
# RDS 연결 테스트
mysql -h your-rds-endpoint -u admin -p

# 보안 그룹 확인
# RDS 보안 그룹에 EC2 보안 그룹 추가
```

### 포트 이미 사용 중
```bash
# 3000 포트 사용 프로세스 확인
sudo lsof -i :3000

# 프로세스 종료
sudo kill -9 <PID>
```

## 📊 모니터링

### PM2 모니터링
```bash
pm2 monit
pm2 info care-navi2
```

### 로그 확인
```bash
pm2 logs care-navi2 --lines 100
```

### AWS CloudWatch (선택사항)
- EC2 인스턴스 메트릭
- RDS 성능 모니터링
- S3 버킷 액세스 로그

## 🔒 보안 체크리스트

- [ ] EC2 보안 그룹 최소 권한 설정
- [ ] RDS 보안 그룹 EC2만 허용
- [ ] GitHub Secrets 안전하게 관리
- [ ] .env 파일 절대 커밋하지 않기
- [ ] HTTPS 인증서 설정 (Let's Encrypt)
- [ ] 정기적인 시스템 업데이트

## 📚 참고 자료

- [GitHub Actions 문서](https://docs.github.com/en/actions)
- [AWS EC2 문서](https://docs.aws.amazon.com/ec2/)
- [PM2 문서](https://pm2.keymetrics.io/docs/)
- [Prisma 배포 가이드](https://www.prisma.io/docs/guides/deployment)