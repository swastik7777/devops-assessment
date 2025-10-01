# 🚀 DevOps Assessment Application

A comprehensive DevOps assessment platform built with Flask backend and React frontend.

## 🏗️ Architecture

- **Backend**: Flask API with SQLAlchemy ORM
- **Frontend**: React with Vite build system
- **Database**: MySQL 8.0
- **Cache**: Redis for Celery tasks
- **Containerization**: Docker with Docker Compose
- **CI/CD**: GitHub Actions with direct EC2 deployment

## 📁 Project Structure

```
devops-assessment-dev/
├── backend/                 # Flask API backend
│   ├── app/                # Application code
│   ├── Dockerfile          # Backend container
│   └── requirements.txt    # Python dependencies
├── frontend/               # React frontend
│   ├── src/                # Source code
│   └── Dockerfile          # Frontend container
├── docker-compose.yml      # Development environment
├── docker-compose.prod.yml # Production environment
├── .github/workflows/      # GitHub Actions CI/CD
├── scripts/                # Deployment scripts
└── nginx/                  # Nginx configuration
```

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose
- Python 3.11+
- Node.js 18+
- MySQL 8.0
- Redis

### Development Setup

1. **Clone repository**
   ```bash
   git clone https://github.com/yourusername/devops-assessment-dev.git
   cd devops-assessment-dev
   ```

2. **Start development environment**
   ```bash
   docker-compose up -d
   ```

3. **Access application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - Database: localhost:3306

### Production Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed production deployment instructions.

## 🔧 Configuration

### Environment Variables

Copy `env.example` to `.env` and configure:

```bash
# Database
MYSQL_ROOT_PASSWORD=your_password
MYSQL_DATABASE=devops_assessment
MYSQL_USER=devops_user
MYSQL_PASSWORD=your_password

# Application
SECRET_KEY=your_secret_key
JWT_SECRET_KEY=your_jwt_secret

# Redis
REDIS_URL=redis://redis:6379/0
```

## 📊 API Endpoints

- `GET /health` - Health check
- `POST /api/auth/login` - User authentication
- `GET /api/projects` - List projects
- `GET /api/assessments` - List assessments
- `POST /api/assessments` - Create assessment

## 🐳 Docker Commands

### Development
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild images
docker-compose build --no-cache
```

### Production
```bash
# Start production services
docker-compose -f docker-compose.prod.yml up -d --build

# View production logs
docker-compose -f docker-compose.prod.yml logs -f

# Update services
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml up -d --build
```

## 🔄 CI/CD Pipeline

The GitHub Actions workflow automatically:

1. **Build & Test**: Runs tests on Python and Node.js code
2. **Deploy to EC2**: Directly deploys to production EC2 instance
3. **Build Images**: Creates Docker images on EC2
4. **Health Check**: Verifies deployment success

### Manual Deployment

```bash
# SSH to EC2
ssh -i your-key.pem ubuntu@your-ec2-ip

# Navigate to app directory
cd /opt/devops-assessment

# Pull latest code
git pull origin main

# Update services
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml up -d --build
```

## 📈 Monitoring

### Health Checks
- Application: `/health`
- Backend API: `/api/health`
- Database: Container health checks

### Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

## 🔒 Security Features

- JWT authentication
- Rate limiting
- HTTPS enforcement
- Security headers
- Non-root containers
- Environment variable secrets

## 🚨 Troubleshooting

### Common Issues

1. **Port conflicts**
   ```bash
   sudo netstat -tlnp | grep :80
   ```

2. **Permission issues**
   ```bash
   sudo chown -R ubuntu:ubuntu /opt/devops-assessment
   ```

3. **Service won't start**
   ```bash
   docker-compose logs -f
   ```

### Emergency Rollback
```bash
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml up -d --build
```

## 📚 Documentation

- [Deployment Guide](./DEPLOYMENT.md) - Production deployment
- [API Documentation](./backend/README.md) - Backend API docs
- [Frontend Guide](./frontend/README.md) - Frontend development

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

**⚠️ Production Notes:**
- Always test in staging first
- Keep regular backups
- Monitor application performance
- Update dependencies regularly
- Use strong passwords and secrets


EMAIL = "admin@gmail.com"
PLAINTEXT = "Admin#1234" 