// SMS Service for Library Management System
// Supports multiple free SMS providers

// SMS Provider Configuration
const SMS_PROVIDERS = {
  TEXTLOCAL: 'textlocal',
  MSG91: 'msg91',
  TWILIO: 'twilio',
  VONAGE: 'vonage',
};

// Default configuration for different providers
const DEFAULT_CONFIG = {
  [SMS_PROVIDERS.TEXTLOCAL]: {
    apiKey: '',
    sender: 'TXTLCL',
    baseUrl: 'https://api.textlocal.in/send/',
    freeLimit: 100,
  },
  [SMS_PROVIDERS.MSG91]: {
    apiKey: '',
    sender: 'LIBRARY',
    baseUrl: 'https://api.msg91.com/api/v5/flow/',
    freeLimit: 100,
  },
  [SMS_PROVIDERS.TWILIO]: {
    accountSid: '',
    authToken: '',
    fromNumber: '',
    freeLimit: 15,
  },
  [SMS_PROVIDERS.VONAGE]: {
    apiKey: '',
    apiSecret: '',
    fromNumber: '',
    freeLimit: 20,
  },
};

// SMS Templates
const SMS_TEMPLATES = {
  feeReminder: {
    textlocal: 'Dear {name}, your library fee of Rs.{amount} is due on {due_date}. Seat: {seat}. Pay now to avoid interruption. - {library}',
    msg91: 'Dear {name}, your library fee of Rs.{amount} is due on {due_date}. Seat: {seat}. Pay now to avoid interruption. - {library}',
    twilio: 'Dear {name}, your library fee of Rs.{amount} is due on {due_date}. Seat: {seat}. Pay now to avoid interruption. - {library}',
    vonage: 'Dear {name}, your library fee of Rs.{amount} is due on {due_date}. Seat: {seat}. Pay now to avoid interruption. - {library}',
  },
  paymentConfirmation: {
    textlocal: 'Thank you {name}! Payment of Rs.{amount} received on {date}. Receipt: {receipt}. Your library access is active. - {library}',
    msg91: 'Thank you {name}! Payment of Rs.{amount} received on {date}. Receipt: {receipt}. Your library access is active. - {library}',
    twilio: 'Thank you {name}! Payment of Rs.{amount} received on {date}. Receipt: {receipt}. Your library access is active. - {library}',
    vonage: 'Thank you {name}! Payment of Rs.{amount} received on {date}. Receipt: {receipt}. Your library access is active. - {library}',
  },
  overdueNotice: {
    textlocal: 'URGENT: {name}, your library fee of Rs.{amount} is {days} days overdue. Pay immediately to restore access. - {library}',
    msg91: 'URGENT: {name}, your library fee of Rs.{amount} is {days} days overdue. Pay immediately to restore access. - {library}',
    twilio: 'URGENT: {name}, your library fee of Rs.{amount} is {days} days overdue. Pay immediately to restore access. - {library}',
    vonage: 'URGENT: {name}, your library fee of Rs.{amount} is {days} days overdue. Pay immediately to restore access. - {library}',
  },
  welcomeMessage: {
    textlocal: 'Welcome {name} to {library}! Your seat {seat} is ready. Study hours: {hours}. Enjoy learning! - {library}',
    msg91: 'Welcome {name} to {library}! Your seat {seat} is ready. Study hours: {hours}. Enjoy learning! - {library}',
    twilio: 'Welcome {name} to {library}! Your seat {seat} is ready. Study hours: {hours}. Enjoy learning! - {library}',
    vonage: 'Welcome {name} to {library}! Your seat {seat} is ready. Study hours: {hours}. Enjoy learning! - {library}',
  },
};

// Load SMS configuration from localStorage
const loadSMSConfig = () => {
  try {
    const savedConfig = localStorage.getItem('library_sms_config');
    return savedConfig ? JSON.parse(savedConfig) : DEFAULT_CONFIG;
  } catch (error) {
    console.error('Error loading SMS config:', error);
    return DEFAULT_CONFIG;
  }
};

// Save SMS configuration to localStorage
const saveSMSConfig = (config) => {
  try {
    localStorage.setItem('library_sms_config', JSON.stringify(config));
    return true;
  } catch (error) {
    console.error('Error saving SMS config:', error);
    return false;
  }
};

// Get current SMS configuration
export const getSMSConfig = () => {
  return loadSMSConfig();
};

// Update SMS configuration
export const updateSMSConfig = (provider, config) => {
  const currentConfig = loadSMSConfig();
  currentConfig[provider] = { ...currentConfig[provider], ...config };
  return saveSMSConfig(currentConfig);
};

// Check if SMS provider is configured
export const isSMSProviderConfigured = (provider) => {
  const config = loadSMSConfig();
  const providerConfig = config[provider];
  
  if (!providerConfig) return false;
  
  switch (provider) {
    case SMS_PROVIDERS.TEXTLOCAL:
    case SMS_PROVIDERS.MSG91:
      return !!providerConfig.apiKey;
    case SMS_PROVIDERS.TWILIO:
      return !!(providerConfig.accountSid && providerConfig.authToken && providerConfig.fromNumber);
    case SMS_PROVIDERS.VONAGE:
      return !!(providerConfig.apiKey && providerConfig.apiSecret && providerConfig.fromNumber);
    default:
      return false;
  }
};

// Get available free SMS count for a provider
export const getFreeSMSCount = (provider) => {
  const config = loadSMSConfig();
  return config[provider]?.freeLimit || 0;
};

// Send SMS using TextLocal (Free tier: 100 SMS/month)
export const sendSMSTextLocal = async (phone, message, sender = 'TXTLCL') => {
  try {
    const config = loadSMSConfig();
    const textlocalConfig = config[SMS_PROVIDERS.TEXTLOCAL];
    
    if (!textlocalConfig.apiKey) {
      throw new Error('TextLocal API key not configured');
    }
    
    // Remove +91 prefix if present and format for TextLocal
    const formattedPhone = phone.replace('+91', '').replace(/\s/g, '');
    
    const params = new URLSearchParams({
      apikey: textlocalConfig.apiKey,
      numbers: formattedPhone,
      message: message,
      sender: sender,
      test: '0', // Set to 1 for testing (free)
    });
    
    const response = await fetch(`${textlocalConfig.baseUrl}?${params}`, {
      method: 'GET',
    });
    
    const result = await response.json();
    
    if (result.status === 'success') {
      return { success: true, messageId: result.message_id, balance: result.balance };
    } else {
      throw new Error(result.message || 'SMS sending failed');
    }
  } catch (error) {
    console.error('TextLocal SMS error:', error);
    return { success: false, error: error.message };
  }
};

// Send SMS using MSG91 (Free tier: 100 SMS/month)
export const sendSMSMSG91 = async (phone, message, sender = 'LIBRARY') => {
  try {
    const config = loadSMSConfig();
    const msg91Config = config[SMS_PROVIDERS.MSG91];
    
    if (!msg91Config.apiKey) {
      throw new Error('MSG91 API key not configured');
    }
    
    // Remove +91 prefix if present
    const formattedPhone = phone.replace('+91', '').replace(/\s/g, '');
    
    const payload = {
      flow_id: msg91Config.flowId || 'default_flow',
      sender: sender,
      mobiles: formattedPhone,
      VAR1: message, // Custom variable for message
    };
    
    const response = await fetch(msg91Config.baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authkey': msg91Config.apiKey,
      },
      body: JSON.stringify(payload),
    });
    
    const result = await response.json();
    
    if (result.type === 'success') {
      return { success: true, messageId: result.request_id };
    } else {
      throw new Error(result.message || 'SMS sending failed');
    }
  } catch (error) {
    console.error('MSG91 SMS error:', error);
    return { success: false, error: error.message };
  }
};

// Send SMS using Twilio (Free trial: 15 SMS/month)
export const sendSMSTwilio = async (phone, message) => {
  try {
    const config = loadSMSConfig();
    const twilioConfig = config[SMS_PROVIDERS.TWILIO];
    
    if (!twilioConfig.accountSid || !twilioConfig.authToken || !twilioConfig.fromNumber) {
      throw new Error('Twilio configuration incomplete');
    }
    
    // Format phone for Twilio (add + if not present)
    const formattedPhone = phone.startsWith('+') ? phone : `+${phone}`;
    
    const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${twilioConfig.accountSid}/Messages.json`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${btoa(`${twilioConfig.accountSid}:${twilioConfig.authToken}`)}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        To: formattedPhone,
        From: twilioConfig.fromNumber,
        Body: message,
      }),
    });
    
    const result = await response.json();
    
    if (result.sid) {
      return { success: true, messageId: result.sid, status: result.status };
    } else {
      throw new Error(result.message || 'SMS sending failed');
    }
  } catch (error) {
    console.error('Twilio SMS error:', error);
    return { success: false, error: error.message };
  }
};

// Send SMS using Vonage (Free trial: 20 SMS/month)
export const sendSMSVonage = async (phone, message) => {
  try {
    const config = loadSMSConfig();
    const vonageConfig = config[SMS_PROVIDERS.VONAGE];
    
    if (!vonageConfig.apiKey || !vonageConfig.apiSecret || !vonageConfig.fromNumber) {
      throw new Error('Vonage configuration incomplete');
    }
    
    // Format phone for Vonage
    const formattedPhone = phone.startsWith('+') ? phone : `+${phone}`;
    
    const params = new URLSearchParams({
      api_key: vonageConfig.apiKey,
      api_secret: vonageConfig.apiSecret,
      to: formattedPhone,
      from: vonageConfig.fromNumber,
      text: message,
    });
    
    const response = await fetch(`https://rest.nexmo.com/sms/json?${params}`, {
      method: 'GET',
    });
    
    const result = await response.json();
    
    if (result.messages && result.messages[0].status === '0') {
      return { success: true, messageId: result.messages[0]['message-id'] };
    } else {
      throw new Error(result.messages?.[0]?.['error-text'] || 'SMS sending failed');
    }
  } catch (error) {
    console.error('Vonage SMS error:', error);
    return { success: false, error: error.message };
  }
};

// Generic SMS sending function that tries multiple providers
export const sendSMS = async (phone, message, preferredProvider = null) => {
  const providers = preferredProvider ? [preferredProvider] : Object.values(SMS_PROVIDERS);
  
  for (const provider of providers) {
    if (!isSMSProviderConfigured(provider)) {
      console.log(`Provider ${provider} not configured, trying next...`);
      continue;
    }
    
    let result;
    switch (provider) {
      case SMS_PROVIDERS.TEXTLOCAL:
        result = await sendSMSTextLocal(phone, message);
        break;
      case SMS_PROVIDERS.MSG91:
        result = await sendSMSMSG91(phone, message);
        break;
      case SMS_PROVIDERS.TWILIO:
        result = await sendSMSTwilio(phone, message);
        break;
      case SMS_PROVIDERS.VONAGE:
        result = await sendSMSVonage(phone, message);
        break;
      default:
        continue;
    }
    
    if (result.success) {
      console.log(`SMS sent successfully via ${provider}`);
      return { ...result, provider };
    }
  }
  
  return { success: false, error: 'All SMS providers failed or not configured' };
};

// Send fee reminder SMS
export const sendFeeReminderSMS = async (student, reminderType = 'monthly') => {
  const currentDate = new Date();
  const nextMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
  
  const message = SMS_TEMPLATES.feeReminder.textlocal
    .replace('{name}', student.name)
    .replace('{amount}', student.feeAmount)
    .replace('{due_date}', nextMonth.toLocaleDateString('en-IN'))
    .replace('{seat}', student.seatNumber)
    .replace('{library}', 'Vishwkarma Library');
  
  return await sendSMS(student.phone, message);
};

// Send payment confirmation SMS
export const sendPaymentConfirmationSMS = async (student, payment) => {
  const message = SMS_TEMPLATES.paymentConfirmation.textlocal
    .replace('{name}', student.name)
    .replace('{amount}', payment.amount)
    .replace('{date}', payment.date)
    .replace('{receipt}', payment.paymentId)
    .replace('{library}', 'Vishwkarma Library');
  
  return await sendSMS(student.phone, message);
};

// Send overdue notice SMS
export const sendOverdueNoticeSMS = async (student, overdueDays) => {
  const message = SMS_TEMPLATES.overdueNotice.textlocal
    .replace('{name}', student.name)
    .replace('{amount}', student.feeAmount)
    .replace('{days}', overdueDays)
    .replace('{library}', 'Vishwkarma Library');
  
  return await sendSMS(student.phone, message);
};

// Send welcome SMS
export const sendWelcomeSMS = async (student) => {
  const message = SMS_TEMPLATES.welcomeMessage.textlocal
    .replace('{name}', student.name)
    .replace('{library}', 'Vishwkarma Library')
    .replace('{seat}', student.seatNumber)
    .replace('{hours}', student.studyHours);
  
  return await sendSMS(student.phone, message);
};

// Bulk send SMS to multiple students
export const sendBulkSMS = async (students, messageTemplate, templateData = {}) => {
  const results = [];
  
  for (const student of students) {
    try {
      // Replace template variables
      let message = messageTemplate;
      Object.keys(templateData).forEach(key => {
        message = message.replace(`{${key}}`, templateData[key]);
      });
      
      // Add student-specific data
      message = message
        .replace('{name}', student.name)
        .replace('{seat}', student.seatNumber)
        .replace('{library}', 'Vishwkarma Library');
      
      const result = await sendSMS(student.phone, message);
      results.push({
        studentId: student.id,
        studentName: student.name,
        phone: student.phone,
        success: result.success,
        error: result.error,
        provider: result.provider,
      });
      
      // Add delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
      
    } catch (error) {
      results.push({
        studentId: student.id,
        studentName: student.name,
        phone: student.phone,
        success: false,
        error: error.message,
      });
    }
  }
  
  return results;
};

// Get SMS service status
export const getSMSStatus = () => {
  const config = loadSMSConfig();
  const status = {};
  
  Object.values(SMS_PROVIDERS).forEach(provider => {
    status[provider] = {
      configured: isSMSProviderConfigured(provider),
      freeLimit: getFreeSMSCount(provider),
      config: config[provider],
    };
  });
  
  return status;
};

// Test SMS configuration
export const testSMSConfiguration = async (provider, testPhone) => {
  if (!isSMSProviderConfigured(provider)) {
    return { success: false, error: 'Provider not configured' };
  }
  
  const testMessage = 'This is a test SMS from Vishwkarma Library Management System.';
  return await sendSMS(testPhone, testMessage, provider);
};
