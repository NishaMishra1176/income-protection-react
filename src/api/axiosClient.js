import axios from 'axios';

// Default gateway URL and direct microservice endpoints
const DEFAULT_GATEWAY_URL = 'http://localhost:8080';
const DEFAULT_DIRECT_AUTH_URL = 'http://localhost:8081';
const DEFAULT_DIRECT_BILLING_URL = 'http://localhost:8082';
const DEFAULT_DIRECT_CLAIMS_URL = 'http://localhost:8083';
const DEFAULT_DIRECT_NOTIFICATION_URL = 'http://localhost:8084';
const DEFAULT_DIRECT_PAYMENT_URL = 'http://localhost:8085';
const DEFAULT_DIRECT_CHATBOT_URL = 'http://localhost:8000';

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
  timeout: 10000,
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

// Response interceptor: handle automatic fallback between API Gateway (:8080) and direct microservice ports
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

    // If request to port 8080 failed due to network error, retry directly to the respective microservice
    if (isNetworkError && !config._retry) {
      config._retry = true;
      let directUrl = null;

      const urlPath = config.url || '';
      if (
        urlPath.includes('/api/v1/auth') ||
        urlPath.includes('/api/v1/users') ||
        urlPath.includes('/api/v1/roles') ||
        urlPath.includes('/api/v1/admin') ||
        urlPath.includes('/api/v1/policies') ||
        urlPath.includes('/api/v1/user-policies')
      ) {
        directUrl = DEFAULT_DIRECT_AUTH_URL;
      } else if (urlPath.includes('/api/v1/payments')) {
        directUrl = DEFAULT_DIRECT_PAYMENT_URL;
      } else if (
        urlPath.includes('/api/v1/billing') ||
        urlPath.includes('/api/v1/ledger') ||
        urlPath.includes('/api/v1/subscriptions')
      ) {
        directUrl = DEFAULT_DIRECT_BILLING_URL;
      } else if (
        urlPath.includes('/api/v1/claims') ||
        urlPath.includes('/api/v1/ai')
      ) {
        directUrl = DEFAULT_DIRECT_CLAIMS_URL;
      } else if (urlPath.includes('/api/v1/notifications')) {
        directUrl = DEFAULT_DIRECT_NOTIFICATION_URL;
      } else if (
        urlPath.includes('/api/v1/chat') ||
        urlPath.includes('/api/v1/chatbot') ||
        urlPath.includes('/api/v1/documents')
      ) {
        directUrl = DEFAULT_DIRECT_CHATBOT_URL;
      }

      if (directUrl) {
        try {
          config.baseURL = directUrl;
          const retryResponse = await axios(config);
          notifyStatusChange(true);
          return retryResponse;
        } catch (retryErr) {
          notifyStatusChange(false);
          return Promise.reject(retryErr);
        }
      }
    }

    if (isNetworkError) {
      notifyStatusChange(false);
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
