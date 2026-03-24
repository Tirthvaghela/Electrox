from config.db import db
from datetime import datetime
from bson import ObjectId

class Election:
    def __init__(self):
        self.collection = db.elections
    
    def create_election(self, title, description, organizer_email, start_date, end_date, organization_id=None, election_type="single_choice", result_visibility="hidden"):
        """Create a new election"""
        election_data = {
            "title": title,
            "description": description,
            "organizer_email": organizer_email,
            "organization_id": organization_id,  # NEW FIELD
            "start_date": start_date,
            "end_date": end_date,
            "election_type": election_type,
            "status": "draft",  # draft, active, closed
            "result_visibility": result_visibility,  # hidden, live, final_only
            "created_at": datetime.utcnow(),
            "candidates": [],
            "voters": [],
            "votes": [],
            "total_votes": 0
        }
        
        result = self.collection.insert_one(election_data)
        return str(result.inserted_id)
    
    def get_election(self, election_id):
        """Get election by ID"""
        return self.collection.find_one({"_id": ObjectId(election_id)})
    
    def get_elections_by_organizer(self, organizer_email, organization_id=None):
        """Get all elections created by an organizer, optionally filtered by organization"""
        query = {"organizer_email": organizer_email}
        if organization_id:
            query["organization_id"] = organization_id
        elections = list(self.collection.find(query))
        # Convert ObjectId to string for JSON serialization
        for election in elections:
            election["_id"] = str(election["_id"])
        return elections
    
    def get_elections_by_organization(self, organization_id):
        """Get all elections in an organization"""
        elections = list(self.collection.find({"organization_id": organization_id}))
        for election in elections:
            election["_id"] = str(election["_id"])
        return elections
    
    def get_all_elections(self, organization_id=None):
        """Get all elections (for admin), optionally filtered by organization"""
        query = {}
        if organization_id:
            query["organization_id"] = organization_id
        elections = list(self.collection.find(query))
        for election in elections:
            election["_id"] = str(election["_id"])
        return elections
    
    def update_election_status(self, election_id, status):
        """Update election status"""
        return self.collection.update_one(
            {"_id": ObjectId(election_id)},
            {"$set": {"status": status}}
        )
    
    def add_candidates(self, election_id, candidates):
        """Add candidates to election"""
        return self.collection.update_one(
            {"_id": ObjectId(election_id)},
            {"$push": {"candidates": {"$each": candidates}}}
        )
    
    def add_voters(self, election_id, voters):
        """Add voters to election"""
        return self.collection.update_one(
            {"_id": ObjectId(election_id)},
            {"$push": {"voters": {"$each": voters}}}
        )
    
    def cast_vote(self, election_id, voter_email, candidate_email):
        """Record a vote"""
        # Check if voter already voted
        existing_vote = self.collection.find_one({
            "_id": ObjectId(election_id),
            "votes.voter_email": voter_email
        })
        
        if existing_vote:
            return {"success": False, "message": "You have already voted in this election"}
        
        # Add vote
        vote_data = {
            "voter_email": voter_email,
            "candidate_email": candidate_email,
            "voted_at": datetime.utcnow()
        }
        
        result = self.collection.update_one(
            {"_id": ObjectId(election_id)},
            {
                "$push": {"votes": vote_data},
                "$inc": {"total_votes": 1}
            }
        )
        
        return {"success": True, "message": "Vote cast successfully"}
    
    def update_election(self, election_id, update_data):
        """Update election details"""
        return self.collection.update_one(
            {"_id": ObjectId(election_id)},
            {"$set": update_data}
        )
    
    def delete_election(self, election_id):
        """Delete an election"""
        return self.collection.delete_one({"_id": ObjectId(election_id)})
    
    def get_election_results(self, election_id):
        """Get election results"""
        election = self.get_election(election_id)
        if not election:
            return None
        
        # Count votes for each candidate
        vote_counts = {}
        for vote in election.get("votes", []):
            candidate_email = vote["candidate_email"]
            vote_counts[candidate_email] = vote_counts.get(candidate_email, 0) + 1
        
        # Format results
        results = []
        for candidate in election.get("candidates", []):
            results.append({
                "name": candidate["name"],
                "email": candidate["email"],
                "votes": vote_counts.get(candidate["email"], 0)
            })
        
        # Sort by votes (descending)
        results.sort(key=lambda x: x["votes"], reverse=True)
        
        return {
            "election_id": str(election["_id"]),
            "title": election["title"],
            "total_votes": election["total_votes"],
            "total_voters": len(election.get("voters", [])),
            "results": results
        }
    
    def get_voter_elections(self, voter_email):
        """Get elections where user is a voter"""
        elections = list(self.collection.find({
            "voters.email": voter_email
        }))
        
        for election in elections:
            election["_id"] = str(election["_id"])
            # Check if voter has already voted
            has_voted = any(vote["voter_email"] == voter_email for vote in election.get("votes", []))
            election["has_voted"] = has_voted
        
        return elections
    
    def get_candidate_elections(self, candidate_email):
        """Get elections where user is a candidate"""
        elections = list(self.collection.find({
            "candidates.email": candidate_email
        }))
        
        for election in elections:
            election["_id"] = str(election["_id"])
        
        return elections
