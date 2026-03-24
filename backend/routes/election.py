from flask import Blueprint, request, jsonify
from models.election import Election
from models.user import User
from models.notification import Notification
from utils.csv_handler import parse_csv_file
from utils.email_sender import send_bulk_credentials
from utils.audit_logger import log_activity, ACTION_ELECTION_CREATED, ACTION_VOTE_CAST
import bcrypt
from datetime import datetime

election_bp = Blueprint("election", __name__)
election_model = Election()
user_model = User()
notification_model = Notification()

@election_bp.route("/create", methods=["POST"])
def create_election():
    """Create a new election with candidates and voters"""
    data = request.json
    
    title = data.get("title")
    description = data.get("description")
    organizer_email = data.get("organizer_email", "organizer@electrox.com")
    start_date = data.get("start_date")
    end_date = data.get("end_date")
    result_visibility = data.get("result_visibility", "hidden")  # hidden, live, final_only
    candidates = data.get("candidates", [])  # Selected candidates from CSV
    voters = data.get("voters", [])  # All participants from CSV
    
    if not all([title, description, start_date, end_date]):
        return jsonify({"message": "All fields are required"}), 400
    
    try:
        from utils.csv_handler import generate_system_email, generate_password
        from utils.email_sender import send_credentials_email
        
        # Convert date strings to datetime
        start_dt = datetime.fromisoformat(start_date.replace('Z', '+00:00'))
        end_dt = datetime.fromisoformat(end_date.replace('Z', '+00:00'))
        
        # Get organization_id and organization name from logged-in user
        organizer = user_model.find_by_email(organizer_email)
        organization_id = organizer.get("organization_id") if organizer else None
        
        # Get organization name for email generation
        organization_name = None
        if organization_id:
            from models.organization import Organization
            org_model = Organization()
            org = org_model.get_organization(organization_id)
            organization_name = org.get("name") if org else None
        
        # Create election first
        election_id = election_model.create_election(
            title=title,
            description=description,
            organizer_email=organizer_email,
            start_date=start_dt,
            end_date=end_dt,
            organization_id=organization_id,
            result_visibility=result_visibility
        )
        
        # Process candidates - create accounts with organization-based emails
        candidate_emails = [c.get("email") for c in candidates]
        created_candidates = []
        
        for idx, candidate in enumerate(candidates, start=1):
            # Generate system email with organization name
            system_email = generate_system_email(
                candidate["name"], 
                "candidate", 
                idx,
                organization_name
            )
            password = generate_password()
            real_email = candidate["email"]
            
            # Check if user already exists with this system email
            existing_user = user_model.find_by_email(system_email)
            
            if existing_user:
                # User exists - regenerate password and update
                hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
                user_model.collection.update_one(
                    {"email": system_email},
                    {"$set": {"password": hashed_password}}
                )
                
                # Send NEW credentials to real email
                send_credentials_email(
                    to_email=real_email,
                    name=candidate["name"],
                    password=password,
                    election_title=title,
                    role="candidate",
                    system_email=system_email
                )
            else:
                # Create new user account with system email
                user_model.create_user(
                    email=system_email,
                    password=password,
                    role="candidate",
                    name=candidate["name"],
                    organization_id=organization_id,
                    additional_data={"real_email": real_email}
                )
                
                # Send credentials to real email
                send_credentials_email(
                    to_email=real_email,
                    name=candidate["name"],
                    password=password,
                    election_title=title,
                    role="candidate",
                    system_email=system_email
                )
            
            created_candidates.append({
                "name": candidate["name"],
                "email": system_email,
                "bio": candidate.get("bio", "")
            })
        
        # Add candidates to election
        if created_candidates:
            election_model.add_candidates(election_id, created_candidates)
        
        # Process voters - everyone NOT selected as candidate
        created_voters = []
        voter_idx = 1
        
        for participant in voters:
            real_email = participant["email"]
            
            # Skip if this person is a candidate
            if real_email in candidate_emails:
                continue
            
            # Generate system email with organization name
            system_email = generate_system_email(
                participant["name"], 
                "voter", 
                voter_idx,
                organization_name
            )
            password = generate_password()
            voter_idx += 1
            
            # Check if user already exists
            existing_user = user_model.find_by_email(system_email)
            
            if existing_user:
                # User exists - regenerate password and update
                hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
                user_model.collection.update_one(
                    {"email": system_email},
                    {"$set": {"password": hashed_password}}
                )
                
                # Send NEW credentials to real email
                send_credentials_email(
                    to_email=real_email,
                    name=participant["name"],
                    password=password,
                    election_title=title,
                    role="voter",
                    system_email=system_email
                )
            else:
                # Create new user account
                user_model.create_user(
                    email=system_email,
                    password=password,
                    role="voter",
                    name=participant["name"],
                    organization_id=organization_id,
                    additional_data={"real_email": real_email}
                )
                
                # Send credentials to real email
                send_credentials_email(
                    to_email=real_email,
                    name=participant["name"],
                    password=password,
                    election_title=title,
                    role="voter",
                    system_email=system_email
                )
            
            created_voters.append({
                "name": participant["name"],
                "email": system_email
            })
        
        # Add voters to election
        if created_voters:
            election_model.add_voters(election_id, created_voters)
        
        # Log election creation
        log_activity(
            user_email=organizer_email,
            action=ACTION_ELECTION_CREATED,
            details={
                "election_id": election_id,
                "title": title,
                "organization_id": organization_id,
                "candidates_count": len(created_candidates),
                "voters_count": len(created_voters)
            },
            ip_address=request.remote_addr
        )
        
        return jsonify({
            "message": "Election created successfully",
            "election": {
                "id": election_id,
                "title": title,
                "candidates": len(created_candidates),
                "voters": len(created_voters)
            }
        }), 201
    
    except Exception as e:
        import traceback
        print(traceback.format_exc())
        return jsonify({"message": f"Error creating election: {str(e)}"}), 500

@election_bp.route("/upload-participants", methods=["POST"])
def upload_participants():
    """Upload CSV file and return parsed participants (no accounts created yet)"""
    if 'file' not in request.files:
        return jsonify({"message": "No file uploaded"}), 400
    
    file = request.files['file']
    
    if file.filename == '':
        return jsonify({"message": "No file selected"}), 400
    
    if not file.filename.endswith('.csv'):
        return jsonify({"message": "File must be a CSV"}), 400
    
    try:
        # Read and parse CSV
        file_content = file.read()
        parse_result = parse_csv_file(file_content)
        
        if not parse_result["success"]:
            return jsonify(parse_result), 400
        
        participants = parse_result["participants"]
        
        return jsonify({
            "message": "CSV parsed successfully",
            "participants": participants,
            "total": len(participants)
        }), 200
    
    except Exception as e:
        return jsonify({"message": f"Error processing file: {str(e)}"}), 500

@election_bp.route("/add-candidate", methods=["POST"])
def add_candidate():
    """Add a single candidate to an election"""
    data = request.json
    
    election_id = data.get("election_id")
    candidate = data.get("candidate")
    
    if not election_id or not candidate:
        return jsonify({"message": "Election ID and candidate data are required"}), 400
    
    try:
        # Check if user exists, if not create account
        existing_user = user_model.find_by_email(candidate["email"])
        
        if not existing_user:
            # Generate password
            import secrets
            import string
            password = ''.join(secrets.choice(string.ascii_letters + string.digits) for _ in range(10))
            
            # Create user account
            user_model.create_user(
                email=candidate["email"],
                password=password,
                role="candidate",
                name=candidate["name"],
                additional_data={
                    "additional_info": candidate.get("description", ""),
                    "photo": candidate.get("photo", "")
                }
            )
            
            # Send credentials
            from utils.email_sender import send_credentials_email
            election = election_model.get_election(election_id)
            send_credentials_email(
                to_email=candidate["email"],
                name=candidate["name"],
                password=password,
                election_title=election["title"],
                role="candidate"
            )
        
        # Add candidate to election
        candidate_data = {
            "name": candidate["name"],
            "email": candidate["email"],
            "info": candidate.get("description", ""),
            "photo": candidate.get("photo", "")
        }
        
        election_model.add_candidates(election_id, [candidate_data])
        
        return jsonify({"message": "Candidate added successfully"}), 200
    
    except Exception as e:
        return jsonify({"message": f"Error adding candidate: {str(e)}"}), 500

@election_bp.route("/my-elections", methods=["GET"])
def get_my_elections():
    """Get elections for logged-in organizer"""
    organizer_email = request.args.get("email")
    
    if not organizer_email:
        return jsonify({"message": "Email is required"}), 400
    
    try:
        # Get organizer's organization_id
        organizer = user_model.find_by_email(organizer_email)
        organization_id = organizer.get("organization_id") if organizer else None
        
        elections = election_model.get_elections_by_organizer(organizer_email, organization_id)
        return jsonify({"elections": elections}), 200
    except Exception as e:
        return jsonify({"message": f"Error fetching elections: {str(e)}"}), 500

@election_bp.route("/all", methods=["GET"])
def get_all_elections():
    """Get all elections (admin only)"""
    try:
        # Optional: filter by organization_id if provided
        organization_id = request.args.get("organization_id")
        elections = election_model.get_all_elections(organization_id)
        return jsonify({"elections": elections}), 200
    except Exception as e:
        return jsonify({"message": f"Error fetching elections: {str(e)}"}), 500

@election_bp.route("/<election_id>", methods=["GET"])
def get_election(election_id):
    """Get specific election details"""
    try:
        election = election_model.get_election(election_id)
        if not election:
            return jsonify({"message": "Election not found"}), 404
        
        election["_id"] = str(election["_id"])
        return jsonify({"election": election}), 200
    except Exception as e:
        return jsonify({"message": f"Error fetching election: {str(e)}"}), 500

@election_bp.route("/update-status", methods=["PUT"])
def update_status():
    """Update election status"""
    data = request.json
    election_id = data.get("election_id")
    status = data.get("status")
    
    if not election_id or not status:
        return jsonify({"message": "Election ID and status are required"}), 400
    
    if status not in ["draft", "active", "closed"]:
        return jsonify({"message": "Invalid status"}), 400
    
    try:
        # Get election details before updating
        from bson import ObjectId
        election = election_model.collection.find_one({"_id": ObjectId(election_id)})
        
        if not election:
            return jsonify({"message": "Election not found"}), 404
        
        # Update status
        election_model.update_election_status(election_id, status)
        
        # Create notification when election is activated
        if status == "active":
            try:
                # Notify organizer
                notification_model.create_notification(
                    user_email=election["organizer_email"],
                    title="Election Activated",
                    message=f"Your election '{election['title']}' is now live! Voters can start casting their votes.",
                    notification_type="success",
                    related_id=election_id
                )
                
                # Notify all voters
                for voter in election.get("voters", []):
                    notification_model.create_notification(
                        user_email=voter["email"],
                        title="New Election Available",
                        message=f"A new election '{election['title']}' is now open for voting. Cast your vote now!",
                        notification_type="info",
                        related_id=election_id
                    )
                
                # Notify all candidates
                for candidate in election.get("candidates", []):
                    notification_model.create_notification(
                        user_email=candidate["email"],
                        title="Election Started",
                        message=f"The election '{election['title']}' where you are a candidate has started. Good luck!",
                        notification_type="info",
                        related_id=election_id
                    )
            except Exception as notif_err:
                print(f"✗ Failed to create notifications: {str(notif_err)}")
        
        return jsonify({"message": "Election status updated"}), 200
    except Exception as e:
        return jsonify({"message": f"Error updating status: {str(e)}"}), 500

@election_bp.route("/vote", methods=["POST"])
def cast_vote():
    """Cast a vote in an election"""
    data = request.json
    
    election_id = data.get("election_id")
    voter_email = data.get("voter_email")
    candidate_email = data.get("candidate_email")
    
    if not all([election_id, voter_email, candidate_email]):
        return jsonify({"message": "All fields are required"}), 400
    
    try:
        result = election_model.cast_vote(election_id, voter_email, candidate_email)
        
        if result["success"]:
            # Log vote cast
            log_activity(
                user_email=voter_email,
                action=ACTION_VOTE_CAST,
                details={
                    "election_id": election_id,
                    "candidate_email": candidate_email
                },
                ip_address=request.remote_addr
            )
            
            # Create notification for voter
            try:
                from bson import ObjectId
                election = election_model.collection.find_one({"_id": ObjectId(election_id)})
                if election:
                    notification_model.create_notification(
                        user_email=voter_email,
                        title="Vote Recorded",
                        message=f"Your vote in '{election['title']}' has been successfully recorded. Thank you for participating!",
                        notification_type="success",
                        related_id=election_id
                    )
            except Exception as notif_err:
                print(f"✗ Failed to create vote notification: {str(notif_err)}")
            
            return jsonify(result), 200
        else:
            return jsonify(result), 400
    
    except Exception as e:
        return jsonify({"message": f"Error casting vote: {str(e)}"}), 500

@election_bp.route("/results/<election_id>", methods=["GET"])
def get_results(election_id):
    """Get election results with visibility control"""
    try:
        election = election_model.get_election(election_id)
        
        if not election:
            return jsonify({"message": "Election not found"}), 404
        
        result_visibility = election.get("result_visibility", "hidden")
        status = election.get("status", "draft")
        
        # Get user role from query parameter (optional)
        user_role = request.args.get("role", "")
        user_email = request.args.get("email", "")
        organizer_email = election.get("organizer_email", "")
        
        # Check if user is a candidate in this election
        is_candidate = any(c.get("email") == user_email for c in election.get("candidates", []))
        
        # Organizers, admins, and candidates can see results when election is closed
        is_privileged = user_role in ["admin", "organizer"] or user_email == organizer_email
        
        # Candidates can see results when election is closed
        can_view_closed_results = is_candidate and status == "closed"
        
        # Check if results should be visible for non-privileged users (voters)
        if not is_privileged and not can_view_closed_results:
            # Hidden: Only organizers and admins can see
            if result_visibility == "hidden":
                return jsonify({
                    "message": "Results are not published yet",
                    "visible": False,
                    "election_id": election_id,
                    "title": election["title"]
                }), 403
            
            # Final only: Show only when election is closed
            if result_visibility == "final_only" and status != "closed":
                return jsonify({
                    "message": "Results will be available after the election closes",
                    "visible": False,
                    "election_id": election_id,
                    "title": election["title"]
                }), 403
            
            # Live: Everyone (including candidates and voters) can see results
            # This is allowed, so we continue to show results
        
        # Show results
        results = election_model.get_election_results(election_id)
        results["visible"] = True
        results["result_visibility"] = result_visibility
        results["is_candidate"] = is_candidate
        
        return jsonify(results), 200
    
    except Exception as e:
        return jsonify({"message": f"Error fetching results: {str(e)}"}), 500

@election_bp.route("/results/<election_id>/export", methods=["GET"])
def export_results(election_id):
    """Export election results as HTML for PDF printing"""
    try:
        from utils.pdf_generator import generate_election_results_html
        
        election = election_model.get_election(election_id)
        if not election:
            return jsonify({"message": "Election not found"}), 404
        
        results = election_model.get_election_results(election_id)
        
        html_content = generate_election_results_html(election, results)
        
        from flask import Response
        return Response(
            html_content,
            mimetype='text/html',
            headers={
                'Content-Disposition': f'inline; filename=election_results_{election_id}.html'
            }
        )
    
    except Exception as e:
        return jsonify({"message": f"Error exporting results: {str(e)}"}), 500

@election_bp.route("/voter-elections", methods=["GET"])
def get_voter_elections():
    """Get elections where user is a voter"""
    voter_email = request.args.get("email")
    
    if not voter_email:
        return jsonify({"message": "Email is required"}), 400
    
    try:
        elections = election_model.get_voter_elections(voter_email)
        return jsonify({"elections": elections}), 200
    except Exception as e:
        return jsonify({"message": f"Error fetching elections: {str(e)}"}), 500

@election_bp.route("/candidate-elections", methods=["GET"])
def get_candidate_elections():
    """Get elections where user is a candidate"""
    candidate_email = request.args.get("email")
    
    if not candidate_email:
        return jsonify({"message": "Email is required"}), 400
    
    try:
        elections = election_model.get_candidate_elections(candidate_email)
        return jsonify({"elections": elections}), 200
    except Exception as e:
        return jsonify({"message": f"Error fetching elections: {str(e)}"}), 500

@election_bp.route("/update/<election_id>", methods=["PUT"])
def update_election(election_id):
    """Update election details"""
    data = request.json
    
    try:
        update_data = {}
        if "title" in data:
            update_data["title"] = data["title"]
        if "description" in data:
            update_data["description"] = data["description"]
        if "start_date" in data:
            update_data["start_date"] = datetime.fromisoformat(data["start_date"].replace('Z', '+00:00'))
        if "end_date" in data:
            update_data["end_date"] = datetime.fromisoformat(data["end_date"].replace('Z', '+00:00'))
        
        election_model.update_election(election_id, update_data)
        return jsonify({"message": "Election updated successfully"}), 200
    except Exception as e:
        return jsonify({"message": f"Error updating election: {str(e)}"}), 500

@election_bp.route("/delete/<election_id>", methods=["DELETE"])
def delete_election(election_id):
    """Delete an election"""
    try:
        result = election_model.delete_election(election_id)
        if result.deleted_count > 0:
            return jsonify({"message": "Election deleted successfully"}), 200
        else:
            return jsonify({"message": "Election not found"}), 404
    except Exception as e:
        return jsonify({"message": f"Error deleting election: {str(e)}"}), 500
