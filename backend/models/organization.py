from config.db import db
from bson.objectid import ObjectId
from datetime import datetime

class Organization:
    def __init__(self):
        self.collection = db.organizations
    
    def create_organization(self, name, org_type, created_by):
        """Create a new organization"""
        organization = {
            "name": name,
            "type": org_type,
            "status": "active",
            "created_by": created_by,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        result = self.collection.insert_one(organization)
        return str(result.inserted_id)
    
    def get_organization(self, org_id):
        """Get organization by ID"""
        try:
            org = self.collection.find_one({"_id": ObjectId(org_id)})
            if org:
                org["_id"] = str(org["_id"])
            return org
        except:
            return None
    
    def get_all_organizations(self):
        """Get all organizations"""
        organizations = list(self.collection.find())
        for org in organizations:
            org["_id"] = str(org["_id"])
        return organizations
    
    def update_organization(self, org_id, update_data):
        """Update organization details"""
        update_data["updated_at"] = datetime.utcnow()
        
        result = self.collection.update_one(
            {"_id": ObjectId(org_id)},
            {"$set": update_data}
        )
        return result.modified_count > 0
    
    def delete_organization(self, org_id):
        """Delete organization"""
        result = self.collection.delete_one({"_id": ObjectId(org_id)})
        return result.deleted_count > 0
    
    def get_organization_stats(self, org_id):
        """Get statistics for an organization"""
        # Count users in organization
        user_count = db.users.count_documents({"organization_id": org_id})
        
        # Count elections in organization
        election_count = db.elections.count_documents({"organization_id": org_id})
        
        # Count votes in organization elections
        elections = list(db.elections.find({"organization_id": org_id}))
        total_votes = sum(e.get("total_votes", 0) for e in elections)
        
        return {
            "users": user_count,
            "elections": election_count,
            "votes": total_votes
        }
