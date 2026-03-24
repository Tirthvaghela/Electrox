"""
Election Template Model
"""

from config.db import db
from datetime import datetime
from bson import ObjectId

class ElectionTemplate:
    def __init__(self):
        self.collection = db.election_templates
    
    def create_template(self, name, description, organizer_email, template_data, organization_id=None):
        """Create a new election template"""
        template = {
            "name": name,
            "description": description,
            "organizer_email": organizer_email,
            "organization_id": organization_id,
            "template_data": template_data,  # Stores election configuration
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "usage_count": 0
        }
        
        result = self.collection.insert_one(template)
        return str(result.inserted_id)
    
    def get_template(self, template_id):
        """Get template by ID"""
        return self.collection.find_one({"_id": ObjectId(template_id)})
    
    def get_templates_by_organizer(self, organizer_email, organization_id=None):
        """Get all templates for an organizer"""
        query = {"organizer_email": organizer_email}
        if organization_id:
            query["organization_id"] = organization_id
        
        templates = list(self.collection.find(query))
        for template in templates:
            template["_id"] = str(template["_id"])
        return templates
    
    def update_template(self, template_id, update_data):
        """Update template"""
        update_data["updated_at"] = datetime.utcnow()
        return self.collection.update_one(
            {"_id": ObjectId(template_id)},
            {"$set": update_data}
        )
    
    def delete_template(self, template_id):
        """Delete template"""
        return self.collection.delete_one({"_id": ObjectId(template_id)})
    
    def increment_usage(self, template_id):
        """Increment usage count"""
        return self.collection.update_one(
            {"_id": ObjectId(template_id)},
            {"$inc": {"usage_count": 1}}
        )
