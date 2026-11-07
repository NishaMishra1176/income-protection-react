import axiosClient from './axiosClient';
import { MOCK_PLANS, MOCK_POLICIES } from '../data/mockData';
import { calculateEstimatedPremium } from '../utils/formatters';

/**
 * Normalizes backend PolicyResponse / raw policy records into UI-ready models.
 * Guarantees cross-compatibility with both backend field names and UI props.
 */
export const normalizePolicy = (p, index = 0) => {
  if (!p) return null;

  const id = p.id;
  const name = p.name || `Insurance Protection Tier ${id || index + 1}`;
  const description =
    p.description ||
    'Comprehensive monthly income replacement protection against involuntary layoff or restructuring.';
  const monthlyPremium = Number(p.monthlyPremium) || 299;
  const monthlyBenefit =
    Number(p.monthlyIncomeBenefit || p.maxMonthlyBenefit || p.monthlyBenefit) || 15000;
  const durationMonths =
    Number(p.coverageDurationMonths || p.durationMonths) || 3;
  const totalBenefit =
    Number(p.maxTotalBenefit || p.totalBenefit) || monthlyBenefit * durationMonths;
  const eligibility =
    p.eligibilityCriteria || 'Age 18-60, verified income & employment continuity.';
  const policyStatus = p.policyStatus || 'ACTIVE';

  const defaultBadges = ['Gig Economy', 'Most Popular', 'Micro-Cover', 'Corporate Shield', 'Essential'];
  const badgeColors = ['emerald', 'indigo', 'amber', 'purple', 'blue'];

  const badge = p.badge || defaultBadges[index % defaultBadges.length];
  const badgeColor = p.badgeColor || badgeColors[index % badgeColors.length];
  const recommended =
    p.recommended !== undefined
      ? Boolean(p.recommended)
      : index === 1 ||
        name.toLowerCase().includes('family') ||
        name.toLowerCase().includes('popular');

  const features =
    Array.isArray(p.features) && p.features.length > 0
      ? p.features
      : [
          `₹${monthlyBenefit.toLocaleString('en-IN')}/mo payout for up to ${durationMonths} months`,
          `Total protection value of ₹${totalBenefit.toLocaleString('en-IN')}`,
          `Eligibility: ${eligibility}`,
          'Covers corporate downsizing, restructuring & involuntary job loss',
          '30-Day waiting period with automated digital claims review',
        ];

  return {
    ...p,
    id,
    name,
    description,
    monthlyPremium,
    monthlyIncomeBenefit: monthlyBenefit,
    maxMonthlyBenefit: monthlyBenefit,
    coverageDurationMonths: durationMonths,
    durationMonths,
    maxTotalBenefit: totalBenefit,
    totalBenefit,
    eligibilityCriteria: eligibility,
    policyStatus,
    badge,
    badgeColor,
    recommended,
    waitingPeriod: p.waitingPeriod || '30 Days',
    coverageRatio:
      p.coverageRatio ||
      `${Math.min(75, Math.max(50, Math.round((monthlyBenefit / 45000) * 100)))}% of salary`,
    features,
  };
};

export const policyApi = {
  // ==========================================
  // USER / PUBLIC POLICY ENDPOINTS
  // ==========================================

  /**
   * Get all active insurance policies available for subscription (Dynamic User endpoint)
   * GET /api/v1/policies
   */
  getActivePolicies: async () => {
    try {
      const response = await axiosClient.get('/api/v1/policies');
      const payload = response.data?.data || response.data;
      if (Array.isArray(payload) && payload.length > 0) {
        const normalized = payload.map((p, idx) => normalizePolicy(p, idx));
        try {
          localStorage.setItem('coverly_dynamic_policies', JSON.stringify(normalized));
        } catch (e) {
          console.warn('LocalStorage save error:', e);
        }
        return { data: normalized, isMock: false };
      }
    } catch (err) {
      console.warn('getActivePolicies live fetch notice (trying cache):', err.message);
    }

    // Try reading cached dynamic policies from localStorage
    try {
      const cached = localStorage.getItem('coverly_dynamic_policies');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const normalizedCached = parsed.map((p, idx) => normalizePolicy(p, idx));
          return { data: normalizedCached, isMock: false };
        }
      }
    } catch (e) {
      console.warn('Cache read error:', e);
    }

    // Fallback to pre-seeded backend-mirrored policies
    const fallback = MOCK_PLANS.map((p, idx) => normalizePolicy(p, idx));
    return { data: fallback, isMock: true };
  },

  /**
   * Legacy alias for retrieving available plans
   */
  getAvailablePlans: async () => {
    return policyApi.getActivePolicies();
  },

  /**
   * Get policy details by ID
   * GET /api/v1/policies/{id}
   */
  getPolicyById: async (id) => {
    try {
      const response = await axiosClient.get(`/api/v1/policies/${id}`);
      const payload = response.data?.data || response.data;
      return { data: normalizePolicy(payload), isMock: false };
    } catch (err) {
      console.warn('getPolicyById fallback:', err.message);
      const found =
        MOCK_PLANS.find((p) => p.id === id || p.id === Number(id)) ||
        MOCK_POLICIES.find((p) => p.id === id || p.id === Number(id)) ||
        MOCK_PLANS[0];
      return { data: normalizePolicy(found), isMock: true, error: err.message };
    }
  },

  /**
   * Subscribe authenticated user to an active insurance policy (Dynamic)
   * POST /api/v1/user-policies/subscribe/{policyId}
   */
  subscribeToPolicy: async (policyId, nomineeData = {}) => {
    const payload = {
      nomineeName: nomineeData.nomineeName || null,
      nomineeRelationship: nomineeData.nomineeRelationship || null,
      coverageDurationMonths: nomineeData.coverageDurationMonths ? Number(nomineeData.coverageDurationMonths) : undefined,
      customMonthlyIncome: nomineeData.customMonthlyIncome ? Number(nomineeData.customMonthlyIncome) : undefined,
      paymentReference: nomineeData.paymentReference || undefined,
    };
    const response = await axiosClient.post(`/api/v1/user-policies/subscribe/${policyId}`, payload);
    return response.data?.data || response.data;
  },

  /**
   * Alias for enrollment
   */
  enrollPolicy: async ({ planId, nominee }) => {
    return policyApi.subscribeToPolicy(planId, {
      nomineeName: nominee?.name,
      nomineeRelationship: nominee?.relation,
    });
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
      console.warn('getMySubscriptions notice:', err.message);
      const token = localStorage.getItem('token');
      if (token && token.startsWith('DEMO_JWT_')) {
        return { data: MOCK_POLICIES, isMock: true, error: err.message };
      }
      return { data: [], isMock: false, error: err.message };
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
    const list = Array.isArray(payload) ? payload : [];
    const normalized = list.map((p, idx) => normalizePolicy(p, idx));

    // Keep active policies synced in localStorage cache
    const activeOnes = normalized.filter((p) => p.policyStatus === 'ACTIVE');
    if (activeOnes.length > 0) {
      try {
        localStorage.setItem('coverly_dynamic_policies', JSON.stringify(activeOnes));
      } catch (e) {}
    }

    return normalized;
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
    const result = response.data?.data || response.data;
    // Silently refresh admin cache
    try {
      policyApi.getAllPoliciesAdmin().catch(() => {});
    } catch (e) {}
    return result;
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
    const result = response.data?.data || response.data;
    try {
      policyApi.getAllPoliciesAdmin().catch(() => {});
    } catch (e) {}
    return result;
  },

  /**
   * Activate an insurance policy (Admin-only)
   * PATCH /api/v1/admin/policies/{id}/activate
   */
  activatePolicyAdmin: async (id) => {
    const response = await axiosClient.patch(`/api/v1/admin/policies/${id}/activate`);
    try {
      policyApi.getAllPoliciesAdmin().catch(() => {});
    } catch (e) {}
    return response.data?.data || response.data;
  },

  /**
   * Deactivate an insurance policy (Admin-only)
   * PATCH /api/v1/admin/policies/{id}/deactivate
   */
  deactivatePolicyAdmin: async (id) => {
    const response = await axiosClient.patch(`/api/v1/admin/policies/${id}/deactivate`);
    try {
      policyApi.getAllPoliciesAdmin().catch(() => {});
    } catch (e) {}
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
   * Calculate premium estimate using live Billing Microservice (:8082) or fallback formula
   * POST /api/v1/billing/premium/calculate
   */
  calculatePremium: async ({ monthlySalary, riskCategory, coverageMonths, replacementRatio, planId = 1, employmentType = 'SALARIED' }) => {
    try {
      const response = await axiosClient.post('/api/v1/billing/premium/calculate', {
        planId: Number(planId) || 1,
        monthlyIncome: Math.max(1000, Number(monthlySalary) || 50000),
        tenureMonths: Number(coverageMonths) || 3,
        employmentType: employmentType || 'SALARIED',
      });
      const data = response.data?.data || response.data;
      if (data && (data.finalPremium !== undefined || data.adjustedMonthlyPremium !== undefined)) {
        const monthlyBenefit = Number(data.coverageAmount || Math.round(Number(monthlySalary) * (replacementRatio || 0.65)));
        const totalCoverage = Number(data.coverageAmount ? data.coverageAmount * (Number(coverageMonths) || 3) : monthlyBenefit * (Number(coverageMonths) || 3));

        return {
          data: {
            ...data,
            monthlySalary: Number(monthlySalary),
            monthlyBenefit,
            coverageMonths: Number(coverageMonths) || 3,
            totalCoverage,
            estimatedMonthlyPremium: Number(data.adjustedMonthlyPremium || data.basePremium || Math.round(data.finalPremium / (Number(coverageMonths) || 1))),
            explanation: data.calculationSummary || `Actuarial Calculation: ${data.planName} adjusted for ${data.incomeBracket || 'income tier'}. Final total premium: ₹${data.finalPremium}.`,
          },
          isMock: false,
        };
      }
    } catch (err) {
      console.warn('Live premium calculator notice (using fallback):', err.message);
    }

    const calculated = calculateEstimatedPremium(
      monthlySalary,
      riskCategory,
      coverageMonths,
      replacementRatio
    );
    return { data: calculated, isMock: true };
  },
};

export default policyApi;
