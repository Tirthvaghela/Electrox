from config.db import db
import bcrypt
from datetime import datetime

class User:
    def __init__(self):
        self.collection = db.users
    
    def create_user(self, email, password, role, name, organization_id=None, additional_data=None):
        """Create a new user with hashed password"""
        # Hash the password
        hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
        
        user_data = {
            "email": email,
            "password": hashed_password.decode('utf-8'),
            "role": role,
            "name": name,
            "organization_id": organization_id,  # NEW FIELD
            "created_at": datetime.utcnow(),
            "is_active": True
        }
        
        # Add any additional role-specific data
        if additional_data:
            user_data.update(additional_data)
        
        # Insert into users collection
        result = self.collection.insert_one(user_data)
        
        # Also insert into role-specific collection for backward compatibility
        role_collection = getattr(db, f"{role}s")
        role_collection.insert_one(user_data.copy())
        
        return result.inserted_id
    
    def find_by_email(self, email):
        """Find user by email"""
        return self.collection.find_one({"email": email})
    
    def find_by_role(self, role, organization_id=None):
        """Find all users by role, optionally filtered by organization"""
        query = {"role": role}
        if organization_id:
            query["organization_id"] = organization_id
        return list(self.collection.find(query))
    
    def find_by_organization(self, organization_id):
        """Find all users in an organization"""
        return list(self.collection.find({"organization_id": organization_id}))
    
    def update_organization(self, user_id, organization_id):
        """Update user's organization"""
        from bson.objectid import ObjectId
        result = self.collection.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": {"organization_id": organization_id}}
        )
        return result.modified_count > 0