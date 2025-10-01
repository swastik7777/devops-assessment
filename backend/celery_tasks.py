from celery_config import celery
import logging

logger = logging.getLogger(__name__)

@celery.task(bind=True, max_retries=3)
def send_reset_password_email_task(self, user_email, password):
    """Celery task to send reset password email"""
    try:
        # Add current directory to Python path
        import sys
        import os
        current_dir = os.path.dirname(os.path.abspath(__file__))
        if current_dir not in sys.path:
            sys.path.insert(0, current_dir)
        
        from app.utils.mailer import send_reset_password_email
        send_reset_password_email(user_email, password)
        logger.info(f"Reset password email sent successfully to {user_email}")
        return {"status": "success", "email": user_email}
    except Exception as exc:
        logger.error(f"Failed to send reset password email to {user_email}: {str(exc)}")
        # Retry the task up to 3 times
        raise self.retry(exc=exc, countdown=60 * (self.request.retries + 1))

@celery.task(bind=True, max_retries=3)
def send_forgot_password_email_task(self, user_email, new_password):
    """Celery task to send forgot password email"""
    try:
        # Add current directory to Python path
        import sys
        import os
        current_dir = os.path.dirname(os.path.abspath(__file__))
        if current_dir not in sys.path:
            sys.path.insert(0, current_dir)
        
        from app.utils.mailer import send_forgot_password_email
        send_forgot_password_email(user_email, new_password)
        logger.info(f"Forgot password email sent successfully to {user_email}")
        return {"status": "success", "email": user_email}
    except Exception as exc:
        logger.error(f"Failed to send forgot password email to {user_email}: {str(exc)}")
        # Retry the task up to 3 times
        raise self.retry(exc=exc, countdown=60 * (self.request.retries + 1))

@celery.task(bind=True, max_retries=3)
def notify_via_email_task(self, recipients, subject, email_template):
    """Celery task to send notification email"""
    try:
        # Add current directory to Python path
        import sys
        import os
        current_dir = os.path.dirname(os.path.abspath(__file__))
        if current_dir not in sys.path:
            sys.path.insert(0, current_dir)
        
        from app.utils.mailer import notify_via_email
        notify_via_email(recipients, subject, email_template)
        logger.info(f"Notification email sent successfully to {recipients}")
        return {"status": "success", "recipients": recipients}
    except Exception as exc:
        logger.error(f"Failed to send notification email to {recipients}: {str(exc)}")
        # Retry the task up to 3 times
        raise self.retry(exc=exc, countdown=60 * (self.request.retries + 1))

@celery.task(bind=True, max_retries=3)
def send_welcome_email_task(self, user_email, password):
    """Celery task to send welcome email with password"""
    try:
        # Add current directory to Python path
        import sys
        import os
        current_dir = os.path.dirname(os.path.abspath(__file__))
        if current_dir not in sys.path:
            sys.path.insert(0, current_dir)
        
        from app.utils.mailer import send_reset_password_email
        send_reset_password_email(user_email, password)
        logger.info(f"Welcome email sent successfully to {user_email}")
        return {"status": "success", "email": user_email}
    except Exception as exc:
        logger.error(f"Failed to send welcome email to {user_email}: {str(exc)}")
        # Retry the task up to 3 times
        raise self.retry(exc=exc, countdown=60 * (self.request.retries + 1)) 