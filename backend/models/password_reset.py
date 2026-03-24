"""
Password Reset Token Model
"""

from config.db import db
from datetime import datetime, timedelta
import secrets
import string

class PasswordReset:
    def __init__(self):
        self.collection = db.password_resets
    
    def generate_token(self, email):
        """Generate a password reset token for a user"""
        # Generate secure random token
        token = ''.join(secrets.choice(string.ascii_letters + string.digits) for _ in range(32))
        
        # Token expires in 1 hour
        expires_at = datetime.utcnow() + timedelta(hours=1)
        
        # Delete any existing tokens for this email
        self.collection.delete_many({"email": email})
        
        # Create new token
        reset_data = {
            "email": email,
            "token": token,
            "expires_at": expires_at,
            "created_at": datetime.utcnow(),
            "used": False
        }
        
        self.collection.insert_one(reset_data)
        
        return token
    
    def verify_token(self, token):
        """Verify if a reset token is valid"""
        reset = self.collection.find_one({
            "token": token,
            "used": False,
            "expires_at": {"$gt": datetime.utcnow()}
        })
        
        if reset:
            return {
                "valid": True,
                "email": reset["email"]
            }
        else:
            return {
                "valid": False,
                "message": "Invalid or expired reset token"
            }
    
    def mark_as_used(self, token):
        """Mark a reset token as used"""
        self.collection.update_one(
            {"token": token},
            {"$set": {"used": True, "used_at": datetime.utcnow()}}
        )
    
    def cleanup_expired_tokens(self):
        """Remove expired tokens from database"""
        result = self.collection.delete_many({
            "expires_at": {"$lt": datetime.utcnow()}
        })
        return result.deleted_count
