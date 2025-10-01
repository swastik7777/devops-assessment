from flask import Flask, request
from flask_cors import CORS
from flask_mail import Mail
from flask_migrate import Migrate
from app.config import Config
from app.extensions import db, mail
from app.routes.auth import auth_bp
from app.routes.questionnaire import questionnaire_bp
from app.routes.tenant import tenant_bp
from app.routes.project import project_bp
from app.routes.assessment import assessment_bp
from app.routes.module import module_bp
from app.routes.export import export_bp
from app.routes.health import health_bp
from app.routes.user import user_bp

from flask_jwt_extended import JWTManager
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
app.config.from_object(Config)

CORS(app, supports_credentials=True, resources={r"/*": {"origins": "*"}})

# Initialize extensions
db.init_app(app)
migrate = Migrate(app, db)
mail.init_app(app)
jwt = JWTManager(app)

@app.before_request
def skip_jwt_for_options():
    """Bypass JWT authentication for OPTIONS requests"""
    if request.method == "OPTIONS":
        return '', 204  # Preflight request allowed

# Initialize database tables with error handling
def init_database():
    try:
        with app.app_context():
            db.create_all()
            logger.info("Database tables created successfully")
    except Exception as e:
        logger.error(f"Failed to create database tables: {e}")
        # Don't crash the app if database is not available
        pass

# Try to initialize database
init_database()

# Register blueprints
app.register_blueprint(auth_bp)
app.register_blueprint(questionnaire_bp)
app.register_blueprint(tenant_bp)
app.register_blueprint(project_bp)
app.register_blueprint(assessment_bp)
app.register_blueprint(module_bp)
app.register_blueprint(export_bp)
app.register_blueprint(health_bp)
app.register_blueprint(user_bp)

if __name__ == '__main__':
    app.run(debug=True, host="0.0.0.0")
