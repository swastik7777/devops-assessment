from flask_sqlalchemy import SQLAlchemy
from flask_mail import Mail
from flask_marshmallow import Marshmallow

db = SQLAlchemy()
mail = Mail()
ma = Marshmallow()

