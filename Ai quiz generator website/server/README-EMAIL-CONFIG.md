# Email Configuration for Forgot Password Feature

This document explains how to set up the email functionality for the password reset feature.

## Development Setup

In development mode, the application is configured to use [Ethereal Email](https://ethereal.email/) which is a fake SMTP service for testing emails without actually sending them. When a user requests a password reset, the application will automatically create a test account and display a preview URL in the console.

You don't need to configure any email credentials for this to work in development.

## Production Setup

For production, you need to configure real email credentials. Create a `.env` file in the server directory with the following variables:

```
# Email Configuration
EMAIL_SERVICE=gmail
EMAIL_USERNAME=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@quizapp.com

# Frontend URL (for password reset links)
FRONTEND_URL=https://your-production-domain.com
```

### Notes for Gmail Configuration

If you're using Gmail as your email service:

1. You'll need to enable "Less secure app access" in your Google account settings or
2. Generate an "App Password" if you have 2-factor authentication enabled

### Other Email Services

You can use other email services by changing the `EMAIL_SERVICE` variable. The supported services are:

- gmail
- outlook
- hotmail
- yahoo
- sendgrid
- mailgun

For other services, you may need to modify the transporter configuration in `routes/auth.js`.

## Troubleshooting

If you encounter issues with email sending:

1. Check the server logs for error messages
2. Verify your email credentials
3. Make sure your email service allows sending from third-party applications
4. If using Gmail, check if you need to create an App Password

In development, the email preview URL will be logged to the console, and you can open it in a browser to view the email content.
