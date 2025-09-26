#!/bin/bash

# Care Navi 2 EC2 초기 설정 스크립트
# EC2 인스턴스에서 처음 한 번만 실행

echo "==================================="
echo "Care Navi 2 EC2 Setup Script"
echo "==================================="

# 시스템 업데이트
echo "📦 Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Node.js 18 설치
echo "🔧 Installing Node.js 18..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# PM2 전역 설치
echo "🚀 Installing PM2..."
sudo npm install -g pm2

# Git 설치
echo "📝 Installing Git..."
sudo apt install git -y

# MySQL 클라이언트 설치 (RDS 접속용)
echo "🗄️ Installing MySQL client..."
sudo apt install mysql-client -y

# 방화벽 설정
echo "🔒 Setting up firewall..."
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 3000/tcp
sudo ufw --force enable

# 애플리케이션 디렉토리 생성
echo "📁 Creating application directories..."
mkdir -p ~/care-navi2
mkdir -p ~/backups

# 환경 변수 파일 생성 안내
echo "⚠️ Don't forget to create .env file in ~/care-navi2/"
echo ""
echo "Example .env content:"
echo "------------------------"
cat << 'EOF'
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
EOF
echo "------------------------"

# PM2 자동 시작 설정
pm2 startup systemd -u ubuntu --hp /home/ubuntu
pm2 save

echo ""
echo "✅ EC2 setup completed!"
echo ""
echo "Next steps:"
echo "1. Create .env file in ~/care-navi2/"
echo "2. Set up GitHub Actions secrets"
echo "3. Push code to trigger deployment"
echo ""