"""
Election Template Routes
"""

from flask import Blueprint, request, jsonify
from models.election_template import ElectionTemplate
from models.user import User

templates_bp = Blueprint("templates", __name__)
template_model = ElectionTemplate()
user_model = User()

@templates_bp.route("/create", methods=["POST"])
def create_template():
    """Create election template from existing election or scratch"""
    data = request.json or {}
    
    name = data.get("name")
    description = data.get("description")
    organizer_email = data.get("organizer_email")
    template_data = data.get("template_data")
    
    if not all([name, organizer_email, template_data]):
        return jsonify({"message": "Name, organizer email, and template data required"}), 400
    
    try:
        # Get organization_id
        organizer = user_model.find_by_email(organizer_email)
        organization_id = organizer.get("organization_id") if organizer else None
        
        template_id = template_model.create_template(
            name=name,
            description=description or "",
            organizer_email=organizer_email,
            template_data=template_data,
            organization_id=organization_id
        )
        
        return jsonify({
            "message": "Template created successfully",
            "template_id": template_id
        }), 201
    
    except Exception as e:
        return jsonify({"message": f"Error creating template: {str(e)}"}), 500


@templates_bp.route("/my-templates", methods=["GET"])
def get_my_templates():
    """Get all templates for logged-in organizer"""
    organizer_email = request.args.get("email")
    
    if not organizer_email:
        return jsonify({"message": "Email required"}), 400
    
    try:
        organizer = user_model.find_by_email(organizer_email)
        organization_id = organizer.get("organization_id") if organizer else None
        
        templates = template_model.get_templates_by_organizer(organizer_email, organization_id)
        
        return jsonify({"templates": templates}), 200
    
    except Exception as e:
        return jsonify({"message": f"Error fetching templates: {str(e)}"}), 500


@templates_bp.route("/<template_id>", methods=["GET"])
def get_template(template_id):
    """Get specific template"""
    try:
        template = template_model.get_template(template_id)
        
        if not template:
            return jsonify({"message": "Template not found"}), 404
        
        template["_id"] = str(template["_id"])
        return jsonify({"template": template}), 200
    
    except Exception as e:
        return jsonify({"message": f"Error fetching template: {str(e)}"}), 500


@templates_bp.route("/update/<template_id>", methods=["PUT"])
def update_template(template_id):
    """Update template"""
    data = request.json or {}
    
    try:
        update_data = {}
        if "name" in data:
            update_data["name"] = data["name"]
        if "description" in data:
            update_data["description"] = data["description"]
        if "template_data" in data:
            update_data["template_data"] = data["template_data"]
        
        template_model.update_template(template_id, update_data)
        
        return jsonify({"message": "Template updated successfully"}), 200
    
    except Exception as e:
        return jsonify({"message": f"Error updating template: {str(e)}"}), 500


@templates_bp.route("/delete/<template_id>", methods=["DELETE"])
def delete_template(template_id):
    """Delete template"""
    try:
        result = template_model.delete_template(template_id)
        
        if result.deleted_count > 0:
            return jsonify({"message": "Template deleted successfully"}), 200
        else:
            return jsonify({"message": "Template not found"}), 404
    
    except Exception as e:
        return jsonify({"message": f"Error deleting template: {str(e)}"}), 500


@templates_bp.route("/use/<template_id>", methods=["POST"])
def use_template(template_id):
    """Use template to create new election (returns template data)"""
    try:
        template = template_model.get_template(template_id)
        
        if not template:
            return jsonify({"message": "Template not found"}), 404
        
        # Increment usage count
        template_model.increment_usage(template_id)
        
        # Return template data for creating election
        return jsonify({
            "template_data": template["template_data"],
            "template_name": template["name"]
        }), 200
    
    except Exception as e:
        return jsonify({"message": f"Error using template: {str(e)}"}), 500
