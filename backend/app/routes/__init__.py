from .health import health_bp
from .auth import auth_bp
from .project import project_bp
from .assessment import assessment_bp
from .questionnaire import questionnaire_bp
from .tenant import tenant_bp
from .user import user_bp
from .module import module_bp
from .export import export_bp

__all__ = [
    'health_bp',
    'auth_bp',
    'project_bp',
    'assessment_bp',
    'questionnaire_bp',
    'tenant_bp',
    'user_bp',
    'module_bp',
    'export_bp'
]
