import sys
import os
from flask import Flask
from flask_cors import CORS

# 🔑 Make backend root importable
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE_DIR)

from routes.auth import auth_bp
from routes.election import election_bp
from routes.admin import admin_bp
from routes.organization import organization_bp
from routes.password_reset import password_reset_bp
from routes.user import user_bp
from routes.bulk_actions import bulk_actions_bp
from routes.templates import templates_bp
from routes.notifications import notifications_bp
from routes.contact import contact_bp
from utils.election_scheduler import start_scheduler

app = Flask(__name__)
CORS(app)

# Configure upload folder
UPLOAD_FOLDER = os.path.join(BASE_DIR, 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

app.register_blueprint(auth_bp, url_prefix="/api/auth")
app.register_blueprint(election_bp, url_prefix="/api/election")
app.register_blueprint(admin_bp, url_prefix="/api/admin")
app.register_blueprint(organization_bp, url_prefix="/api/organization")
app.register_blueprint(password_reset_bp, url_prefix="/api/password")
app.register_blueprint(user_bp, url_prefix="/api/user")
app.register_blueprint(bulk_actions_bp, url_prefix="/api/bulk")
app.register_blueprint(templates_bp, url_prefix="/api/templates")
app.register_blueprint(notifications_bp, url_prefix="/api/notifications")
app.register_blueprint(contact_bp, url_prefix="/api/contact")

# Start election auto-close scheduler
start_scheduler()

if __name__ == "__main__":
    app.run(debug=True)
