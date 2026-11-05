import axiosClient from './axiosClient';
import { MOCK_PLANS, MOCK_POLICIES } from '../data/mockData';
import { calculateEstimatedPremium } from '../utils/formatters';

export const policyApi = {
  // ==========================================
  // USER / PUBLIC POLICY ENDPOINTS
  // ==========================================

  /**
   * Get all active insurance policies available for subscription (User endpoint)
   * GET /api/v1/policies
   */
  getActivePolicies: async () => {
    try {
      const response = await axiosClient.get('/api/v1/policies');
      const payload = response.data?.data || response.data;
      return { data: Array.isArray(payload) ? payload : [], isMock: false };
    } catch (err) {
      console.warn('getActivePolicies fallback to mock plans:', err.message);
      return { data: MOCK_PLANS, isMock: true, error: err.message };
    }
  },

  /**
   * Get policy details by ID
   * GET /api/v1/policies/{id}
   */
  getPolicyById: async (id) => {
    try {
      const response = await axiosClient.get(`/api/v1/policies/${id}`);
      const payload = response.data?.data || response.data;
      return { data: payload, isMock: false };
    } catch (err) {
      console.warn('getPolicyById fallback:', err.message);
      const found = MOCK_POLICIES.find((p) => p.id === id || p.id === Number(id)) || MOCK_POLICIES[0];
      return { data: found, isMock: true, error: err.message };
    }
  },

  /**
   * Subscribe authenticated user to an active insurance policy
   * POST /api/v1/user-policies/subscribe/{policyId}
   */
  subscribeToPolicy: async (policyId, nomineeData = {}) => {
    const payload = {
      nomineeName: nomineeData.nomineeName || null,
      nomineeRelationship: nomineeData.nomineeRelationship || null,
    };
    const response = await axiosClient.post(`/api/v1/user-policies/subscribe/${policyId}`, payload);
    return response.data?.data || response.data;
  },

  /**
   * Get all policies subscribed to by the logged-in user
   * GET /api/v1/user-policies/my-policies
   */
  getMySubscriptions: async () => {
    try {
      const response = await axiosClient.get('/api/v1/user-policies/my-policies');
      const payload = response.data?.data || response.data;
      return { data: Array.isArray(payload) ? payload : [], isMock: false };
    } catch (err) {
      console.warn('getMySubscriptions fallback to mock policies:', err.message);
      return { data: MOCK_POLICIES, isMock: true, error: err.message };
    }
  },

  /**
   * Cancel an active user subscription
   * PATCH /api/v1/user-policies/{id}/cancel
   */
  cancelSubscription: async (subscriptionId) => {
    const response = await axiosClient.patch(`/api/v1/user-policies/${subscriptionId}/cancel`);
    return response.data?.data || response.data;
  },

  // ==========================================
  // ADMIN POLICY MANAGEMENT ENDPOINTS
  // ==========================================

  /**
   * Retrieve all policies across all statuses (Admin-only)
   * GET /api/v1/admin/policies
   */
  getAllPoliciesAdmin: async () => {
    const response = await axiosClient.get('/api/v1/admin/policies');
    const payload = response.data?.data || response.data;
    return Array.isArray(payload) ? payload : [];
  },

  /**
   * Create a new insurance policy (Admin-only)
   * POST /api/v1/admin/policies
   * @param {Object} policyData - { name, description, monthlyPremium, monthlyIncomeBenefit, coverageDurationMonths, eligibilityCriteria, policyStatus }
   */
  createPolicyAdmin: async (policyData) => {
    const response = await axiosClient.post('/api/v1/admin/policies', {
      name: policyData.name,
      description: policyData.description,
      monthlyPremium: Number(policyData.monthlyPremium),
      monthlyIncomeBenefit: Number(policyData.monthlyIncomeBenefit),
      coverageDurationMonths: Number(policyData.coverageDurationMonths),
      eligibilityCriteria: policyData.eligibilityCriteria,
      policyStatus: policyData.policyStatus || 'ACTIVE',
    });
    return response.data?.data || response.data;
  },

  /**
   * Update an existing insurance policy (Admin-only)
   * PUT /api/v1/admin/policies/{id}
   */
  updatePolicyAdmin: async (id, policyData) => {
    const response = await axiosClient.put(`/api/v1/admin/policies/${id}`, {
      name: policyData.name,
      description: policyData.description,
      monthlyPremium: Number(policyData.monthlyPremium),
      monthlyIncomeBenefit: Number(policyData.monthlyIncomeBenefit),
      coverageDurationMonths: Number(policyData.coverageDurationMonths),
      eligibilityCriteria: policyData.eligibilityCriteria,
      policyStatus: policyData.policyStatus,
    });
    return response.data?.data || response.data;
  },

  /**
   * Activate an insurance policy (Admin-only)
   * PATCH /api/v1/admin/policies/{id}/activate
   */
  activatePolicyAdmin: async (id) => {
    const response = await axiosClient.patch(`/api/v1/admin/policies/${id}/activate`);
    return response.data?.data || response.data;
  },

  /**
   * Deactivate an insurance policy (Admin-only)
   * PATCH /api/v1/admin/policies/{id}/deactivate
   */
  deactivatePolicyAdmin: async (id) => {
    const response = await axiosClient.patch(`/api/v1/admin/policies/${id}/deactivate`);
    return response.data?.data || response.data;
  },

  /**
   * Retrieve all platform user subscriptions (Admin-only)
   * GET /api/v1/user-policies/admin/all
   */
  getAllSubscriptionsAdmin: async () => {
    const response = await axiosClient.get('/api/v1/user-policies/admin/all');
    const payload = response.data?.data || response.data;
    return Array.isArray(payload) ? payload : [];
  },

  // ==========================================
  // PREMIUM ESTIMATION / UTILITY
  // ==========================================

  /**
   * Calculate premium estimate using formula or backend calculator
   */
  calculatePremium: async ({ monthlySalary, riskCategory, coverageMonths, replacementRatio }) => {
    try {
      const response = await axiosClient.post('/api/v1/policies/calculate-premium', {
        monthlySalary,
        riskCategory,
        coverageMonths,
        replacementRatio,
      });
      return { data: response.data, isMock: false };
    } catch {
      const calculated = calculateEstimatedPremium(monthlySalary, riskCategory, coverageMonths, replacementRatio);
      return { data: calculated, isMock: true };
    }
  },
};

export default policyApi;
