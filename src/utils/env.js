// Read a Vite env variable safely. Returns a trimmed string or '' when missing.
// IMPORTANT: do NOT throw at module-load time — these helpers are imported from
// api.js and apiClient.js, so a throw here prevents React from ever mounting
// (blank white page in production). Missing values are handled via fallbacks below.
const readEnv = (key) => {
  const value = import.meta.env[key];
  if (typeof value !== 'string') return '';
  return value.trim();
};

// Default `/api` matches the Vite dev proxy (see vite.config.js) and the prior
// `(VITE_API_BASE_URL || '/api')` behavior. Override with VITE_API_BASE_URL at
// build time to target a direct backend URL (e.g. https://api.example.com/api).
export const getApiBaseUrl = () => {
  const value = readEnv('VITE_API_BASE_URL');
  return (value || '/api').replace(/\/$/, '');
};

// Only used on a button click (AuthPage -> StartVM). Returning '' when unset lets
// the app mount; the click handler will surface a clear fetch error instead of
// crashing the whole bundle.
export const getVmStartUrl = () => readEnv('VITE_VM_START_URL');
