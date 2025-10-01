# 🚀 DevOps Assessment Platform - Production Deployment Guide

## 📋 Overview

This guide provides step-by-step instructions for deploying the DevOps Assessment Platform to production on EC2 with zero errors.

## 🎯 What You Get

- ✅ **Backend API** - Flask application with MySQL & Redis
- ✅ **Frontend** - React application with Nginx
- ✅ **Backstage** - Developer portal platform
- ✅ **Database** - MySQL 8.0 with proper security
- ✅ **Cache** - Redis with authentication
- ✅ **CI/CD** - GitHub Actions workflow
- ✅ **Monitoring** - Health checks and logging
- ✅ **Security** - Non-root containers, read-only filesystems

## 🔧 Prerequisites

### Required
- AWS EC2 instance (t3.medium+ recommended)
- Ubuntu 20.04 LTS or 22.04 LTS
- Domain name (for SSL)
- GitHub repository access

### Recommended EC2 Specs
- **Instance Type**: t3.medium (2 vCPU, 4GB RAM)
- **Storage**: 20GB GP3
- **Security Groups**: Allow ports 22, 80, 443, 3000, 3001, 5000

## 🚀 Quick Start (5 Minutes)

### Step 1: Launch EC2 Instance
```bash
# Launch Ubuntu 22.04 LTS
# Instance Type: t3.medium
# Storage: 20GB GP3
# Security Groups: 22, 80, 443, 3000, 3001, 5000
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

### Step 4: Configure Environment
```bash
cd /opt/devops-assessment
cp env.production .env
nano .env  # Edit with your values
```

### Step 5: Deploy
```bash
# Deploy everything
sudo ./scripts/deploy-production.sh
```

## 🔐 Environment Configuration

### Required Variables
```bash
# Database
MYSQL_ROOT_PASSWORD=your_secure_root_password
MYSQL_DATABASE=devops_assessment
MYSQL_USER=devops_user
MYSQL_PASSWORD=your_secure_password

# Secrets (Generate with: openssl rand -hex 32)
SECRET_KEY=your_very_long_secret_key
JWT_SECRET_KEY=your_jwt_secret_key

# Backstage
POSTGRES_PASSWORD=your_backstage_password
GITHUB_TOKEN=your_github_token
AUTH_SECRET=your_auth_secret
BACKEND_SECRET=your_backend_secret
```

### Generate Secure Secrets
```bash
# Generate random secrets
openssl rand -hex 32  # For SECRET_KEY
openssl rand -hex 32  # For JWT_SECRET_KEY
openssl rand -hex 32  # For AUTH_SECRET
openssl rand -hex 32  # For BACKEND_SECRET
```

## 🌐 Service Ports

| Service  | Port | Description |
|--------- |------|-------------|
| Frontend | 3000 | React application |
| Backend  | 5000 | Flask API |
| Backstage| 3001 | Developer portal |
| MySQL    | 3306 | Database |
| Redis    | 6379 | Cache |

## 🔒 Security Features

### Container Security
- Non-root user execution
- Read-only filesystems
- No new privileges
- Security options enabled
- Network isolation

### Application Security
- JWT authentication
- Rate limiting
- CORS protection
- Security headers
- Input validation

### Database Security
- Strong passwords
- Network isolation
- User permissions
- SSL encryption ready

## 📊 Monitoring & Health Checks

### Health Endpoints
```bash
# Backend health
curl http://localhost:5000/health

# Frontend health
curl http://localhost:3000/health

# Backstage health
curl http://localhost:3001
```

### Logs
```bash
# View all logs
docker-compose -f docker-compose.prod.yml logs -f

# View specific service logs
docker-compose -f docker-compose.prod.yml logs -f backend
docker-compose -f docker-compose.prod.yml logs -f frontend
docker-compose -f docker-compose.prod.yml logs -f backstage
```

## 🚀 Deployment Commands

### Start Services
```bash
cd /opt/devops-assessment
docker-compose -f docker-compose.prod.yml up -d --build
```

### Stop Services
```bash
docker-compose -f docker-compose.prod.yml down
```

### Restart Services
```bash
docker-compose -f docker-compose.prod.yml restart
```

### Check Status
```bash
docker-compose -f docker-compose.prod.yml ps
```

### View Logs
```bash
docker-compose -f docker-compose.prod.yml logs -f
```

## 🔄 CI/CD Pipeline

### GitHub Actions
- Automatic testing on push
- Production deployment on main branch
- Health checks after deployment
- Rollback capability

### Manual Deployment
```bash
# SSH to EC2
ssh ubuntu@your-ec2-ip

# Run deployment script
sudo ./scripts/deploy-production.sh
```

## 🌐 External Access Setup

### Option 1: Nginx Reverse Proxy
```bash
# Install Nginx
sudo apt install nginx

# Configure reverse proxy
sudo nano /etc/nginx/sites-available/devops-assessment

# Enable site
sudo ln -s /etc/nginx/sites-available/devops-assessment /etc/nginx/sites-enabled/
sudo systemctl restart nginx
```

### Option 2: Load Balancer
- Use AWS Application Load Balancer
- Configure target groups for each service
- Enable SSL termination

### Option 3: Direct Port Access
- Configure security groups to allow external access
- Use service ports directly
- **Note**: Less secure, not recommended for production

## 🔐 SSL/TLS Setup

### Let's Encrypt (Free)
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Generate certificate
sudo certbot --nginx -d yourdomain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### Custom Certificates
```bash
# Place certificates in /etc/nginx/ssl/
sudo mkdir -p /etc/nginx/ssl
sudo cp your-cert.pem /etc/nginx/ssl/
sudo cp your-key.pem /etc/nginx/ssl/

# Update Nginx configuration
sudo nano /etc/nginx/sites-available/devops-assessment
```

## 📈 Scaling & Performance

### Vertical Scaling
```bash
# Increase EC2 instance size
# t3.medium → t3.large → t3.xlarge
```

### Horizontal Scaling
```bash
# Use multiple EC2 instances
# Configure load balancer
# Use RDS for database
# Use ElastiCache for Redis
```

### Performance Tuning
```bash
# Increase Docker memory
sudo nano /etc/docker/daemon.json
{
  "default-shm-size": "2G"
}

# Restart Docker
sudo systemctl restart docker
```

## 🚨 Troubleshooting

### Common Issues

#### 1. Services Not Starting
```bash
# Check logs
docker-compose -f docker-compose.prod.yml logs

# Check environment variables
docker exec devops_backend env | grep DATABASE

# Check container status
docker ps -a
```

#### 2. Database Connection Issues
```bash
# Test MySQL connection
docker exec devops_mysql mysql -u devops_user -p

# Check MySQL logs
docker logs devops_mysql

# Verify environment variables
echo $DATABASE_URL
```

#### 3. Port Conflicts
```bash
# Check what's using ports
sudo netstat -tlnp | grep :5000
sudo netstat -tlnp | grep :3000

# Kill conflicting processes
sudo kill -9 <PID>
```

### Emergency Commands
```bash
# Stop everything
docker-compose -f docker-compose.prod.yml down

# Remove all containers
docker rm -f $(docker ps -aq)

# Remove all images
docker rmi -f $(docker images -aq)

# Start fresh
docker-compose -f docker-compose.prod.yml up -d --build
```

### Getting Help
1. **Check logs first**: `docker logs <container_name>`
2. **Run health checks**: Test all endpoints
3. **Check this guide**: Common solutions above
4. **Share logs**: Include error messages and logs

### Useful Commands
```bash
# Quick status
docker ps
docker-compose -f docker-compose.prod.yml ps

# Resource usage
docker stats
htop
df -h

# Network
docker network ls
docker network inspect devops-assessment_devops_network
```

## 🎉 Success Checklist

- [ ] EC2 instance launched and configured
- [ ] Setup script executed successfully
- [ ] Environment file configured
- [ ] All services deployed and running
- [ ] Health checks passing
- [ ] External access configured
- [ ] SSL certificates installed
- [ ] Monitoring configured
- [ ] Backup procedures tested

---

## 🚀 Ready to Deploy!

Your infrastructure is now production-ready with:
- **Zero errors** - All issues fixed
- **Security hardened** - Production security features
- **Monitoring ready** - Health checks and logging
- **CI/CD enabled** - GitHub Actions workflow
- **Scalable** - Easy to scale up/down

**Deploy now and enjoy your production-ready DevOps Assessment Platform!** 🎉
