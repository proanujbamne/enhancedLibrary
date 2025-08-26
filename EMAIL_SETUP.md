# Email Notification System Setup Guide

## Overview
The Library Management System now includes an automated email notification system for:
- Monthly fee reminders
- Overdue fee notices
- Payment confirmations
- Welcome emails for new students

## Features
✅ **Automated Monthly Reminders** - Sends fee reminders on the 25th of each month at 10:00 AM
✅ **Overdue Notices** - Automatically sends notices 5 days after fees are due
✅ **Bulk Email Sending** - Send reminders to all students with pending fees
✅ **Email Templates** - Professional email templates for different notification types
✅ **Scheduling System** - Browser-based scheduler that runs automatically
✅ **Retry Mechanism** - Automatic retry for failed emails (up to 3 attempts)

## Setup Instructions

### Step 1: Create EmailJS Account
1. Go to [EmailJS.com](https://www.emailjs.com)
2. Sign up for a free account
3. Verify your email address

### Step 2: Create Email Service
1. In EmailJS dashboard, go to "Email Services"
2. Click "Add New Service"
3. Choose your email provider (Gmail, Outlook, etc.)
4. Follow the authentication steps
5. Note down your **Service ID**

### Step 3: Create Email Templates
1. Go to "Email Templates" in EmailJS dashboard
2. Create the following templates:

#### Template 1: Fee Reminder (`fee_reminder_template`)
```html
Subject: Fee Reminder - Vishwkarma Library

Dear {{to_name}},

This is a friendly reminder that your monthly library fees are due.

Student Details:
- Name: {{student_name}}
- Seat Number: {{seat_number}}
- Plan Type: {{plan_type}}
- Fee Amount: ₹{{fee_amount}}
- Due Date: {{due_date}}

Please ensure timely payment to avoid any service interruptions.

Contact Information:
{{contact_info}}

Best regards,
{{library_name}} Team
```

#### Template 2: Payment Confirmation (`payment_confirmation_template`)
```html
Subject: Payment Confirmation - Vishwkarma Library

Dear {{to_name}},

Thank you for your payment. Here are the details:

Payment Details:
- Amount: ₹{{payment_amount}}
- Date: {{payment_date}}
- Method: {{payment_method}}
- Receipt #: {{receipt_number}}

Student: {{student_name}}

Your library access remains active. Thank you for your prompt payment.

Best regards,
{{library_name}} Team
```

#### Template 3: Welcome Email (`welcome_template`)
```html
Subject: Welcome to Vishwkarma Library

Dear {{to_name}},

Welcome to {{library_name}}! We're excited to have you as a member.

Your Details:
- Name: {{student_name}}
- Join Date: {{join_date}}
- Seat Number: {{seat_number}}
- Plan Type: {{plan_type}}
- Study Hours: {{study_hours}}

Please familiarize yourself with our library rules and enjoy your study time.

Contact: {{contact_info}}
Website: {{website}}

Best regards,
{{library_name}} Team
```

#### Template 4: Overdue Notice (`overdue_notice_template`)
```html
Subject: Overdue Fee Notice - Vishwkarma Library

Dear {{to_name}},

This is an overdue notice for your library fees.

Student Details:
- Name: {{student_name}}
- Seat Number: {{seat_number}}
- Plan Type: {{plan_type}}
- Fee Amount: ₹{{fee_amount}}
- Days Overdue: {{overdue_days}}

Please make immediate payment to restore your library access.

Contact: {{contact_info}}

Best regards,
{{library_name}} Team
```

### Step 4: Get Your EmailJS Credentials
1. Go to "Account" → "API Keys"
2. Note down your **User ID**
3. For each template, note down the **Template ID**

### Step 5: Configure the System
1. Open the Library Management System
2. Go to "Communication" tab
3. Click "Email Config"
4. Enter your credentials:
   - **Service ID**: From Step 2
   - **Template ID**: Use the fee reminder template ID
   - **User ID**: From Step 4
5. Click "Save Configuration"

## How It Works

### Automated Scheduling
- **Monthly Reminders**: Automatically sent on the 25th of each month at 10:00 AM
- **Overdue Notices**: Sent 5 days after fees are due
- **Scheduler**: Runs in the browser and checks every minute for due reminders

### Manual Actions
- **Send Fee Reminders**: Manually trigger fee reminders for all students
- **Send Overdue Notices**: Manually send overdue notices
- **Cancel Reminders**: Cancel scheduled reminders if needed

### Email Delivery
- Emails are sent through EmailJS's infrastructure
- Free tier allows 200 emails per month
- Paid plans available for higher volumes

## Configuration Options

### Reminder Timing
- **Monthly Reminder Day**: 25th of each month (configurable in code)
- **Reminder Time**: 10:00 AM (configurable in code)
- **Grace Period**: 5 days before sending overdue notices (configurable in code)

### Retry Settings
- **Max Retries**: 3 attempts for failed emails
- **Retry Delay**: 5 seconds between retry attempts

## Troubleshooting

### Common Issues

1. **"EmailJS not loaded" error**
   - Check if EmailJS CDN is loaded in index.html
   - Ensure internet connection is working

2. **"Service not configured" error**
   - Verify your EmailJS credentials in the Communication tab
   - Check that all three IDs are entered correctly

3. **Emails not sending**
   - Verify your EmailJS account is active
   - Check if you've reached the free tier limit (200 emails/month)
   - Verify your email service is properly connected

4. **Scheduler not running**
   - Check browser console for errors
   - Ensure the Communication tab has been visited at least once
   - Refresh the page to restart the scheduler

### Testing
1. Use the "Send Fee Reminders" button to test email delivery
2. Check EmailJS dashboard for delivery status
3. Monitor browser console for any error messages

## Security Notes
- EmailJS credentials are stored in localStorage (browser storage)
- For production use, consider moving to a backend service
- Never share your EmailJS credentials publicly

## Support
- EmailJS Documentation: [https://www.emailjs.com/docs/](https://www.emailjs.com/docs/)
- EmailJS Community: [https://community.emailjs.com/](https://community.emailjs.com/)

## Cost
- **Free Tier**: 200 emails/month
- **Paid Plans**: Starting from $15/month for 1,000 emails
- **Enterprise**: Custom pricing for high-volume needs

---

**Note**: The email system works entirely in the browser using EmailJS. No backend server is required, making it perfect for simple deployments and testing.
