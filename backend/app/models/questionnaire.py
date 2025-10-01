from app.extensions import db
from sqlalchemy.dialects.mysql import JSON
from datetime import datetime

class Module(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False, unique=True)
    questions = db.relationship('Questionnaire', backref='module_ref', lazy=True)
    # questions = db.relationship('Questionnaire', backref='module', lazy=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Questionnaire(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    question = db.Column(db.String(1024), nullable=False)
    field_type = db.Column(db.String(100), nullable=False)
    module_id = db.Column(db.Integer, db.ForeignKey('module.id'), nullable=False)
    # assessment_id = db.Column(db.Integer, db.ForeignKey('assessment.id'), nullable=False)
    sequence = db.Column(db.Integer, nullable=True)
    options = db.Column(JSON, nullable=True)
    user_answers = db.relationship('UserAnswer', backref='questions', lazy=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    module = db.relationship('Module', backref='questions_ref')

class UserAnswer(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    question_id = db.Column(db.Integer, db.ForeignKey('questionnaire.id'), nullable=False)
    project_id = db.Column(db.Integer, db.ForeignKey('project.id'), nullable=False)  # New field
    users_answer = db.Column(JSON, nullable=False)  # JSON for flexibility
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    question = db.relationship('Questionnaire', backref='question_ref')
    project = db.relationship('Project', backref='answers_ref')
    def set_answer(self, answer):
        """Ensure answers are stored correctly based on field type"""
        if self.field_type == "checkbox":  # Expecting multiple values
            if not isinstance(answer, list):
                raise ValueError("Answer must be a list for checkbox type")
        else:  # text and radio store single values
            if not isinstance(answer, str):
                raise ValueError("Answer must be a string for text or radio type")

        self.users_answer = answer
        db.session.commit()
