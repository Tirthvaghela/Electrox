import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
from dotenv import load_dotenv

load_dotenv()

def send_credentials_email(to_email, name, password, election_title, role, system_email=None):
    """
    Send login credentials to user via email
    to_email: Real email address where to send the credentials
    system_email: The system-generated email for login (optional, defaults to to_email)
    """
    # Email configuration
    smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    sender_email = os.getenv("SENDER_EMAIL", "")
    sender_password = os.getenv("SENDER_PASSWORD", "")
    
    # Use system_email for login if provided, otherwise use to_email
    login_email = system_email if system_email else to_email
    
    # If email not configured, just print credentials (for development)
    if not sender_email or not sender_password:
        print(f"\n{'='*60}")
        print(f"📧 EMAIL CREDENTIALS (Email service not configured)")
        print(f"{'='*60}")
        print(f"To: {to_email}")
        print(f"Name: {name}")
        print(f"Role: {role}")
        print(f"Election: {election_title}")
        print(f"Login Email: {login_email}")
        print(f"Password: {password}")
        print(f"Login URL: http://localhost:5173/login")
        print(f"{'='*60}\n")
        return {"success": True, "message": "Credentials printed (email not configured)"}
    
    # Create email message
    subject = f"Your Login Credentials for {election_title}"
    
    html_body = f"""
    <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
                <h2 style="color: #2563EB;">Electrox Voting System</h2>
                <p>Hello <strong>{name}</strong>,</p>
                
                <p>You have been registered for the election: <strong>{election_title}</strong></p>
                <p>Your role: <strong>{role.capitalize()}</strong></p>
                
                <div style="background-color: #f9fafb; padding: 15px; border-radius: 5px; margin: 20px 0;">
                    <h3 style="margin-top: 0;">Your Login Credentials:</h3>
                    <p><strong>Email:</strong> {login_email}</p>
                    <p><strong>Password:</strong> <code style="background-color: #e5e7eb; padding: 2px 6px; border-radius: 3px;">{password}</code></p>
                </div>
                
                <p>Please login at: <a href="http://localhost:5173/login" style="color: #2563EB;">http://localhost:5173/login</a></p>
                
                <p style="color: #666; font-size: 14px; margin-top: 30px;">
                    <strong>Note:</strong> Please keep your credentials secure and do not share them with anyone.
                </p>
                
                <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
                <p style="color: #999; font-size: 12px;">
                    This is an automated email from Electrox Voting System. Please do not reply to this email.
                </p>
            </div>
        </body>
    </html>
    """
    
    try:
        # Create message
        message = MIMEMultipart("alternative")
        message["Subject"] = subject
        message["From"] = sender_email
        message["To"] = to_email
        
        # Add HTML body
        html_part = MIMEText(html_body, "html")
        message.attach(html_part)
        
        # Send email
        with smtplib.SMTP(smtp_server, smtp_port) as server:
            server.starttls()
            server.login(sender_email, sender_password)
            server.send_message(message)
        
        return {"success": True, "message": f"Email sent to {to_email}"}
    
    except Exception as e:
        print(f"Error sending email to {to_email}: {str(e)}")
        return {"success": False, "message": f"Failed to send email: {str(e)}"}

def send_election_notification(to_email, name, election_title, notification_type, details=None):
    """
    Send election-related notifications
    notification_type: 'election_created', 'election_started', 'election_closed', 'vote_confirmed'
    """
    smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    sender_email = os.getenv("SENDER_EMAIL", "")
    sender_password = os.getenv("SENDER_PASSWORD", "")
    
    if not sender_email or not sender_password:
        print(f"\n📧 NOTIFICATION: {notification_type} for {to_email}")
        return {"success": True, "message": "Notification printed"}
    
    # Customize message based on notification type
    subjects = {
        'election_created': f"New Election Created: {election_title}",
        'election_started': f"Election Now Active: {election_title}",
        'election_closed': f"Election Closed: {election_title}",
        'vote_confirmed': f"Vote Confirmed: {election_title}",
        'election_reminder': f"Reminder: Cast Your Vote in {election_title}"
    }
    
    messages = {
        'election_created': f"A new election '{election_title}' has been created. You can participate once it becomes active.",
        'election_started': f"The election '{election_title}' is now active! You can cast your vote now.",
        'election_closed': f"The election '{election_title}' has been closed. Results are now available.",
        'vote_confirmed': f"Your vote in '{election_title}' has been successfully recorded. Thank you for participating!",
        'election_reminder': f"This is a friendly reminder to cast your vote in '{election_title}'. Don't miss your chance to participate!"
    }
    
    subject = subjects.get(notification_type, f"Notification: {election_title}")
    message_text = messages.get(notification_type, "You have a new notification.")
    
    html_body = f"""
    <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
                <h2 style="color: #2563EB;">Electrox Voting System</h2>
                <p>Hello <strong>{name}</strong>,</p>
                
                <div style="background-color: #f0f9ff; padding: 15px; border-left: 4px solid #2563EB; margin: 20px 0;">
                    <p style="margin: 0;"><strong>{message_text}</strong></p>
                </div>
                
                {f'<p>{details}</p>' if details else ''}
                
                <p>Visit your dashboard: <a href="http://localhost:5173/login" style="color: #2563EB;">Login to Electrox</a></p>
                
                <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
                <p style="color: #999; font-size: 12px;">
                    This is an automated notification from Electrox Voting System.
                </p>
            </div>
        </body>
    </html>
    """
    
    try:
        message = MIMEMultipart("alternative")
        message["Subject"] = subject
        message["From"] = sender_email
        message["To"] = to_email
        
        html_part = MIMEText(html_body, "html")
        message.attach(html_part)
        
        with smtplib.SMTP(smtp_server, smtp_port) as server:
            server.starttls()
            server.login(sender_email, sender_password)
            server.send_message(message)
        
        return {"success": True, "message": f"Notification sent to {to_email}"}
    
    except Exception as e:
        print(f"Error sending notification to {to_email}: {str(e)}")
        return {"success": False, "message": f"Failed to send notification: {str(e)}"}

def send_bulk_credentials(users, election_title):
    """
    Send credentials to multiple users
    """
    results = {
        "success": 0,
        "failed": 0,
        "details": []
    }
    
    for user in users:
        result = send_credentials_email(
            to_email=user["email"],
            name=user["name"],
            password=user["password"],
            election_title=election_title,
            role=user["role"]
        )
        
        if result["success"]:
            results["success"] += 1
        else:
            results["failed"] += 1
        
        results["details"].append({
            "email": user["email"],
            "status": "sent" if result["success"] else "failed",
            "message": result["message"]
        })
    
    return results

def send_organization_invitation(to_email, organizer_name, organization_name, token):
    """
    Send organization invitation email to organizer
    """
    smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    sender_email = os.getenv("SENDER_EMAIL", "")
    sender_password = os.getenv("SENDER_PASSWORD", "")
    
    # Setup URL
    setup_url = f"http://localhost:5173/setup-account?token={token}"
    
    # If email not configured, print to console
    if not sender_email or not sender_password:
        print(f"\n{'='*60}")
        print(f"📧 ORGANIZATION INVITATION (Email service not configured)")
        print(f"{'='*60}")
        print(f"To: {to_email}")
        print(f"Organizer: {organizer_name}")
        print(f"Organization: {organization_name}")
        print(f"Setup URL: {setup_url}")
        print(f"Token: {token}")
        print(f"{'='*60}\n")
        return {"success": True, "message": "Invitation printed (email not configured)"}
    
    subject = f"You're Invited to Manage {organization_name} on Electrox"
    
    html_body = f"""
    <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
                <h2 style="color: #2563EB;">Electrox Voting System</h2>
                <p>Hello <strong>{organizer_name}</strong>,</p>
                
                <p>You've been invited to be the organizer for <strong>{organization_name}</strong> on Electrox Voting System.</p>
                
                <div style="background-color: #f0f9ff; padding: 20px; border-radius: 5px; margin: 20px 0; text-align: center;">
                    <p style="margin: 0 0 15px 0;">Click the button below to set up your account:</p>
                    <a href="{setup_url}" style="display: inline-block; padding: 12px 30px; background-color: #2563EB; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">
                        Setup Account
                    </a>
                </div>
                
                <p style="color: #666; font-size: 14px;">
                    Or copy and paste this link in your browser:<br>
                    <a href="{setup_url}" style="color: #2563EB; word-break: break-all;">{setup_url}</a>
                </p>
                
                <p style="color: #dc2626; font-size: 14px; margin-top: 20px;">
                    <strong>Important:</strong> This invitation expires in 48 hours.
                </p>
                
                <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
                <p style="color: #999; font-size: 12px;">
                    This is an automated email from Electrox Voting System. Please do not reply to this email.
                </p>
            </div>
        </body>
    </html>
    """
    
    try:
        message = MIMEMultipart("alternative")
        message["Subject"] = subject
        message["From"] = sender_email
        message["To"] = to_email
        
        html_part = MIMEText(html_body, "html")
        message.attach(html_part)
        
        with smtplib.SMTP(smtp_server, smtp_port) as server:
            server.starttls()
            server.login(sender_email, sender_password)
            server.send_message(message)
        
        return {"success": True, "message": f"Invitation sent to {to_email}"}
    
    except Exception as e:
        print(f"Error sending invitation to {to_email}: {str(e)}")
        return {"success": False, "message": f"Failed to send invitation: {str(e)}"}



def send_password_reset_email(to_email, name, reset_link):
    """Send password reset email"""
    smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    sender_email = os.getenv("SENDER_EMAIL", "")
    sender_password = os.getenv("SENDER_PASSWORD", "")
    
    # If email not configured, print to console
    if not sender_email or not sender_password:
        print(f"\n{'='*60}")
        print(f"🔐 PASSWORD RESET (Email service not configured)")
        print(f"{'='*60}")
        print(f"To: {to_email}")
        print(f"Name: {name}")
        print(f"Reset Link: {reset_link}")
        print(f"{'='*60}\n")
        return {"success": True, "message": "Reset link printed (email not configured)"}
    
    subject = "Reset Your Electrox Password"
    
    html_body = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
            .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }}
            .button {{ display: inline-block; padding: 15px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }}
            .footer {{ text-align: center; margin-top: 20px; font-size: 12px; color: #666; }}
            .warning {{ background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🔐 Password Reset Request</h1>
            </div>
            <div class="content">
                <p>Hello <strong>{name}</strong>,</p>
                
                <p>We received a request to reset your password for your Electrox Voting System account.</p>
                
                <p>Click the button below to reset your password:</p>
                
                <center>
                    <a href="{reset_link}" class="button">Reset Password</a>
                </center>
                
                <p>Or copy and paste this link into your browser:</p>
                <p style="word-break: break-all; background: #fff; padding: 10px; border: 1px solid #ddd; border-radius: 5px;">
                    {reset_link}
                </p>
                
                <div class="warning">
                    <strong>⚠️ Important:</strong>
                    <ul>
                        <li>This link will expire in 1 hour</li>
                        <li>If you didn't request this reset, please ignore this email</li>
                        <li>Your password will not change until you create a new one</li>
                    </ul>
                </div>
                
                <p>If you have any questions, please contact your system administrator.</p>
                
                <p>Best regards,<br><strong>Electrox Voting System</strong></p>
            </div>
            <div class="footer">
                <p>This is an automated email. Please do not reply.</p>
                <p>&copy; 2026 Electrox Voting System. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    try:
        message = MIMEMultipart("alternative")
        message["Subject"] = subject
        message["From"] = sender_email
        message["To"] = to_email
        
        html_part = MIMEText(html_body, "html")
        message.attach(html_part)
        
        with smtplib.SMTP(smtp_server, smtp_port) as server:
            server.starttls()
            server.login(sender_email, sender_password)
            server.send_message(message)
        
        return {"success": True, "message": f"Password reset email sent to {to_email}"}
    
    except Exception as e:
        print(f"Error sending password reset email to {to_email}: {str(e)}")
        return {"success": False, "message": f"Failed to send email: {str(e)}"}


def send_email(to_email, subject, body):
    """
    Generic function to send any email
    """
    smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    sender_email = os.getenv("SENDER_EMAIL", "")
    sender_password = os.getenv("SENDER_PASSWORD", "")
    
    # If email not configured, print to console
    if not sender_email or not sender_password:
        print(f"\n{'='*60}")
        print(f"📧 EMAIL (Email service not configured)")
        print(f"{'='*60}")
        print(f"To: {to_email}")
        print(f"Subject: {subject}")
        print(f"Body: {body[:200]}...")
        print(f"{'='*60}\n")
        return {"success": True, "message": "Email printed (email not configured)"}
    
    try:
        message = MIMEMultipart("alternative")
        message["Subject"] = subject
        message["From"] = sender_email
        message["To"] = to_email
        
        html_part = MIMEText(body, "html")
        message.attach(html_part)
        
        with smtplib.SMTP(smtp_server, smtp_port) as server:
            server.starttls()
            server.login(sender_email, sender_password)
            server.send_message(message)
        
        return {"success": True, "message": f"Email sent to {to_email}"}
    
    except Exception as e:
        print(f"Error sending email to {to_email}: {str(e)}")
        return {"success": False, "message": f"Failed to send email: {str(e)}"}
