import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiClient from '@/api/api';

/**
 * Lead Analytics Slice - Lead dashboard analytics state
 */

const LEAD_TOKEN_KEY = 'lead_token';

const getLeadAuthHeader = () => {
  const token = localStorage.getItem(LEAD_TOKEN_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchLeadAnalytics = createAsyncThunk(
  'leadAnalytics/summary',
  async (leadId, { rejectWithValue }) => {
    try {
      const response = await apiClient.get(`/analytics/leads/${leadId}`, {
        headers: getLeadAuthHeader()
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || error.message);
    }
  }
);

export const fetchMonthlyLeads = createAsyncThunk(
  'leadAnalytics/monthly',
  async ({ leadId, year }, { rejectWithValue }) => {
    try {
      const params = year ? `?year=${year}` : '';
      const response = await apiClient.get(`/analytics/leads/${leadId}/monthly${params}`, {
        headers: getLeadAuthHeader()
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || error.message);
    }
  }
);

export const fetchServiceWiseLeads = createAsyncThunk(
  'leadAnalytics/serviceWise',
  async (leadId, { rejectWithValue }) => {
    try {
      const response = await apiClient.get(`/analytics/leads/${leadId}/service-wise`, {
        headers: getLeadAuthHeader()
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || error.message);
    }
  }
);

export const fetchTrendComparison = createAsyncThunk(
  'leadAnalytics/trend',
  async (leadId, { rejectWithValue }) => {
    try {
      const response = await apiClient.get(`/analytics/leads/${leadId}/trend`, {
        headers: getLeadAuthHeader()
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || error.message);
    }
  }
);

const leadAnalyticsSlice = createSlice({
  name: 'leadAnalytics',
  initialState: {
    summary: null,
    monthlyData: null,
    serviceWiseData: null,
    trendData: null,
    loading: false,
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchLeadAnalytics.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchLeadAnalytics.fulfilled, (state, action) => {
        state.summary = action.payload;
        state.loading = false;
      })
      .addCase(fetchLeadAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchMonthlyLeads.fulfilled, (state, action) => {
        state.monthlyData = {
          labels: action.payload.labels || [],
          datasets: [{
            label: 'Leads',
            data: action.payload.data || [],
            backgroundColor: 'rgba(59, 130, 246, 0.5)',
            borderColor: 'rgb(59, 130, 246)',
            borderWidth: 1
          }]
        };
      })
      .addCase(fetchServiceWiseLeads.fulfilled, (state, action) => {
        state.serviceWiseData = {
          labels: action.payload.labels || [],
          datasets: [{
            data: action.payload.data || [],
            backgroundColor: [
              'rgba(59, 130, 246, 0.7)',
              'rgba(16, 185, 129, 0.7)',
              'rgba(245, 158, 11, 0.7)',
              'rgba(239, 68, 68, 0.7)',
              'rgba(139, 92, 246, 0.7)'
            ],
            borderWidth: 1
          }]
        };
      })
      .addCase(fetchTrendComparison.fulfilled, (state, action) => {
        const data = action.payload;
        if (data?.thisMonth && data?.lastMonth) {
          state.trendData = {
            labels: data.thisMonth.data?.map(d => `Day ${d.day}`) || [],
            datasets: [
              {
                label: data.thisMonth.label || 'This Month',
                data: data.thisMonth.data?.map(d => d.count) || [],
                borderColor: 'rgb(59, 130, 246)',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                fill: true,
                tension: 0.3
              },
              {
                label: data.lastMonth.label || 'Last Month',
                data: data.lastMonth.data?.map(d => d.count) || [],
                borderColor: 'rgb(16, 185, 129)',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                fill: true,
                tension: 0.3
              }
            ]
          };
        }
      });
  }
});

export default leadAnalyticsSlice.reducer;

// Selectors
export const selectLeadSummary = (state) => state.leadAnalytics.summary;
export const selectMonthlyData = (state) => state.leadAnalytics.monthlyData;
export const selectServiceWiseData = (state) => state.leadAnalytics.serviceWiseData;
export const selectTrendData = (state) => state.leadAnalytics.trendData;
export const selectAnalyticsLoading = (state) => state.leadAnalytics.loading;
