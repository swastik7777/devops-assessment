from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.project import Project, Assessment
from app.models.user import User

assessment_bp = Blueprint('assessment', __name__)

@assessment_bp.route('/assessment', methods=['POST'])
@jwt_required()
def create_assessment():
    """Create a new assessment"""
    user_id = get_jwt_identity()
    data = request.json
    name = data.get("name")
    project_id = data.get("project_id")

    if not name or not project_id:
        return jsonify({"error": "Assessment name and project_id are required"}), 400

    project = Project.query.filter_by(id=project_id, user_id=user_id).first()
    if not project:
        return jsonify({"error": "Project not found or unauthorized"}), 404

    new_assessment = Assessment(name=name, project_id=project_id)
    db.session.add(new_assessment)
    db.session.commit()

    return jsonify({"message": "Assessment created successfully", "assessment": {"id": new_assessment.id, "name": new_assessment.name}}), 201

@assessment_bp.route('/assessments', methods=['GET'])
@jwt_required()
def get_all_assessments():
    """Retrieve all assessments for the logged-in user's projects"""
    user_id = get_jwt_identity()
    projects = Project.query.filter_by(user_id=user_id).all()
    project_ids = [p.id for p in projects]

    assessments = Assessment.query.filter(Assessment.project_id.in_(project_ids)).all()

    return jsonify([{"id": a.id, "name": a.name, "project_id": a.project_id, "created_at": a.created_at} for a in assessments]), 200

@assessment_bp.route('/assessment/<int:assessment_id>', methods=['GET'])
@jwt_required()
def get_assessment_by_id(assessment_id):
    """Retrieve a specific assessment by ID"""
    user_id = get_jwt_identity()
    assessment = Assessment.query.join(Project).filter(
        Assessment.id == assessment_id, Project.user_id == user_id
    ).first()

    if not assessment:
        return jsonify({"error": "Assessment not found or unauthorized"}), 404

    return jsonify({"id": assessment.id, "name": assessment.name, "project_id": assessment.project_id, "created_at": assessment.created_at}), 200

@assessment_bp.route('/assessment/<int:assessment_id>', methods=['PUT'])
@jwt_required()
def update_assessment(assessment_id):
    """Update an existing assessment"""
    user_id = get_jwt_identity()
    data = request.json
    name = data.get("name")

    assessment = Assessment.query.join(Project).filter(
        Assessment.id == assessment_id, Project.user_id == user_id
    ).first()

    if not assessment:
        return jsonify({"error": "Assessment not found or unauthorized"}), 404

    if name:
        assessment.name = name

    db.session.commit()
    return jsonify({"message": "Assessment updated successfully", "assessment": {"id": assessment.id, "name": assessment.name}}), 200

@assessment_bp.route('/assessment/<int:assessment_id>', methods=['DELETE'])
@jwt_required()
def delete_assessment(assessment_id):
    """Delete an assessment"""
    user_id = get_jwt_identity()
    assessment = Assessment.query.join(Project).filter(
        Assessment.id == assessment_id, Project.user_id == user_id
    ).first()

    if not assessment:
        return jsonify({"error": "Assessment not found or unauthorized"}), 404

    db.session.delete(assessment)
    db.session.commit()

    return jsonify({"message": "Assessment deleted successfully"}), 200
