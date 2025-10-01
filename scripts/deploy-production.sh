#!/bin/bash

# Production Deployment Script for DevOps Assessment Platform
# Run this script on your EC2 instance to deploy the application

set -e

echo "🚀 DevOps Assessment Platform - Production Deployment"
echo "=================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if running as root or with sudo
if [ "$EUID" -ne 0 ]; then
    echo -e "${RED}❌ Please run this script with sudo${NC}"
    exit 1
fi

# Configuration
APP_DIR="/opt/devops-assessment"
DOCKER_COMPOSE_FILE="docker-compose.prod.yml"
BACKUP_DIR="/opt/backups"
DATE=$(date +%Y%m%d_%H%M%S)

echo -e "${YELLOW}📋 Configuration:${NC}"
echo "   App Directory: $APP_DIR"
echo "   Docker Compose: $DOCKER_COMPOSE_FILE"
echo "   Backup Directory: $BACKUP_DIR"
echo ""

# Check if app directory exists
if [ ! -d "$APP_DIR" ]; then
    echo -e "${RED}❌ Application directory not found: $APP_DIR${NC}"
    echo "Please run setup-ec2.sh first"
    exit 1
fi

# Navigate to app directory
cd "$APP_DIR"

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo -e "${RED}❌ .env file not found!${NC}"
    echo "Please create .env file from env.production template"
    echo "cp env.production .env"
    echo "Then edit .env with your actual values"
    exit 1
fi

# Create backup directory
mkdir -p "$BACKUP_DIR"

# Backup current deployment
echo -e "${YELLOW}📦 Creating backup...${NC}"
if [ -f "$DOCKER_COMPOSE_FILE" ]; then
    tar -czf "$BACKUP_DIR/backup_$DATE.tar.gz" \
        --exclude='.git' \
        --exclude='node_modules' \
        --exclude='__pycache__' \
        .
    echo -e "${GREEN}✅ Backup created: backup_$DATE.tar.gz${NC}"
fi

# Pull latest code
echo -e "${YELLOW}📥 Pulling latest code...${NC}"
git pull origin main
echo -e "${GREEN}✅ Code updated${NC}"

# Test frontend build
echo -e "${YELLOW}🧪 Testing frontend build...${NC}"
cd frontend
if npm ci && npm run build; then
    echo -e "${GREEN}✅ Frontend build test passed${NC}"
    cd ..
else
    echo -e "${RED}❌ Frontend build test failed${NC}"
    exit 1
fi

# Stop existing services
echo -e "${YELLOW}🛑 Stopping existing services...${NC}"
docker-compose -f "$DOCKER_COMPOSE_FILE" down
echo -e "${GREEN}✅ Services stopped${NC}"

# Clean up Docker
echo -e "${YELLOW}🧹 Cleaning up Docker...${NC}"
docker system prune -f
echo -e "${GREEN}✅ Docker cleaned${NC}"

# Build and start services
echo -e "${YELLOW}🔨 Building and starting services...${NC}"
docker-compose -f "$DOCKER_COMPOSE_FILE" up -d --build
echo -e "${GREEN}✅ Services started${NC}"

# Wait for services to be healthy
echo -e "${YELLOW}⏳ Waiting for services to be healthy...${NC}"
sleep 60

# Check service status
echo -e "${YELLOW}📊 Checking service status...${NC}"
docker-compose -f "$DOCKER_COMPOSE_FILE" ps

# Check service health
echo -e "${YELLOW}🏥 Checking service health...${NC}"
sleep 30

# Test endpoints
echo -e "${YELLOW}🧪 Testing endpoints...${NC}"

# Test backend
if curl -f http://localhost:5000/health > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Backend health check passed${NC}"
else
    echo -e "${RED}❌ Backend health check failed${NC}"
fi

# Test frontend
if curl -f http://localhost:3000/health > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Frontend health check passed${NC}"
else
    echo -e "${RED}❌ Frontend health check failed${NC}"
fi

# Test Backstage
if curl -f http://localhost:3001 > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Backstage health check passed${NC}"
else
    echo -e "${RED}❌ Backstage health check failed${NC}"
fi

# Show logs
echo -e "${YELLOW}📋 Recent logs:${NC}"
docker-compose -f "$DOCKER_COMPOSE_FILE" logs --tail=20

# Final status
echo ""
echo -e "${GREEN}🎉 Deployment completed successfully!${NC}"
echo ""
echo "🌐 Services are now available at:"
echo "   Frontend: http://$(curl -s ifconfig.me):3000"
echo "   Backend:  http://$(curl -s ifconfig.me):5000"
echo "   Backstage: http://$(curl -s ifconfig.me):3001"
echo ""
echo "📋 Useful commands:"
echo "   View logs: docker-compose -f $DOCKER_COMPOSE_FILE logs -f"
echo "   Check status: docker-compose -f $DOCKER_COMPOSE_FILE ps"
echo "   Restart services: docker-compose -f $DOCKER_COMPOSE_FILE restart"
echo "   Stop services: docker-compose -f $DOCKER_COMPOSE_FILE down"
echo ""
echo "🔒 Security:"
echo "   - All services are bound to localhost only"
echo "   - Use Nginx reverse proxy for external access"
echo "   - Configure SSL certificates for production use"
