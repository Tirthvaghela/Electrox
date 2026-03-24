from config.db import db
from bson.objectid import ObjectId
from datetime import datetime, timedelta
import secrets
import string

class Invitation:
    def __init__(self):
        self.collection = db.invitations
    
    def generate_token(self):
        """Generate a secure random token"""
        return ''.join(secrets.choice(string.ascii_letters + string.digits) for _ in range(32))
    
    def create_invitation(self, organization_id, email, organizer_name):
        """Create a new invitation"""
        token = self.generate_token()
        
        invitation = {
            "organization_id": organization_id,
            "email": email.lower(),
            "organizer_name": organizer_name,
            "token": token,
            "status": "pending",
            "created_at": datetime.utcnow(),
            "expires_at": datetime.utcnow() + timedelta(hours=48)
        }
        
        result = self.collection.insert_one(invitation)
        return {
            "invitation_id": str(result.inserted_id),
            "token": token
        }
    
    def get_invitation_by_token(self, token):
        """Get invitation by token"""
        invitation = self.collection.find_one({"token": token})
        if invitation:
            invitation["_id"] = str(invitation["_id"])
        return invitation
    
    def verify_invitation(self, token):
        """Verify if invitation is valid"""
        invitation = self.get_invitation_by_token(token)
        
        if not invitation:
            return {"valid": False, "message": "Invalid invitation token"}
        
        if invitation["status"] != "pending":
            return {"valid": False, "message": "Invitation already used"}
        
        if datetime.utcnow() > invitation["expires_at"]:
            return {"valid": False, "message": "Invitation expired"}
        
        return {"valid": True, "invitation": invitation}
    
    def mark_as_accepted(self, token):
        """Mark invitation as accepted"""
        result = self.collection.update_one(
            {"token": token},
            {"$set": {"status": "accepted", "accepted_at": datetime.utcnow()}}
        )
        return result.modified_count > 0
    
    def get_pending_invitations(self):
        """Get all pending invitations that haven't expired"""
        current_time = datetime.utcnow()
        invitations = list(self.collection.find({
            "status": "pending",
            "expires_at": {"$gt": current_time}  # Only get non-expired invitations
        }))
        for inv in invitations:
            inv["_id"] = str(inv["_id"])
        return invitations
    
    def delete_invitation(self, invitation_id):
        """Delete invitation"""
        result = self.collection.delete_one({"_id": ObjectId(invitation_id)})
        return result.deleted_count > 0
