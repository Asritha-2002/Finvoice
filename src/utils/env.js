const requireEnv = (key) => {
  const value = import.meta.env[key];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`${key} is required`);
  }
  return value.trim();
};

export const getApiBaseUrl = () => requireEnv('VITE_API_BASE_URL').replace(/\/$/, '');
export const getVmStartUrl = () => requireEnv('VITE_VM_START_URL');
