"""
Contact Form Routes
"""

from flask import Blueprint, request, jsonify
from config.db import db
from datetime import datetime
from utils.email_sender import send_email
import os

contact_bp = Blueprint("contact", __name__)

@contact_bp.route("/submit", methods=["POST"])
def submit_contact():
    """Submit contact form"""
    data = request.json or {}
    
    name = data.get("name")
    email = data.get("email")
    organization = data.get("organization", "")
    message = data.get("message")
    
    if not all([name, email, message]):
        return jsonify({"message": "Name, email, and message are required"}), 400
    
    try:
        # Store contact submission in database
        contact_data = {
            "name": name,
            "email": email,
            "organization": organization,
            "message": message,
            "submitted_at": datetime.utcnow(),
            "status": "new"  # new, read, responded
        }
        
        db.contact_submissions.insert_one(contact_data)
        
        # Send email notification to admin
        admin_email = os.getenv("ADMIN_EMAIL", "your-email@example.com")
        
        email_subject = f"New Contact Form Submission from {name}"
        email_body = f"""
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #0F172A 0%, #2563EB 100%); padding: 30px; text-align: center;">
                <h1 style="color: white; margin: 0;">New Contact Form Submission</h1>
            </div>
            
            <div style="background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb;">
                <h2 style="color: #0F172A; margin-top: 0;">Contact Details</h2>
                
                <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                    <p style="margin: 10px 0;"><strong style="color: #2563EB;">Name:</strong> {name}</p>
                    <p style="margin: 10px 0;"><strong style="color: #2563EB;">Email:</strong> {email}</p>
                    <p style="margin: 10px 0;"><strong style="color: #2563EB;">Organization:</strong> {organization if organization else "Not provided"}</p>
                </div>
                
                <div style="background: white; padding: 20px; border-radius: 8px;">
                    <h3 style="color: #0F172A; margin-top: 0;">Message:</h3>
                    <p style="color: #374151; line-height: 1.6; white-space: pre-wrap;">{message}</p>
                </div>
                
                <div style="margin-top: 20px; padding: 15px; background: #dbeafe; border-left: 4px solid #2563EB; border-radius: 4px;">
                    <p style="margin: 0; color: #1e40af; font-size: 14px;">
                        <strong>Reply to:</strong> {email}
                    </p>
                </div>
            </div>
            
            <div style="background: #0F172A; padding: 20px; text-align: center;">
                <p style="color: #9ca3af; margin: 0; font-size: 12px;">
                    This is an automated notification from Electrox Contact Form
                </p>
            </div>
        </div>
        """
        
        send_email(
            to_email=admin_email,
            subject=email_subject,
            body=email_body
        )
        
        return jsonify({
            "message": "Thank you for contacting us! We'll get back to you soon."
        }), 200
    
    except Exception as e:
        print(f"Error submitting contact form: {str(e)}")
        return jsonify({"message": "Error submitting form"}), 500


@contact_bp.route("/submissions", methods=["GET"])
def get_submissions():
    """Get all contact submissions (admin only)"""
    try:
        submissions = list(db.contact_submissions.find().sort("submitted_at", -1))
        
        # Convert ObjectId to string
        for submission in submissions:
            submission["_id"] = str(submission["_id"])
            if "submitted_at" in submission:
                submission["submitted_at"] = submission["submitted_at"].isoformat()
        
        return jsonify({"submissions": submissions}), 200
    
    except Exception as e:
        print(f"Error fetching submissions: {str(e)}")
        return jsonify({"message": "Error fetching submissions"}), 500
