#!/bin/bash

# EC2 Setup Script for DevOps Assessment Application
# Run this script on your EC2 instance as root or with sudo

set -e

echo "🚀 Setting up EC2 instance for DevOps Assessment deployment..."

# Update system
echo "📦 Updating system packages..."
apt-get update && apt-get upgrade -y

# Install required packages
echo "🔧 Installing required packages..."
apt-get install -y \
    apt-transport-https \
    ca-certificates \
    curl \
    gnupg \
    lsb-release \
    software-properties-common \
    git \
    unzip \
    htop \
    nginx \
    certbot \
    python3-certbot-nginx \
    openssl

# Install Docker
echo "🐳 Installing Docker..."
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null
apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Install Docker Compose
echo "📋 Installing Docker Compose..."
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# Create application directory
echo "📁 Creating application directory..."
mkdir -p /opt/devops-assessment
cd /opt/devops-assessment

# Clone repository (you'll need to set up SSH keys or use HTTPS)
echo "📥 Cloning repository..."
git clone https://github.com/pritamshende/Devops-assessment-new.git .

# Set proper permissions
chown -R ubuntu:ubuntu /opt/devops-assessment

# Create SSL directory
mkdir -p nginx/ssl

# Generate self-signed SSL certificate (replace with Let's Encrypt in production)
echo "🔐 Generating self-signed SSL certificate..."
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout nginx/ssl/key.pem \
    -out nginx/ssl/cert.pem \
    -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost"

# Create systemd service for auto-start
echo "⚙️ Creating systemd service..."
cat > /etc/systemd/system/devops-assessment.service << EOF
[Unit]
Description=DevOps Assessment Application
Requires=docker.service
After=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=/opt/devops-assessment
ExecStart=/usr/local/bin/docker-compose -f docker-compose.prod.yml up -d
ExecStop=/usr/local/bin/docker-compose -f docker-compose.prod.yml down
TimeoutStartSec=0

[Install]
WantedBy=multi-user.target
EOF

# Enable and start service
systemctl enable devops-assessment.service

# Configure firewall
echo "🔥 Configuring firewall..."
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 3000/tcp
ufw allow 5000/tcp
ufw --force enable

# Configure Nginx as reverse proxy
echo "🌐 Configuring Nginx..."
cat > /etc/nginx/sites-available/devops-assessment << EOF
server {
    listen 80;
    server_name _;
    return 301 https://\$host\$request_uri;
}

server {
    listen 443 ssl http2;
    server_name _;

    ssl_certificate /opt/devops-assessment/nginx/ssl/cert.pem;
    ssl_certificate_key /opt/devops-assessment/nginx/ssl/key.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }
}
EOF

# Enable site and restart Nginx
ln -sf /etc/nginx/sites-available/devops-assessment /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
systemctl restart nginx

# Create environment file template
echo "📝 Creating environment file template..."
cat > /opt/devops-assessment/.env << EOF
# Database Configuration
MYSQL_ROOT_PASSWORD=DevOps@2024#Secure
MYSQL_DATABASE=devops_assessment
MYSQL_USER=devops_user
MYSQL_PASSWORD=DevOps@2024#User

# Application Secrets
SECRET_KEY=your_very_long_and_secure_secret_key_here
JWT_SECRET_KEY=your_jwt_secret_key_here

# Redis Configuration
REDIS_URL=redis://redis:6379/0

# Flask Configuration
FLASK_ENV=production
FLASK_APP=run.py

# Database URLs (Backend will use either one)
DATABASE_URL=mysql+pymysql://devops_user:DevOps@2024@mysql:3306/devops_assessment
SQLALCHEMY_DATABASE_URI=mysql+pymysql://devops_user:DevOps@2024@mysql:3306/devops_assessment

# Email Configuration (if using)
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USE_TLS=True
MAIL_USERNAME=your_email@gmail.com
MAIL_PASSWORD=your_app_password
MAIL_DEFAULT_SENDER=your_email@gmail.com

# JWT Configuration
JWT_ACCESS_TOKEN_EXPIRES=900
JWT_REFRESH_TOKEN_EXPIRES=86400
JWT_VERIFY_SUB=False
 
EOF

# Setup Backstage Platform
echo "🎭 Setting up Backstage Platform..."
cd /opt
mkdir -p backstage
chown -R ubuntu:ubuntu backstage

# Copy Backstage files
cp -r /opt/devops-assessment/backstage/* /opt/backstage/

# Create Backstage environment template
cat > /opt/backstage/.env.template << EOF
# Backstage Platform Environment Configuration
POSTGRES_PASSWORD=backstage123
GITHUB_TOKEN=your_github_personal_access_token
AUTH_SECRET=your_auth_secret_key_here_make_it_long_and_random
BACKEND_SECRET=your_backend_secret_key_here_make_it_long_and_random
LOG_LEVEL=info
NODE_ENV=production
EOF

echo "✅ EC2 setup completed successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Copy your .env file to /opt/devops-assessment/.env"
echo "2. Update the .env file with your actual values"
echo "3. Run: cd /opt/devops-assessment && docker-compose -f docker-compose.prod.yml up -d"
echo "4. Check logs: docker-compose -f docker-compose.prod.yml logs -f"
echo ""
echo "🎭 For Backstage Platform:"
echo "1. Edit /opt/backstage/.env with your GitHub token and secrets"
echo "2. Run: cd /opt/backstage && docker-compose up -d"
echo "3. Access at: http://your-ec2-ip:3000"
echo ""
echo "🔐 For production SSL, run: certbot --nginx -d yourdomain.com"
echo "🌐 Your application will be available at: https://yourdomain.com"
echo "🎭 Backstage will be available at: http://your-ec2-ip:3000"
