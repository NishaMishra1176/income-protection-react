import axios from 'axios';

const GATEWAY_URL =
  localStorage.getItem('api_target_url') ||
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:8080';

const DIRECT_BILLING_URL =
  import.meta.env.VITE_BILLING_API_URL || 'http://localhost:8082';

// Route directly to Billing & Ledger Service (:8082) first so billing, subscriptions,
// payments, and double-entry ledger all target the unified :8082 service without gateway split-routing to :8085.
let preferGatewayFallback = false;

const directBillingClient = axios.create({
  baseURL: DIRECT_BILLING_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

const gatewayBillingClient = axios.create({
  baseURL: GATEWAY_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

const attachAuth = (config) => {
  const token = localStorage.getItem('token');
  if (token && !token.startsWith('DEMO_JWT_')) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

directBillingClient.interceptors.request.use(attachAuth);
gatewayBillingClient.interceptors.request.use(attachAuth);

const isNetworkFailure = (err) =>
  !err?.response &&
  (err?.code === 'ECONNABORTED' ||
    err?.message?.includes('Network Error') ||
    err?.message?.includes('ERR_CONNECTION_REFUSED'));

/**
 * Resolves the authoritative numeric userId from explicit user state, JWT claims, or stored userData.
 */
export const getEffectiveUserId = (explicitUser) => {
  if (typeof explicitUser === 'number' && !Number.isNaN(explicitUser)) {
    return explicitUser;
  }
  if (explicitUser && typeof explicitUser === 'object') {
    const id = explicitUser.id || explicitUser.userId;
    if (id) return Number(id);
  }
  try {
    const token = localStorage.getItem('token');
    if (token && !token.startsWith('DEMO_JWT_') && token.split('.').length === 3) {
      const payloadJson = atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'));
      const claims = JSON.parse(payloadJson);
      const jwtUserId = claims?.userId || claims?.id;
      if (jwtUserId && !Number.isNaN(Number(jwtUserId))) {
        return Number(jwtUserId);
      }
    }
  } catch {
    // Ignore malformed JWT payloads and check userData fallback
  }
  try {
    const stored = JSON.parse(localStorage.getItem('userData') || '{}');
    if (stored?.id || stored?.userId) {
      return Number(stored.id || stored.userId);
    }
  } catch {
    // Ignore malformed JSON
  }
  return 1;
};

/**
 * Executes a billing-ledger-service call directly against :8082 first,
 * falling back to API Gateway (:8080) only if :8082 is unreachable.
 */
export async function callBillingApi(fn) {
  if (preferGatewayFallback) {
    try {
      return await fn(gatewayBillingClient);
    } catch (err) {
      if (isNetworkFailure(err)) {
        preferGatewayFallback = false;
        return fn(directBillingClient);
      }
      throw err;
    }
  }
  try {
    return await fn(directBillingClient);
  } catch (err) {
    const status = err?.response?.status;
    if (isNetworkFailure(err) || status === 404 || status === 502 || status === 503) {
      preferGatewayFallback = true;
      return fn(gatewayBillingClient);
    }
    throw err;
  }
}

export const unwrapEnvelope = (response) => {
  const body = response?.data;
  if (body && typeof body === 'object' && 'data' in body) {
    return body.data;
  }
  return body;
};

export const extractApiError = (err, fallbackMessage = 'Request failed') =>
  err?.response?.data?.message ||
  err?.response?.data?.error ||
  err?.message ||
  fallbackMessage;
