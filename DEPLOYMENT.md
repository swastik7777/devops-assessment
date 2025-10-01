# 🚀 DevOps Assessment Platform - Complete Deployment Guide

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [EC2 Instance Setup](#ec2-instance-setup)
3. [Application Deployment](#application-deployment)
4. [Backstage Platform Integration](#backstage-platform-integration)
5. [Monitoring & Maintenance](#monitoring--maintenance)
6. [Troubleshooting](#troubleshooting)

## 🔧 Prerequisites

### Required Tools
- AWS EC2 instance (t3.medium or larger recommended)
- Ubuntu 20.04 LTS or 22.04 LTS
- SSH access to EC2 instance
- Domain name (optional, for SSL)

### Required Accounts
- GitHub account with repository access
- GitHub Personal Access Token (for Backstage)

## 🖥️ EC2 Instance Setup

### Step 1: Launch EC2 Instance
   ```bash
# Launch Ubuntu 22.04 LTS instance
# Instance Type: t3.medium (2 vCPU, 4GB RAM)
# Storage: 20GB GP3
# Security Groups: Allow ports 22, 80, 443, 3000, 5000
```

### Step 2: Connect to EC2
   ```bash
   ssh -i your-key.pem ubuntu@your-ec2-ip
   ```

### Step 3: Run Setup Script
   ```bash
# Download and run setup script
curl -fsSL https://raw.githubusercontent.com/pritamshende/Devops-assessment-new/main/scripts/setup-ec2.sh | sudo bash
```

### Step 4: Verify Installation
```bash
# Check Docker
docker --version
docker-compose --version

# Check Nginx
nginx -v

# Check system status
systemctl status docker
systemctl status nginx
```

## 🚀 Application Deployment

### Step 1: Clone Repository
```bash
cd /opt
sudo git clone https://github.com/pritamshende/Devops-assessment-new.git devops-assessment
sudo chown -R ubuntu:ubuntu devops-assessment
cd devops-assessment
```

### Step 2: Create Environment File
   ```bash
# Copy template
cp env.example .env

# Edit with your values
   nano .env
   ```

**Required Environment Variables:**
   ```bash
# Database Configuration
   MYSQL_ROOT_PASSWORD=your_secure_root_password
   MYSQL_DATABASE=devops_assessment
   MYSQL_USER=devops_user
   MYSQL_PASSWORD=your_secure_password

# Application Secrets
   SECRET_KEY=your_very_long_and_secure_secret_key_here
   JWT_SECRET_KEY=your_jwt_secret_key_here

# Redis Configuration
REDIS_URL=redis://redis:6379/0

# Flask Configuration
FLASK_ENV=production
FLASK_APP=run.py
```

### Step 3: Deploy Application
   ```bash
# Start all services
   docker-compose -f docker-compose.prod.yml up -d --build

# Check service status
   docker-compose -f docker-compose.prod.yml ps

# View logs
   docker-compose -f docker-compose.prod.yml logs -f
   ```

### Step 4: Verify Deployment
```bash
# Check backend health
curl http://localhost:5000/health

# Check frontend
curl http://localhost:3000

# Check database connection
docker exec devops_mysql mysql -u devops_user -p devops_assessment
```

## 🎭 Backstage Platform Integration

### Step 1: Create Backstage Directory
   ```bash
cd /opt
sudo mkdir backstage
sudo chown -R ubuntu:ubuntu backstage
cd backstage
   ```

### Step 2: Create Backstage Environment File
   ```bash
nano .env
```

**Backstage Environment Variables:**
```bash
# PostgreSQL
POSTGRES_PASSWORD=backstage123

# GitHub Integration
GITHUB_TOKEN=your_github_personal_access_token
GITHUB_APP_ID=your_github_app_id
GITHUB_APP_PRIVATE_KEY=your_github_app_private_key
GITHUB_APP_INSTALLATION_ID=your_github_app_installation_id
GITHUB_APP_CLIENT_ID=your_github_app_client_id
GITHUB_APP_CLIENT_SECRET=your_github_app_client_secret

# Authentication
AUTH_GITHUB_CLIENT_ID=your_github_oauth_client_id
AUTH_GITHUB_CLIENT_SECRET=your_github_oauth_client_secret
AUTH_SECRET=your_auth_secret_key
BACKEND_SECRET=your_backend_secret_key
```

### Step 3: Deploy Backstage
```bash
# Start Backstage services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f backstage
```

### Step 4: Access Backstage
```bash
# Backstage will be available at:
http://your-ec2-ip:3000
```

## 📊 Monitoring & Maintenance

### Health Checks
```bash
# Application health
curl http://localhost/health

# Service status
docker-compose -f docker-compose.prod.yml ps

# System resources
htop
df -h
free -h
```

### Log Management
```bash
# Application logs
docker-compose -f docker-compose.prod.yml logs -f

# System logs
sudo journalctl -u docker
sudo journalctl -u nginx

# Nginx access logs
sudo tail -f /var/log/nginx/access.log
```

### Backup & Updates
```bash
# Database backup
docker exec devops_mysql mysqldump -u root -p devops_assessment > backup.sql

# Update application
cd /opt/devops-assessment
git pull origin main
docker-compose -f docker-compose.prod.yml up -d --build

# Update Backstage
cd /opt/backstage
git pull origin main
docker-compose up -d --build
```

## 🔍 Troubleshooting

### Common Issues

#### 1. Backend Container Fails
   ```bash
# Check logs
docker-compose -f docker-compose.prod.yml logs backend

# Common fixes:
# - Verify .env file exists and has correct values
# - Check database connectivity
# - Verify Redis connection
```

#### 2. Database Connection Issues
   ```bash
# Test MySQL connection
docker exec -it devops_mysql mysql -u devops_user -p

# Check MySQL logs
docker-compose -f docker-compose.prod.yml logs mysql
```

#### 3. Frontend Not Loading
   ```bash
# Check frontend logs
docker-compose -f docker-compose.prod.yml logs frontend

# Verify Nginx configuration
sudo nginx -t
sudo systemctl restart nginx
```

#### 4. Backstage Issues
   ```bash
# Check Backstage logs
docker-compose logs backstage

# Verify PostgreSQL connection
docker exec -it backstage_postgres psql -U backstage -d backstage_plugin_catalog
```

### Performance Optimization
```bash
# Increase Docker memory limit
sudo nano /etc/docker/daemon.json
{
  "default-shm-size": "2G"
}

# Restart Docker
sudo systemctl restart docker

# Optimize Nginx
sudo nano /etc/nginx/nginx.conf
# Add gzip compression and caching headers
```

## 🔐 Security Considerations

### SSL/TLS Setup
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Generate SSL certificate
sudo certbot --nginx -d yourdomain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### Firewall Configuration
```bash
# Configure UFW
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw --force enable
```

### Regular Updates
```bash
# System updates
sudo apt update && sudo apt upgrade -y

# Docker updates
sudo apt install docker-ce docker-ce-cli containerd.io

# Security patches
sudo unattended-upgrades
```

## 📞 Support & Resources

### Useful Commands
```bash
# Quick status check
docker ps
docker-compose -f docker-compose.prod.yml ps
sudo systemctl status nginx docker

# Resource usage
docker stats
htop
df -h
```

### Documentation
- [Docker Documentation](https://docs.docker.com/)
- [Backstage Documentation](https://backstage.io/docs/)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [Flask Documentation](https://flask.palletsprojects.com/)


## ✅ Deployment Checklist

- [ ] EC2 instance launched and configured
- [ ] Setup script executed successfully
- [ ] Repository cloned to `/opt/devops-assessment`
- [ ] Environment file created and configured
- [ ] Application deployed and running
- [ ] Health checks passing
- [ ] Backstage platform deployed
- [ ] SSL certificates configured (if using domain)
- [ ] Monitoring and logging configured
- [ ] Backup procedures tested
- [ ] Security measures implemented

**🎉 Congratulations! Your DevOps Assessment Platform is now deployed and ready to use!**
