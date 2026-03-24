"""
Password Reset Routes
"""

from flask import Blueprint, request, jsonify
from models.user import User
from models.password_reset import PasswordReset
from utils.email_sender import send_password_reset_email
import bcrypt

password_reset_bp = Blueprint("password_reset", __name__)
user_model = User()
reset_model = PasswordReset()

@password_reset_bp.route("/forgot-password", methods=["POST"])
def forgot_password():
    """Send password reset email"""
    data = request.json or {}
    email = data.get("email")
    
    if not email:
        return jsonify({"message": "Email is required"}), 400
    
    try:
        # Check if user exists
        user = user_model.find_by_email(email)
        
        if not user:
            # Don't reveal if email exists or not (security)
            return jsonify({
                "message": "If an account exists with this email, a password reset link has been sent."
            }), 200
        
        # Generate reset token
        token = reset_model.generate_token(email)
        
        # Send reset email
        reset_link = f"http://localhost:5173/reset-password?token={token}"
        send_password_reset_email(
            to_email=email,
            name=user.get("name", "User"),
            reset_link=reset_link
        )
        
        return jsonify({
            "message": "If an account exists with this email, a password reset link has been sent."
        }), 200
    
    except Exception as e:
        print(f"Error in forgot password: {str(e)}")
        return jsonify({"message": "Error processing request"}), 500


@password_reset_bp.route("/verify-token", methods=["POST"])
def verify_token():
    """Verify if a reset token is valid"""
    data = request.json or {}
    token = data.get("token")
    
    if not token:
        return jsonify({"message": "Token is required"}), 400
    
    try:
        verification = reset_model.verify_token(token)
        
        if verification["valid"]:
            return jsonify({
                "valid": True,
                "email": verification["email"]
            }), 200
        else:
            return jsonify({
                "valid": False,
                "message": verification["message"]
            }), 400
    
    except Exception as e:
        return jsonify({"message": "Error verifying token"}), 500


@password_reset_bp.route("/reset-password", methods=["POST"])
def reset_password():
    """Reset password using token"""
    data = request.json or {}
    token = data.get("token")
    new_password = data.get("password")
    
    if not token or not new_password:
        return jsonify({"message": "Token and new password are required"}), 400
    
    if len(new_password) < 6:
        return jsonify({"message": "Password must be at least 6 characters"}), 400
    
    try:
        # Verify token
        verification = reset_model.verify_token(token)
        
        if not verification["valid"]:
            return jsonify({"message": "Invalid or expired reset token"}), 400
        
        email = verification["email"]
        
        # Update password
        hashed_password = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt())
        
        # Update in users collection
        result = user_model.collection.update_one(
            {"email": email},
            {"$set": {"password": hashed_password}}
        )
        
        if result.modified_count > 0:
            # Mark token as used
            reset_model.mark_as_used(token)
            
            return jsonify({
                "message": "Password reset successfully. You can now login with your new password."
            }), 200
        else:
            return jsonify({"message": "User not found"}), 404
    
    except Exception as e:
        print(f"Error resetting password: {str(e)}")
        return jsonify({"message": "Error resetting password"}), 500
