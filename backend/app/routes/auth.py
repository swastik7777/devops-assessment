from flask import Blueprint, request, jsonify
from flask_jwt_extended import (
    create_access_token, create_refresh_token, jwt_required, get_jwt_identity, get_jwt
)
from werkzeug.security import generate_password_hash
from datetime import timedelta

from app.extensions import db
from app.models.user import User
from app.models.revoked_token import RevokedToken
from app.utils.mailer import send_reset_password_email, send_forgot_password_email, notify_via_email
from app.utils.helper import generate_random_password
from app.utils.template import reset_password_template
from app.schemas.user import UserSchema
from celery_tasks import send_welcome_email_task, send_reset_password_email_task, send_forgot_password_email_task

auth_bp = Blueprint('auth', __name__)
user_schema = UserSchema()
users_schema = UserSchema(many=True)

@jwt_required()
def create_user_with_auth():
    """Create users only if the logged-in user is an admin"""
    admin_id = get_jwt_identity()
    admin_user = User.query.get(admin_id)

    if not admin_user or not admin_user.is_admin or not admin_user.is_active or admin_user.is_deleted:
        return jsonify({"error": "Only active admins can create users"}), 403

    data = request.json
    # first_name = data.get('first_name')
    # last_name = data.get('last_name')
    # email = data.get('email')
    # is_admin = data.get("is_admin", False)
    user = user_schema.load(data)
    if not user.email:
        return jsonify({"error": "Email is required"}), 400

    # Check if user already exists
    existing_user = User.query.filter_by(email=user.email, is_deleted=False).first()
    if existing_user:
        return jsonify({"error": "User already exists"}), 400

    # Create user with random password
    password = generate_random_password()
    hashed_password = generate_password_hash(password)
    user.password = hashed_password
    user.is_active = True
    user.is_deleted = False
    # user = User(first_name=first_name, last_name=last_name, email=email, password=hashed_password, is_admin=is_admin,
    #             is_active=True, is_deleted=False)
    db.session.add(user)
    db.session.commit()

    # Send email with random password
    subject = "Welcome to Opcito's DevOps Assessment"
    html = reset_password_template.format(username=user.first_name, email=user.email, password=password, here="")
    # result = notify_via_email([user.email], subject, html)
    send_welcome_email_task.delay(user.email, password)

    # send_reset_password_email(user.email, password)

    return jsonify({"message": "User created successfully"}), 201


@auth_bp.route('/user', methods=['POST'])
def create_user():
    """Handle first admin creation separately, require JWT for others"""
    try:
        data = request.json
        user = user_schema.load(data)
        # first_name = data.get('first_name')
        # last_name = data.get('last_name')
        # email = data.get('email')
        # phone = data.get('phone')
        # tenant_id = data.get('tenant_id', 1)
        # role = data.get("role", "USER")

        if not user.email:
            return jsonify({"error": "Email is required"}), 400
        
        existing_user = User.query.filter_by(email=user.email).first()
        if existing_user and existing_user.is_deleted == False:
            return jsonify({"error": "User already exists"}), 400
        if existing_user and existing_user.is_deleted == True:
            # Permanently delete the user from database
            db.session.delete(existing_user)
            db.session.commit()

        # Check if an admin user already exists
        admin_exists = User.query.filter_by(role="ADMIN", is_deleted=False, is_active=True).first()

        # If no admin exists, allow user creation without JWT
        if not admin_exists:
            password = generate_random_password()
            hashed_password = generate_password_hash(password)
            user.password = hashed_password
            user.is_active = True
            user.is_deleted = False
            # user = User(first_name=first_name, last_name=last_name, email=email, password=hashed_password,
            #             tenant_id=tenant_id, phone=phone, role=role,
            #             is_admin=True, is_active=True, is_deleted=False)
            db.session.add(user)
            db.session.commit()

            # Send email with random password asynchronously
            send_welcome_email_task.delay(user.email, password)

            return jsonify({"message": "First admin user created successfully."}), 201

        # If an admin exists, require JWT authentication
        return create_user_with_auth()
    except Exception as error:
        return jsonify({"error": f"An error occurred {error}"}), 500


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    user = User.query.filter_by(email=email, is_deleted=False, is_active=True).first()
    print(f"USER: {user}")
    print(f"PASSWORD: {password}")
    if user:
        print(f"Check Pass: {user.check_password(password)}")
    else:
        print("User not found or inactive/deleted")

    if user and user.check_password(password):
        access_token = create_access_token(identity=user.id, expires_delta=timedelta(hours=12))  # 12 hours validity
        refresh_token = create_refresh_token(identity=user.id, expires_delta=timedelta(days=7))  # 7 days validity

        return jsonify({
            "data": {
                "first_name": user.first_name,
                "last_name": user.last_name,
                "role": "ADMIN" if user.is_admin() else "USER",
                "email": user.email,
                "phone": user.phone,
            },
            "message": "Login successful",
            "access_token": access_token,
            "refresh_token": refresh_token
        }), 200

    return jsonify({"error": "Invalid credentials or inactive/deleted user"}), 401


@auth_bp.route('/refresh', methods=['POST'])
@jwt_required(refresh=True)
def refresh():
    user_id = get_jwt_identity()
    new_access_token = create_access_token(identity=user_id)
    return jsonify({"access_token": new_access_token}), 200


# Logout Route
@auth_bp.route('/logout', methods=['POST'])
@jwt_required()
def logout():
    jti = get_jwt()["jti"]  # Get the unique token identifier
    revoked_token = RevokedToken(jti=jti)
    revoked_token.save()

    return jsonify({"message": "Successfully logged out"}), 200


@auth_bp.route('/change-password', methods=['POST'])
@jwt_required()
def change_password():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)

    if not user or not user.is_active or user.is_deleted:
        return jsonify({"error": "User not found"}), 404

    data = request.json
    old_password = data.get("old_password")
    new_password = data.get("new_password")

    # Validate old password
    if not user.check_password(old_password):
        return jsonify({"error": "Old password is incorrect"}), 401

    # Hash and update new password
    user.set_password(new_password)

    return jsonify({"message": "Password successfully updated"}), 200


@auth_bp.route('/forgot-password', methods=['POST'])
def forgot_password():
    data = request.json
    email = data.get("email")

    user = User.query.filter_by(email=email).first()
    if not user or not user.is_active or user.is_deleted:
        return jsonify({"error": "User not found"}), 404

    # Generate new password
    new_password = generate_random_password()

    # Update user's password in DB (hashed)
    user.set_password(new_password)

    # Send email with new password asynchronously
    send_forgot_password_email_task.delay(email, new_password)

    return jsonify({"message": "New password sent to your email"}), 200


@auth_bp.before_request
@jwt_required(optional=True)
def check_token():
    try:
        # Allow login & refresh without token check
        if request.endpoint in ["auth.refresh", "auth.login", "auth.users"]:
            return

        # Allow first admin creation without token check
        if request.endpoint == "auth.create_user":
            admin_exists = User.query.filter_by(is_admin=True).first()
            if not admin_exists:
                return  # Skip JWT check if no admin exists

        # Check for revoked tokens
        jti = get_jwt().get("jti")
        if jti and RevokedToken.is_blacklisted(jti):
            return jsonify({"error": "Token has been revoked"}), 401
    except Exception as error:
        return jsonify({"error": f"An error occurred: {error}"}), 500

@auth_bp.route('/users', methods=['GET'])
# @jwt_required()
def get_users():
    """Admin can update a user's details"""
    # admin_id = get_jwt_identity()
    # admin_user = User.query.get(admin_id)

    # if not admin_user or not admin_user.is_admin:
        # return jsonify({"error": "Only admins can view users"}), 403  # Forbidden
    users = User.query.filter_by(is_deleted=False).all()
    if not users:
        return jsonify({"error": "User not found"}), 404
    # users = [{"id": user.id,"name": f"{user.first_name} {user.last_name}", "email":user.email} for user in users]
    users = users_schema.dump(users)
    return jsonify({"data": users,"message": "Users fetched successfully"}), 200


@auth_bp.route('/user/<int:user_id>', methods=['PUT'])
@jwt_required()
def update_user(user_id):
    """Admin can update a user's details"""
    admin_id = get_jwt_identity()
    admin_user = User.query.get(admin_id)

    if not admin_user or not admin_user.is_admin:
        return jsonify({"error": "Only admins can update users"}), 403  # Forbidden

    user = User.query.get(user_id)
    if not user or not user.is_active or user.is_deleted:
        return jsonify({"error": "User not found"}), 404

    data = request.json
    first_name = data.get("first_name", user.first_name)
    last_name = data.get("last_name", user.last_name)
    new_email = data.get("email", user.email)
    new_password = data.get("password")
    new_is_admin = data.get("is_admin", user.is_admin)

    if new_password:
        user.password_hash = generate_password_hash(new_password)

    user.first_name = first_name
    user.last_name = last_name
    user.email = new_email
    user.is_admin = new_is_admin

    db.session.commit()
    return jsonify({"message": "User updated successfully"}), 200


@auth_bp.route('/user/<int:user_id>', methods=['DELETE'])
@jwt_required()
def delete_user(user_id):
    """Admin can soft delete a user"""
    admin_id = get_jwt_identity()
    admin_user = User.query.get(admin_id)

    if not admin_user or not admin_user.is_admin or not admin_user.is_active or admin_user.is_deleted:
        return jsonify({"error": "Only active admins can delete users"}), 403

    user = User.query.get(user_id)
    if not user or user.is_deleted:
        return jsonify({"error": "User not found or already deleted"}), 404

    user.is_deleted = True
    db.session.commit()
    return jsonify({"message": "User deleted successfully"}), 200


@auth_bp.route('/user/<int:user_id>/activate', methods=['PATCH'])
@jwt_required()
def activate_user(user_id):
    """Admin can activate or deactivate a user"""
    admin_id = get_jwt_identity()
    admin_user = User.query.get(admin_id)

    if not admin_user or not admin_user.is_admin:
        return jsonify({"error": "Only admins can activate/deactivate users"}), 403

    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404

    data = request.json
    user.is_active = data.get("is_active", user.is_active)
    db.session.commit()

    status = "activated" if user.is_active else "deactivated"
    return jsonify({"message": f"User successfully {status}."}), 200
