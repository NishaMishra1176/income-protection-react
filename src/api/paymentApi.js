import axios from 'axios';

const PAYMENT_SERVICE_URL = import.meta.env.VITE_PAYMENT_SERVICE_URL || 'http://localhost:8085';
const GATEWAY_URL = 'http://localhost:8080';

// Custom axios client for Payment Service with Gateway fallback
const paymentClient = axios.create({
  timeout: 6000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Attach JWT token if available
paymentClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && !token.startsWith('DEMO_JWT_')) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Execute request against Direct Payment Service (:8085), falling back to Gateway (:8080)
 */
const requestWithFallback = async (method, path, data = null, params = null) => {
  try {
    const url = `${PAYMENT_SERVICE_URL}${path}`;
    const response = await paymentClient({ method, url, data, params });
    return response.data;
  } catch (directErr) {
    // Fallback via API Gateway
    try {
      const gatewayUrl = `${GATEWAY_URL}${path}`;
      const response = await paymentClient({ method, url: gatewayUrl, data, params });
      return response.data;
    } catch {
      throw directErr;
    }
  }
};

export const paymentApi = {
  /**
   * Create Razorpay payment order
   */
  createOrder: async ({ userId, policyId, amount, currency = 'INR', description = '' }) => {
    return await requestWithFallback('POST', '/api/payments/create-order', {
      userId,
      policyId,
      amount,
      currency,
      description,
    });
  },

  /**
   * Verify HMAC-SHA256 signature on backend
   */
  verifyPayment: async ({ razorpayOrderId, razorpayPaymentId, razorpaySignature, paymentMethod = 'UPI' }) => {
    return await requestWithFallback('POST', '/api/payments/verify', {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      paymentMethod,
    });
  },

  /**
   * Get payment details by payment record ID
   */
  getPaymentById: async (paymentId) => {
    return await requestWithFallback('GET', `/api/payments/${paymentId}`);
  },

  /**
   * Get payment history for current user
   */
  getUserPayments: async (userId) => {
    return await requestWithFallback('GET', `/api/payments/user/${userId}`);
  },

  /**
   * Get payment details by Razorpay Order ID
   */
  getPaymentByOrderId: async (orderId) => {
    return await requestWithFallback('GET', `/api/payments/order/${orderId}`);
  },

  /**
   * Compute authentic HMAC-SHA256 signature for test validation
   */
  getDemoSignature: async (orderId, paymentId) => {
    return await requestWithFallback('GET', `/api/payments/demo/signature?orderId=${orderId}&paymentId=${paymentId}`);
  },
};

export default paymentApi;
