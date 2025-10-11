import requests
import os
import logging
from datetime import datetime

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Telegram configuration from environment variables
TELEGRAM_BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "YOUR_TELEGRAM_BOT_TOKEN")
TELEGRAM_CHAT_ID = os.getenv("TELEGRAM_CHAT_ID", "YOUR_CHAT_ID")

def send_telegram_alert(message: str, parse_mode: str = "HTML"):
    """
    Send emergency alert to Telegram
    """
    try:
        url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage"
        payload = {
            "chat_id": TELEGRAM_CHAT_ID,
            "text": message,
            "parse_mode": parse_mode
        }
        response = requests.post(url, json=payload, timeout=10)
        
        if response.status_code == 200:
            logger.info("Telegram alert sent successfully")
            return True
        else:
            logger.error(f"Failed to send Telegram alert: {response.text}")
            return False
            
    except Exception as e:
        logger.error(f"Error sending Telegram alert: {str(e)}")
        return False

def send_emergency_telegram_alert(user_name: str, emergency_type: str, location: str, 
                                timestamp: str, additional_info: str = ""):
    """
    Send formatted emergency alert to Telegram
    """
    message = f"""
🚨 <b>EMERGENCY ALERT</b> 🚨

<b>Emergency Type:</b> {emergency_type}
<b>User:</b> {user_name}
<b>Location:</b> {location}
<b>Time:</b> {timestamp}

{additional_info if additional_info else ''}

⚠️ <b>Immediate Action Required:</b>
• Check on the person immediately
• Call emergency services if needed
• Contact family members
• Provide assistance if trained

<i>Sent by Aarogya.AI Emergency Detection System</i>
    """
    
    return send_telegram_alert(message)

def send_emergency_contact_telegram(contact_name: str, user_name: str, emergency_type: str, 
                                  location: str, timestamp: str, user_phone: str = ""):
    """
    Send emergency alert to emergency contacts via Telegram
    """
    message = f"""
🚨 <b>URGENT: Emergency Alert</b> 🚨

<b>Person:</b> {user_name}
<b>Emergency Type:</b> {emergency_type}
<b>Location:</b> {location}
<b>Time:</b> {timestamp}
{'' if not user_phone else f'<b>Phone:</b> {user_phone}'}

⚠️ <b>Immediate Action Required:</b>
• Contact {user_name} immediately
• Call emergency services if needed
• Go to location if possible
• Contact other family members

<i>Sent by Aarogya.AI Emergency Detection System</i>
    """
    
    return send_telegram_alert(message)
