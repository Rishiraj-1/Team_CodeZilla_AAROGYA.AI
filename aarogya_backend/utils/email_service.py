import smtplib
import os
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.base import MIMEBase
from email import encoders
from datetime import datetime
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class EmailService:
    def __init__(self):
        # Email configuration from environment variables
        self.smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
        self.smtp_port = int(os.getenv("SMTP_PORT", "587"))
        self.email_address = os.getenv("EMAIL_ADDRESS", "")
        self.email_password = os.getenv("EMAIL_PASSWORD", "")
        
    def send_emergency_email(self, user_email: str, user_name: str, emergency_type: str, 
                           location: str, timestamp: str, additional_info: str = ""):
        """
        Send emergency alert email to user and emergency contacts
        """
        try:
            # Create message
            msg = MIMEMultipart()
            msg['From'] = self.email_address
            msg['To'] = user_email
            msg['Subject'] = f"🚨 EMERGENCY ALERT - {emergency_type.upper()}"
            
            # Email body
            body = f"""
            <html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 2px solid #ff4444; border-radius: 10px;">
                    <h2 style="color: #ff4444; text-align: center; margin-bottom: 20px;">
                        🚨 EMERGENCY ALERT 🚨
                    </h2>
                    
                    <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
                        <h3 style="color: #856404; margin-top: 0;">Emergency Details:</h3>
                        <p><strong>Type:</strong> {emergency_type}</p>
                        <p><strong>User:</strong> {user_name}</p>
                        <p><strong>Location:</strong> {location}</p>
                        <p><strong>Time:</strong> {timestamp}</p>
                        {f'<p><strong>Additional Info:</strong> {additional_info}</p>' if additional_info else ''}
                    </div>
                    
                    <div style="background-color: #f8d7da; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
                        <h3 style="color: #721c24; margin-top: 0;">⚠️ Immediate Action Required:</h3>
                        <ul>
                            <li>Check on the person immediately</li>
                            <li>Call emergency services if needed (911/112)</li>
                            <li>Contact family members or emergency contacts</li>
                            <li>Provide medical assistance if trained to do so</li>
                        </ul>
                    </div>
                    
                    <div style="background-color: #d1ecf1; padding: 15px; border-radius: 5px;">
                        <h3 style="color: #0c5460; margin-top: 0;">Emergency Contacts:</h3>
                        <p>If you cannot reach the person, contact their emergency contacts immediately.</p>
                        <p>This alert was sent automatically by the Aarogya.AI Emergency Detection System.</p>
                    </div>
                    
                    <div style="text-align: center; margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd;">
                        <p style="color: #666; font-size: 12px;">
                            Aarogya.AI Emergency Alert System<br>
                            Sent at: {datetime.now().strftime("%Y-%m-%d %H:%M:%S UTC")}
                        </p>
                    </div>
                </div>
            </body>
            </html>
            """
            
            msg.attach(MIMEText(body, 'html'))
            
            # Send email
            server = smtplib.SMTP(self.smtp_server, self.smtp_port)
            server.starttls()
            server.login(self.email_address, self.email_password)
            text = msg.as_string()
            server.sendmail(self.email_address, user_email, text)
            server.quit()
            
            logger.info(f"Emergency email sent successfully to {user_email}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to send emergency email: {str(e)}")
            return False
    
    def send_emergency_contact_email(self, contact_email: str, contact_name: str, 
                                   user_name: str, emergency_type: str, location: str, 
                                   timestamp: str, user_phone: str = ""):
        """
        Send emergency alert to emergency contacts
        """
        try:
            msg = MIMEMultipart()
            msg['From'] = self.email_address
            msg['To'] = contact_email
            msg['Subject'] = f"🚨 URGENT: Emergency Alert for {user_name}"
            
            body = f"""
            <html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 2px solid #ff4444; border-radius: 10px;">
                    <h2 style="color: #ff4444; text-align: center; margin-bottom: 20px;">
                        🚨 URGENT Emergency Alert 🚨
                    </h2>
                    
                    <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
                        <h3 style="color: #856404; margin-top: 0;">Emergency Details:</h3>
                        <p><strong>Person:</strong> {user_name}</p>
                        <p><strong>Emergency Type:</strong> {emergency_type}</p>
                        <p><strong>Location:</strong> {location}</p>
                        <p><strong>Time:</strong> {timestamp}</p>
                        {f'<p><strong>Phone:</strong> {user_phone}</p>' if user_phone else ''}
                    </div>
                    
                    <div style="background-color: #f8d7da; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
                        <h3 style="color: #721c24; margin-top: 0;">⚠️ Immediate Action Required:</h3>
                        <ul>
                            <li>Contact {user_name} immediately</li>
                            <li>Call emergency services if needed (911/112)</li>
                            <li>Go to the location if possible</li>
                            <li>Contact other family members</li>
                        </ul>
                    </div>
                    
                    <div style="text-align: center; margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd;">
                        <p style="color: #666; font-size: 12px;">
                            Aarogya.AI Emergency Alert System<br>
                            Sent at: {datetime.now().strftime("%Y-%m-%d %H:%M:%S UTC")}
                        </p>
                    </div>
                </div>
            </body>
            </html>
            """
            
            msg.attach(MIMEText(body, 'html'))
            
            server = smtplib.SMTP(self.smtp_server, self.smtp_port)
            server.starttls()
            server.login(self.email_address, self.email_password)
            text = msg.as_string()
            server.sendmail(self.email_address, contact_email, text)
            server.quit()
            
            logger.info(f"Emergency contact email sent successfully to {contact_email}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to send emergency contact email: {str(e)}")
            return False

# Global email service instance
email_service = EmailService()
