from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.security import generate_password_hash

from app.extensions import db
from app.models.user import User
from app.schemas.user import UserSchema

user_bp = Blueprint('user', __name__)
user_schema = UserSchema()
users_schema = UserSchema(many=True)

@user_bp.route('/users', methods=['GET'])
def get_users():
    """Get all users"""
    users = User.query.filter_by(is_deleted=False).all()
    users_data = users_schema.dump(users)
    return jsonify({"data": users_data, "message": "Users fetched successfully"}), 200

@user_bp.route('/users/<int:user_id>', methods=['GET'])
def get_user(user_id):
    """Get a specific user"""
    user = User.query.filter_by(id=user_id, is_deleted=False).first()
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    user_data = user_schema.dump(user)
    return jsonify({"data": user_data, "message": "User fetched successfully"}), 200
