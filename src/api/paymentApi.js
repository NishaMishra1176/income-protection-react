import axiosClient from './axiosClient';

/**
 * Payment API for Razorpay Test Mode & Microservice Ledger Transactions
 * Proxied via Spring Cloud API Gateway (:8080) -> Billing-Ledger Service (:8082)
 */
export const paymentApi = {
  /**
   * Create Razorpay payment order
   * POST /api/v1/payments/create-order
   */
  createOrder: async ({ userId, policyId, subscriptionId, amount, currency = 'INR', description = '' }) => {
    const parsedUserId = Number(userId);
    const validUserId = (!isNaN(parsedUserId) && parsedUserId > 0) ? parsedUserId : 27;

    const parsedPolicyId = Number(policyId);
    const validPolicyId = (!isNaN(parsedPolicyId) && parsedPolicyId > 0) ? parsedPolicyId : 1;

    const parsedAmount = Number(amount);
    const validAmount = (!isNaN(parsedAmount) && parsedAmount > 0) ? parsedAmount : 299;

    const response = await axiosClient.post('/api/v1/payments/create-order', {
      userId: validUserId,
      policyId: validPolicyId,
      subscriptionId: subscriptionId && !isNaN(Number(subscriptionId)) ? Number(subscriptionId) : null,
      amount: validAmount,
      currency: currency || 'INR',
      description: description || `Policy Premium Payment for User #${validUserId}`,
    });
    return response.data?.data || response.data;
  },

  /**
   * Verify HMAC-SHA256 signature on backend and write CREDIT entry to Financial Ledger
   * POST /api/v1/payments/verify
   */
  verifyPayment: async ({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) => {
    const response = await axiosClient.post('/api/v1/payments/verify', {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature: razorpaySignature || 'test_signature',
    });
    return response.data?.data || response.data;
  },

  /**
   * Record payment failure
   * POST /api/v1/payments/fail/{orderId}
   */
  recordFailure: async (orderId, reason = 'Checkout dismissed or failed') => {
    const response = await axiosClient.post(`/api/v1/payments/fail/${orderId}?reason=${encodeURIComponent(reason)}`);
    return response.data?.data || response.data;
  },

  /**
   * Get payment details by primary payment ID
   * GET /api/v1/payments/{paymentId}
   */
  getPaymentById: async (paymentId) => {
    const response = await axiosClient.get(`/api/v1/payments/${paymentId}`);
    return response.data?.data || response.data;
  },

  /**
   * Get payment history for a user
   * GET /api/v1/payments/user/{userId}
   */
  getUserPayments: async (userId) => {
    const response = await axiosClient.get(`/api/v1/payments/user/${userId}`);
    return response.data?.data || response.data || [];
  },

  /**
   * Get payment details by Razorpay Order ID
   * GET /api/v1/payments/order/{orderId}
   */
  getPaymentByOrderId: async (orderId) => {
    const response = await axiosClient.get(`/api/v1/payments/order/${orderId}`);
    return response.data?.data || response.data;
  },

  /**
   * Compute authentic HMAC-SHA256 signature for test validation
   * GET /api/v1/payments/demo/signature
   */
  getDemoSignature: async (orderId, paymentId) => {
    const response = await axiosClient.get(`/api/v1/payments/demo/signature?orderId=${orderId}&paymentId=${paymentId}`);
    return response.data?.data || response.data;
  },
};

export default paymentApi;
