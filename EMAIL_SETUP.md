## Email Configuration Setup Guide

The auth service supports **SMTP** plus provider fallbacks such as **Brevo**, **SendGrid**, **Resend**, **Mailjet**, and **Mailtrap**. Follow these steps to set up email delivery.

### Option 1: Gmail SMTP (Recommended for Testing)

1. **Enable 2-Factor Authentication on your Gmail account**
   - Go to: https://myaccount.google.com/security
   - Enable 2-Step Verification

2. **Generate App Password**
   - Go to: https://myaccount.google.com/apppasswords
   - Select "Mail" and "Windows Computer" (or your device)
   - Google will generate a 16-character password
   - Copy this password

3. **Update application.yml in booking-service**
   ```yaml
   spring:
     mail:
       host: smtp.gmail.com
       port: 587
       username: your-email@gmail.com
       password: your-16-char-app-password  # Paste the generated password here
       properties:
         mail:
           smtp:
             auth: true
             starttls:
               enable: true
               required: true
   ```

4. **Example Configuration:**
   ```yaml
   spring:
     mail:
       host: smtp.gmail.com
       port: 587
       username: skyline.airways.test@gmail.com
       password: abcd efgh ijkl mnop  # Your 16-char app password
   ```

### Option 2: Environment Variables (Production Safe)

Instead of hardcoding credentials, use environment variables:

**Windows (Command Prompt):**
```cmd
set MAIL_HOST=smtp.gmail.com
set MAIL_PORT=587
set MAIL_USERNAME=your-email@gmail.com
set MAIL_PASSWORD=your-app-password
```

**Windows (PowerShell):**
```powershell
$env:MAIL_HOST = "smtp.gmail.com"
$env:MAIL_PORT = "587"
$env:MAIL_USERNAME = "your-email@gmail.com"
$env:MAIL_PASSWORD = "your-app-password"
$env:EMAIL_BREVO_API_KEY = "your-brevo-api-key"
$env:EMAIL_BREVO_FROM = "mnmiyengar@gmail.com"
```

**Linux/Mac:**
```bash
export MAIL_HOST=smtp.gmail.com
export MAIL_PORT=587
export MAIL_USERNAME=your-email@gmail.com
export MAIL_PASSWORD=your-app-password
```

### Option 3: Other SMTP Servers

**Outlook/Hotmail:**
```yaml
spring:
  mail:
    host: smtp-mail.outlook.com
    port: 587
    username: your-email@outlook.com
    password: your-password
```

**Custom SMTP Server:**
```yaml
spring:
  mail:
    host: your-smtp-host.com
    port: 587  # or 465 for TLS, 25 for plain
    username: your-username
    password: your-password
```

### What the Email Contains

In `auth-service`, the email sender is used for:
- registration confirmation
- login notification
- a manual test email endpoint at `/api/auth/email/test-login`

Brevo uses the sender you added in the Brevo dashboard. If Brevo is configured, the service sends through Brevo first.

### Email Features Implemented

| Feature | Description |
|---------|-------------|
| Beautiful HTML Design | Professional gradient header with Skyline Airways branding |
| Responsive Layout | Works on desktop, tablet, and mobile devices |
| Brevo Fallback | Sends through Brevo when `EMAIL_BREVO_API_KEY` is present |
| Manual Test Endpoint | `/api/auth/email/test-login` for quick email verification |
| Error Handling | Graceful error handling - booking succeeds even if email fails |
| Logging | All email attempts are logged for debugging |

### Testing Email Configuration

1. **Build the project:**
   ```bash
  cd backend/auth-service
   mvn clean package
   ```

2. **Run the service:**
   ```bash
  java -jar target/auth-service-0.0.1-SNAPSHOT.jar
   ```

3. **Make a test email request:**
  - POST to `http://localhost:8085/api/auth/email/test-login`
  - Use a body similar to:
    ```json
    {"email":"mnmiyengar@gmail.com","fullName":"Mithun Iyengar","ipAddress":"127.0.0.1"}
    ```
  - Check your inbox and the auth-service logs

4. **Troubleshooting:**
  - Check logs in console for `"email sent via Brevo"` or `"email sent via SMTP"`
  - If error occurs, look for `"Brevo API failed"` or `"SMTP transport error"`
  - Verify `EMAIL_BREVO_API_KEY` and `EMAIL_BREVO_FROM` are set
  - Verify the sender address is approved in the Brevo dashboard

### Important Notes

- ⚠️ **Gmail App Password:** Must be a 16-character password generated from Google's App Passwords page, NOT your regular Gmail password
- 🔒 **Never commit credentials:** Use environment variables in production
- 📧 **Email Delay:** First email may take 5-10 seconds (normal SMTP behavior)
- ✅ **Non-Blocking:** If email fails, booking still succeeds (logged but doesn't fail the transaction)
- 🌍 **Firewall:** Ensure outbound port 587 (SMTP) is open on your network if SMTP is enabled
- 🔑 **Brevo API key:** Keep it in `EMAIL_BREVO_API_KEY`; do not paste it into source files

### Configuration Used in application.yml

```yaml
spring:
  mail:
    host: ${MAIL_HOST:smtp.gmail.com}
    port: ${MAIL_PORT:587}
    username: ${MAIL_USERNAME:your-email@gmail.com}
    password: ${MAIL_PASSWORD:your-app-password}
    properties:
      mail:
        smtp:
          auth: true
          starttls:
            enable: true
            required: true
          connectiontimeout: 5000
          timeout: 5000
          writetimeout: 5000
email:
  brevo:
    api-key: ${EMAIL_BREVO_API_KEY:}
    from: ${EMAIL_BREVO_FROM:${MAIL_USERNAME:}}
```

The configuration supports both default values (for development) and environment variables (for production).
