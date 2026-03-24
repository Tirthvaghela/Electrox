from flask import Blueprint, request, jsonify
from models.organization import Organization
from models.invitation import Invitation
from utils.email_sender import send_organization_invitation
from utils.audit_logger import log_activity, ACTION_ORGANIZATION_CREATED, ACTION_INVITATION_SENT

organization_bp = Blueprint("organization", __name__)
org_model = Organization()
invitation_model = Invitation()

@organization_bp.route("/create", methods=["POST"])
def create_organization():
    """Create a new organization and send invitation to organizer"""
    data = request.json
    
    name = data.get("name")
    org_type = data.get("type", "company")
    organizer_name = data.get("organizer_name")
    organizer_email = data.get("organizer_email")
    created_by = data.get("created_by", "admin@electrox.com")
    
    if not all([name, organizer_name, organizer_email]):
        return jsonify({"message": "All fields are required"}), 400
    
    try:
        # Create organization
        org_id = org_model.create_organization(name, org_type, created_by)
        
        # Create invitation
        invitation_data = invitation_model.create_invitation(
            org_id, 
            organizer_email,
            organizer_name
        )
        
        # Send invitation email
        send_organization_invitation(
            to_email=organizer_email,
            organizer_name=organizer_name,
            organization_name=name,
            token=invitation_data["token"]
        )
        
        # Log organization creation
        log_activity(
            user_email=created_by,
            action=ACTION_ORGANIZATION_CREATED,
            details={
                "organization_id": org_id,
                "organization_name": name,
                "organization_type": org_type,
                "organizer_email": organizer_email
            },
            ip_address=request.remote_addr
        )
        
        # Log invitation sent
        log_activity(
            user_email=created_by,
            action=ACTION_INVITATION_SENT,
            details={
                "organization_id": org_id,
                "organizer_email": organizer_email,
                "organizer_name": organizer_name
            },
            ip_address=request.remote_addr
        )
        
        return jsonify({
            "message": "Organization created and invitation sent",
            "organization_id": org_id,
            "invitation_token": invitation_data["token"]
        }), 201
    
    except Exception as e:
        return jsonify({"message": f"Error creating organization: {str(e)}"}), 500

@organization_bp.route("/all", methods=["GET"])
def get_all_organizations():
    """Get all organizations (admin only)"""
    try:
        organizations = org_model.get_all_organizations()
        
        # Add stats for each organization
        for org in organizations:
            org["stats"] = org_model.get_organization_stats(org["_id"])
        
        return jsonify({"organizations": organizations}), 200
    except Exception as e:
        return jsonify({"message": f"Error fetching organizations: {str(e)}"}), 500

@organization_bp.route("/<org_id>", methods=["GET"])
def get_organization(org_id):
    """Get organization details"""
    try:
        org = org_model.get_organization(org_id)
        if not org:
            return jsonify({"message": "Organization not found"}), 404
        
        org["stats"] = org_model.get_organization_stats(org_id)
        return jsonify({"organization": org}), 200
    except Exception as e:
        return jsonify({"message": f"Error fetching organization: {str(e)}"}), 500

@organization_bp.route("/<org_id>", methods=["PUT"])
def update_organization(org_id):
    """Update organization details"""
    data = request.json
    
    try:
        update_data = {}
        if "name" in data:
            update_data["name"] = data["name"]
        if "type" in data:
            update_data["type"] = data["type"]
        if "status" in data:
            update_data["status"] = data["status"]
        
        success = org_model.update_organization(org_id, update_data)
        
        if success:
            return jsonify({"message": "Organization updated successfully"}), 200
        else:
            return jsonify({"message": "Organization not found"}), 404
    
    except Exception as e:
        return jsonify({"message": f"Error updating organization: {str(e)}"}), 500

@organization_bp.route("/<org_id>", methods=["DELETE"])
def delete_organization(org_id):
    """Delete organization"""
    try:
        success = org_model.delete_organization(org_id)
        
        if success:
            return jsonify({"message": "Organization deleted successfully"}), 200
        else:
            return jsonify({"message": "Organization not found"}), 404
    
    except Exception as e:
        return jsonify({"message": f"Error deleting organization: {str(e)}"}), 500

@organization_bp.route("/invitation/verify", methods=["POST"])
def verify_invitation():
    """Verify invitation token"""
    data = request.json
    token = data.get("token")
    
    if not token:
        return jsonify({"message": "Token is required"}), 400
    
    try:
        result = invitation_model.verify_invitation(token)
        
        if result["valid"]:
            # Get organization details
            org = org_model.get_organization(result["invitation"]["organization_id"])
            result["invitation"]["organization"] = org
            
        return jsonify(result), 200 if result["valid"] else 400
    
    except Exception as e:
        return jsonify({"message": f"Error verifying invitation: {str(e)}"}), 500

@organization_bp.route("/invitation/pending", methods=["GET"])
def get_pending_invitations():
    """Get all pending invitations"""
    try:
        invitations = invitation_model.get_pending_invitations()
        
        # Add organization details
        for inv in invitations:
            org = org_model.get_organization(inv["organization_id"])
            inv["organization"] = org
        
        return jsonify({"invitations": invitations}), 200
    except Exception as e:
        return jsonify({"message": f"Error fetching invitations: {str(e)}"}), 500
