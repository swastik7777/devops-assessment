from flask import Blueprint, request, jsonify
from flask_jwt_extended import (
    jwt_required, get_jwt_identity)
from app.extensions import db
from app.models.questionnaire import Module, Questionnaire, UserAnswer
from app.models.project import Assessment, Project
from app.models.tenant import Tenant
from app.schemas.questionnaire import UserAnswerSchema
from datetime import datetime

questionnaire_bp = Blueprint('questionnaire', __name__)
user_answers_schema = UserAnswerSchema(many=True)

# @questionnaire.route('/modules', methods=['GET'])
# @jwt_required()
# def get_all_modules():
#     """Retrieve all modules"""
#     modules = Module.query.all()
#     return jsonify([{ "id": m.id, "name": m.name } for m in modules]), 200


@questionnaire_bp.route('/module/<int:module_id>/questions', methods=['GET'])
@jwt_required()
def get_questions_by_module(module_id):
    """Retrieve all questions for a given module"""
    questions = Questionnaire.query.filter_by(module_id=module_id).all()
    return jsonify([{ "id": q.id, "question": q.question, "field_type": q.field_type } for q in questions]), 200


@questionnaire_bp.route('/answers', methods=['POST'])
@jwt_required()
def submit_answer():
    """Submit or update answers to questions for a specific project."""
    user_id = get_jwt_identity()
    project_id = request.args.get("project_id", type=int)  # Extract project_id from query params

    if not project_id:
        return jsonify({"error": "Project ID is required"}), 400

    data = request.json  # Expecting {question_id: answer}

    # Check if project exists
    project = Project.query.get(project_id)
    if not project:
        return jsonify({"error": "Project not found."}), 404

    for question_id, answer in data.items():
        question = Questionnaire.query.get(question_id)
        if not question:
            return jsonify({"error": f"Question ID {question_id} not found."}), 404

        # Check if the user has already answered this question for this project
        existing_answer = UserAnswer.query.filter_by(
            user_id=user_id, question_id=question_id, project_id=project_id
        ).first()

        if existing_answer:
            # Update existing answer
            existing_answer.users_answer = answer
            existing_answer.updated_at = datetime.utcnow()
        else:
            # Insert new answer
            new_answer = UserAnswer(
                user_id=user_id,
                question_id=question_id,
                project_id=project_id,  # Store project ID
                users_answer=answer
            )
            db.session.add(new_answer)

    db.session.commit()

    return jsonify({"message": "Answers submitted successfully."}), 201


@questionnaire_bp.route('/user/<int:user_id>/answers', methods=['GET'])
@jwt_required()
def get_user_answers(user_id):
    """Retrieve all answers submitted by a specific user"""
    user_answers = UserAnswer.query.filter_by(user_id=user_id).all()
    user_answers = user_answers_schema.dump(user_answers)
    return jsonify(user_answers), 200

    # return jsonify([{ "question_id": ans.question_id, "users_answer": ans.users_answer } for ans in user_answers]), 200

@questionnaire_bp.route('/user/<int:user_id>/stats', methods=['GET'])
@jwt_required()
def get_user_stats(user_id):
    """Retrieve all answers submitted by a specific user"""
    # Get all modules with at least one question
    modules = Module.query.filter(Module.questions.any()).all()
    
    total_questions = 0
    total_answered = 0
    completed_modules = 0
    module_stats = []

    for module in modules:
        module_questions = Questionnaire.query.filter_by(module_id=module.id).count()
        module_answers = UserAnswer.query.filter(
            UserAnswer.user_id == user_id,
            UserAnswer.question_id.in_(
                db.session.query(Questionnaire.id).filter_by(module_id=module.id)
            )
        ).count()

        # Track overall question counts
        total_questions += module_questions
        total_answered += module_answers

        module_completion = (module_answers / module_questions * 100) if module_questions else 0
        module_stats.append({
            "module_id": module.id,
            "module_name": module.name,
            "total_questions": module_questions,
            "answered_questions": module_answers,
            "completion_percentage": round(module_completion, 2)
        })

        # Mark module as completed if all questions are answered
        if module_questions > 0 and module_answers == module_questions:
            completed_modules += 1

    # Calculate remaining modules
    remaining_modules = len(modules) - completed_modules

    # Calculate overall completion based on total questions and answered questions
    overall_completion = (total_answered / total_questions * 100) if total_questions else 0

    return jsonify({
        "total_modules": len(modules),
        "total_questions": total_questions,
        "answered_questions": total_answered,
        "completed_modules": completed_modules,
        "remaining_modules": remaining_modules,
        "overall_completion_percentage": round(overall_completion, 2),
        "module_stats": module_stats
    }), 200