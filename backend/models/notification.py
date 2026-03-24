"""
Notification Model
"""

from config.db import db
from datetime import datetime
from bson import ObjectId

class Notification:
    def __init__(self):
        self.collection = db.notifications
    
    def create_notification(self, user_email, title, message, notification_type, related_id=None):
        """Create a new notification"""
        notification = {
            "user_email": user_email,
            "title": title,
            "message": message,
            "type": notification_type,  # info, success, warning, error
            "related_id": related_id,  # election_id, etc.
            "read": False,
            "created_at": datetime.utcnow()
        }
        
        result = self.collection.insert_one(notification)
        return str(result.inserted_id)
    
    def get_user_notifications(self, user_email, limit=50):
        """Get notifications for a user"""
        notifications = list(self.collection.find(
            {"user_email": user_email}
        ).sort("created_at", -1).limit(limit))
        
        for notif in notifications:
            notif["_id"] = str(notif["_id"])
        
        return notifications
    
    def get_unread_count(self, user_email):
        """Get count of unread notifications"""
        return self.collection.count_documents({
            "user_email": user_email,
            "read": False
        })
    
    def mark_as_read(self, notification_id):
        """Mark notification as read"""
        return self.collection.update_one(
            {"_id": ObjectId(notification_id)},
            {"$set": {"read": True}}
        )
    
    def mark_all_as_read(self, user_email):
        """Mark all notifications as read for a user"""
        return self.collection.update_many(
            {"user_email": user_email, "read": False},
            {"$set": {"read": True}}
        )
    
    def delete_notification(self, notification_id):
        """Delete a notification"""
        return self.collection.delete_one({"_id": ObjectId(notification_id)})
    
    def delete_old_notifications(self, days=30):
        """Delete notifications older than X days"""
        from datetime import timedelta
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        
        return self.collection.delete_many({
            "created_at": {"$lt": cutoff_date}
        })
