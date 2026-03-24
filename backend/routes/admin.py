from flask import Blueprint, request, jsonify
from config.db import db
from models.user import User
import bcrypt

admin_bp = Blueprint("admin", __name__)
user_model = User()

@admin_bp.route("/users", methods=["GET"])
def get_all_users():
    """Get all users in the system, optionally filtered by organization"""
    try:
        # Optional: filter by organization_id if provided
        organization_id = request.args.get("organization_id")
        query = {}
        if organization_id:
            query["organization_id"] = organization_id
        
        users = list(db.users.find(query))
        
        # Convert ObjectId to string and remove password
        for user in users:
            user["_id"] = str(user["_id"])
            user.pop("password", None)
        
        return jsonify({"users": users}), 200
    except Exception as e:
        return jsonify({"message": f"Error fetching users: {str(e)}"}), 500

@admin_bp.route("/users/<user_id>", methods=["GET"])
def get_user(user_id):
    """Get specific user details"""
    try:
        from bson import ObjectId
        user = db.users.find_one({"_id": ObjectId(user_id)})
        
        if not user:
            return jsonify({"message": "User not found"}), 404
        
        user["_id"] = str(user["_id"])
        user.pop("password", None)
        
        return jsonify({"user": user}), 200
    except Exception as e:
        return jsonify({"message": f"Error fetching user: {str(e)}"}), 500

@admin_bp.route("/users", methods=["POST"])
def create_user():
    """Create a new user"""
    data = request.json
    
    email = data.get("email")
    password = data.get("password")
    role = data.get("role")
    name = data.get("name")
    organization_id = data.get("organization_id")  # Optional
    
    if not all([email, password, role, name]):
        return jsonify({"message": "All fields are required"}), 400
    
    # Prevent creating admin users through this endpoint
    if role == "admin":
        return jsonify({"message": "Admin role cannot be assigned through user management for security reasons"}), 403
    
    if role not in ["organizer", "candidate", "voter"]:
        return jsonify({"message": "Invalid role"}), 400
    
    try:
        # Check if user already exists
        existing_user = user_model.find_by_email(email)
        if existing_user:
            return jsonify({"message": "User already exists"}), 400
        
        # Create user
        user_id = user_model.create_user(
            email=email,
            password=password,
            role=role,
            name=name,
            organization_id=organization_id
        )
        
        return jsonify({
            "message": "User created successfully",
            "user_id": user_id
        }), 201
    except Exception as e:
        return jsonify({"message": f"Error creating user: {str(e)}"}), 500

@admin_bp.route("/users/<user_id>", methods=["PUT"])
def update_user(user_id):
    """Update user details"""
    data = request.json
    
    try:
        from bson import ObjectId
        
        # Check if user being edited is admin
        existing_user = db.users.find_one({"_id": ObjectId(user_id)})
        if not existing_user:
            return jsonify({"message": "User not found"}), 404
        
        if existing_user.get("role") == "admin":
            return jsonify({"message": "Admin users cannot be modified through user management for security reasons"}), 403
        
        update_data = {}
        
        if "name" in data:
            update_data["name"] = data["name"]
        if "role" in data:
            # Prevent changing to admin role
            if data["role"] == "admin":
                return jsonify({"message": "Cannot change user role to admin for security reasons"}), 403
            if data["role"] not in ["organizer", "candidate", "voter"]:
                return jsonify({"message": "Invalid role"}), 400
            update_data["role"] = data["role"]
        if "is_active" in data:
            update_data["is_active"] = data["is_active"]
        if "password" in data:
            hashed_password = bcrypt.hashpw(data["password"].encode('utf-8'), bcrypt.gensalt())
            update_data["password"] = hashed_password.decode('utf-8')
        
        result = db.users.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": update_data}
        )
        
        if result.modified_count > 0:
            return jsonify({"message": "User updated successfully"}), 200
        else:
            return jsonify({"message": "No changes made"}), 200
    except Exception as e:
        return jsonify({"message": f"Error updating user: {str(e)}"}), 500

@admin_bp.route("/users/<user_id>", methods=["DELETE"])
def delete_user(user_id):
    """Delete a user"""
    try:
        from bson import ObjectId
        
        # Check if user being deleted is admin
        existing_user = db.users.find_one({"_id": ObjectId(user_id)})
        if not existing_user:
            return jsonify({"message": "User not found"}), 404
        
        if existing_user.get("role") == "admin":
            return jsonify({"message": "Admin users cannot be deleted through user management for security reasons"}), 403
        
        result = db.users.delete_one({"_id": ObjectId(user_id)})
        
        if result.deleted_count > 0:
            return jsonify({"message": "User deleted successfully"}), 200
        else:
            return jsonify({"message": "User not found"}), 404
    except Exception as e:
        return jsonify({"message": f"Error deleting user: {str(e)}"}), 500

@admin_bp.route("/stats", methods=["GET"])
def get_system_stats():
    """Get system-wide statistics, optionally filtered by organization"""
    try:
        # Optional: filter by organization_id if provided
        organization_id = request.args.get("organization_id")
        query = {}
        if organization_id:
            query["organization_id"] = organization_id
        
        stats = {
            "total_users": db.users.count_documents(query),
            "total_elections": db.elections.count_documents(query),
            "active_elections": db.elections.count_documents({**query, "status": "active"}),
            "total_votes": sum([e.get("total_votes", 0) for e in db.elections.find(query)]),
            "users_by_role": {
                "admin": db.users.count_documents({**query, "role": "admin"}),
                "organizer": db.users.count_documents({**query, "role": "organizer"}),
                "candidate": db.users.count_documents({**query, "role": "candidate"}),
                "voter": db.users.count_documents({**query, "role": "voter"})
            }
        }
        
        return jsonify(stats), 200
    except Exception as e:
        return jsonify({"message": f"Error fetching stats: {str(e)}"}), 500

@admin_bp.route("/audit-logs", methods=["GET"])
def get_audit_logs():
    """Get audit logs"""
    try:
        limit = int(request.args.get("limit", 50))
        logs = list(db.audit_logs.find().sort("timestamp", -1).limit(limit))
        
        for log in logs:
            log["_id"] = str(log["_id"])
        
        return jsonify({"logs": logs}), 200
    except Exception as e:
        return jsonify({"message": f"Error fetching logs: {str(e)}"}), 500

@admin_bp.route("/audit-log", methods=["POST"])
def create_audit_log():
    """Create an audit log entry"""
    data = request.json
    
    try:
        from datetime import datetime
        log_entry = {
            "user_email": data.get("user_email"),
            "action": data.get("action"),
            "details": data.get("details", {}),
            "timestamp": datetime.utcnow(),
            "ip_address": request.remote_addr
        }
        
        db.audit_logs.insert_one(log_entry)
        return jsonify({"message": "Log created"}), 201
    except Exception as e:
        return jsonify({"message": f"Error creating log: {str(e)}"}), 500
