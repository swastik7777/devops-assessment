# from flask_marshmallow import Marshmallow
from marshmallow import fields, post_dump, Schema
from marshmallow_sqlalchemy import SQLAlchemyAutoSchema
from app.models.questionnaire import UserAnswer, Questionnaire, Module
from app.extensions import db, ma

# ma = Marshmallow()

# class QuestionnaireSchema(SQLAlchemyAutoSchema):
#     """Schema for Questionnaire (used in UserAnswerSchema)"""
#     class Meta:
#         model = Questionnaire
#         sqla_session = db.session
#         load_instance = True

#     id = ma.auto_field()
#     question = ma.auto_field()
#     field_type = ma.auto_field()

# class UserAnswerSchema(SQLAlchemyAutoSchema):
#     """Schema for UserAnswer"""
#     class Meta:
#         model = UserAnswer
#         sqla_session = db.session
#         load_instance = True

#     id = ma.auto_field()
#     user_id = ma.auto_field()
#     question_id = ma.auto_field()
#     users_answer = fields.Raw()
#     created_at = ma.auto_field()
#     updated_at = ma.auto_field()

#     # Nested relationship
#     question = fields.Nested(QuestionnaireSchema, only=("id", "question", "field_type"))

class UserAnswerSchema(ma.SQLAlchemyAutoSchema):
    class Meta:
        model = UserAnswer

class QuestionnaireSchema(ma.SQLAlchemyAutoSchema):
    user_answer = fields.Method("get_user_answer")  # Custom method to fetch user answer

    class Meta:
        model = Questionnaire
        include_fk = True  # Include foreign keys

    def get_user_answer(self, obj):
        # Get context from the schema instance
        context = getattr(self, '_context', {})
        user_id = context.get("user_id")
        project_id = context.get("project_id")
        answer = UserAnswer.query.filter_by(user_id=user_id, question_id=obj.id, project_id=project_id).first()
        return answer.users_answer if answer else None  # Return answer or None

class ModuleSchema(ma.SQLAlchemyAutoSchema):
    questions = fields.Nested(QuestionnaireSchema, many=True)
    total_questions = fields.Method("get_total_questions")
    answered_count = fields.Method("get_answered_count")

    class Meta:
        model = Module
        include_fk = True

    def get_total_questions(self, obj):
        return len(obj.questions)

    def get_answered_count(self, obj):
        context = getattr(self, '_context', {})
        user_id = context.get("user_id")
        project_id = context.get("project_id")
        return (
            UserAnswer.query
            .filter(UserAnswer.user_id == user_id, 
                    UserAnswer.question_id.in_([q.id for q in obj.questions]),
                    UserAnswer.project_id == project_id)
            .count()
        )
    
    @post_dump
    def remove_questions_if_not_requested(self, data, many, **kwargs):
        """Remove questions if 'include_questions' is False"""
        context = getattr(self, '_context', {})
        if not context.get("include_questions", False):
            data.pop("questions", None)
        return data
    
    def dump(self, obj, many=None, **kwargs):
        """Override dump to pass context to nested schemas"""
        context = kwargs.get('context', {})
        
        # Set context on this schema
        self._context = context
        
        # Set context on nested questionnaire schema
        if hasattr(self, 'fields') and 'questions' in self.fields:
            questions_field = self.fields['questions']
            if hasattr(questions_field, 'schema'):
                questions_field.schema._context = context
        
        # Remove context from kwargs before calling parent
        kwargs.pop('context', None)
        return super().dump(obj, many=many, **kwargs)
