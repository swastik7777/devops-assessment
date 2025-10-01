from app.extensions import db, ma
from app.models.user import User
from marshmallow_sqlalchemy import SQLAlchemyAutoSchema

class UserSchema(SQLAlchemyAutoSchema):
    class Meta:
        model = User
        sqla_session = db.session
        load_instance = True
        exclude = ("password",)  

    id = ma.auto_field(dump_only=True)
    password = ma.auto_field(load_only=True, required=False)
    tenant_id = ma.auto_field(required=False)
