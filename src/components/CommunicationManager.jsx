import React, { useState, useEffect } from 'react';
import { 
  Mail, 
  Clock, 
  Send, 
  Settings, 
  AlertCircle, 
  CheckCircle, 
  X, 
  RefreshCw,
  Calendar,
  Users,
  MessageSquare,
  Bell
} from 'lucide-react';
import { 
  initializeEmailService, 
  sendBulkFeeReminders, 
  sendFeeReminder,
  getEmailServiceStatus,
  isEmailServiceConfigured
} from '../services/emailService';
import { 
  getSMSConfig,
  updateSMSConfig,
  isSMSProviderConfigured,
  getSMSStatus,
  testSMSConfiguration,
  sendBulkSMS
} from '../services/smsService';
import { 
  initializeReminderScheduler, 
  getSchedulerStatus, 
  triggerFeeReminders,
  getScheduledReminders,
  cancelReminder,
  clearAllReminders,
  REMINDER_TYPES
} from '../services/reminderScheduler';

const CommunicationManager = () => {
  const [emailStatus, setEmailStatus] = useState({});
  const [smsStatus, setSmsStatus] = useState({});
  const [schedulerStatus, setSchedulerStatus] = useState({});
  const [scheduledReminders, setScheduledReminders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState({ show: false, message: '', type: 'success' });
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showSMSConfigModal, setShowSMSConfigModal] = useState(false);
  const [emailConfig, setEmailConfig] = useState({
    serviceId: '',
    templateId: '',
    userId: '',
  });
  const [smsConfig, setSmsConfig] = useState({
    provider: 'textlocal',
    config: {},
  });
  const [selectedSMSProvider, setSelectedSMSProvider] = useState('textlocal');

  // Load email configuration from localStorage
  useEffect(() => {
    const savedConfig = localStorage.getItem('library_email_config');
    if (savedConfig) {
      setEmailConfig(JSON.parse(savedConfig));
    }
  }, []);

  // Load SMS configuration from localStorage
  useEffect(() => {
    const savedSMSConfig = getSMSConfig();
    setSmsConfig(savedSMSConfig);
  }, []);

  // Initialize services on component mount
  useEffect(() => {
    initializeServices();
    const interval = setInterval(updateStatus, 30000); // Update status every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const initializeServices = async () => {
    try {
      // Initialize email service
      const emailInitialized = initializeEmailService();
      
      // Initialize reminder scheduler
      const schedulerInitialized = initializeReminderScheduler();
      
      // Update status
      updateStatus();
      
      if (emailInitialized && schedulerInitialized) {
        showNotification('Communication services initialized successfully', 'success');
      }
    } catch (error) {
      console.error('Error initializing communication services:', error);
      showNotification('Error initializing communication services', 'error');
    }
  };

  const updateStatus = () => {
    try {
      const emailStatus = getEmailServiceStatus();
      const smsStatus = getSMSStatus();
      const schedulerStatus = getSchedulerStatus();
      const reminders = getScheduledReminders();
      
      setEmailStatus(emailStatus);
      setSmsStatus(smsStatus);
      setSchedulerStatus(schedulerStatus);
      setScheduledReminders(reminders);
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: '', type: 'success' }), 4000);
  };

  const handleSendFeeReminders = async () => {
    setIsLoading(true);
    try {
      const success = await triggerFeeReminders(REMINDER_TYPES.MONTHLY_FEE);
      if (success) {
        showNotification('Fee reminders sent successfully', 'success');
      } else {
        showNotification('Some fee reminders failed to send', 'error');
      }
      updateStatus();
    } catch (error) {
      console.error('Error sending fee reminders:', error);
      showNotification('Error sending fee reminders', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendOverdueNotices = async () => {
    setIsLoading(true);
    try {
      const success = await triggerFeeReminders(REMINDER_TYPES.OVERDUE_NOTICE);
      if (success) {
        showNotification('Overdue notices sent successfully', 'success');
      } else {
        showNotification('Some overdue notices failed to send', 'error');
      }
      updateStatus();
    } catch (error) {
      console.error('Error sending overdue notices:', error);
      showNotification('Error sending overdue notices', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelReminder = (reminderId) => {
    try {
      const cancelled = cancelReminder(reminderId);
      if (cancelled) {
        showNotification('Reminder cancelled successfully', 'success');
        updateStatus();
      }
    } catch (error) {
      console.error('Error cancelling reminder:', error);
      showNotification('Error cancelling reminder', 'error');
    }
  };

  const handleClearAllReminders = () => {
    if (window.confirm('Are you sure you want to clear all scheduled reminders? This action cannot be undone.')) {
      try {
        clearAllReminders();
        showNotification('All reminders cleared successfully', 'success');
        updateStatus();
      } catch (error) {
        console.error('Error clearing reminders:', error);
        showNotification('Error clearing reminders', 'error');
      }
    }
  };

  const handleSaveEmailConfig = () => {
    try {
      localStorage.setItem('library_email_config', JSON.stringify(emailConfig));
      showNotification('Email configuration saved successfully', 'success');
      setShowConfigModal(false);
      updateStatus();
    } catch (error) {
      console.error('Error saving email configuration:', error);
      showNotification('Error saving email configuration', 'error');
    }
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleString('en-IN');
  };

  const getReminderTypeLabel = (type) => {
    switch (type) {
      case REMINDER_TYPES.MONTHLY_FEE:
        return 'Monthly Fee Reminder';
      case REMINDER_TYPES.OVERDUE_NOTICE:
        return 'Overdue Notice';
      case REMINDER_TYPES.WELCOME_EMAIL:
        return 'Welcome Email';
      case REMINDER_TYPES.PAYMENT_CONFIRMATION:
        return 'Payment Confirmation';
      default:
        return type;
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      scheduled: { color: 'bg-blue-100 text-blue-800', icon: Clock },
      sent: { color: 'bg-green-100 text-green-800', icon: CheckCircle },
      failed: { color: 'bg-red-100 text-red-800', icon: AlertCircle },
      processing: { color: 'bg-yellow-100 text-yellow-800', icon: RefreshCw },
      cancelled: { color: 'bg-gray-100 text-gray-800', icon: X },
    };

    const config = statusConfig[status] || statusConfig.scheduled;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${config.color}`}>
        <Icon size={12} className="mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
              <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <MessageSquare className="mr-2" size={24} />
            Communication Manager
          </h2>
          <div className="flex space-x-2">
            <button
              onClick={() => setShowSMSConfigModal(true)}
              className="btn btn-secondary flex items-center space-x-2"
            >
              <Settings size={16} />
              <span>SMS Config</span>
            </button>
            <button
              onClick={() => setShowConfigModal(true)}
              className="btn btn-secondary flex items-center space-x-2"
            >
              <Settings size={16} />
              <span>Email Config</span>
            </button>
          </div>
        </div>

      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <Mail className="h-8 w-8 text-blue-500" />
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">Email Service</h3>
              <p className={`text-sm ${emailStatus.configured ? 'text-green-600' : 'text-red-600'}`}>
                {emailStatus.configured ? 'Configured' : 'Not Configured'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <MessageSquare className="h-8 w-8 text-green-500" />
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">SMS Service</h3>
              <p className={`text-sm ${Object.values(smsStatus).some(s => s.configured) ? 'text-green-600' : 'text-red-600'}`}>
                {Object.values(smsStatus).some(s => s.configured) ? 'Configured' : 'Not Configured'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <Bell className="h-8 w-8 text-yellow-500" />
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">Scheduler</h3>
              <p className={`text-sm ${schedulerStatus.isRunning ? 'text-green-600' : 'text-red-600'}`}>
                {schedulerStatus.isRunning ? 'Running' : 'Stopped'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <Users className="h-8 w-8 text-purple-500" />
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-900">Total Reminders</h3>
              <p className="text-2xl font-bold text-gray-900">{schedulerStatus.totalReminders}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-4">
          <button
            onClick={handleSendFeeReminders}
            disabled={isLoading || (!emailStatus.configured && !Object.values(smsStatus).some(s => s.configured))}
            className="btn btn-primary flex items-center space-x-2"
          >
            <Send size={16} />
            <span>Send Fee Reminders</span>
          </button>

          <button
            onClick={handleSendOverdueNotices}
            disabled={isLoading || (!emailStatus.configured && !Object.values(smsStatus).some(s => s.configured))}
            className="btn btn-warning flex items-center space-x-2"
          >
            <AlertCircle size={16} />
            <span>Send Overdue Notices</span>
          </button>

          <button
            onClick={updateStatus}
            className="btn btn-secondary flex items-center space-x-2"
          >
            <RefreshCw size={16} />
            <span>Refresh Status</span>
          </button>
        </div>
      </div>

      {/* Scheduled Reminders */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Scheduled Reminders</h3>
          <button
            onClick={handleClearAllReminders}
            className="btn btn-danger text-sm"
          >
            Clear All
          </button>
        </div>

        {scheduledReminders.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No scheduled reminders</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Scheduled For
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Attempts
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {scheduledReminders.map((reminder) => (
                  <tr key={reminder.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {getReminderTypeLabel(reminder.type)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {formatDate(reminder.scheduledTime)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(reminder.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {reminder.attempts}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {reminder.status === 'scheduled' && (
                        <button
                          onClick={() => handleCancelReminder(reminder.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Email Configuration Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-md shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">Email Service Configuration</h3>
              <button
                onClick={() => setShowConfigModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  EmailJS Service ID
                </label>
                <input
                  type="text"
                  value={emailConfig.serviceId}
                  onChange={(e) => setEmailConfig(prev => ({ ...prev, serviceId: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your EmailJS service ID"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  EmailJS Template ID
                </label>
                <input
                  type="text"
                  value={emailConfig.templateId}
                  onChange={(e) => setEmailConfig(prev => ({ ...prev, templateId: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your EmailJS template ID"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  EmailJS User ID
                </label>
                <input
                  type="text"
                  value={emailConfig.userId}
                  onChange={(e) => setEmailConfig(prev => ({ ...prev, userId: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your EmailJS user ID"
                />
              </div>

              <div className="bg-blue-50 p-3 rounded-md">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> You need to create an account at{' '}
                  <a href="https://www.emailjs.com" target="_blank" rel="noopener noreferrer" className="underline">
                    EmailJS.com
                  </a>{' '}
                  and configure your email service to use this feature.
                </p>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6 pt-4 border-t">
              <button
                onClick={() => setShowConfigModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEmailConfig}
                className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
              >
                Save Configuration
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SMS Configuration Modal */}
      {showSMSConfigModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-lg shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">SMS Service Configuration</h3>
              <button
                onClick={() => setShowSMSConfigModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Provider Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select SMS Provider
                </label>
                <select
                  value={selectedSMSProvider}
                  onChange={(e) => setSelectedSMSProvider(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="textlocal">TextLocal (India) - 100 free SMS/month</option>
                  <option value="msg91">MSG91 (India) - 100 free SMS/month</option>
                  <option value="twilio">Twilio - 15 free SMS/month</option>
                  <option value="vonage">Vonage - 20 free SMS/month</option>
                </select>
              </div>

              {/* TextLocal Configuration */}
              {selectedSMSProvider === 'textlocal' && (
                <div className="space-y-3 p-3 bg-blue-50 rounded-md">
                  <h4 className="font-medium text-blue-800">TextLocal Configuration</h4>
                  <div>
                    <label className="block text-xs font-medium text-blue-700 mb-1">API Key</label>
                    <input
                      type="text"
                      value={smsConfig.textlocal?.apiKey || ''}
                      onChange={(e) => {
                        const newConfig = { ...smsConfig };
                        if (!newConfig.textlocal) newConfig.textlocal = {};
                        newConfig.textlocal.apiKey = e.target.value;
                        setSmsConfig(newConfig);
                      }}
                      className="w-full px-3 py-2 border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      placeholder="Enter your TextLocal API key"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-blue-700 mb-1">Sender ID (Optional)</label>
                    <input
                      type="text"
                      value={smsConfig.textlocal?.sender || 'TXTLCL'}
                      onChange={(e) => {
                        const newConfig = { ...smsConfig };
                        if (!newConfig.textlocal) newConfig.textlocal = {};
                        newConfig.textlocal.sender = e.target.value;
                        setSmsConfig(newConfig);
                      }}
                      className="w-full px-3 py-2 border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      placeholder="TXTLCL"
                    />
                  </div>
                </div>
              )}

              {/* MSG91 Configuration */}
              {selectedSMSProvider === 'msg91' && (
                <div className="space-y-3 p-3 bg-green-50 rounded-md">
                  <h4 className="font-medium text-green-800">MSG91 Configuration</h4>
                  <div>
                    <label className="block text-xs font-medium text-green-700 mb-1">API Key</label>
                    <input
                      type="text"
                      value={smsConfig.msg91?.apiKey || ''}
                      onChange={(e) => {
                        const newConfig = { ...smsConfig };
                        if (!newConfig.msg91) newConfig.msg91 = {};
                        newConfig.msg91.apiKey = e.target.value;
                        setSmsConfig(newConfig);
                      }}
                      className="w-full px-3 py-2 border border-green-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                      placeholder="Enter your MSG91 API key"
                    />
                  </div>
                </div>
              )}

              {/* Twilio Configuration */}
              {selectedSMSProvider === 'twilio' && (
                <div className="space-y-3 p-3 bg-purple-50 rounded-md">
                  <h4 className="font-medium text-purple-800">Twilio Configuration</h4>
                  <div>
                    <label className="block text-xs font-medium text-purple-700 mb-1">Account SID</label>
                    <input
                      type="text"
                      value={smsConfig.twilio?.accountSid || ''}
                      onChange={(e) => {
                        const newConfig = { ...smsConfig };
                        if (!newConfig.twilio) newConfig.twilio = {};
                        newConfig.twilio.accountSid = e.target.value;
                        setSmsConfig(newConfig);
                      }}
                      className="w-full px-3 py-2 border border-purple-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                      placeholder="Enter your Twilio Account SID"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-purple-700 mb-1">Auth Token</label>
                    <input
                      type="password"
                      value={smsConfig.twilio?.authToken || ''}
                      onChange={(e) => {
                        const newConfig = { ...smsConfig };
                        if (!newConfig.twilio) newConfig.twilio = {};
                        newConfig.twilio.authToken = e.target.value;
                        setSmsConfig(newConfig);
                      }}
                      className="w-full px-3 py-2 border border-purple-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                      placeholder="Enter your Twilio Auth Token"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-purple-700 mb-1">From Number</label>
                    <input
                      type="text"
                      value={smsConfig.twilio?.fromNumber || ''}
                      onChange={(e) => {
                        const newConfig = { ...smsConfig };
                        if (!newConfig.twilio) newConfig.twilio = {};
                        newConfig.twilio.fromNumber = e.target.value;
                        setSmsConfig(newConfig);
                      }}
                      className="w-full px-3 py-2 border border-purple-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                      placeholder="+1234567890"
                    />
                  </div>
                </div>
              )}

              {/* Vonage Configuration */}
              {selectedSMSProvider === 'vonage' && (
                <div className="space-y-3 p-3 bg-orange-50 rounded-md">
                  <h4 className="font-medium text-orange-800">Vonage Configuration</h4>
                  <div>
                    <label className="block text-xs font-medium text-orange-700 mb-1">API Key</label>
                    <input
                      type="text"
                      value={smsConfig.vonage?.apiKey || ''}
                      onChange={(e) => {
                        const newConfig = { ...smsConfig };
                        if (!newConfig.vonage) newConfig.vonage = {};
                        newConfig.vonage.apiKey = e.target.value;
                        setSmsConfig(newConfig);
                      }}
                      className="w-full px-3 py-2 border border-orange-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                      placeholder="Enter your Vonage API key"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-orange-700 mb-1">API Secret</label>
                    <input
                      type="password"
                      value={smsConfig.vonage?.apiSecret || ''}
                      onChange={(e) => {
                        const newConfig = { ...smsConfig };
                        if (!newConfig.vonage) newConfig.vonage = {};
                        newConfig.vonage.apiSecret = e.target.value;
                        setSmsConfig(newConfig);
                      }}
                      className="w-full px-3 py-2 border border-orange-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                      placeholder="Enter your Vonage API secret"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-orange-700 mb-1">From Number</label>
                    <input
                      type="text"
                      value={smsConfig.vonage?.fromNumber || ''}
                      onChange={(e) => {
                        const newConfig = { ...smsConfig };
                        if (!newConfig.vonage) newConfig.vonage = {};
                        newConfig.vonage.fromNumber = e.target.value;
                        setSmsConfig(newConfig);
                      }}
                      className="w-full px-3 py-2 border border-orange-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                      placeholder="+1234567890"
                    />
                  </div>
                </div>
              )}

              <div className="bg-yellow-50 p-3 rounded-md">
                <p className="text-sm text-yellow-800">
                  <strong>Free SMS Services:</strong>
                  <br />• TextLocal & MSG91: 100 free SMS/month (India)
                  <br />• Twilio: 15 free SMS/month (Global)
                  <br />• Vonage: 20 free SMS/month (Global)
                </p>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6 pt-4 border-t">
              <button
                onClick={() => setShowSMSConfigModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  // Save SMS configuration
                  Object.keys(smsConfig).forEach(provider => {
                    if (smsConfig[provider]) {
                      updateSMSConfig(provider, smsConfig[provider]);
                    }
                  });
                  showNotification('SMS configuration saved successfully', 'success');
                  setShowSMSConfigModal(false);
                  updateStatus();
                }}
                className="px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700"
              >
                Save Configuration
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notification */}
      {notification.show && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg flex items-center space-x-2 ${
          notification.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
        }`}>
          {notification.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          <span>{notification.message}</span>
          <button onClick={() => setNotification({ show: false, message: '', type: 'success' })}>
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
};

export default CommunicationManager;
