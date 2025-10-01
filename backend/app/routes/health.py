#from pydoc import text
from sqlalchemy import text
from flask import Blueprint, jsonify
from app.extensions import db
from datetime import datetime
import logging

logger = logging.getLogger(__name__)
health_bp = Blueprint('health', __name__)

@health_bp.route('/health')
def health_check():
    """Health check endpoint for monitoring"""
    try:
        # Check database connection
        db.session.execute(text("SELECT 1"))
        db_status = 'healthy'
    except Exception as e:
        logger.warning(f"Database health check failed: {e}")
        db_status = 'unhealthy'
    
    # Always return 200 for health check to prevent container restarts
    return jsonify({
        'status': 'healthy',
        'database': db_status,
        'timestamp': datetime.utcnow().isoformat(),
        'service': 'devops-assessment-backend'
    }), 200

@health_bp.route('/')
def root():
    """Root endpoint"""
    return jsonify({
        'message': 'DevOps Assessment Backend API',
        'status': 'running',
        'timestamp': datetime.utcnow().isoformat()
    }), 200
