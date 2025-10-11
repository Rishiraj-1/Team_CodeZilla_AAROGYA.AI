import logging
from datetime import datetime
from typing import List, Dict, Optional
from .alerting import send_emergency_telegram_alert, send_emergency_contact_telegram
from .email_service import email_service
from .user_contacts import contact_manager
from .alerts_storage import log_fall_event

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class EmergencyService:
    def __init__(self):
        self.contact_manager = contact_manager
        self.email_service = email_service
    
    def trigger_emergency_alert(self, user_id: str, emergency_type: str, location: str, 
                              additional_info: str = "", video_path: str = None) -> Dict:
        """
        Trigger comprehensive emergency alert system
        """
        try:
            # Get user contact information
            user_data = self.contact_manager.get_user_contacts(user_id)
            if not user_data:
                logger.warning(f"No contact information found for user {user_id}")
                return {
                    "status": "error",
                    "message": "No contact information found for user"
                }
            
            # Extract user information
            user_name = user_data.get("user_name", "Unknown User")
            user_email = user_data.get("user_email", "")
            user_phone = user_data.get("user_phone", "")
            
            # Get emergency contacts
            emergency_contacts = user_data.get("emergency_contacts", [])
            
            # Create timestamp
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S UTC")
            
            # Log the emergency event
            log_fall_event(user_id, emergency_type, location, video_path)
            
            # Results tracking
            results = {
                "user_id": user_id,
                "emergency_type": emergency_type,
                "location": location,
                "timestamp": timestamp,
                "notifications_sent": {
                    "telegram": False,
                    "email_user": False,
                    "email_contacts": [],
                    "telegram_contacts": []
                }
            }
            
            # Send Telegram alert
            try:
                telegram_success = send_emergency_telegram_alert(
                    user_name, emergency_type, location, timestamp, additional_info
                )
                results["notifications_sent"]["telegram"] = telegram_success
            except Exception as e:
                logger.error(f"Failed to send Telegram alert: {e}")
            
            # Send email to user
            if user_email:
                try:
                    email_success = self.email_service.send_emergency_email(
                        user_email, user_name, emergency_type, location, timestamp, additional_info
                    )
                    results["notifications_sent"]["email_user"] = email_success
                except Exception as e:
                    logger.error(f"Failed to send email to user: {e}")
            
            # Send notifications to emergency contacts
            for contact in emergency_contacts:
                contact_name = contact.get("name", "Emergency Contact")
                contact_email = contact.get("email", "")
                contact_phone = contact.get("phone", "")
                relationship = contact.get("relationship", "Emergency Contact")
                
                # Send email to emergency contact
                if contact_email:
                    try:
                        email_success = self.email_service.send_emergency_contact_email(
                            contact_email, contact_name, user_name, emergency_type, 
                            location, timestamp, user_phone
                        )
                        results["notifications_sent"]["email_contacts"].append({
                            "contact": contact_name,
                            "email": contact_email,
                            "success": email_success
                        })
                    except Exception as e:
                        logger.error(f"Failed to send email to contact {contact_name}: {e}")
                        results["notifications_sent"]["email_contacts"].append({
                            "contact": contact_name,
                            "email": contact_email,
                            "success": False
                        })
                
                # Send Telegram to emergency contact (if they have Telegram configured)
                # Note: This would require additional setup for each contact's Telegram
                # For now, we'll just log that we would send it
                logger.info(f"Would send Telegram alert to {contact_name} if configured")
            
            results["status"] = "success"
            results["message"] = "Emergency alerts sent successfully"
            
            logger.info(f"Emergency alert processed for user {user_id}: {results}")
            return results
            
        except Exception as e:
            logger.error(f"Error in emergency alert system: {e}")
            return {
                "status": "error",
                "message": f"Failed to process emergency alert: {str(e)}"
            }
    
    def get_user_emergency_info(self, user_id: str) -> Optional[Dict]:
        """
        Get user's emergency contact information
        """
        return self.contact_manager.get_user_contacts(user_id)
    
    def add_emergency_contact(self, user_id: str, contact_name: str, contact_email: str,
                            contact_phone: str, relationship: str) -> bool:
        """
        Add emergency contact for a user
        """
        return self.contact_manager.add_emergency_contact(
            user_id, contact_name, contact_email, contact_phone, relationship
        )
    
    def update_user_info(self, user_id: str, user_name: str, user_email: str,
                        user_phone: str = "", address: str = "") -> bool:
        """
        Update user's basic information
        """
        return self.contact_manager.update_user_info(
            user_id, user_name, user_email, user_phone, address
        )
    
    def get_emergency_contacts(self, user_id: str) -> List[Dict]:
        """
        Get all emergency contacts for a user
        """
        return self.contact_manager.get_emergency_contacts(user_id)
    
    def delete_emergency_contact(self, user_id: str, contact_index: int) -> bool:
        """
        Delete an emergency contact
        """
        return self.contact_manager.delete_emergency_contact(user_id, contact_index)

# Global emergency service instance
emergency_service = EmergencyService()
