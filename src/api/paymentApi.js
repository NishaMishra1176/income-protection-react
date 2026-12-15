import { callBillingApi, getEffectiveUserId } from './billingClient';

/**
 * Payment Management API wrapper (preserves full ApiResponse<T> envelope for existing checkout callers)
 * Routes via API Gateway (:8080) with cached fallback to Billing & Ledger Service (:8082).
 */
export const paymentApi = {
  createOrder: async (orderData) => {
    const payload = {
      idempotencyKey:
        orderData.idempotencyKey ||
        `ORD-${orderData.userId || 'U'}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...orderData,
    };
    const res = await callBillingApi((client) =>
      client.post('/api/v1/payments/create-order', payload)
    );
    return res.data;
  },

  verifyPayment: async (verifyData) => {
    const res = await callBillingApi((client) =>
      client.post('/api/v1/payments/verify', verifyData)
    );
    return res.data;
  },

  recordFailure: async (orderId, reason = 'Checkout dismissed or cancelled by user') => {
    const res = await callBillingApi((client) =>
      client.post(`/api/v1/payments/fail/${encodeURIComponent(orderId)}`, null, {
        params: { reason },
      })
    );
    return res.data;
  },

  processDirectPayment: async (paymentData) => {
    const res = await callBillingApi((client) =>
      client.post('/api/v1/payments', paymentData)
    );
    return res.data;
  },

  updatePaymentStatus: async (paymentId, statusUpdate) => {
    const res = await callBillingApi((client) =>
      client.patch(`/api/v1/payments/${paymentId}/status`, statusUpdate)
    );
    return res.data;
  },

  refundPayment: async (paymentId, reason = 'Customer requested refund') => {
    const res = await callBillingApi((client) =>
      client.post(`/api/v1/payments/${paymentId}/refund`, null, {
        params: { reason },
      })
    );
    return res.data;
  },

  getPaymentById: async (paymentId) => {
    const res = await callBillingApi((client) =>
      client.get(`/api/v1/payments/${paymentId}`)
    );
    return res.data;
  },

  getPaymentByOrderId: async (orderId) => {
    const res = await callBillingApi((client) =>
      client.get(`/api/v1/payments/order/${encodeURIComponent(orderId)}`)
    );
    return res.data;
  },

  getUserPayments: async (userId) => {
    const resolvedId = getEffectiveUserId(userId);
    const res = await callBillingApi((client) =>
      client.get(`/api/v1/payments/user/${resolvedId}`)
    );
    return res.data;
  },

  getDemoSignature: async (orderId, paymentId) => {
    const res = await callBillingApi((client) =>
      client.get('/api/v1/payments/demo/signature', {
        params: { orderId, paymentId },
      })
    );
    const body = res.data;
    const sig = body?.data?.razorpaySignature || body?.razorpaySignature || body?.signature;
    return {
      ...body,
      signature: sig,
      razorpaySignature: sig,
    };
  },
};

export default paymentApi;
