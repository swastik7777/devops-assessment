from app.extensions import db, ma
from app.models.project import Project
from app.schemas.user import UserSchema
from app.schemas.assessment import AssessmentSchema
from marshmallow import fields

class ProjectSchema(ma.SQLAlchemyAutoSchema):
    """Schema for Project"""
    class Meta:
        model = Project
        sqla_session = db.session
        load_instance = True

    id = ma.auto_field(dump_only=True)
    created_at = ma.auto_field(dump_only=True)
    updated_at = ma.auto_field(dump_only=True)

    # Explicitly add owner_id and user_id
    owner_id = ma.auto_field()
    # user_id = ma.auto_field()

    # Nested relationships
    owner = fields.Nested(UserSchema, only=("id", "first_name", "last_name", "email"))
    creator = fields.Nested(UserSchema, only=("id", "first_name", "last_name", "email"))
    assessments = fields.Nested(AssessmentSchema, many=True)
