// Automated Reminder Scheduler for Library Management System
// Handles monthly fee reminders and automated notifications

import { sendBulkFeeReminders, sendFeeReminder, sendOverdueNotice } from './emailService';
import { sendFeeReminderSMS, sendOverdueNoticeSMS, sendBulkSMS } from './smsService';
import { getAllStudents } from '../database';

// Reminder types
export const REMINDER_TYPES = {
  MONTHLY_FEE: 'monthly_fee',
  OVERDUE_NOTICE: 'overdue_notice',
  WELCOME_EMAIL: 'welcome_email',
  PAYMENT_CONFIRMATION: 'payment_confirmation',
};

// Reminder schedule configuration
const REMINDER_CONFIG = {
  monthlyFeeReminder: {
    dayOfMonth: 25, // Send reminder on 25th of each month
    time: '10:00', // Send at 10:00 AM
    enabled: true,
  },
  overdueNotice: {
    gracePeriod: 5, // Days after due date to send overdue notice
    enabled: true,
  },
  maxRetries: 3, // Maximum retry attempts for failed communications
  retryDelay: 5000, // 5 seconds delay between retries
  // Communication preferences
  preferSMS: true, // Prefer SMS over email if both are available
  sendBoth: false, // Send both SMS and email (if false, sends only preferred)
};

// Store scheduled reminders
let scheduledReminders = new Map();
let reminderInterval = null;

// Initialize the reminder scheduler
export const initializeReminderScheduler = () => {
  try {
    // Load saved reminders from localStorage
    loadScheduledReminders();
    
    // Start the scheduler
    startScheduler();
    
    // Schedule monthly reminders
    scheduleMonthlyReminders();
    
    console.log('Reminder scheduler initialized successfully');
    return true;
  } catch (error) {
    console.error('Error initializing reminder scheduler:', error);
    return false;
  }
};

// Start the main scheduler loop
const startScheduler = () => {
  if (reminderInterval) {
    clearInterval(reminderInterval);
  }
  
  // Check every minute for due reminders
  reminderInterval = setInterval(() => {
    checkAndSendReminders();
  }, 60000); // 1 minute interval
};

// Schedule monthly fee reminders
export const scheduleMonthlyReminders = () => {
  const now = new Date();
  const currentDay = now.getDate();
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();
  
  // If it's past the reminder day/time this month, schedule for next month
  if (currentDay > REMINDER_CONFIG.monthlyFeeReminder.dayOfMonth || 
      (currentDay === REMINDER_CONFIG.monthlyFeeReminder.dayOfMonth && 
       (currentHour > 10 || (currentHour === 10 && currentMinute > 0)))) {
    
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 
                              REMINDER_CONFIG.monthlyFeeReminder.dayOfMonth, 10, 0);
    scheduleReminder(REMINDER_TYPES.MONTHLY_FEE, nextMonth);
  } else {
    // Schedule for this month
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 
                              REMINDER_CONFIG.monthlyFeeReminder.dayOfMonth, 10, 0);
    scheduleReminder(REMINDER_TYPES.MONTHLY_FEE, thisMonth);
  }
};

// Schedule a reminder
export const scheduleReminder = (type, scheduledTime, data = {}) => {
  const reminderId = `${type}_${Date.now()}`;
  const reminder = {
    id: reminderId,
    type,
    scheduledTime: scheduledTime.getTime(),
    data,
    status: 'scheduled', // scheduled, sent, failed, cancelled
    attempts: 0,
    lastAttempt: null,
    createdAt: Date.now(),
  };
  
  scheduledReminders.set(reminderId, reminder);
  saveScheduledReminders();
  
  console.log(`Reminder scheduled: ${type} for ${scheduledTime.toLocaleString()}`);
  return reminderId;
};

// Check and send due reminders
const checkAndSendReminders = async () => {
  const now = Date.now();
  const dueReminders = [];
  
  // Find all due reminders
  for (const [id, reminder] of scheduledReminders) {
    if (reminder.status === 'scheduled' && reminder.scheduledTime <= now) {
      dueReminders.push({ id, reminder });
    }
  }
  
  // Process due reminders
  for (const { id, reminder } of dueReminders) {
    await processReminder(id, reminder);
  }
};

// Process a single reminder
const processReminder = async (id, reminder) => {
  try {
    reminder.status = 'processing';
    reminder.lastAttempt = Date.now();
    reminder.attempts++;
    
    let success = false;
    
    switch (reminder.type) {
      case REMINDER_TYPES.MONTHLY_FEE:
        success = await sendMonthlyFeeReminders();
        break;
      case REMINDER_TYPES.OVERDUE_NOTICE:
        success = await sendOverdueNotices();
        break;
      default:
        console.warn(`Unknown reminder type: ${reminder.type}`);
        success = false;
    }
    
    if (success) {
      reminder.status = 'sent';
      console.log(`Reminder sent successfully: ${reminder.type}`);
    } else {
      if (reminder.attempts < REMINDER_CONFIG.maxRetries) {
        // Retry after delay
        reminder.status = 'scheduled';
        reminder.scheduledTime = Date.now() + REMINDER_CONFIG.retryDelay;
        console.log(`Reminder failed, retrying: ${reminder.type}`);
      } else {
        reminder.status = 'failed';
        console.error(`Reminder failed after ${reminder.attempts} attempts: ${reminder.type}`);
      }
    }
    
    saveScheduledReminders();
    
  } catch (error) {
    console.error(`Error processing reminder ${id}:`, error);
    reminder.status = 'failed';
    saveScheduledReminders();
  }
};

// Send monthly fee reminders to all students
const sendMonthlyFeeReminders = async () => {
  try {
    const students = getAllStudents();
    let results = [];
    
    // Check communication preferences
    if (REMINDER_CONFIG.preferSMS) {
      // Try SMS first
      results = await sendBulkSMS(students, 'Dear {name}, your library fee of Rs.{feeAmount} is due on {dueDate}. Seat: {seat}. Pay now to avoid interruption. - Vishwkarma Library', {
        feeAmount: (new Date().getMonth() === 11 ? 800 : 500), // Next month fee
        dueDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).toLocaleDateString('en-IN'),
      });
      
      // If SMS fails for some, fall back to email
      const failedSMS = results.filter(r => !r.success);
      if (failedSMS.length > 0 && REMINDER_CONFIG.sendBoth) {
        const emailResults = await sendBulkFeeReminders(failedSMS.map(r => students.find(s => s.id === r.studentId)));
        // Merge results
        results = results.map(r => {
          if (!r.success) {
            const emailResult = emailResults.find(e => e.studentId === r.studentId);
            return emailResult || r;
          }
          return r;
        });
      }
    } else {
      // Try email first
      results = await sendBulkFeeReminders(students);
      
      // If email fails for some, fall back to SMS
      const failedEmail = results.filter(r => !r.success);
      if (failedEmail.length > 0 && REMINDER_CONFIG.sendBoth) {
        const smsResults = await sendBulkSMS(failedEmail.map(r => students.find(s => s.id === r.studentId)), 'Dear {name}, your library fee of Rs.{feeAmount} is due on {dueDate}. Seat: {seat}. Pay now to avoid interruption. - Vishwkarma Library', {
          feeAmount: (new Date().getMonth() === 11 ? 800 : 500),
          dueDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1).toLocaleDateString('en-IN'),
        });
        // Merge results
        results = results.map(r => {
          if (!r.success) {
            const smsResult = smsResults.find(s => s.studentId === r.studentId);
            return smsResult || r;
          }
          return r;
        });
      }
    }
    
    const successCount = results.filter(r => r.success).length;
    const totalCount = results.length;
    
    console.log(`Monthly fee reminders sent: ${successCount}/${totalCount} successful`);
    
    // Log results for monitoring
    results.forEach(result => {
      if (!result.success) {
        console.warn(`Failed to send reminder to ${result.studentName}: ${result.error}`);
      }
    });
    
    return successCount > 0; // Consider successful if at least one communication was sent
    
  } catch (error) {
    console.error('Error sending monthly fee reminders:', error);
    return false;
  }
};

// Send overdue notices to students with pending fees
const sendOverdueNotices = async () => {
  try {
    const students = getAllStudents();
    const pendingStudents = students.filter(student => !student.feesPaid);
    
    const results = [];
    
    for (const student of pendingStudents) {
      // Calculate overdue days
      const lastFeeDate = student.lastFeeDate ? new Date(student.lastFeeDate) : new Date(student.joinDate);
      const now = new Date();
      const overdueDays = Math.floor((now - lastFeeDate) / (1000 * 60 * 60 * 24));
      
      if (overdueDays > REMINDER_CONFIG.overdueNotice.gracePeriod) {
        let result;
        
        // Try preferred communication method first
        if (REMINDER_CONFIG.preferSMS) {
          result = await sendOverdueNoticeSMS(student, overdueDays);
          // If SMS fails and we want both, try email
          if (!result.success && REMINDER_CONFIG.sendBoth) {
            result = await sendOverdueNotice(student, overdueDays);
          }
        } else {
          result = await sendOverdueNotice(student, overdueDays);
          // If email fails and we want both, try SMS
          if (!result.success && REMINDER_CONFIG.sendBoth) {
            result = await sendOverdueNoticeSMS(student, overdueDays);
          }
        }
        
        results.push({
          studentId: student.id,
          studentName: student.name,
          email: student.email,
          phone: student.phone,
          overdueDays,
          success: result.success,
          error: result.error,
          method: result.provider || 'email',
        });
        
        // Add delay between communications
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    const successCount = results.filter(r => r.success).length;
    console.log(`Overdue notices sent: ${successCount}/${results.length} successful`);
    
    return successCount > 0;
    
  } catch (error) {
    console.error('Error sending overdue notices:', error);
    return false;
  }
};

// Manually trigger fee reminders (for testing or immediate sending)
export const triggerFeeReminders = async (type = REMINDER_TYPES.MONTHLY_FEE) => {
  try {
    switch (type) {
      case REMINDER_TYPES.MONTHLY_FEE:
        return await sendMonthlyFeeReminders();
      case REMINDER_TYPES.OVERDUE_NOTICE:
        return await sendOverdueNotices();
      default:
        throw new Error(`Unknown reminder type: ${type}`);
    }
  } catch (error) {
    console.error(`Error triggering ${type} reminders:`, error);
    return false;
  }
};

// Get all scheduled reminders
export const getScheduledReminders = () => {
  return Array.from(scheduledReminders.values());
};

// Cancel a reminder
export const cancelReminder = (reminderId) => {
  if (scheduledReminders.has(reminderId)) {
    const reminder = scheduledReminders.get(reminderId);
    reminder.status = 'cancelled';
    saveScheduledReminders();
    return true;
  }
  return false;
};

// Clear all reminders
export const clearAllReminders = () => {
  scheduledReminders.clear();
  saveScheduledReminders();
};

// Save reminders to localStorage
const saveScheduledReminders = () => {
  try {
    const remindersArray = Array.from(scheduledReminders.values());
    localStorage.setItem('library_scheduled_reminders', JSON.stringify(remindersArray));
  } catch (error) {
    console.error('Error saving scheduled reminders:', error);
  }
};

// Load reminders from localStorage
const loadScheduledReminders = () => {
  try {
    const savedReminders = localStorage.getItem('library_scheduled_reminders');
    if (savedReminders) {
      const remindersArray = JSON.parse(savedReminders);
      scheduledReminders = new Map(remindersArray.map(r => [r.id, r]));
    }
  } catch (error) {
    console.error('Error loading scheduled reminders:', error);
    scheduledReminders = new Map();
  }
};

// Get scheduler status
export const getSchedulerStatus = () => {
  return {
    isRunning: !!reminderInterval,
    totalReminders: scheduledReminders.size,
    scheduledCount: Array.from(scheduledReminders.values()).filter(r => r.status === 'scheduled').length,
    sentCount: Array.from(scheduledReminders.values()).filter(r => r.status === 'sent').length,
    failedCount: Array.from(scheduledReminders.values()).filter(r => r.status === 'failed').length,
    nextReminder: getNextScheduledReminder(),
    config: REMINDER_CONFIG,
  };
};

// Get next scheduled reminder
const getNextScheduledReminder = () => {
  const scheduled = Array.from(scheduledReminders.values())
    .filter(r => r.status === 'scheduled')
    .sort((a, b) => a.scheduledTime - b.scheduledTime);
  
  return scheduled.length > 0 ? scheduled[0] : null;
};

// Stop the scheduler
export const stopScheduler = () => {
  if (reminderInterval) {
    clearInterval(reminderInterval);
    reminderInterval = null;
  }
};

// Cleanup function
export const cleanupScheduler = () => {
  stopScheduler();
  scheduledReminders.clear();
};
