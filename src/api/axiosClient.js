import axios from 'axios';

// Default gateway URL and direct service fallback
const DEFAULT_GATEWAY_URL = 'http://localhost:8080';
const DEFAULT_DIRECT_AUTH_URL = 'http://localhost:8081';

export const getStoredApiBaseUrl = () => {
  return localStorage.getItem('api_target_url') || import.meta.env.VITE_API_BASE_URL || DEFAULT_GATEWAY_URL;
};

export const setStoredApiBaseUrl = (url) => {
  localStorage.setItem('api_target_url', url);
  axiosClient.defaults.baseURL = url;
};

export const API_BASE_URL = getStoredApiBaseUrl();

// Global connectivity trackers
let isLiveGatewayReachable = true;
const listeners = new Set();

export const subscribeGatewayStatus = (callback) => {
  listeners.add(callback);
  callback(isLiveGatewayReachable);
  return () => listeners.delete(callback);
};

const notifyStatusChange = (status) => {
  if (isLiveGatewayReachable !== status) {
    isLiveGatewayReachable = status;
    listeners.forEach((cb) => cb(status));
  }
};

const axiosClient = axios.create({
  baseURL: getStoredApiBaseUrl(),
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request interceptor: dynamically use current baseURL and attach token
axiosClient.interceptors.request.use(
  (config) => {
    config.baseURL = getStoredApiBaseUrl();
    const token = localStorage.getItem('token');
    if (token && !token.startsWith('DEMO_JWT_')) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle automatic fallback between Port 8080 and 8081
axiosClient.interceptors.response.use(
  (response) => {
    notifyStatusChange(true);
    return response;
  },
  async (error) => {
    const config = error.config;
    const isNetworkError =
      error.code === 'ECONNABORTED' ||
      error.message?.includes('Network Error') ||
      error.message?.includes('ERR_CONNECTION_REFUSED') ||
      !error.response;

    // If request to port 8080 failed due to connection refused, and not retried yet, try port 8081 directly for user-policy-service
    if (
      isNetworkError &&
      !config._retry &&
      (config.baseURL.includes(':8080') ||
        config.url?.includes('/api/v1/auth') ||
        config.url?.includes('/api/v1/users') ||
        config.url?.includes('/api/v1/admin') ||
        config.url?.includes('/api/v1/policies') ||
        config.url?.includes('/api/v1/user-policies'))
    ) {
      config._retry = true;
      try {
        config.baseURL = DEFAULT_DIRECT_AUTH_URL;
        const retryResponse = await axios(config);
        // If 8081 succeeded, remember it for subsequent calls
        setStoredApiBaseUrl(DEFAULT_DIRECT_AUTH_URL);
        notifyStatusChange(true);
        return retryResponse;
      } catch (retryErr) {
        notifyStatusChange(false);
        return Promise.reject(retryErr);
      }
    }

    if (isNetworkError) {
      notifyStatusChange(false);
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
