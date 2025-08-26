# Free SMS Notification System Setup Guide

## 🆓 **Free SMS Services Available**

The Library Management System now supports **multiple free SMS providers** for automated notifications:

### **India-Specific Services (Recommended)**
- **TextLocal**: 100 free SMS/month
- **MSG91**: 100 free SMS/month

### **Global Services**
- **Twilio**: 15 free SMS/month (trial)
- **Vonage**: 20 free SMS/month (trial)

## 🚀 **Quick Start - TextLocal (Recommended for India)**

### **Step 1: Create TextLocal Account**
1. Go to [TextLocal.in](https://www.textlocal.in)
2. Click "Sign Up" and create a free account
3. Verify your mobile number and email
4. Complete KYC verification (required for free SMS)

### **Step 2: Get API Key**
1. Login to TextLocal dashboard
2. Go to "API" → "API Key"
3. Copy your API key (starts with `your_api_key_here`)

### **Step 3: Configure in Library System**
1. Open Library Management System
2. Go to **"Communication"** tab
3. Click **"SMS Config"**
4. Select **"TextLocal"** provider
5. Enter your API key
6. Click **"Save Configuration"**

### **Step 4: Test SMS**
1. Use the **"Send Fee Reminders"** button
2. Check your phone for test SMS
3. Verify delivery in TextLocal dashboard

## 📱 **Alternative: MSG91 Setup**

### **Step 1: Create MSG91 Account**
1. Go to [MSG91.com](https://www.msg91.com)
2. Sign up for free account
3. Verify your mobile number

### **Step 2: Get API Key**
1. Login to MSG91 dashboard
2. Go to "API" section
3. Copy your Auth Key

### **Step 3: Configure**
1. In SMS Config, select **"MSG91"**
2. Enter your API key
3. Save configuration

## 🌍 **Global Services Setup**

### **Twilio Setup**
1. Go to [Twilio.com](https://www.twilio.com)
2. Create free trial account
3. Get Account SID and Auth Token
4. Get a free phone number
5. Configure in SMS Config

### **Vonage Setup**
1. Go to [Vonage.com](https://www.vonage.com)
2. Create free trial account
3. Get API Key and Secret
4. Get a phone number
5. Configure in SMS Config

## ⚙️ **System Configuration**

### **Communication Preferences**
The system automatically:
- **Prefers SMS** over email (configurable)
- **Falls back** to email if SMS fails
- **Sends both** if configured (optional)

### **Automated Scheduling**
- **Monthly reminders**: 25th of each month at 10:00 AM
- **Overdue notices**: 5 days after fees are due
- **Smart fallback**: Tries SMS first, then email

## 📊 **SMS Templates Available**

### **1. Fee Reminder**
```
Dear {name}, your library fee of Rs.{amount} is due on {due_date}. 
Seat: {seat}. Pay now to avoid interruption. - Vishwkarma Library
```

### **2. Payment Confirmation**
```
Thank you {name}! Payment of Rs.{amount} received on {date}. 
Receipt: {receipt}. Your library access is active. - Vishwkarma Library
```

### **3. Overdue Notice**
```
URGENT: {name}, your library fee of Rs.{amount} is {days} days overdue. 
Pay immediately to restore access. - Vishwkarma Library
```

### **4. Welcome Message**
```
Welcome {name} to Vishwkarma Library! Your seat {seat} is ready. 
Study hours: {hours}. Enjoy learning! - Vishwkarma Library
```

## 🔧 **Advanced Configuration**

### **Custom Sender ID**
- **TextLocal**: Customize sender ID (e.g., "LIBRARY", "VISHWKARMA")
- **MSG91**: Use your registered sender ID
- **Twilio/Vonage**: Use your verified phone number

### **Rate Limiting**
- **Delay between SMS**: 1 second (configurable)
- **Bulk sending**: Automatic throttling to avoid API limits
- **Error handling**: Automatic retry for failed SMS

## 💰 **Cost Breakdown**

### **Free Tier Limits**
| Provider | Free SMS/Month | Region | Setup Cost |
|----------|----------------|---------|------------|
| TextLocal | 100 | India | ₹0 |
| MSG91 | 100 | India | ₹0 |
| Twilio | 15 | Global | $0 |
| Vonage | 20 | Global | $0 |

### **Paid Plans (After Free Tier)**
- **TextLocal**: ₹0.15 per SMS
- **MSG91**: ₹0.12 per SMS  
- **Twilio**: $0.0079 per SMS
- **Vonage**: $0.0054 per SMS

## 🧪 **Testing & Troubleshooting**

### **Test SMS Configuration**
1. Configure your SMS provider
2. Use **"Send Fee Reminders"** button
3. Check delivery status in provider dashboard
4. Monitor browser console for errors

### **Common Issues**

#### **"API Key Invalid" Error**
- Verify API key is correct
- Check if account is verified
- Ensure KYC is completed (for Indian providers)

#### **"Sender ID Not Allowed" Error**
- Use default sender ID first
- Apply for custom sender ID approval
- Wait 24-48 hours for approval

#### **"Daily Limit Exceeded" Error**
- Check free tier usage in dashboard
- Wait for next month reset
- Consider upgrading to paid plan

#### **"Mobile Number Invalid" Error**
- Ensure number includes country code (+91 for India)
- Remove spaces and special characters
- Verify number format in provider dashboard

### **Delivery Reports**
- **TextLocal**: Check "Reports" → "SMS Reports"
- **MSG91**: Check "Reports" → "Delivery Reports"
- **Twilio**: Check "Monitor" → "Logs"
- **Vonage**: Check "Reports" → "SMS Reports"

## 📈 **Best Practices**

### **For Indian Libraries**
1. **Start with TextLocal** (100 free SMS/month)
2. **Backup with MSG91** (100 free SMS/month)
3. **Total**: 200 free SMS/month available

### **For Global Libraries**
1. **Start with Twilio** (15 free SMS/month)
2. **Backup with Vonage** (20 free SMS/month)
3. **Total**: 35 free SMS/month available

### **Optimization Tips**
- **Schedule reminders** during business hours
- **Use templates** for consistent messaging
- **Monitor delivery rates** regularly
- **Keep backup providers** configured

## 🔒 **Security & Privacy**

### **Data Protection**
- API keys stored in browser localStorage
- No SMS content stored on servers
- Phone numbers only used for delivery

### **Compliance**
- **GDPR**: Personal data handled per regulations
- **Indian Laws**: Follow TRAI guidelines
- **Consent**: Students provide phone numbers voluntarily

## 📞 **Support & Resources**

### **Provider Support**
- **TextLocal**: [support@textlocal.in](mailto:support@textlocal.in)
- **MSG91**: [support@msg91.com](mailto:support@msg91.com)
- **Twilio**: [help@twilio.com](mailto:help@twilio.com)
- **Vonage**: [support@vonage.com](mailto:support@vonage.com)

### **Documentation**
- **TextLocal**: [https://www.textlocal.in/docs](https://www.textlocal.in/docs)
- **MSG91**: [https://docs.msg91.com](https://docs.msg91.com)
- **Twilio**: [https://www.twilio.com/docs](https://www.twilio.com/docs)
- **Vonage**: [https://developer.nexmo.com](https://developer.nexmo.com)

## 🎯 **Next Steps**

1. **Choose your SMS provider** (TextLocal recommended for India)
2. **Create account** and get API credentials
3. **Configure in Communication Manager**
4. **Test with sample SMS**
5. **Monitor automated reminders**
6. **Scale up** as needed

---

## 🏆 **Why SMS Over Email?**

### **Advantages**
✅ **Higher Open Rate**: 98% vs 20% for emails
✅ **Faster Delivery**: Instant vs minutes/hours
✅ **Better Reach**: Works on all phones
✅ **Cost Effective**: Free tiers available
✅ **Reliable**: No spam filters blocking

### **Perfect For**
- **Fee reminders** (urgent notifications)
- **Overdue notices** (immediate attention)
- **Payment confirmations** (instant receipts)
- **Welcome messages** (first impression)

---

**🎉 Congratulations!** You now have a professional SMS notification system that's completely free to start with. Your library will have better communication with students and improved fee collection rates.
