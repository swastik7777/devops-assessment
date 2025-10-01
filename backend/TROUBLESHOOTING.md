# 🔧 Backend Troubleshooting Guide

## 🚨 Common Issues and Solutions

### Issue 1: "No module named 'flask'" Error

**Problem**: Python can't find Flask or other required packages.

**Solutions**:
```bash
# Option 1: Install requirements locally
cd backend
pip install -r requirements.txt

# Option 2: Use virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Option 3: Use Docker (recommended)
docker-compose -f docker-compose.debug.yml up --build
```

### Issue 2: Backend Container Stops Automatically

**Problem**: Backend container starts but immediately stops.

**Solutions**:
```bash
# Check container logs
docker logs devops_backend

# Check if all dependencies are running
docker-compose -f docker-compose.prod.yml ps

# Test with debug configuration
docker-compose -f docker-compose.debug.yml up --build
```

### Issue 3: Database Connection Failed

**Problem**: Backend can't connect to MySQL.

**Solutions**:
```bash
# Check if MySQL is running
docker exec devops_mysql mysqladmin ping -h localhost

# Check MySQL logs
docker logs devops_mysql

# Verify environment variables
docker exec devops_backend env | grep DATABASE

# Test database connection manually
docker exec -it devops_mysql mysql -u devops_user -p devops_assessment
```

### Issue 4: Redis Connection Failed

**Problem**: Backend can't connect to Redis.

**Solutions**:
```bash
# Check if Redis is running
docker exec devops_redis redis-cli ping

# Check Redis logs
docker logs devops_redis

# Verify Redis URL
docker exec devops_backend env | grep REDIS
```

## 🧪 Testing Steps

### Step 1: Test Local Environment
```bash
cd backend
python test_local.py
```

### Step 2: Test with Docker Debug
```bash
# Start debug environment
docker-compose -f docker-compose.debug.yml up --build

# Check logs
docker-compose -f docker-compose.debug.yml logs -f backend
```

### Step 3: Test Production Environment
```bash
# Start production environment
docker-compose -f docker-compose.prod.yml up -d --build

# Check logs
docker-compose -f docker-compose.prod.yml logs -f backend
```

## 🔍 Debug Commands

### Check Container Status
```bash
# All containers
docker ps -a

# Specific service
docker-compose -f docker-compose.prod.yml ps backend
```

### Check Logs
```bash
# Backend logs
docker logs devops_backend

# Follow logs in real-time
docker logs -f devops_backend

# Last 100 lines
docker logs --tail 100 devops_backend
```

### Check Environment Variables
```bash
# All environment variables
docker exec devops_backend env

# Specific variables
docker exec devops_backend env | grep -E "(DATABASE|REDIS|SECRET)"
```

### Check Network Connectivity
```bash
# Test backend health
curl http://localhost:5000/health

# Test from inside container
docker exec devops_backend curl -f http://localhost:5000/health
```

## 🐛 Common Error Messages

### Import Errors
```
ModuleNotFoundError: No module named 'flask'
```
**Solution**: Install requirements or use Docker

### Database Errors
```
OperationalError: (2003, "Can't connect to MySQL server")
```
**Solution**: Check MySQL container status and environment variables

### Permission Errors
```
PermissionError: [Errno 13] Permission denied
```
**Solution**: Check file permissions and user ownership

### Port Errors
```
Address already in use
```
**Solution**: Check if port 5000 is already in use by another service

## 🚀 Quick Fixes

### Fix 1: Rebuild Everything
```bash
# Stop all containers
docker-compose -f docker-compose.prod.yml down

# Remove all images
docker system prune -a

# Rebuild and start
docker-compose -f docker-compose.prod.yml up -d --build
```

### Fix 2: Reset Database
```bash
# Stop containers
docker-compose -f docker-compose.prod.yml down

# Remove volumes
docker volume rm devops-assessment_mysql_data

# Start fresh
docker-compose -f docker-compose.prod.yml up -d --build
```

### Fix 3: Check File Permissions
```bash
# Fix ownership
sudo chown -R $USER:$USER backend/

# Fix permissions
chmod -R 755 backend/
```

## 📞 Getting Help

If you're still having issues:

1. **Check logs first**: `docker logs devops_backend`
2. **Run local test**: `python test_local.py`
3. **Use debug mode**: `docker-compose -f docker-compose.debug.yml up --build`
4. **Check this guide** for common solutions
5. **Share error logs** with the team

## 🔗 Useful Resources

- [Docker Documentation](https://docs.docker.com/)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [MySQL Docker Image](https://hub.docker.com/_/mysql)
- [Redis Docker Image](https://hub.docker.com/_/redis)
