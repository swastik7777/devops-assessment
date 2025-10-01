from app.extensions import db
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime
from app.models.project import Project

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    first_name = db.Column(db.String(100), nullable=False)
    last_name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    password = db.Column(db.String(256), nullable=False)
    phone = db.Column(db.String(32), nullable=True)
    role = db.Column(db.String(32), nullable=False)
    # is_admin = db.Column(db.Boolean, default=False)
    is_active = db.Column(db.Boolean, default=True)
    is_deleted = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    tenant_id = db.Column(db.Integer, db.ForeignKey('tenant.id'), nullable=True)
    answers = db.relationship('UserAnswer', backref='user', lazy=True)
    # projects_created = db.relationship('Project', foreign_keys=[Project.user_id], backref='user', lazy=True)
    # projects_owned = db.relationship('Project', foreign_keys=[Project.owner_id], backref='owner', lazy=True)
   
    def set_password(self, password):
        self.password = generate_password_hash(password)
        db.session.commit()

    def check_password(self, password):
        return check_password_hash(self.password, password)

    def is_admin(self):
        return self.role == "ADMIN"
        