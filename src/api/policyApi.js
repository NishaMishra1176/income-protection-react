import axiosClient from './axiosClient';
import { MOCK_PLANS, MOCK_POLICIES } from '../data/mockData';
import { calculateEstimatedPremium } from '../utils/formatters';

export const policyApi = {
  /**
   * Get all available insurance plans
   */
  getAvailablePlans: async () => {
    try {
      const response = await axiosClient.get('/api/v1/policies/plans');
      return { data: response.data, isMock: false };
    } catch {
      // Backend policy service endpoint is pending, returning isolated mock data
      return { data: MOCK_PLANS, isMock: true };
    }
  },

  /**
   * Get active policies for current user
   */
  getUserPolicies: async (userId) => {
    try {
      const response = await axiosClient.get(`/api/v1/policies/user/${userId}`);
      return { data: response.data, isMock: false };
    } catch {
      return { data: MOCK_POLICIES, isMock: true };
    }
  },

  /**
   * Get policy details by ID
   */
  getPolicyById: async (id) => {
    try {
      const response = await axiosClient.get(`/api/v1/policies/${id}`);
      return { data: response.data, isMock: false };
    } catch {
      const found = MOCK_POLICIES.find((p) => p.id === id) || MOCK_POLICIES[0];
      return { data: found, isMock: true };
    }
  },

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

  /**
   * Enroll / subscribe to a plan (simulation)
   */
  enrollPolicy: async (policyData) => {
    try {
      const response = await axiosClient.post('/api/v1/policies/enroll', policyData);
      return { data: response.data, isMock: false };
    } catch {
      const newPolicy = {
        id: `POL-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        planId: policyData.planId || 'plan-plus',
        planName: policyData.planName || 'Plus Professional Guard',
        status: 'Active',
        monthlyPremium: policyData.monthlyPremium || 699,
        monthlyBenefit: policyData.monthlyBenefit || 50000,
        durationMonths: policyData.durationMonths || 3,
        totalCoverage: (policyData.monthlyBenefit || 50000) * (policyData.durationMonths || 3),
        startDate: new Date().toISOString().split('T')[0],
        renewalDate: new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().split('T')[0],
        nextBillingDate: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().split('T')[0],
        waitingPeriodEnd: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().split('T')[0],
        nominee: policyData.nominee || { name: 'Demo Nominee', relation: 'Family', phone: '9876543210' },
        coveredEvent: 'Involuntary Job Loss / Corporate Restructuring',
      };
      return { data: newPolicy, isMock: true };
    }
  },
};

export default policyApi;
