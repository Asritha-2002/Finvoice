import apiClient, { API_BASE_URL } from './apiClient';

/**
 * API Service - All backend API calls
 */

// ============================================================================
// Authentication APIs
// ============================================================================

export const authAPI = {
  // Register new user
  register: async (userData) => {
    const response = await apiClient.post('/users', userData);
    return response.data;
  },

  // Login
  login: async (credentials) => {
    const response = await apiClient.post('/users/login', credentials);
    return response.data;
  },

  // Verify email
  verifyEmail: async (token) => {
    const response = await apiClient.get(`/users/verify-email?token=${token}`);
    return response.data;
  },
};

// ============================================================================
// Wallet APIs
// ============================================================================

export const walletAPI = {
  // Get user wallet
  getMyWallet: async () => {
    const response = await apiClient.get('/wallets/me');
    return response.data;
  },

  // Create wallet
  createWallet: async (userId) => {
    const response = await apiClient.post('/wallets', { user_id: userId });
    return response.data;
  },
};

// ============================================================================
// Template APIs
// ============================================================================

export const templateAPI = {
  // Get all templates
  getTemplates: async (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    const response = await apiClient.get(`/reports/templates?${params}`);
    return response.data;
  },

  // Get template by ID
  getTemplateById: async (templateId) => {
    const response = await apiClient.get(`/reports/templates/${templateId}`);
    return response.data;
  },

  // Get template form HTML
  getTemplateForm: async (templateId) => {
    const response = await apiClient.get(`/reports/templates/${templateId}/form`);
    return response.data;
  },
};

// ============================================================================
// Report APIs (Main Feature)
// ============================================================================

export const reportAPI = {
  // Apply form data to template and get calculated Excel
  applyFormData: async (templateId, formData) => {
    const response = await apiClient.post(
      `/reports/templates/${templateId}/apply-form`,
      formData
    );
    return response.data;
  },

  // Download Excel file from database
  getExcelDownloadUrl: (fileId) => {
    return `${API_BASE_URL}/reports/download/${fileId}/excel`;
  },

  // Download AI report (updated for MongoDB storage)
  getAIReportDownloadUrl: (fileId) => {
    return `${API_BASE_URL}/reports/download/${fileId}/ai-report`;
  },

  // Legacy download URL (for backwards compatibility)
  getLegacyDownloadUrl: (templateId, fileName) => {
    return `${API_BASE_URL}/reports/templates/${templateId}/download/${fileName}`;
  },

  // Apply edits from FinalWorkings (or any sheet updates)
  applyFinalEdits: async (templateId, updates, recalculate = true) => {
    const response = await apiClient.post(
      `/reports/templates/${templateId}/apply-final`,
      { updates, recalculate }
    );
    return response.data;
  },

  // Export current data to PDF
  exportToPdf: async (jsonData) => {
    const response = await apiClient.post(`/reports/export/pdf`, { jsonData });
    return response.data;
  },

  // Export current data to JSON file
  exportToJson: async (jsonData) => {
    const response = await apiClient.post(`/reports/export/json`, { jsonData });
    return response.data;
  },

  // Create report record
  createReport: async (reportData) => {
    const response = await apiClient.post('/reports', reportData);
    return response.data;
  },

  // Get all reports
  getReports: async () => {
    const response = await apiClient.get('/reports');
    return response.data;
  },

  // Get single report
  getReportById: async (reportId) => {
    const response = await apiClient.get(`/reports/${reportId}`);
    return response.data;
  },

  // Delete report
  deleteReport: async (reportId) => {
    const response = await apiClient.delete(`/reports/${reportId}`);
    return response.data;
  },

  // Upload report JSON
  uploadReportJson: async (reportId, jsonData) => {
    const response = await apiClient.post(`/reports/${reportId}/upload-json`, {
      finalData: jsonData,
    });
    return response.data;
  },

  // Generate full AI-enhanced report (Excel PDFs + AI content)
  generateFullReport: async (templateId, formData, options = {}) => {
    const {
      aiApiKey = null,
      aiProvider = 'grok',
      sheets
    } = options || {};

    console.log('🔗 [endpoints.generateFullReport] templateId:', templateId, 'type:', typeof templateId);
    const payload = formData ? { ...formData } : {};

    if (Array.isArray(sheets) && sheets.length) {
      payload.selectedSheets = sheets;
    }

    if (aiApiKey) {
      // Map provider to appropriate key name
      if (aiProvider === 'grok' || aiProvider === 'xai') {
        payload.grokApiKey = aiApiKey;
      } else if (aiProvider === 'gemini') {
        payload.geminiApiKey = aiApiKey;
      } else if (aiProvider === 'perplexity') {
        payload.perplexityApiKey = aiApiKey;
      }
    }

    payload.aiProvider = aiProvider;

    const url = `/reports/templates/${templateId}/download-full-report`;
    console.log('🔗 [endpoints.generateFullReport] constructed URL:', url, 'selectedSheets:', payload.selectedSheets?.length || 0);
    const response = await apiClient.post(url, payload);
    return response.data;
  },

  // Download full report file
  getFullReportDownloadUrl: (fileName) => {
    return `${API_BASE_URL}/temp/${fileName}`;
  },
};

// ============================================================================
// Order APIs
// ============================================================================

export const orderAPI = {
  // Create order
  createOrder: async (orderData) => {
    const response = await apiClient.post('/orders', orderData);
    return response.data;
  },

  // Get all orders
  getOrders: async () => {
    const response = await apiClient.get('/orders');
    return response.data;
  },
};

// ============================================================================
// Commission APIs
// ============================================================================

export const commissionAPI = {
  // Get commissions
  getCommissions: async () => {
    const response = await apiClient.get('/commissions');
    return response.data;
  },
};

// ============================================================================
// User Profile APIs
// ============================================================================

export const userAPI = {
  // Get user profile
  getProfile: async () => {
    const response = await apiClient.get('/users/profile');
    return response.data;
  },

  // Update user profile
  updateProfile: async (profileData) => {
    const response = await apiClient.put('/users/profile', profileData);
    return response.data;
  },

  // Create super admin
  createSuperAdmin: async (adminData) => {
    const response = await apiClient.post('/users/create-super-admin', adminData);
    return response.data;
  },

  // Get all users (super admin only)
  getAllUsers: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await apiClient.get(`/users/all?${queryString}`);
    return response.data;
  },

  // Update user role (super admin only)
  updateUserRole: async (userId, role) => {
    const response = await apiClient.put(`/users/${userId}/role`, { role });
    return response.data;
  },

  // Update user credits (super admin only)
  updateUserCredits: async (userId, credits) => {
    const response = await apiClient.put(`/users/${userId}/credits`, credits);
    return response.data;
  },

  // Delete user (super admin only)
  deleteUser: async (userId) => {
    const response = await apiClient.delete(`/users/${userId}`);
    return response.data;
  },
};

// ============================================================================
// Admin APIs (Super Admin Functions)
// ============================================================================

export const adminAPI = {
  // Create super admin
  createSuperAdmin: async (adminData) => {
    const response = await apiClient.post('/users/create-super-admin', adminData);
    return response.data;
  },

  // Get all users (super admin only)
  getAllUsers: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await apiClient.get(`/users/all?${queryString}`);
    return response.data;
  },

  // Update user role (super admin only)
  updateUserRole: async (userId, role) => {
    const response = await apiClient.put(`/users/${userId}/role`, { role });
    return response.data;
  },

  // Update user credits (super admin only)
  updateUserCredits: async (userId, credits) => {
    const response = await apiClient.put(`/users/${userId}/credits`, credits);
    return response.data;
  },

  // Delete user (super admin only)
  deleteUser: async (userId) => {
    const response = await apiClient.delete(`/users/${userId}`);
    return response.data;
  },
};

// ============================================================================
// Excel Files APIs
// ============================================================================

export const excelFileAPI = {
  // Get user's Excel files
  getExcelFiles: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await apiClient.get(`/excel-files?${queryString}`);
    return response.data;
  },

  // Get Excel file details
  getExcelFile: async (fileId) => {
    const response = await apiClient.get(`/excel-files/${fileId}`);
    return response.data;
  },

  // Delete Excel file
  deleteExcelFile: async (fileId) => {
    const response = await apiClient.delete(`/excel-files/${fileId}`);
    return response.data;
  },
};

// ============================================================================
// Scheme Eligibility APIs
// ============================================================================

export const schemeEligibilityAPI = {
  // Check scheme eligibility
  checkEligibility: async (formData) => {
    const response = await apiClient.post('/scheme-eligibility/check-eligibility', formData);
    return response.data;
  },
};

export default {
  auth: authAPI,
  wallet: walletAPI,
  template: templateAPI,
  report: reportAPI,
  order: orderAPI,
  commission: commissionAPI,
  admin: adminAPI,
  user: userAPI,
  excelFile: excelFileAPI,
  schemeEligibility: schemeEligibilityAPI,
};
