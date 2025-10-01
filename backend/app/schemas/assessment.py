from app.extensions import db, ma
from app.models.project import Assessment

class AssessmentSchema(ma.SQLAlchemyAutoSchema):
    """Schema for Assessments"""
    class Meta:
        model = Assessment
        sqla_session = db.session
        load_instance = True

    id = ma.auto_field()
    name = ma.auto_field()
    description = ma.auto_field()