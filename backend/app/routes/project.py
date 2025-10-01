from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.project import Project
from app.models.user import User
from app.schemas.project import ProjectSchema

project_bp = Blueprint('project', __name__)
project_schema = ProjectSchema()
projects_schema = ProjectSchema(many=True)

@project_bp.route('/project', methods=['POST'])
@jwt_required()
def create_project():
    """Create a new project using Marshmallow Schema"""
    user_id = get_jwt_identity()
    
    data = request.get_json()
    try:
        project_data = project_schema.load(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    project_data.user_id = user_id
    if not project_data.owner_id:
        project_data.owner_id = user_id
    # project = Project(project_data)

    db.session.add(project_data)
    db.session.commit()

    return project_schema.jsonify(project_data), 201

@project_bp.route('/projects', methods=['GET'])
@jwt_required()
def get_all_projects():
    """Retrieve projects filtered by user_id (if provided). 
    - Admins see all projects in their tenant.
    - Regular users see projects they created or own.
    """
    user_id = get_jwt_identity()
    user = User.query.get(user_id)

    filter_user_id = request.args.get("user_id", type=int)

    query = Project.query.filter_by(is_deleted=False)  # Apply soft delete filter

    if user.is_admin():
        query = query.join(User, (Project.user_id == User.id) | (Project.owner_id == User.id))
        query = query.filter(User.tenant_id == user.tenant_id)

        if filter_user_id:
            query = query.filter((Project.user_id == filter_user_id) | (Project.owner_id == filter_user_id))

    else:
        query = query.filter((Project.user_id == user_id) | (Project.owner_id == user_id))

    projects = query.all()

    return jsonify(projects_schema.dump(projects)), 200

@project_bp.route('/project/<int:project_id>', methods=['GET'])
@jwt_required()
def get_project_by_id(project_id):
    """Retrieve a specific project by ID"""
    user_id = get_jwt_identity()
    user = User.query.get(user_id)

    if not user:
        return jsonify({"error": "User not found"}), 404

    if user.is_admin():
        project = Project.query.filter_by(id=project_id, is_deleted=False).first()
    else:
        project = Project.query.filter_by(id=project_id, user_id=user_id, is_deleted=False).first()

    if not project:
        return jsonify({"error": "Project not found or unauthorized"}), 404

    return jsonify(project_schema.dump(project)), 200

@project_bp.route('/project/<int:project_id>', methods=['PUT'])
@jwt_required()
def update_project(project_id):
    """Update an existing project"""
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    data = request.json

    if user.is_admin:
        project = Project.query.filter_by(id=project_id, is_deleted=False).first()
    else:
        project = Project.query.filter_by(id=project_id, user_id=user_id, is_deleted=False).first()

    if not project:
        return jsonify({"error": "Project not found or unauthorized"}), 404

    try:
        updated_project = ProjectSchema(partial=True).load(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 400

    # Update field
    for attr in data:
        if hasattr(updated_project, attr):
            setattr(project, attr, getattr(updated_project, attr))

    # try:
    #     updated_data = ProjectSchema(partial=True).load(data)
    # except Exception as e:
    #     return jsonify({"error": str(e)}), 400

    # for key, value in updated_data.items():
    #     setattr(project, key, value)

    db.session.commit()
    return jsonify(ProjectSchema().dump(project)), 200

@project_bp.route('/project/<int:project_id>', methods=['DELETE'])
@jwt_required()
def delete_project(project_id):
    """Delete a project"""
    user_id = get_jwt_identity()
    user = User.query.get(user_id)

    # Admins can delete any project, users can only delete their own
    if user.is_admin():
        project = Project.query.get(project_id)
    else:
        project = Project.query.filter_by(id=project_id, user_id=user_id).first()

    if not project:
        return jsonify({"error": "Project not found or unauthorized"}), 404

    # db.session.delete(project)
    project.is_deleted = True
    db.session.commit()
    return jsonify({"message": "Project deleted successfully"}), 200

    