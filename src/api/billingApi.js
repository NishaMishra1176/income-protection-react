import { callBillingApi, unwrapEnvelope, getEffectiveUserId } from './billingClient';

const getCurrentUserId = (explicitId) => getEffectiveUserId(explicitId);

export const billingApi = {
  // =========================================================================
  // 1. Health & Premium Plans (/api/v1/billing)
  // =========================================================================

  getHealth: async () => {
    const res = await callBillingApi((client) => client.get('/api/v1/billing/health'));
    return unwrapEnvelope(res);
  },

  getPlans: async () => {
    const res = await callBillingApi((client) => client.get('/api/v1/billing/plans'));
    return unwrapEnvelope(res) || [];
  },

  createPlan: async (planRequest) => {
    const res = await callBillingApi((client) =>
      client.post('/api/v1/billing/plans', planRequest)
    );
    return unwrapEnvelope(res);
  },

  calculatePremium: async (calcRequest) => {
    const res = await callBillingApi((client) =>
      client.post('/api/v1/billing/premium/calculate', calcRequest)
    );
    return unwrapEnvelope(res);
  },

  // =========================================================================
  // 2. Subscriptions (/api/v1/subscriptions)
  // =========================================================================

  createSubscription: async (subscriptionRequest) => {
    const res = await callBillingApi((client) =>
      client.post('/api/v1/subscriptions', subscriptionRequest)
    );
    return unwrapEnvelope(res);
  },

  getSubscriptionById: async (id) => {
    const res = await callBillingApi((client) => client.get(`/api/v1/subscriptions/${id}`));
    return unwrapEnvelope(res);
  },

  getUserSubscriptions: async (userId, status) => {
    const params = status && status !== 'ALL' ? { status } : undefined;
    const res = await callBillingApi((client) =>
      client.get(`/api/v1/subscriptions/user/${userId}`, { params })
    );
    return unwrapEnvelope(res) || [];
  },

  getActiveUserSubscriptions: async (userId) => {
    const res = await callBillingApi((client) =>
      client.get(`/api/v1/subscriptions/user/${userId}/active`)
    );
    return unwrapEnvelope(res) || [];
  },

  getExpiredUserSubscriptions: async (userId) => {
    const res = await callBillingApi((client) =>
      client.get(`/api/v1/subscriptions/user/${userId}/expired`)
    );
    return unwrapEnvelope(res) || [];
  },

  cancelSubscription: async (id, reason = 'Cancelled by user') => {
    const res = await callBillingApi((client) =>
      client.post(`/api/v1/subscriptions/${id}/cancel`, { reason })
    );
    return unwrapEnvelope(res);
  },

  getAllSubscriptionsAdmin: async () => {
    const res = await callBillingApi((client) => client.get('/api/v1/subscriptions/all'));
    return unwrapEnvelope(res) || [];
  },

  // =========================================================================
  // 3. Payments & Razorpay (/api/v1/payments)
  // =========================================================================

  createPaymentOrder: async (orderRequest) => {
    const res = await callBillingApi((client) =>
      client.post('/api/v1/payments/create-order', orderRequest)
    );
    return unwrapEnvelope(res);
  },

  verifyPayment: async (verifyRequest) => {
    const res = await callBillingApi((client) =>
      client.post('/api/v1/payments/verify', verifyRequest)
    );
    return unwrapEnvelope(res);
  },

  recordPaymentFailure: async (orderId, reason = 'Payment failed or cancelled by user') => {
    const res = await callBillingApi((client) =>
      client.post(`/api/v1/payments/fail/${encodeURIComponent(orderId)}`, null, {
        params: { reason },
      })
    );
    return unwrapEnvelope(res);
  },

  processDirectPayment: async (paymentRequest) => {
    const res = await callBillingApi((client) =>
      client.post('/api/v1/payments', paymentRequest)
    );
    return unwrapEnvelope(res);
  },

  updatePaymentStatus: async (paymentId, statusUpdate) => {
    const res = await callBillingApi((client) =>
      client.patch(`/api/v1/payments/${paymentId}/status`, statusUpdate)
    );
    return unwrapEnvelope(res);
  },

  refundPayment: async (paymentId, reason = 'Customer requested refund') => {
    const res = await callBillingApi((client) =>
      client.post(`/api/v1/payments/${paymentId}/refund`, null, {
        params: { reason },
      })
    );
    return unwrapEnvelope(res);
  },

  getPaymentById: async (paymentId) => {
    const res = await callBillingApi((client) =>
      client.get(`/api/v1/payments/${paymentId}`)
    );
    return unwrapEnvelope(res);
  },

  getPaymentByOrderId: async (orderId) => {
    const res = await callBillingApi((client) =>
      client.get(`/api/v1/payments/order/${encodeURIComponent(orderId)}`)
    );
    return unwrapEnvelope(res);
  },

  getUserPayments: async (userId) => {
    const res = await callBillingApi((client) =>
      client.get(`/api/v1/payments/user/${userId}`)
    );
    return unwrapEnvelope(res) || [];
  },

  getDemoSignature: async (orderId, paymentId) => {
    const res = await callBillingApi((client) =>
      client.get('/api/v1/payments/demo/signature', {
        params: { orderId, paymentId },
      })
    );
    const data = unwrapEnvelope(res);
    return data
      ? {
          ...data,
          signature: data.razorpaySignature || data.signature,
        }
      : data;
  },

  // =========================================================================
  // 4. Double-Entry Financial Ledger (/api/v1/ledger)
  // =========================================================================

  getUserLedger: async (userId) => {
    const res = await callBillingApi((client) =>
      client.get(`/api/v1/ledger/user/${userId}`)
    );
    return unwrapEnvelope(res) || [];
  },

  getUserLedgerSummary: async (userId) => {
    const res = await callBillingApi((client) =>
      client.get(`/api/v1/ledger/user/${userId}/summary`)
    );
    return unwrapEnvelope(res);
  },

  getLedgerByTransactionId: async (transactionId) => {
    const res = await callBillingApi((client) =>
      client.get(`/api/v1/ledger/${encodeURIComponent(transactionId)}`)
    );
    return unwrapEnvelope(res);
  },

  getLedgerByEntryId: async (entryId) => {
    const res = await callBillingApi((client) =>
      client.get(`/api/v1/ledger/entry/${encodeURIComponent(entryId)}`)
    );
    return unwrapEnvelope(res);
  },

  getJournalByTransactionId: async (transactionId) => {
    const res = await callBillingApi((client) =>
      client.get(`/api/v1/ledger/journal/transaction/${encodeURIComponent(transactionId)}`)
    );
    return unwrapEnvelope(res);
  },

  getJournalByNumber: async (journalNumber) => {
    const res = await callBillingApi((client) =>
      client.get(`/api/v1/ledger/journals/${encodeURIComponent(journalNumber)}`)
    );
    return unwrapEnvelope(res);
  },

  createJournalAdmin: async (journalRequest) => {
    const res = await callBillingApi((client) =>
      client.post('/api/v1/ledger/journals', journalRequest)
    );
    return unwrapEnvelope(res);
  },

  getAllJournalsAdmin: async () => {
    const res = await callBillingApi((client) => client.get('/api/v1/ledger/journals'));
    return unwrapEnvelope(res) || [];
  },

  getChartOfAccountsAdmin: async () => {
    const res = await callBillingApi((client) => client.get('/api/v1/ledger/accounts'));
    return unwrapEnvelope(res) || [];
  },

  getAccountStatementAdmin: async (accountCode) => {
    const res = await callBillingApi((client) =>
      client.get(`/api/v1/ledger/accounts/${encodeURIComponent(accountCode)}/statement`)
    );
    return unwrapEnvelope(res) || [];
  },

  getTrialBalanceAdmin: async () => {
    const res = await callBillingApi((client) =>
      client.get('/api/v1/ledger/trial-balance')
    );
    return unwrapEnvelope(res);
  },

  getAllLedgerAdmin: async () => {
    const res = await callBillingApi((client) => client.get('/api/v1/ledger/all'));
    return unwrapEnvelope(res) || [];
  },

  // =========================================================================
  // 5. Backwards-Compatibility Helpers
  // =========================================================================

  payPremium: async (payload) => {
    return billingApi.createPaymentOrder(payload);
  },

  getPayments: async (userId) => {
    try {
      const uid = getCurrentUserId(userId);
      const data = await billingApi.getUserPayments(uid);
      return { data: Array.isArray(data) ? data : [], isMock: false };
    } catch {
      return { data: [], isMock: false };
    }
  },

  getLedgerEntries: async (userId) => {
    try {
      const uid = getCurrentUserId(userId);
      const data = await billingApi.getUserLedger(uid);
      return { data: Array.isArray(data) ? data : [], isMock: false };
    } catch {
      return { data: [], isMock: false };
    }
  },
};

export default billingApi;
