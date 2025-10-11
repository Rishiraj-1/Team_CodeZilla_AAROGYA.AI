# 🚨 Emergency Alert System Setup Guide

This guide will walk you through setting up the **AI Fall Detection Emergency System** with automatic Telegram and Gmail notifications.

## 🎯 **How It Works**

1. **Always-On Camera Monitoring**: The system continuously monitors your camera feed
2. **AI Fall Detection**: Uses AI to automatically detect when someone faints or falls
3. **Instant Alerts**: Automatically sends alerts via Telegram and Gmail to your emergency contacts
4. **No Manual Intervention**: Works completely automatically - no buttons to press

## 🔧 **Setup Requirements**

### 1. **Telegram Bot Setup**

The system uses a Telegram bot to send instant alerts.

#### Steps:
1. **Create a new Telegram Bot**:
   - Open Telegram and search for `@BotFather`
   - Start a chat with `@BotFather` and send `/newbot`
   - Follow the instructions to choose a name and username for your bot
   - `@BotFather` will give you an **HTTP API Token**. This is your `TELEGRAM_BOT_TOKEN`

2. **Get your Chat ID**:
   - Start a chat with your newly created bot
   - Send any message to your bot (e.g., "Hi")
   - Open your web browser and go to `https://api.telegram.org/bot<YOUR_TELEGRAM_BOT_TOKEN>/getUpdates` (replace `<YOUR_TELEGRAM_BOT_TOKEN>` with your bot's token)
   - Look for the `"chat"` object in the JSON response. The `id` field within this object is your `TELEGRAM_CHAT_ID`. It will be a number, possibly negative.

#### Environment Variables:
Add the following to your `.env` file (or set them in your deployment environment):
```
TELEGRAM_BOT_TOKEN=YOUR_TELEGRAM_BOT_TOKEN_HERE
TELEGRAM_CHAT_ID=YOUR_TELEGRAM_CHAT_ID_HERE
```

### 2. **Email Service Setup (Gmail Recommended)**

The system uses SMTP to send email alerts. Gmail is recommended for ease of setup using an App Password.

#### Steps:
1. **Enable 2-Step Verification for your Gmail Account**:
   - Go to your Google Account
   - In the navigation panel, click **Security**
   - Under "How you sign in to Google," click **2-Step Verification**. You might need to sign in
   - Follow the on-screen steps

2. **Generate an App Password**:
   - After enabling 2-Step Verification, go back to the **Security** page
   - Under "How you sign in to Google," click **App passwords**. You might need to sign in
   - At the bottom, click **Select app** and choose "Mail"
   - Click **Select device** and choose "Other (Custom name)"
   - Enter a custom name (e.g., "Aarogya AI Emergency") and click **Generate**
   - A 16-character code will appear in a yellow bar. This is your `EMAIL_PASSWORD`. Copy it immediately as you won't see it again

#### Environment Variables:
Add the following to your `.env` file (or set them in your deployment environment):
```
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
EMAIL_ADDRESS=your_gmail_address@gmail.com
EMAIL_PASSWORD=your_generated_app_password_here
```
*Note: If you are not using Gmail, you will need to find the correct SMTP server and port for your email provider.*

## 🚀 **How to Use**

### 1. **Access the Emergency System**
- Navigate to `/emergency` in your app
- Log in with your account

### 2. **Set Up Your Information**
- Fill in your personal details (name, email, phone, address)
- This information will be included in emergency alerts

### 3. **Add Emergency Contacts**
- Add family members, friends, or caregivers as emergency contacts
- Include their email addresses and phone numbers
- These contacts will receive alerts when a fall is detected

### 4. **Start Monitoring**
- Click **"Start Monitoring"** to begin camera monitoring
- The system will continuously analyze your camera feed
- AI will automatically detect falls and send alerts

### 5. **Test the System**
- Use the **"Test Alert System"** button to verify everything works
- Check that you receive notifications on Telegram and email

## 🔍 **Features**

### **Automatic Fall Detection**
- ✅ **Always-On Monitoring**: Camera runs continuously in background
- ✅ **AI Analysis**: Real-time analysis of camera feed
- ✅ **Instant Detection**: Detects falls immediately when they occur
- ✅ **No False Alarms**: Advanced AI reduces false positives

### **Multi-Channel Alerts**
- ✅ **Telegram Notifications**: Instant messages to Telegram
- ✅ **Email Alerts**: Detailed email notifications with HTML formatting
- ✅ **Contact Management**: Send alerts to multiple emergency contacts
- ✅ **Location Information**: Include current location in alerts

### **User Management**
- ✅ **Personal Information**: Store user details for alerts
- ✅ **Emergency Contacts**: Manage multiple emergency contacts
- ✅ **Alert History**: View history of all alerts sent
- ✅ **Test System**: Verify alert system is working

## 🛡️ **Privacy & Security**

- **Local Processing**: Camera feed is processed locally when possible
- **Secure Transmission**: All data is transmitted securely
- **No Storage**: Camera feed is not stored permanently
- **User Control**: Users can start/stop monitoring at any time

## 🔧 **Troubleshooting**

### **Camera Not Working**
- Check browser permissions for camera access
- Ensure camera is not being used by another application
- Try refreshing the page and granting permissions again

### **Alerts Not Sending**
- Verify Telegram bot token and chat ID are correct
- Check email credentials and SMTP settings
- Test the system using the "Test Alert System" button

### **Fall Detection Not Working**
- Ensure camera is active and monitoring
- Check that the camera feed is clear and well-lit
- Verify the AI detection is running (status should show "Active")

## 📱 **Mobile Usage**

The emergency system works on mobile devices:
- Camera access works on mobile browsers
- Alerts are sent to mobile Telegram and email apps
- Responsive design works on all screen sizes

## 🆘 **Emergency Contacts**

Make sure to add reliable emergency contacts:
- Family members who can respond quickly
- Caregivers or medical professionals
- Neighbors or friends who live nearby
- Include both email and phone numbers for each contact

---

## 🚨 **Important Notes**

- **Test Regularly**: Use the test function to ensure alerts are working
- **Keep Contacts Updated**: Update emergency contact information regularly
- **Monitor System Status**: Check that the camera and AI detection are active
- **Location Accuracy**: Ensure location services are enabled for accurate location in alerts

Your AI Fall Detection Emergency System is now ready to keep you safe! 🛡️