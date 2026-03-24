"""
Notification Routes
"""

from flask import Blueprint, request, jsonify
from models.notification import Notification

notifications_bp = Blueprint("notifications", __name__)
notification_model = Notification()

@notifications_bp.route("/my-notifications", methods=["GET"])
def get_my_notifications():
    """Get notifications for logged-in user"""
    user_email = request.args.get("email")
    
    if not user_email:
        return jsonify({"message": "Email required"}), 400
    
    try:
        notifications = notification_model.get_user_notifications(user_email)
        unread_count = notification_model.get_unread_count(user_email)
        
        return jsonify({
            "notifications": notifications,
            "unread_count": unread_count
        }), 200
    
    except Exception as e:
        return jsonify({"message": f"Error fetching notifications: {str(e)}"}), 500


@notifications_bp.route("/unread-count", methods=["GET"])
def get_unread_count():
    """Get count of unread notifications"""
    user_email = request.args.get("email")
    
    if not user_email:
        return jsonify({"message": "Email required"}), 400
    
    try:
        count = notification_model.get_unread_count(user_email)
        return jsonify({"unread_count": count}), 200
    
    except Exception as e:
        return jsonify({"message": f"Error fetching count: {str(e)}"}), 500


@notifications_bp.route("/mark-read/<notification_id>", methods=["PUT"])
def mark_as_read(notification_id):
    """Mark notification as read"""
    try:
        notification_model.mark_as_read(notification_id)
        return jsonify({"message": "Notification marked as read"}), 200
    
    except Exception as e:
        return jsonify({"message": f"Error marking as read: {str(e)}"}), 500


@notifications_bp.route("/mark-all-read", methods=["PUT"])
def mark_all_as_read():
    """Mark all notifications as read"""
    data = request.json or {}
    user_email = data.get("email")
    
    if not user_email:
        return jsonify({"message": "Email required"}), 400
    
    try:
        result = notification_model.mark_all_as_read(user_email)
        return jsonify({
            "message": "All notifications marked as read",
            "count": result.modified_count
        }), 200
    
    except Exception as e:
        return jsonify({"message": f"Error marking all as read: {str(e)}"}), 500


@notifications_bp.route("/delete/<notification_id>", methods=["DELETE"])
def delete_notification(notification_id):
    """Delete a notification"""
    try:
        result = notification_model.delete_notification(notification_id)
        
        if result.deleted_count > 0:
            return jsonify({"message": "Notification deleted"}), 200
        else:
            return jsonify({"message": "Notification not found"}), 404
    
    except Exception as e:
        return jsonify({"message": f"Error deleting notification: {str(e)}"}), 500


@notifications_bp.route("/create", methods=["POST"])
def create_notification():
    """Create a notification (for system use)"""
    data = request.json or {}
    
    user_email = data.get("user_email")
    title = data.get("title")
    message = data.get("message")
    notification_type = data.get("type", "info")
    related_id = data.get("related_id")
    
    if not all([user_email, title, message]):
        return jsonify({"message": "User email, title, and message required"}), 400
    
    try:
        notification_id = notification_model.create_notification(
            user_email=user_email,
            title=title,
            message=message,
            notification_type=notification_type,
            related_id=related_id
        )
        
        return jsonify({
            "message": "Notification created",
            "notification_id": notification_id
        }), 201
    
    except Exception as e:
        return jsonify({"message": f"Error creating notification: {str(e)}"}), 500
