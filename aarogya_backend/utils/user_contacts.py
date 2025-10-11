import os
import json
from datetime import datetime
from typing import List, Dict, Optional

BASE_DIR = "user_contacts"
os.makedirs(BASE_DIR, exist_ok=True)

class UserContactManager:
    def __init__(self):
        self.base_dir = BASE_DIR
    
    def save_user_contacts(self, user_id: str, user_data: Dict) -> bool:
        """
        Save user contact information and emergency contacts
        """
        try:
            filename = f"{user_id}_contacts.json"
            filepath = os.path.join(self.base_dir, filename)
            
            # Add timestamp
            user_data["last_updated"] = datetime.utcnow().isoformat()
            
            with open(filepath, "w", encoding="utf-8") as f:
                json.dump(user_data, f, ensure_ascii=False, indent=2)
            
            return True
        except Exception as e:
            print(f"Error saving user contacts: {e}")
            return False
    
    def get_user_contacts(self, user_id: str) -> Optional[Dict]:
        """
        Get user contact information
        """
        try:
            filename = f"{user_id}_contacts.json"
            filepath = os.path.join(self.base_dir, filename)
            
            if not os.path.exists(filepath):
                return None
            
            with open(filepath, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            print(f"Error loading user contacts: {e}")
            return None
    
    def add_emergency_contact(self, user_id: str, contact_name: str, contact_email: str, 
                            contact_phone: str, relationship: str) -> bool:
        """
        Add an emergency contact for a user
        """
        try:
            user_data = self.get_user_contacts(user_id) or {
                "user_id": user_id,
                "emergency_contacts": []
            }
            
            new_contact = {
                "name": contact_name,
                "email": contact_email,
                "phone": contact_phone,
                "relationship": relationship,
                "added_date": datetime.utcnow().isoformat()
            }
            
            if "emergency_contacts" not in user_data:
                user_data["emergency_contacts"] = []
            
            user_data["emergency_contacts"].append(new_contact)
            
            return self.save_user_contacts(user_id, user_data)
        except Exception as e:
            print(f"Error adding emergency contact: {e}")
            return False
    
    def update_user_info(self, user_id: str, user_name: str, user_email: str, 
                        user_phone: str = "", address: str = "") -> bool:
        """
        Update basic user information
        """
        try:
            user_data = self.get_user_contacts(user_id) or {
                "user_id": user_id,
                "emergency_contacts": []
            }
            
            user_data.update({
                "user_name": user_name,
                "user_email": user_email,
                "user_phone": user_phone,
                "address": address
            })
            
            return self.save_user_contacts(user_id, user_data)
        except Exception as e:
            print(f"Error updating user info: {e}")
            return False
    
    def get_emergency_contacts(self, user_id: str) -> List[Dict]:
        """
        Get all emergency contacts for a user
        """
        user_data = self.get_user_contacts(user_id)
        if not user_data:
            return []
        return user_data.get("emergency_contacts", [])
    
    def delete_emergency_contact(self, user_id: str, contact_index: int) -> bool:
        """
        Delete an emergency contact by index
        """
        try:
            user_data = self.get_user_contacts(user_id)
            if not user_data or "emergency_contacts" not in user_data:
                return False
            
            if 0 <= contact_index < len(user_data["emergency_contacts"]):
                del user_data["emergency_contacts"][contact_index]
                return self.save_user_contacts(user_id, user_data)
            
            return False
        except Exception as e:
            print(f"Error deleting emergency contact: {e}")
            return False

# Global instance
contact_manager = UserContactManager()
