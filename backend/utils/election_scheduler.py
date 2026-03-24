"""
Election Scheduler - Auto-close elections when end_date is reached
"""

from datetime import datetime
from config.db import db
from utils.audit_logger import log_activity
from models.notification import Notification

notification_model = Notification()

def check_and_close_elections():
    """
    Check all active elections and close them if end_date has passed
    This should be run periodically (e.g., every minute via cron job or scheduler)
    """
    try:
        now = datetime.utcnow()
        
        # Find all active elections where end_date has passed
        elections_to_close = db.elections.find({
            "status": "active",
            "end_date": {"$lt": now}
        })
        
        closed_count = 0
        for election in elections_to_close:
            # Update election status to closed
            result = db.elections.update_one(
                {"_id": election["_id"]},
                {"$set": {"status": "closed", "closed_at": now}}
            )
            
            if result.modified_count > 0:
                closed_count += 1
                
                # Log the auto-close action
                log_activity(
                    user_email="system",
                    action="election_auto_closed",
                    details={
                        "election_id": str(election["_id"]),
                        "title": election["title"],
                        "end_date": election["end_date"].isoformat(),
                        "total_votes": election.get("total_votes", 0)
                    },
                    ip_address="127.0.0.1"
                )
                
                # Create notification for organizer
                try:
                    notification_model.create_notification(
                        user_email=election["organizer_email"],
                        title="Election Closed",
                        message=f"Your election '{election['title']}' has been automatically closed. View results now!",
                        notification_type="info",
                        related_id=str(election["_id"])
                    )
                except Exception as notif_err:
                    print(f"✗ Failed to create notification: {str(notif_err)}")
                
                print(f"✓ Auto-closed election: {election['title']}")
        
        if closed_count > 0:
            print(f"✓ Successfully auto-closed {closed_count} election(s)")
        
        return {
            "success": True,
            "closed_count": closed_count,
            "timestamp": now.isoformat()
        }
    
    except Exception as e:
        print(f"✗ Error in election scheduler: {str(e)}")
        return {
            "success": False,
            "error": str(e),
            "timestamp": datetime.utcnow().isoformat()
        }


def start_scheduler():
    """
    Start the election scheduler as a background thread
    Checks every 60 seconds for elections to close
    """
    import threading
    import time
    
    def scheduler_loop():
        print("🕐 Election Scheduler started")
        while True:
            try:
                check_and_close_elections()
                time.sleep(60)  # Check every minute
            except Exception as e:
                print(f"✗ Scheduler error: {str(e)}")
                time.sleep(60)
    
    scheduler_thread = threading.Thread(target=scheduler_loop, daemon=True)
    scheduler_thread.start()
    print("✓ Election Scheduler thread started")


if __name__ == "__main__":
    # For testing: run this file directly to check elections once
    result = check_and_close_elections()
    print(f"Result: {result}")
