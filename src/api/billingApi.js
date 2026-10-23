import axiosClient from './axiosClient';
import { MOCK_PAYMENTS, MOCK_LEDGER } from '../data/mockData';

export const billingApi = {
  /**
   * Get payment transactions for current user / policy
   */
  getPayments: async (policyId) => {
    try {
      const url = policyId ? `/api/v1/billing/payments?policyId=${policyId}` : '/api/v1/billing/payments';
      const response = await axiosClient.get(url);
      return { data: response.data, isMock: false };
    } catch {
      return { data: MOCK_PAYMENTS, isMock: true };
    }
  },

  /**
   * Get ledger entries from Billing & Ledger Service
   */
  getLedgerEntries: async () => {
    try {
      const response = await axiosClient.get('/api/v1/ledger/entries');
      return { data: response.data, isMock: false };
    } catch {
      return { data: MOCK_LEDGER, isMock: true };
    }
  },

  /**
   * Process a simulated premium payment
   */
  payPremium: async (paymentDetails) => {
    try {
      const response = await axiosClient.post('/api/v1/billing/pay', paymentDetails);
      return { data: response.data, isMock: false };
    } catch {
      const newPayment = {
        id: `TXN-2026-${Math.floor(10000 + Math.random() * 90000)}`,
        invoiceNumber: `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        policyId: paymentDetails.policyId || 'POL-2026-8812',
        planName: paymentDetails.planName || 'Plus Professional Guard',
        amount: paymentDetails.amount || 699,
        date: new Date().toISOString().split('T')[0],
        method: paymentDetails.method || 'UPI AutoPay (Simulated Demo)',
        status: 'Paid',
        ledgerEntryId: `LED-${Math.floor(10000 + Math.random() * 90000)}`,
        receiptUrl: '#',
      };
      return { data: newPayment, isMock: true };
    }
  },
};

export default billingApi;
