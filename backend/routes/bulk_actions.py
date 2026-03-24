"""
Bulk Actions for Organizers
"""

from flask import Blueprint, request, jsonify
from models.election import Election
from models.user import User
from utils.email_sender import send_election_notification
from config.db import db
import csv
import io

bulk_actions_bp = Blueprint("bulk_actions", __name__)
election_model = Election()
user_model = User()

@bulk_actions_bp.route("/send-reminders/<election_id>", methods=["POST"])
def send_reminders(election_id):
    """Send reminder emails to voters who haven't voted yet"""
    try:
        election = election_model.get_election(election_id)
        
        if not election:
            return jsonify({"message": "Election not found"}), 404
        
        # Get list of voters who haven't voted
        voted_emails = [vote["voter_email"] for vote in election.get("votes", [])]
        all_voters = election.get("voters", [])
        
        non_voters = [voter for voter in all_voters if voter["email"] not in voted_emails]
        
        if not non_voters:
            return jsonify({"message": "All voters have already voted!"}), 200
        
        # Send reminder emails
        sent_count = 0
        failed_count = 0
        
        for voter in non_voters:
            try:
                # Get voter details
                user = user_model.find_by_email(voter["email"])
                if user:
                    result = send_election_notification(
                        to_email=user.get("real_email", voter["email"]),
                        name=voter["name"],
                        election_title=election["title"],
                        notification_type="election_reminder",
                        details=f"This is a reminder to cast your vote in '{election['title']}'. The election is currently active."
                    )
                    if result.get("success"):
                        sent_count += 1
                    else:
                        failed_count += 1
            except Exception as e:
                print(f"Error sending reminder to {voter['email']}: {str(e)}")
                failed_count += 1
        
        return jsonify({
            "message": f"Reminders sent to {sent_count} voters",
            "sent": sent_count,
            "failed": failed_count,
            "total_non_voters": len(non_voters)
        }), 200
    
    except Exception as e:
        return jsonify({"message": f"Error sending reminders: {str(e)}"}), 500


@bulk_actions_bp.route("/export-voters/<election_id>", methods=["GET"])
def export_voters(election_id):
    """Export voter list with voting status as CSV"""
    try:
        election = election_model.get_election(election_id)
        
        if not election:
            return jsonify({"message": "Election not found"}), 404
        
        # Get voted emails
        voted_emails = [vote["voter_email"] for vote in election.get("votes", [])]
        
        # Create CSV data
        csv_data = []
        csv_data.append(["Name", "Email", "Status", "Voted At"])
        
        for voter in election.get("voters", []):
            vote = next((v for v in election.get("votes", []) if v["voter_email"] == voter["email"]), None)
            status = "Voted" if voter["email"] in voted_emails else "Not Voted"
            voted_at = vote["voted_at"].strftime("%Y-%m-%d %H:%M:%S") if vote else "N/A"
            
            csv_data.append([
                voter["name"],
                voter["email"],
                status,
                voted_at
            ])
        
        # Convert to CSV string
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerows(csv_data)
        csv_string = output.getvalue()
        
        return jsonify({
            "csv": csv_string,
            "filename": f"{election['title']}_voters.csv",
            "total_voters": len(election.get("voters", [])),
            "voted": len(voted_emails),
            "not_voted": len(election.get("voters", [])) - len(voted_emails)
        }), 200
    
    except Exception as e:
        return jsonify({"message": f"Error exporting voters: {str(e)}"}), 500


@bulk_actions_bp.route("/bulk-delete-elections", methods=["POST"])
def bulk_delete_elections():
    """Delete multiple elections at once"""
    data = request.json or {}
    election_ids = data.get("election_ids", [])
    
    if not election_ids:
        return jsonify({"message": "No election IDs provided"}), 400
    
    try:
        deleted_count = 0
        failed_count = 0
        
        for election_id in election_ids:
            try:
                result = election_model.delete_election(election_id)
                if result.deleted_count > 0:
                    deleted_count += 1
                else:
                    failed_count += 1
            except Exception as e:
                print(f"Error deleting election {election_id}: {str(e)}")
                failed_count += 1
        
        return jsonify({
            "message": f"Deleted {deleted_count} elections",
            "deleted": deleted_count,
            "failed": failed_count,
            "total": len(election_ids)
        }), 200
    
    except Exception as e:
        return jsonify({"message": f"Error bulk deleting: {str(e)}"}), 500


@bulk_actions_bp.route("/archive-elections", methods=["POST"])
def archive_elections():
    """Archive multiple closed elections"""
    data = request.json or {}
    election_ids = data.get("election_ids", [])
    
    if not election_ids:
        return jsonify({"message": "No election IDs provided"}), 400
    
    try:
        archived_count = 0
        
        for election_id in election_ids:
            result = db.elections.update_one(
                {"_id": election_id, "status": "closed"},
                {"$set": {"archived": True}}
            )
            if result.modified_count > 0:
                archived_count += 1
        
        return jsonify({
            "message": f"Archived {archived_count} elections",
            "archived": archived_count
        }), 200
    
    except Exception as e:
        return jsonify({"message": f"Error archiving: {str(e)}"}), 500


@bulk_actions_bp.route("/election-statistics/<election_id>", methods=["GET"])
def get_election_statistics(election_id):
    """Get detailed statistics for an election"""
    try:
        election = election_model.get_election(election_id)
        
        if not election:
            return jsonify({"message": "Election not found"}), 404
        
        total_voters = len(election.get("voters", []))
        total_votes = election.get("total_votes", 0)
        total_candidates = len(election.get("candidates", []))
        
        # Calculate turnout
        turnout_percentage = (total_votes / total_voters * 100) if total_voters > 0 else 0
        
        # Vote distribution
        vote_counts = {}
        for vote in election.get("votes", []):
            candidate_email = vote["candidate_email"]
            vote_counts[candidate_email] = vote_counts.get(candidate_email, 0) + 1
        
        # Find winner
        winner = None
        if vote_counts:
            winner_email = max(vote_counts, key=vote_counts.get)
            winner_candidate = next((c for c in election.get("candidates", []) if c["email"] == winner_email), None)
            if winner_candidate:
                winner = {
                    "name": winner_candidate["name"],
                    "email": winner_candidate["email"],
                    "votes": vote_counts[winner_email]
                }
        
        return jsonify({
            "election_id": str(election["_id"]),
            "title": election["title"],
            "status": election["status"],
            "total_voters": total_voters,
            "total_votes": total_votes,
            "total_candidates": total_candidates,
            "turnout_percentage": round(turnout_percentage, 2),
            "votes_remaining": total_voters - total_votes,
            "winner": winner,
            "vote_distribution": vote_counts
        }), 200
    
    except Exception as e:
        return jsonify({"message": f"Error fetching statistics: {str(e)}"}), 500
