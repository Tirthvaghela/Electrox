"""
User Profile Management Routes
"""

from flask import Blueprint, request, jsonify
from models.user import User
import bcrypt

user_bp = Blueprint("user", __name__)
user_model = User()

@user_bp.route("/update-profile", methods=["PUT"])
def update_profile():
    """Update user profile (name only)"""
    data = request.json or {}
    email = data.get("email")
    name = data.get("name")
    
    if not email or not name:
        return jsonify({"message": "Email and name are required"}), 400
    
    try:
        # Update user name
        result = user_model.collection.update_one(
            {"email": email},
            {"$set": {"name": name}}
        )
        
        if result.modified_count > 0:
            return jsonify({"message": "Profile updated successfully"}), 200
        else:
            return jsonify({"message": "No changes made or user not found"}), 404
    
    except Exception as e:
        print(f"Error updating profile: {str(e)}")
        return jsonify({"message": "Error updating profile"}), 500


@user_bp.route("/change-password", methods=["PUT"])
def change_password():
    """Change user password"""
    data = request.json or {}
    email = data.get("email")
    current_password = data.get("currentPassword")
    new_password = data.get("newPassword")
    
    if not all([email, current_password, new_password]):
        return jsonify({"message": "All fields are required"}), 400
    
    if len(new_password) < 6:
        return jsonify({"message": "Password must be at least 6 characters"}), 400
    
    try:
        # Find user
        user = user_model.find_by_email(email)
        
        if not user:
            return jsonify({"message": "User not found"}), 404
        
        # Verify current password
        stored_password = user["password"]
        if isinstance(stored_password, str):
            stored_password = stored_password.encode("utf-8")
        
        if not bcrypt.checkpw(current_password.encode("utf-8"), stored_password):
            return jsonify({"message": "Current password is incorrect"}), 401
        
        # Hash new password
        hashed_password = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt())
        
        # Update password
        result = user_model.collection.update_one(
            {"email": email},
            {"$set": {"password": hashed_password}}
        )
        
        if result.modified_count > 0:
            return jsonify({"message": "Password changed successfully"}), 200
        else:
            return jsonify({"message": "Failed to update password"}), 500
    
    except Exception as e:
        print(f"Error changing password: {str(e)}")
        return jsonify({"message": "Error changing password"}), 500


@user_bp.route("/activity/<email>", methods=["GET"])
def get_user_activity(email):
    """Get user activity history"""
    try:
        from config.db import db
        
        # Get recent audit logs for this user
        activities = list(db.audit_logs.find(
            {"user_email": email}
        ).sort("timestamp", -1).limit(50))
        
        # Convert ObjectId to string
        for activity in activities:
            activity["_id"] = str(activity["_id"])
            if "timestamp" in activity:
                activity["timestamp"] = activity["timestamp"].isoformat()
        
        return jsonify({
            "activities": activities,
            "total": len(activities)
        }), 200
    
    except Exception as e:
        print(f"Error fetching activity: {str(e)}")
        return jsonify({"message": "Error fetching activity"}), 500
