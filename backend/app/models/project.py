from app.extensions import db
from sqlalchemy.dialects.mysql import JSON
from datetime import datetime
from sqlalchemy import Enum
from app.models.questionnaire import Module

class Project(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    description = db.Column(db.String(255), nullable=True)
    is_deleted = db.Column(db.Boolean, default=False)

    # status = db.Column(Enum("Active", "Completed", "On Hold", "Cancelled", name="project_status"), default="Active")
    # start_date = db.Column(db.DateTime, default=datetime.utcnow)
    # end_date = db.Column(db.DateTime, nullable=True)
    
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    owner_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    assessments = db.relationship('Assessment', backref='project_ref', lazy=True)
    user = db.relationship('User', foreign_keys=[user_id], backref='projects_created')
    owner = db.relationship('User', foreign_keys=[owner_id], backref='projects_owned')

class Assessment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    project_id = db.Column(db.Integer, db.ForeignKey('project.id'), nullable=False)
    name = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    is_active = db.Column(db.Boolean, default=True)

    project = db.relationship('Project', backref='assessments_ref')
    modules = db.relationship('Module', secondary='assessment_module', backref='assessments')
    # questions = db.relationship('Questionnaire', backref='assessment', lazy=True)


class AssessmentModule(db.Model):
    """Mapping table to link Assessments and Modules"""
    id = db.Column(db.Integer, primary_key=True)
    assessment_id = db.Column(db.Integer, db.ForeignKey('assessment.id'), nullable=False)
    module_id = db.Column(db.Integer, db.ForeignKey('module.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
