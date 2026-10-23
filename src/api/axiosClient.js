import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

// Global state trackers for connectivity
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
  baseURL: API_BASE_URL,
  timeout: 7000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request interceptor: attach bearer token
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle token expiration and network errors
axiosClient.interceptors.response.use(
  (response) => {
    notifyStatusChange(true);
    return response;
  },
  (error) => {
    if (error.code === 'ECONNABORTED' || error.message?.includes('Network Error') || !error.response) {
      notifyStatusChange(false);
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
