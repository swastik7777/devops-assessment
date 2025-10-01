from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.questionnaire import Module
from app.schemas.questionnaire import ModuleSchema, QuestionnaireSchema
module_bp = Blueprint('module', __name__)

@module_bp.route('/module', methods=['POST'])
@jwt_required()
def create_module():
    """Create a new module"""
    data = request.json
    name = data.get("name")

    if not name:
        return jsonify({"error": "Module name is required"}), 400

    if Module.query.filter_by(name=name).first():
        return jsonify({"error": "Module name already exists"}), 409

    new_module = Module(name=name)
    db.session.add(new_module)
    db.session.commit()

    return jsonify({"message": "Module created successfully", "module": {"id": new_module.id, "name": new_module.name}}), 201

@module_bp.route('/modules', methods=['GET'])
@jwt_required()
def get_all_modules():
    """Retrieve modules with optional filters for project_id and module_id"""
    user_id = get_jwt_identity()
    
    # Filters from query params
    project_id = request.args.get("project_id", type=int)
    module_id = request.args.get("module_id", type=int)

    query = Module.query
    if module_id:
        query = query.filter(Module.id == module_id)
    
    modules = query.all()

    # Determine whether to include questions based on module_id presence
    include_questions = bool(module_id)
    
    schema = ModuleSchema(many=True)
    
    # Pass context through the dump method
    context = {
        "user_id": user_id,
        "project_id": project_id,
        "include_questions": include_questions
    }
    
    return jsonify(schema.dump(modules, context=context)), 200

@module_bp.route('/module/<int:module_id>', methods=['GET'])
@jwt_required()
def get_module_by_id(module_id):
    """Retrieve a specific module by ID with its questions"""
    module = Module.query.get(module_id)

    if not module:
        return jsonify({"error": "Module not found"}), 404

    return jsonify({
        "id": module.id,
        "name": module.name,
        "created_at": module.created_at,
        "updated_at": module.updated_at,
        "questions": [
            {
                "id": q.id,
                "question": q.question,
                "field_type": q.field_type,
                "sequence": q.sequence,
                "options": q.options
            }
            for q in module.questions
        ]
    }), 200

@module_bp.route('/module/<int:module_id>', methods=['PUT'])
@jwt_required()
def update_module(module_id):
    """Update an existing module"""
    module = Module.query.get(module_id)
    
    if not module:
        return jsonify({"error": "Module not found"}), 404
    
    data = request.json
    name = data.get("name")

    module = Module.query.get(module_id)

    if not module:
        return jsonify({"error": "Module not found"}), 404

    if name:
        module.name = name

    db.session.commit()
    
    return jsonify({"message": "Module updated successfully", "module": {"id": module.id, "name": module.name}}), 200

@module_bp.route('/module/<int:module_id>', methods=['DELETE'])
@jwt_required()
def delete_module(module_id):
    """Delete a module"""
    module = Module.query.get(module_id)

    if not module:
        return jsonify({"error": "Module not found"}), 404

    db.session.delete(module)
    db.session.commit()

    return jsonify({"message": "Module deleted successfully"}), 200
