// Email Service for Library Management System
// Uses EmailJS (free tier) for sending emails without backend

// EmailJS configuration
const EMAILJS_CONFIG = {
  serviceId: 'YOUR_EMAILJS_SERVICE_ID', // Replace with your EmailJS service ID
  templateId: 'YOUR_EMAILJS_TEMPLATE_ID', // Replace with your EmailJS template ID
  userId: 'YOUR_EMAILJS_USER_ID', // Replace with your EmailJS user ID
};

// Email templates
const EMAIL_TEMPLATES = {
  feeReminder: {
    subject: 'Fee Reminder - Vishwkarma Library',
    template: 'fee_reminder_template',
  },
  paymentConfirmation: {
    subject: 'Payment Confirmation - Vishwkarma Library',
    template: 'payment_confirmation_template',
  },
  welcomeEmail: {
    subject: 'Welcome to Vishwkarma Library',
    template: 'welcome_template',
  },
  overdueNotice: {
    subject: 'Overdue Fee Notice - Vishwkarma Library',
    template: 'overdue_notice_template',
  },
};

// Initialize EmailJS
export const initializeEmailService = () => {
  // Check if EmailJS is loaded
  if (typeof window !== 'undefined' && window.emailjs) {
    window.emailjs.init(EMAILJS_CONFIG.userId);
    return true;
  }
  return false;
};

// Send email using EmailJS
export const sendEmail = async (templateParams, templateName = 'fee_reminder_template') => {
  try {
    if (!window.emailjs) {
      throw new Error('EmailJS not loaded');
    }

    const response = await window.emailjs.send(
      EMAILJS_CONFIG.serviceId,
      templateName,
      templateParams,
      EMAILJS_CONFIG.userId
    );

    console.log('Email sent successfully:', response);
    return { success: true, messageId: response.text };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: error.message };
  }
};

// Send fee reminder email
export const sendFeeReminder = async (student, reminderType = 'monthly') => {
  const currentDate = new Date();
  const nextMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
  
  const templateParams = {
    to_name: student.name,
    to_email: student.email,
    student_name: student.name,
    seat_number: student.seatNumber,
    plan_type: student.planType,
    fee_amount: student.feeAmount,
    due_date: nextMonth.toLocaleDateString('en-IN'),
    reminder_type: reminderType,
    library_name: 'Vishwkarma Library',
    contact_info: '+91 98765 43210',
    website: 'https://vishwkarma-library.com',
  };

  return await sendEmail(templateParams, EMAIL_TEMPLATES.feeReminder.template);
};

// Send payment confirmation email
export const sendPaymentConfirmation = async (student, payment) => {
  const templateParams = {
    to_name: student.name,
    to_email: student.email,
    student_name: student.name,
    payment_amount: payment.amount,
    payment_date: payment.date,
    payment_method: payment.method,
    receipt_number: payment.paymentId,
    library_name: 'Vishwkarma Library',
    contact_info: '+91 98765 43210',
  };

  return await sendEmail(templateParams, EMAIL_TEMPLATES.paymentConfirmation.template);
};

// Send welcome email for new students
export const sendWelcomeEmail = async (student) => {
  const templateParams = {
    to_name: student.name,
    to_email: student.email,
    student_name: student.name,
    join_date: student.joinDate,
    seat_number: student.seatNumber,
    plan_type: student.planType,
    study_hours: student.studyHours,
    library_name: 'Vishwkarma Library',
    contact_info: '+91 98765 43210',
    website: 'https://vishwkarma-library.com',
  };

  return await sendEmail(templateParams, EMAIL_TEMPLATES.welcomeEmail.template);
};

// Send overdue fee notice
export const sendOverdueNotice = async (student, overdueDays) => {
  const templateParams = {
    to_name: student.name,
    to_email: student.email,
    student_name: student.name,
    seat_number: student.seatNumber,
    plan_type: student.planType,
    fee_amount: student.feeAmount,
    overdue_days: overdueDays,
    library_name: 'Vishwkarma Library',
    contact_info: '+91 98765 43210',
    website: 'https://vishwkarma-library.com',
  };

  return await sendEmail(templateParams, EMAIL_TEMPLATES.overdueNotice.template);
};

// Bulk send fee reminders to all students with pending fees
export const sendBulkFeeReminders = async (students) => {
  const pendingStudents = students.filter(student => !student.feesPaid);
  const results = [];

  for (const student of pendingStudents) {
    const result = await sendFeeReminder(student, 'monthly');
    results.push({
      studentId: student.id,
      studentName: student.name,
      email: student.email,
      success: result.success,
      error: result.error,
    });

    // Add delay between emails to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  return results;
};

// Check if EmailJS is properly configured
export const isEmailServiceConfigured = () => {
  return EMAILJS_CONFIG.serviceId !== 'YOUR_EMAILJS_SERVICE_ID' &&
         EMAILJS_CONFIG.templateId !== 'YOUR_EMAILJS_TEMPLATE_ID' &&
         EMAILJS_CONFIG.userId !== 'YOUR_EMAILJS_USER_ID';
};

// Get configuration status
export const getEmailServiceStatus = () => {
  return {
    configured: isEmailServiceConfigured(),
    emailjsLoaded: typeof window !== 'undefined' && !!window.emailjs,
    config: EMAILJS_CONFIG,
  };
};
