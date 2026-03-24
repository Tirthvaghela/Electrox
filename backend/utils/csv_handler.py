import csv
import io
import secrets
import string

def generate_password(length=10):
    """Generate a random password"""
    characters = string.ascii_letters + string.digits
    password = ''.join(secrets.choice(characters) for _ in range(length))
    return password

def parse_csv_file(file_content):
    """
    Parse CSV file content and return list of participants
    Expected CSV format: name,email (only 2 columns)
    Role will be assigned later when creating election
    """
    participants = []
    errors = []
    
    try:
        # Decode if bytes
        if isinstance(file_content, bytes):
            file_content = file_content.decode('utf-8')
        
        # Parse CSV
        csv_reader = csv.DictReader(io.StringIO(file_content))
        
        # Validate headers
        required_headers = ['name', 'email']
        headers = csv_reader.fieldnames
        
        if not all(header in headers for header in required_headers):
            return {
                "success": False,
                "message": f"CSV must contain columns: name, email",
                "participants": []
            }
        
        # Process each row
        for idx, row in enumerate(csv_reader, start=2):
            # Validate required fields
            if not row.get('name') or not row.get('email'):
                errors.append(f"Row {idx}: Missing required fields")
                continue
            
            participant = {
                "name": row['name'].strip(),
                "real_email": row['email'].strip().lower(),  # Real email for sending credentials
            }
            
            participants.append(participant)
        
        return {
            "success": True,
            "message": f"Successfully parsed {len(participants)} participants",
            "participants": participants,
            "errors": errors
        }
    
    except Exception as e:
        return {
            "success": False,
            "message": f"Error parsing CSV: {str(e)}",
            "participants": []
        }

def validate_email(email):
    """Basic email validation"""
    import re
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None


def generate_system_email(name, role, index, organization_name=None):
    """
    Generate a unique system email for a user
    Format: firstname.lastname@orgname.electrox.com (if organization provided)
    Format: firstname.lastname.role.index@electrox.system (if no organization)
    """
    # Clean name and create email-friendly version
    name_parts = name.lower().strip().split()
    if len(name_parts) >= 2:
        email_prefix = f"{name_parts[0]}.{name_parts[1]}"
    else:
        email_prefix = name_parts[0] if name_parts else "user"
    
    # Remove special characters
    email_prefix = ''.join(c for c in email_prefix if c.isalnum() or c == '.')
    
    # If organization name provided, use it in domain
    if organization_name:
        # Clean organization name for domain
        org_domain = organization_name.lower().strip()
        org_domain = ''.join(c for c in org_domain if c.isalnum() or c in [' ', '-'])
        org_domain = org_domain.replace(' ', '')  # Remove spaces
        
        # ALWAYS include role to distinguish voters from candidates
        system_email = f"{email_prefix}.{role}{index}@{org_domain}.electrox.com"
    else:
        # Fallback to old format
        system_email = f"{email_prefix}.{role}{index}@electrox.system"
    
    return system_email
