import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiClient, { setAuthToken } from '@/api/api';

/**
 * Lead Auth Slice - Lead authentication state
 */

const LEAD_TOKEN_KEY = 'lead_token';
const LEAD_USER_KEY = 'lead_user';

// Get stored token
const getStoredToken = () => localStorage.getItem(LEAD_TOKEN_KEY);
const getStoredUser = () => {
  const user = localStorage.getItem(LEAD_USER_KEY);
  return user ? JSON.parse(user) : null;
};

export const loginLead = createAsyncThunk(
  'leadAuth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/leads/login', { email, password });
      const { token, lead } = response.data;

      if (token) {
        localStorage.setItem(LEAD_TOKEN_KEY, token);
        localStorage.setItem(LEAD_USER_KEY, JSON.stringify(lead));
      }

      return { token, lead };
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Login failed');
    }
  }
);

export const resetLeadPassword = createAsyncThunk(
  'leadAuth/resetPassword',
  async ({ token, newPassword }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/leads/reset-password', { token, newPassword });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Reset failed');
    }
  }
);

export const forgotLeadPassword = createAsyncThunk(
  'leadAuth/forgotPassword',
  async ({ email }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/leads/forgot-password', { email });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Request failed');
    }
  }
);

const leadAuthSlice = createSlice({
  name: 'leadAuth',
  initialState: {
    user: getStoredUser(),
    token: getStoredToken(),
    loading: false,
    error: null,
    isAuthenticated: !!getStoredToken()
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem(LEAD_TOKEN_KEY);
      localStorage.removeItem(LEAD_USER_KEY);
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginLead.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginLead.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.lead;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(loginLead.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(resetLeadPassword.pending, (state) => {
        state.loading = true;
      })
      .addCase(resetLeadPassword.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(resetLeadPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { logout, clearError } = leadAuthSlice.actions;
export const logoutLead = logout;
export default leadAuthSlice.reducer;

// Selectors
export const selectLeadUser = (state) => state.leadAuth.user;
export const selectLeadToken = (state) => state.leadAuth.token;
export const selectIsLeadAuthenticated = (state) => state.leadAuth.isAuthenticated;
