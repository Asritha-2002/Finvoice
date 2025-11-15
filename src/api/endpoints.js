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

  // Download Excel file
  getDownloadUrl: (templateId, fileName) => {
    return `${API_BASE_URL}/reports/templates/${templateId}/download/${fileName}`;
  },

  // Download exported file (pdf/json)
  getExportDownloadUrl: (fileName) => `${API_BASE_URL}/reports/download/${fileName}`,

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
  generateFullReport: async (templateId, formData, perplexityApiKey = null) => {
    const payload = { ...formData };
    if (perplexityApiKey) {
      payload.perplexityApiKey = perplexityApiKey;
    }
    const response = await apiClient.post(
      `/reports/templates/${templateId}/download-full-report`,
      payload
    );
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
// Admin APIs
// ============================================================================

export const adminAPI = {
  // Get dashboard stats
  getDashboardStats: async () => {
    const response = await apiClient.get('/admin');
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
};
