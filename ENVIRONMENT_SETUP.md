# Environment Setup Guide

## Email Configuration Issues

The email service is currently failing because Gmail credentials are not properly configured. Here's how to fix it:

### 1. Create a `.env` file

Create a `.env` file in your project root with the following content:

```bash
# Database
DATABASE_URL="your_database_url_here"

# Email Service (Gmail SMTP)
# IMPORTANT: You need to generate an App Password for your Gmail account
GMAIL_USER="your_email@gmail.com"
GMAIL_APP_PASSWORD="your_16_character_app_password"

# Supabase
NEXT_PUBLIC_SUPABASE_URL="your_supabase_url_here"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your_supabase_anon_key_here"

# Site Configuration
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Admin Configuration
ADMIN_EMAIL="admin@example.com"
```

### 2. Generate Gmail App Password

**DO NOT use your regular Gmail password!** You need to generate an App Password:

1. Go to [Google Account Settings](https://myaccount.google.com/)
2. Navigate to **Security**
3. Enable **2-Step Verification** if not already enabled
4. Go to **App passwords**
5. Select **Mail** as the app and **Other** as the device
6. Click **Generate**
7. Copy the 16-character password (it looks like: `abcd efgh ijkl mnop`)
8. Paste it in your `.env` file as `GMAIL_APP_PASSWORD`

### 3. Common Email Errors and Solutions

#### Error: "Invalid login" or "Username and Password not accepted"
- **Solution**: Check that you're using the App Password, not your regular Gmail password
- **Solution**: Ensure your Gmail address is correct in `GMAIL_USER`

#### Error: "Less secure app access"
- **Solution**: This error occurs when using regular passwords. Always use App Passwords for Gmail SMTP

#### Error: "Gmail credentials not configured"
- **Solution**: Make sure your `.env` file exists and contains the required variables
- **Solution**: Restart your development server after creating the `.env` file

### 4. Test Email Configuration

After setting up your `.env` file, you can test the email service:

1. Restart your development server
2. Try to report a sighting
3. Check the terminal for detailed error messages
4. Check your Gmail for the test email

### 5. Security Notes

- **Never commit your `.env` file to version control**
- **Never share your App Password**
- **App Passwords can be revoked and regenerated if compromised**
- **Each app should have its own unique App Password**

### 6. Alternative Email Services

If Gmail continues to cause issues, you can modify the email service to use:

- **SendGrid** (free tier available)
- **Mailgun** (free tier available)
- **AWS SES** (very cheap)
- **Resend** (developer-friendly)

### 7. Troubleshooting Steps

1. **Check environment variables**: Ensure `.env` file exists and variables are set
2. **Verify Gmail credentials**: Use App Password, not regular password
3. **Check Gmail settings**: Ensure 2FA is enabled and App Passwords are allowed
4. **Restart server**: Environment variables require server restart
5. **Check console logs**: Look for detailed error messages in terminal
6. **Test with simple email**: Try sending a basic test email first

### 8. Quick Test

To quickly test if your email configuration is working, you can run:

```bash
node -e "
require('dotenv').config();
const { sendEmail } = require('./lib/emailService');
sendEmail({
  to: 'test@example.com',
  subject: 'Test Email',
  html: '<h1>Test</h1>'
}).then(console.log).catch(console.error);
"
```

This will help identify if the issue is with the email service configuration or the application logic.
