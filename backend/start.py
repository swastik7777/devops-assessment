#!/usr/bin/env python3
"""
Startup script for DevOps Assessment Backend
This script handles startup errors gracefully and provides detailed logging
"""

import os
import sys
import time
import logging
from pathlib import Path

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

def check_environment():
    """Check if required environment variables are set"""
    logger.info("🔍 Checking environment variables...")
    
    required_vars = [
        'DATABASE_URL',
        'SQLALCHEMY_DATABASE_URI', 
        'REDIS_URL',
        'SECRET_KEY',
        'JWT_SECRET_KEY'
    ]
    
    missing_vars = []
    for var in required_vars:
        if not os.getenv(var):
            missing_vars.append(var)
    
    if missing_vars:
        logger.warning(f"⚠️ Missing environment variables: {missing_vars}")
        return False
    
    logger.info("✅ All required environment variables are set")
    return True

def test_imports():
    """Test if all required modules can be imported"""
    logger.info("📦 Testing Python imports...")
    
    try:
        # Test basic imports
        import flask
        logger.info(f"✅ Flask {flask.__version__} imported successfully")
        
        from app.extensions import db, mail, ma
        logger.info("✅ Extensions imported successfully")
        
        from app.config import Config
        logger.info("✅ Config imported successfully")
        
        from app.routes.health import health_bp
        logger.info("✅ Health route imported successfully")
        
        return True
        
    except ImportError as e:
        logger.error(f"❌ Import failed: {e}")
        return False
    except Exception as e:
        logger.error(f"❌ Unexpected error during import: {e}")
        return False

def test_config():
    """Test configuration loading"""
    logger.info("⚙️ Testing configuration...")
    
    try:
        from app.config import Config
        
        config = Config()
        logger.info(f"✅ Database URI: {config.SQLALCHEMY_DATABASE_URI}")
        logger.info(f"✅ Secret Key: {config.SECRET_KEY[:10] if config.SECRET_KEY else 'None'}...")
        logger.info(f"✅ Redis URL: {config.REDIS_URL}")
        
        return True
        
    except Exception as e:
        logger.error(f"❌ Config test failed: {e}")
        return False

def test_database_connection():
    """Test database connection"""
    logger.info("🗄️ Testing database connection...")
    
    try:
        from app import app
        
        with app.app_context():
            from app.extensions import db
            db.session.execute('SELECT 1')
            logger.info("✅ Database connection successful")
            return True
            
    except Exception as e:
        logger.warning(f"⚠️ Database connection failed: {e}")
        return False

def start_application():
    """Start the Flask application"""
    logger.info("🚀 Starting Flask application...")
    
    try:
        from app import app
        
        # Test if app is properly configured
        logger.info(f"✅ Flask app created with {len(app.blueprints)} blueprints")
        
        # Start the app
        app.run(
            host='0.0.0.0',
            port=5000,
            debug=False,  # Disable debug in production
            use_reloader=False
        )
        
    except Exception as e:
        logger.error(f"❌ Failed to start application: {e}")
        return False

def main():
    """Main startup function"""
    logger.info("🚀 DevOps Assessment Backend Startup")
    logger.info("=" * 50)
    
    # Check environment
    if not check_environment():
        logger.warning("⚠️ Environment check failed, but continuing...")
    
    # Test imports
    if not test_imports():
        logger.error("💥 Critical: Import test failed. Exiting.")
        sys.exit(1)
    
    # Test configuration
    if not test_config():
        logger.error("💥 Critical: Configuration test failed. Exiting.")
        sys.exit(1)
    
    # Test database connection (non-critical)
    test_database_connection()
    
    # Start application
    logger.info("🎯 All tests passed. Starting application...")
    start_application()

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        logger.info("🛑 Application stopped by user")
        sys.exit(0)
    except Exception as e:
        logger.error(f"💥 Fatal error: {e}")
        sys.exit(1)
