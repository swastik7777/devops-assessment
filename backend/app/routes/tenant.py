from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.tenant import Tenant
from app.models.user import User
from sqlalchemy import or_

tenant_bp = Blueprint('tenant', __name__)

@tenant_bp.route('/tenant', methods=['POST'])
@jwt_required()
def create_tenant():
    """Create a new tenant (Only Admins)"""
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    if not user or not user.is_admin():
        return jsonify({"error": "Only admins can create tenants"}), 403

    data = request.json
    name = data.get('name')
    domain = data.get('domain')

    if not name:
        return jsonify({"error": "Tenant name is required"}), 400

    if Tenant.query.filter_by(name=name).first():
        return jsonify({"error": "Tenant with this name already exists"}), 409

    new_tenant = Tenant(name=name, domain=domain)
    db.session.add(new_tenant)
    db.session.commit()

    return jsonify({"message": "Tenant created successfully", "tenant_id": new_tenant.id}), 201

@tenant_bp.route('/tenant', methods=['GET'])
@jwt_required()
def get_tenants():
    """Get all tenants (Admins only)"""
    user_id = get_jwt_identity()
    user = User.query.get(user_id)

    # if not user or not user.is_admin():
    #     return jsonify({"error": "Only admins can view tenants"}), 403

    tenants = Tenant.query.filter(or_(Tenant.is_deleted == False, Tenant.is_deleted == None)).all()

    return jsonify([
        {"id": t.id, "name": t.name, "domain": t.domain} for t in tenants
    ]), 200

@tenant_bp.route('/tenant/<int:tenant_id>', methods=['GET'])
@jwt_required()
def get_tenant(tenant_id):
    """Get a specific tenant by ID"""
    tenant = Tenant.query.get(tenant_id)
    
    if not tenant:
        return jsonify({"error": "Tenant not found"}), 404

    return jsonify({"id": tenant.id, "name": tenant.name}), 200

@tenant_bp.route('/tenant/<int:tenant_id>', methods=['PUT'])
@jwt_required()
def update_tenant(tenant_id):
    """Update tenant details (Admins only)"""
    user_id = get_jwt_identity()
    user = User.query.get(user_id)

    if not user or not user.is_admin():
        return jsonify({"error": "Only admins can update tenants"}), 403

    tenant = Tenant.query.get(tenant_id)
    
    if not tenant:
        return jsonify({"error": "Tenant not found"}), 404

    data = request.json
    new_name = data.get('name')
    new_domain = data.get('domain')

    if new_name:
        if Tenant.query.filter(Tenant.name == new_name, Tenant.id != tenant_id).first():
            return jsonify({"error": "Another tenant with this name already exists"}), 409
        tenant.name = new_name

    tenant.domain = new_domain
    
    db.session.commit()
    return jsonify({"message": "Tenant updated successfully"}), 200

@tenant_bp.route('/tenant/<int:tenant_id>', methods=['DELETE'])
@jwt_required()
def delete_tenant(tenant_id):
    """Delete a tenant (Admins only)"""
    user_id = get_jwt_identity()
    user = User.query.get(user_id)

    if not user or not user.is_admin():
        return jsonify({"error": "Only admins can delete tenants"}), 403

    tenant = Tenant.query.get(tenant_id)

    if not tenant:
        return jsonify({"error": "Tenant not found"}), 404

    tenant.is_deleted = True
    # db.session.delete(tenant)
    db.session.commit()

    return jsonify({"message": "Tenant deleted successfully"}), 200
