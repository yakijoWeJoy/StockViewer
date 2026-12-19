// Stock data is fetched through our own server functions (functions/api/*).
// API keys are kept on the server and are never shipped to the browser.
export const API_CONFIG = {
  BASE_URL: '/api',
  TIMEOUT: 10000,
  CACHE_DURATION: parseInt(import.meta.env.VITE_CACHE_DURATION) || 300000 // 5 minutes
};
