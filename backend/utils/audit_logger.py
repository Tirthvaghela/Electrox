"""
Audit Logger Utility
Automatically logs important system activities
"""

from config.db import db
from datetime import datetime

def log_activity(user_email, action, details=None, ip_address=None):
    """
    Log an activity to the audit logs
    
    Args:
        user_email: Email of the user performing the action
        action: Description of the action (e.g., "user_created", "election_created")
        details: Additional details about the action (dict)
        ip_address: IP address of the user
    """
    try:
        log_entry = {
            "user_email": user_email,
            "action": action,
            "details": details or {},
            "timestamp": datetime.utcnow(),
            "ip_address": ip_address
        }
        
        db.audit_logs.insert_one(log_entry)
        return True
    except Exception as e:
        print(f"Error logging activity: {str(e)}")
        return False

# Common action types
ACTION_LOGIN = "user_login"
ACTION_LOGOUT = "user_logout"
ACTION_USER_CREATED = "user_created"
ACTION_USER_UPDATED = "user_updated"
ACTION_USER_DELETED = "user_deleted"
ACTION_ELECTION_CREATED = "election_created"
ACTION_ELECTION_UPDATED = "election_updated"
ACTION_ELECTION_DELETED = "election_deleted"
ACTION_VOTE_CAST = "vote_cast"
ACTION_ORGANIZATION_CREATED = "organization_created"
ACTION_INVITATION_SENT = "invitation_sent"
ACTION_ACCOUNT_SETUP = "account_setup_completed"
