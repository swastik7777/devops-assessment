#!/bin/bash

# Backstage Platform Setup Script for DevOps Assessment
# Run this script on your EC2 instance after setting up the main application

set -e

echo "🎭 Setting up Backstage Platform for DevOps Assessment..."

# Check if running as root or with sudo
if [ "$EUID" -ne 0 ]; then
    echo "❌ Please run this script with sudo"
    exit 1
fi

# Create Backstage directory
echo "📁 Creating Backstage directory..."
mkdir -p /opt/backstage
cd /opt/backstage

# Copy Backstage files from main project
echo "📋 Copying Backstage configuration files..."
cp /opt/devops-assessment/backstage/* .

# Set proper permissions
chown -R ubuntu:ubuntu /opt/backstage

# Create environment file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating environment file template..."
    cp env.example .env
    echo "⚠️  Please edit /opt/backstage/.env with your actual values"
    echo "   Required: GITHUB_TOKEN, AUTH_SECRET, BACKEND_SECRET"
fi

# Create systemd service for Backstage
echo "⚙️ Creating systemd service for Backstage..."
cat > /etc/systemd/system/backstage.service << EOF
[Unit]
Description=Backstage Platform
Requires=docker.service
After=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=/opt/backstage
ExecStart=/usr/local/bin/docker-compose up -d
ExecStop=/usr/local/bin/docker-compose down
TimeoutStartSec=0

[Install]
WantedBy=multi-user.target
EOF

# Enable service
systemctl enable backstage.service

# Configure Nginx for Backstage
echo "🌐 Configuring Nginx for Backstage..."
cat > /etc/nginx/sites-available/backstage << EOF
server {
    listen 80;
    server_name backstage.*;
    return 301 https://\$host\$request_uri;
}

server {
    listen 443 ssl http2;
    server_name backstage.*;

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
        
        # WebSocket support
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
EOF

# Enable Backstage site
ln -sf /etc/nginx/sites-available/backstage /etc/nginx/sites-enabled/

# Test Nginx configuration
nginx -t

# Restart Nginx
systemctl restart nginx

echo "✅ Backstage setup completed successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Edit /opt/backstage/.env with your GitHub token and secrets"
echo "2. Generate secure secrets:"
echo "   openssl rand -hex 32  # For AUTH_SECRET"
echo "   openssl rand -hex 32  # For BACKEND_SECRET"
echo "3. Start Backstage: cd /opt/backstage && docker-compose up -d"
echo "4. Access at: http://your-ec2-ip:3000"
echo ""
echo "🔐 For production SSL, update your domain DNS and run:"
echo "   certbot --nginx -d backstage.yourdomain.com"
