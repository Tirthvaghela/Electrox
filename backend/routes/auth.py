from flask import Blueprint, request, jsonify
from config.db import db
from models.user import User
from models.invitation import Invitation
from utils.audit_logger import log_activity, ACTION_LOGIN, ACTION_ACCOUNT_SETUP
import bcrypt

auth_bp = Blueprint("auth", __name__)
user_model = User()
invitation_model = Invitation()

@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.json or {}

    email = data.get("email")
    password = data.get("password")

    print("LOGIN HIT")  # Debug log
    print("DATA:", data)  # Debug log

    if not email or not password:
        return jsonify({"message": "Email and password required"}), 400

    # Find ALL users with this email (there might be multiple with different roles)
    potential_users = []
    
    # Check main users collection
    users_in_main = list(db.users.find({"email": email}))
    potential_users.extend(users_in_main)
    
    # Check role-specific collections for backward compatibility
    collections_to_check = ['admins', 'organizers', 'candidates', 'voters']
    for collection_name in collections_to_check:
        collection = getattr(db, collection_name)
        users_in_collection = list(collection.find({"email": email}))
        potential_users.extend(users_in_collection)
    
    if not potential_users:
        return jsonify({"message": "Invalid credentials"}), 401

    # Try password against ALL users with this email
    authenticated_user = None
    for user in potential_users:
        try:
            # Handle both string and bytes password storage
            stored_password = user["password"]
            if isinstance(stored_password, str):
                stored_password = stored_password.encode("utf-8")
            
            if bcrypt.checkpw(password.encode("utf-8"), stored_password):
                authenticated_user = user
                break  # Found matching user
        except Exception as e:
            print(f"Error checking password for user: {e}")
            continue
    
    if not authenticated_user:
        return jsonify({"message": "Invalid credentials"}), 401

    # ✅ SUCCESS RESPONSE WITH USER INFO
    # Log successful login
    log_activity(
        user_email=authenticated_user["email"],
        action=ACTION_LOGIN,
        details={"role": authenticated_user["role"], "name": authenticated_user.get("name")},
        ip_address=request.remote_addr
    )
    
    return jsonify({
        "email": authenticated_user["email"],
        "role": authenticated_user["role"],
        "name": authenticated_user.get("name", "User"),
        "message": f"Welcome back, {authenticated_user.get('name', 'User')}!"
    })


@auth_bp.route("/setup-account", methods=["POST"])
def setup_account():
    """Complete account setup from invitation"""
    data = request.json or {}
    
    token = data.get("token")
    name = data.get("name")
    password = data.get("password")
    
    if not all([token, name, password]):
        return jsonify({"message": "All fields are required"}), 400
    
    try:
        # Verify invitation
        verification = invitation_model.verify_invitation(token)
        
        if not verification["valid"]:
            return jsonify({"message": verification["message"]}), 400
        
        invitation = verification["invitation"]
        
        # Check if user already exists
        existing_user = user_model.find_by_email(invitation["email"])
        if existing_user:
            return jsonify({"message": "User already exists"}), 400
        
        # Create organizer account
        user_model.create_user(
            email=invitation["email"],
            password=password,
            role="organizer",
            name=name,
            organization_id=invitation["organization_id"]
        )
        
        # Mark invitation as accepted
        invitation_model.mark_as_accepted(token)
        
        # Log account setup
        log_activity(
            user_email=invitation["email"],
            action=ACTION_ACCOUNT_SETUP,
            details={
                "name": name,
                "organization_id": invitation["organization_id"],
                "role": "organizer"
            },
            ip_address=request.remote_addr
        )
        
        # Send confirmation email (optional)
        from utils.email_sender import send_election_notification
        from models.organization import Organization
        org_model = Organization()
        org = org_model.get_organization(invitation["organization_id"])
        
        if org:
            send_election_notification(
                to_email=invitation["email"],
                name=name,
                election_title=f"Welcome to {org['name']}",
                notification_type="election_created",
                details=f"Your account has been successfully created. You can now login and start creating elections for {org['name']}."
            )
        
        return jsonify({
            "message": "Account created successfully",
            "email": invitation["email"],
            "organization_id": invitation["organization_id"]
        }), 201
    
    except Exception as e:
        return jsonify({"message": f"Error setting up account: {str(e)}"}), 500
