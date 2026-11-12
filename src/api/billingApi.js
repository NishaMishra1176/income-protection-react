import axiosClient from './axiosClient';
import { MOCK_PAYMENTS, MOCK_LEDGER } from '../data/mockData';

export const billingApi = {
  // ==========================================
  // HEALTH & PLANS
  // ==========================================

  /**
   * Health check for Billing & Ledger Service
   * GET /api/v1/billing/health
   */
  getHealth: async () => {
    const response = await axiosClient.get('/api/v1/billing/health');
    return response.data?.data || response.data;
  },

  /**
   * Retrieve all premium plans
   * GET /api/v1/billing/plans
   */
  getPlans: async () => {
    const response = await axiosClient.get('/api/v1/billing/plans');
    return response.data?.data || response.data || [];
  },

  /**
   * Calculate premium estimate using actuarial rules
   * POST /api/v1/billing/premium/calculate
   */
  calculatePremium: async (calcData) => {
    const response = await axiosClient.post('/api/v1/billing/premium/calculate', calcData);
    return response.data?.data || response.data;
  },

  // ==========================================
  // PAYMENT TRANSACTIONS (RAZORPAY & BILLING)
  // ==========================================

  /**
   * Create Razorpay Payment Order (Test Mode)
   * POST /api/v1/payments/create-order
   * @param {Object} orderData - { userId, amount, subscriptionId, policyId, currency, description }
   */
  createPaymentOrder: async (orderData) => {
    const response = await axiosClient.post('/api/v1/payments/create-order', {
      userId: orderData.userId ? Number(orderData.userId) : null,
      amount: Number(orderData.amount),
      subscriptionId: orderData.subscriptionId ? Number(orderData.subscriptionId) : null,
      policyId: orderData.policyId ? Number(orderData.policyId) : null,
      currency: orderData.currency || 'INR',
      description: orderData.description || 'Insurance Policy Premium',
    });
    return response.data?.data || response.data;
  },

  /**
   * Verify Razorpay Payment Signature and write CREDIT entry to Financial Ledger
   * POST /api/v1/payments/verify
   * @param {Object} verifyData - { razorpayOrderId, razorpayPaymentId, razorpaySignature }
   */
  verifyPayment: async (verifyData) => {
    const response = await axiosClient.post('/api/v1/payments/verify', {
      razorpayOrderId: verifyData.razorpayOrderId,
      razorpayPaymentId: verifyData.razorpayPaymentId,
      razorpaySignature: verifyData.razorpaySignature || 'test_signature',
    });
    return response.data?.data || response.data;
  },

  /**
   * Record payment failure / checkout dismissal
   * POST /api/v1/payments/fail/{orderId}
   */
  recordPaymentFailure: async (orderId, reason = 'Checkout dismissed by user') => {
    const response = await axiosClient.post(`/api/v1/payments/fail/${orderId}?reason=${encodeURIComponent(reason)}`);
    return response.data?.data || response.data;
  },

  /**
   * Retrieve payment history for a specific user
   * GET /api/v1/payments/user/{userId}
   */
  getUserPayments: async (userId) => {
    try {
      const response = await axiosClient.get(`/api/v1/payments/user/${userId}`);
      const list = response.data?.data || response.data;
      return { data: Array.isArray(list) ? list : [], isMock: false };
    } catch (err) {
      console.warn('getUserPayments notice:', err.message);
      const token = localStorage.getItem('token');
      if (token && token.startsWith('DEMO_JWT_')) {
        return { data: MOCK_PAYMENTS, isMock: true };
      }
      return { data: [], isMock: false, error: err.message };
    }
  },

  /**
   * Retrieve payment transaction details by ID
   * GET /api/v1/payments/{paymentId}
   */
  getPaymentById: async (paymentId) => {
    const response = await axiosClient.get(`/api/v1/payments/${paymentId}`);
    return response.data?.data || response.data;
  },

  /**
   * Compute valid HMAC-SHA256 signature helper for quick verification
   * GET /api/v1/payments/demo/signature
   */
  getDemoSignature: async (orderId, paymentId) => {
    const response = await axiosClient.get(`/api/v1/payments/demo/signature?orderId=${orderId}&paymentId=${paymentId}`);
    return response.data?.data || response.data;
  },

  // ==========================================
  // FINANCIAL LEDGER (IMMUTABLE AUDIT TRAIL)
  // ==========================================

  /**
   * Retrieve immutable financial ledger entries for a user
   * GET /api/v1/ledger/user/{userId}
   */
  getUserLedger: async (userId) => {
    try {
      const response = await axiosClient.get(`/api/v1/ledger/user/${userId}`);
      const list = response.data?.data || response.data;
      return { data: Array.isArray(list) ? list : [], isMock: false };
    } catch (err) {
      console.warn('getUserLedger notice:', err.message);
      const token = localStorage.getItem('token');
      if (token && token.startsWith('DEMO_JWT_')) {
        return { data: MOCK_LEDGER, isMock: true };
      }
      return { data: [], isMock: false, error: err.message };
    }
  },

  /**
   * Retrieve all platform financial ledger entries (Admin)
   * GET /api/v1/ledger/all
   */
  getAllLedgerAdmin: async () => {
    try {
      const response = await axiosClient.get('/api/v1/ledger/all');
      const list = response.data?.data || response.data;
      return { data: Array.isArray(list) ? list : [], isMock: false };
    } catch (err) {
      console.warn('getAllLedgerAdmin fallback notice:', err.message);
      return { data: MOCK_LEDGER, isMock: true };
    }
  },

  /**
   * Retrieve ledger entry by Transaction ID
   * GET /api/v1/ledger/{transactionId}
   */
  getLedgerByTransactionId: async (transactionId) => {
    const response = await axiosClient.get(`/api/v1/ledger/${transactionId}`);
    return response.data?.data || response.data;
  },

  // ==========================================
  // SUBSCRIPTIONS (BILLING CYCLES & ACTIVE COVERAGE)
  // ==========================================

  /**
   * Retrieve all platform subscriptions (Admin)
   * GET /api/v1/subscriptions/all
   */
  getAllSubscriptionsAdmin: async () => {
    let list = [];
    try {
      const response = await axiosClient.get('/api/v1/subscriptions/all');
      const payload = response.data?.data || response.data;
      if (Array.isArray(payload)) list = payload;
    } catch (err) {
      console.warn('getAllSubscriptionsAdmin fallback notice:', err.message);
    }

    try {
      const stored = localStorage.getItem('coverly_user_subscriptions');
      if (stored) {
        const localSubs = JSON.parse(stored);
        if (Array.isArray(localSubs)) {
          const seen = new Set(list.map((s) => s.subscriptionNumber || s.id));
          for (const s of localSubs) {
            if (!seen.has(s.subscriptionNumber || s.id)) {
              list.unshift(s);
              seen.add(s.subscriptionNumber || s.id);
            }
          }
        }
      }
    } catch (e) {}

    return { data: list, isMock: false };
  },

  /**
   * Retrieve subscriptions for a specific user
   * GET /api/v1/subscriptions/user/{userId}
   */
  getUserSubscriptions: async (userId, status = null) => {
    try {
      const params = status && status !== 'ALL' ? { status } : {};
      const response = await axiosClient.get(`/api/v1/subscriptions/user/${userId}`, { params });
      const list = response.data?.data || response.data;
      return { data: Array.isArray(list) ? list : [], isMock: false };
    } catch (err) {
      console.warn('getUserSubscriptions fallback notice:', err.message);
      return { data: [], isMock: true };
    }
  },

  /**
   * Cancel an active subscription
   * POST /api/v1/subscriptions/{id}/cancel
   */
  cancelSubscription: async (subscriptionId, reason = 'Cancelled by user') => {
    const response = await axiosClient.post(`/api/v1/subscriptions/${subscriptionId}/cancel`, { reason });
    return response.data?.data || response.data;
  },

  /**
   * Backward-compatibility helper for paying simulated premium
   */
  payPremium: async (paymentDetails) => {
    return billingApi.createPaymentOrder({
      userId: paymentDetails.userId || 1,
      amount: paymentDetails.amount || 299,
      policyId: paymentDetails.policyId,
      description: paymentDetails.planName || 'Monthly Premium Payment',
    });
  },
};

export default billingApi;
