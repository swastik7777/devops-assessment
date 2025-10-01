from celery import Celery
import os

def make_celery():
    # Get Redis URL from environment or use default
    redis_url = os.getenv('REDIS_URL', 'redis://redis:6379/0')
    
    celery = Celery(
        'devops_assessment',
        backend=redis_url,
        broker=redis_url
    )
    
    class ContextTask(celery.Task):
        def __call__(self, *args, **kwargs):
            # Add current directory to Python path
            import sys
            import os
            current_dir = os.path.dirname(os.path.abspath(__file__))
            if current_dir not in sys.path:
                sys.path.insert(0, current_dir)
            
            try:
                from app import app
                with app.app_context():
                    return self.run(*args, **kwargs)
            except ImportError as e:
                print(f"Warning: Could not import app module: {e}")
                # If app import fails, run without context
                return self.run(*args, **kwargs)
    
    celery.Task = ContextTask
    
    # Configure Celery
    celery.conf.update(
        task_serializer='json',
        accept_content=['json'],
        result_serializer='json',
        timezone='UTC',
        enable_utc=True,
        task_track_started=True,
        task_time_limit=30 * 60,  # 30 minutes
        task_soft_time_limit=25 * 60,  # 25 minutes
        broker_connection_retry_on_startup=True,
    )
    
    return celery

# Create Celery instance
celery = make_celery() 