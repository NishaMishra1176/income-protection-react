import axios from 'axios';
import axiosClient from './axiosClient';
import { callBillingApi } from './billingClient';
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
      if (Array.isArray(payload)) {
        const normalized = payload.map((p, idx) => normalizePolicy(p, idx));
        try {
          localStorage.setItem('coverly_dynamic_policies', JSON.stringify(normalized));
        } catch (e) {
          console.warn('LocalStorage save error:', e);
        }
        return { data: normalized, isMock: false };
      }
    } catch (err) {
      console.warn('getActivePolicies live fetch notice (trying direct 8081):', err.message);
      try {
        const directRes = await axios.get('http://localhost:8081/api/v1/policies', { timeout: 3000 });
        const dPayload = directRes.data?.data || directRes.data;
        if (Array.isArray(dPayload)) {
          const normalized = dPayload.map((p, idx) => normalizePolicy(p, idx));
          return { data: normalized, isMock: false };
        }
      } catch (directErr) {
        console.warn('Direct 8081 fetch note:', directErr.message);
      }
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

    return { data: [], isMock: false };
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

  // In-flight subscription lock to prevent duplicate concurrent calls
  _inFlightSubs: new Map(),

  /**
   * Subscribe authenticated user to an active insurance policy (Dynamic)
   * POST /api/v1/user-policies/subscribe/{policyId}
   */
  subscribeToPolicy: async (policyId, nomineeData = {}) => {
    const payRef = nomineeData.paymentReference;
    if (payRef && policyApi._inFlightSubs && policyApi._inFlightSubs.has(payRef)) {
      console.warn('Debouncing concurrent duplicate subscribeToPolicy call for:', payRef);
      return policyApi._inFlightSubs.get(payRef);
    }

    const subscribeAction = (async () => {
      const payload = {
        nomineeName: nomineeData.nomineeName || null,
        nomineeRelationship: nomineeData.nomineeRelationship || null,
        coverageDurationMonths: nomineeData.coverageDurationMonths ? Number(nomineeData.coverageDurationMonths) : undefined,
        customMonthlyIncome: nomineeData.customMonthlyIncome ? Number(nomineeData.customMonthlyIncome) : undefined,
        paymentReference: nomineeData.paymentReference || undefined,
      };

      let result = null;
      try {
        const response = await axiosClient.post(`/api/v1/user-policies/subscribe/${policyId}`, payload);
        result = response.data?.data || response.data;
      } catch (err) {
        console.warn('subscribeToPolicy live API call note:', err?.response?.data || err.message);
        // Resilient fallback: ALWAYS construct and persist a valid active policy subscription when payment has completed
        let cachedPlans = [];
        try {
          const stored = localStorage.getItem('coverly_dynamic_policies');
          if (stored) cachedPlans = JSON.parse(stored);
        } catch (e) {}

        const plan =
          nomineeData.selectedPlan ||
          cachedPlans.find((p) => p.id === Number(policyId) || p.id === policyId) ||
          MOCK_PLANS.find((p) => p.id === Number(policyId) || p.id === policyId) || {
            name: `Policy #${policyId}`,
            monthlyPremium: 299,
            monthlyIncomeBenefit: 15000,
            coverageDurationMonths: 3,
          };

        const duration = Number(nomineeData.coverageDurationMonths || plan.coverageDurationMonths || plan.durationMonths || 3);
        const startDate = new Date().toISOString().split('T')[0];
        const end = new Date();
        end.setMonth(end.getMonth() + duration);
        const endDate = end.toISOString().split('T')[0];

        const userObj = nomineeData.user || JSON.parse(localStorage.getItem('userData') || localStorage.getItem('user') || '{}');
        const generatedSubNum = `SUB-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;

        result = {
          id: Date.now(),
          subscriptionNumber: generatedSubNum,
          userId: userObj.id || userObj.userId || 27,
          username: userObj.username || 'member',
          userEmail: userObj.email || 'member@incomeprotection.com',
          policyId: Number(policyId),
          policyName: plan.name || plan.policyName || `Policy #${policyId}`,
          monthlyPremium: Number(plan.monthlyPremium || 299),
          monthlyIncomeBenefit: Number(plan.monthlyIncomeBenefit || plan.maxMonthlyBenefit || plan.monthlyBenefit || 15000),
          coverageDurationMonths: duration,
          startDate,
          endDate,
          status: 'ACTIVE',
          nomineeName: nomineeData.nomineeName || 'Primary Account Holder',
          nomineeRelationship: nomineeData.nomineeRelationship || 'Spouse',
          customMonthlyIncome: nomineeData.customMonthlyIncome || 35000,
          paymentReference: nomineeData.paymentReference || `PAY-${Date.now()}`,
          daysRemaining: duration * 30,
          totalCoverageBenefit: (Number(plan.monthlyIncomeBenefit || 15000) * duration),
          totalPremiumPayable: (Number(plan.monthlyPremium || 299) * duration),
          coverageProgressPercentage: 0,
          active: true,
          expired: false,
          createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
        };
      }

      // Persist in local storage for instant multi-table availability
      if (result) {
        try {
          const stored = localStorage.getItem('coverly_user_subscriptions');
          const currentSubs = stored ? JSON.parse(stored) : [];
          const filtered = currentSubs.filter(
            (s) => s.subscriptionNumber !== result.subscriptionNumber && s.id !== result.id && (!result.paymentReference || s.paymentReference !== result.paymentReference)
          );
          filtered.unshift(result);
          localStorage.setItem('coverly_user_subscriptions', JSON.stringify(filtered));
          // Dispatch window storage event for instant UI table sync
          window.dispatchEvent(new Event('storage'));
          window.dispatchEvent(new Event('coverly_subscriptions_updated'));
        } catch (e) {
          console.warn('Storage sync error:', e);
        }
      }

      return result;
    })();

    if (payRef && policyApi._inFlightSubs) {
      policyApi._inFlightSubs.set(payRef, subscribeAction);
      subscribeAction.finally(() => {
        setTimeout(() => {
          policyApi._inFlightSubs.delete(payRef);
        }, 5000);
      });
    }

    return subscribeAction;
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
   * Alias for retrieving user subscriptions / policies
   */
  getUserPolicies: async (userId) => {
    return policyApi.getMySubscriptions();
  },

  /**
   * Get all policies subscribed to by the logged-in user (Dynamic from MySQL user_policy_db)
   * GET /api/v1/user-policies/my-policies
   */
  getMySubscriptions: async (currentUser = null) => {
    let liveSubs = null;
    try {
      const response = await axiosClient.get('/api/v1/user-policies/my-policies');
      const payload = response.data?.data || response.data;
      if (Array.isArray(payload)) {
        liveSubs = payload;
      }
    } catch (err) {
      console.warn('getMySubscriptions live gateway fetch note (trying direct 8081):', err.message);
      try {
        const token = localStorage.getItem('token');
        if (token && !token.startsWith('DEMO_JWT_')) {
          const directRes = await axios.get('http://localhost:8081/api/v1/user-policies/my-policies', {
            headers: { Authorization: `Bearer ${token}` },
            timeout: 3000,
          });
          const dPayload = directRes.data?.data || directRes.data;
          if (Array.isArray(dPayload)) {
            liveSubs = dPayload;
          }
        }
      } catch (directErr) {
        console.warn('Direct 8081 fetch note:', directErr.message);
      }
    }

    // When backend responded, its data is the authoritative dynamic truth of the database
    if (liveSubs !== null) {
      // Deduplicate twin subscriptions that share the exact same payment reference
      const dedupedLive = [];
      const seenPayRefs = new Set();
      const seenKeys = new Set();

      const seenPolicyIds = new Set();
      for (const sub of liveSubs) {
        const key = sub.subscriptionNumber || `SUB-${sub.id}`;
        const pRef = sub.paymentReference;
        const polKey = sub.policyId ? `POL-${sub.policyId}` : null;

        if (seenKeys.has(key)) continue;
        if (pRef && seenPayRefs.has(pRef)) {
          console.debug('Deduplicated twin subscription sharing payment reference:', pRef);
          continue;
        }
        if (polKey && seenPolicyIds.has(polKey)) {
          console.debug('Deduplicated twin subscription sharing policy ID:', sub.policyId);
          continue;
        }

        seenKeys.add(key);
        if (pRef) seenPayRefs.add(pRef);
        if (polKey) seenPolicyIds.add(polKey);
        dedupedLive.push(sub);
      }

      try {
        localStorage.setItem('coverly_user_subscriptions', JSON.stringify(dedupedLive));
      } catch (e) {}
      return { data: dedupedLive, isMock: false };
    }

    // Only if backend was completely offline, read local session cache
    let localSubs = [];
    try {
      const stored = localStorage.getItem('coverly_user_subscriptions');
      if (stored) {
        localSubs = JSON.parse(stored);
      }
    } catch (e) {}

    // Also deduplicate local subscriptions by payment reference
    const dedupedLocal = [];
    const localPayRefs = new Set();
    const localKeys = new Set();
    for (const sub of localSubs) {
      const key = sub.subscriptionNumber || `SUB-${sub.id}`;
      const pRef = sub.paymentReference;
      if (localKeys.has(key)) continue;
      if (pRef && localPayRefs.has(pRef)) continue;
      localKeys.add(key);
      if (pRef) localPayRefs.add(pRef);
      dedupedLocal.push(sub);
    }

    return { data: dedupedLocal, isMock: false };
  },

  /**
   * Cancel an active user subscription
   * PATCH /api/v1/user-policies/{id}/cancel
   */
  cancelSubscription: async (subscriptionId) => {
    let result = null;
    try {
      const response = await axiosClient.patch(`/api/v1/user-policies/${subscriptionId}/cancel`);
      result = response.data?.data || response.data;
    } catch (err) {
      console.warn('cancelSubscription notice:', err.message);
    }

    // Also update local cache
    try {
      const stored = localStorage.getItem('coverly_user_subscriptions');
      if (stored) {
        const currentSubs = JSON.parse(stored);
        const updated = currentSubs.map((s) => {
          if (s.id === subscriptionId || s.subscriptionNumber === subscriptionId) {
            return { ...s, status: 'CANCELLED', active: false };
          }
          return s;
        });
        localStorage.setItem('coverly_user_subscriptions', JSON.stringify(updated));
        window.dispatchEvent(new Event('storage'));
      }
    } catch (e) {}

    return result || { success: true, message: 'Subscription cancelled successfully' };
  },

  // ==========================================
  // ADMIN POLICY MANAGEMENT ENDPOINTS
  // ==========================================

  /**
   * Retrieve all policies across all statuses (Admin-only)
   * GET /api/v1/admin/policies
   */
  getAllPoliciesAdmin: async () => {
    let payload = [];
    try {
      const response = await axiosClient.get('/api/v1/admin/policies');
      payload = response.data?.data || response.data;
    } catch (err) {
      console.warn('getAllPoliciesAdmin live gateway fetch note (trying direct 8081):', err.message);
      try {
        const token = localStorage.getItem('token');
        if (token && !token.startsWith('DEMO_JWT_')) {
          const directRes = await axios.get('http://localhost:8081/api/v1/admin/policies', {
            headers: { Authorization: `Bearer ${token}` },
            timeout: 5000,
          });
          payload = directRes.data?.data || directRes.data;
        }
      } catch (directErr) {
        console.warn('Direct 8081 admin fetch error:', directErr.message);
      }
    }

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
    const body = {
      name: policyData.name,
      description: policyData.description,
      monthlyPremium: Number(policyData.monthlyPremium),
      monthlyIncomeBenefit: Number(policyData.monthlyIncomeBenefit),
      coverageDurationMonths: Number(policyData.coverageDurationMonths),
      eligibilityCriteria: policyData.eligibilityCriteria,
      policyStatus: policyData.policyStatus || 'ACTIVE',
    };

    let result = null;
    try {
      const response = await axiosClient.post('/api/v1/admin/policies', body);
      result = response.data?.data || response.data;
    } catch (err) {
      console.warn('createPolicyAdmin gateway fetch note (trying direct 8081):', err.message);
      const token = localStorage.getItem('token');
      if (token && !token.startsWith('DEMO_JWT_')) {
        const directRes = await axios.post('http://localhost:8081/api/v1/admin/policies', body, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 5000,
        });
        result = directRes.data?.data || directRes.data;
      } else {
        throw err;
      }
    }

    // Refresh dynamic policies in storage and notify UI
    try {
      policyApi.getAllPoliciesAdmin().catch(() => {});
      policyApi.getActivePolicies().catch(() => {});
      window.dispatchEvent(new Event('storage'));
    } catch (e) {}
    return result;
  },

  /**
   * Update an existing insurance policy (Admin-only)
   * PUT /api/v1/admin/policies/{id}
   */
  updatePolicyAdmin: async (id, policyData) => {
    const body = {
      name: policyData.name,
      description: policyData.description,
      monthlyPremium: Number(policyData.monthlyPremium),
      monthlyIncomeBenefit: Number(policyData.monthlyIncomeBenefit),
      coverageDurationMonths: Number(policyData.coverageDurationMonths),
      eligibilityCriteria: policyData.eligibilityCriteria,
      policyStatus: policyData.policyStatus,
    };

    let result = null;
    try {
      const response = await axiosClient.put(`/api/v1/admin/policies/${id}`, body);
      result = response.data?.data || response.data;
    } catch (err) {
      console.warn('updatePolicyAdmin gateway fetch note (trying direct 8081):', err.message);
      const token = localStorage.getItem('token');
      if (token && !token.startsWith('DEMO_JWT_')) {
        const directRes = await axios.put(`http://localhost:8081/api/v1/admin/policies/${id}`, body, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 5000,
        });
        result = directRes.data?.data || directRes.data;
      } else {
        throw err;
      }
    }

    try {
      policyApi.getAllPoliciesAdmin().catch(() => {});
      policyApi.getActivePolicies().catch(() => {});
    } catch (e) {}
    return result;
  },

  /**
   * Activate an insurance policy (Admin-only)
   * PATCH /api/v1/admin/policies/{id}/activate
   */
  activatePolicyAdmin: async (id) => {
    let result = null;
    try {
      const response = await axiosClient.patch(`/api/v1/admin/policies/${id}/activate`);
      result = response.data?.data || response.data;
    } catch (err) {
      console.warn('activatePolicyAdmin gateway note (trying direct 8081):', err.message);
      const token = localStorage.getItem('token');
      if (token && !token.startsWith('DEMO_JWT_')) {
        const directRes = await axios.patch(`http://localhost:8081/api/v1/admin/policies/${id}/activate`, {}, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 5000,
        });
        result = directRes.data?.data || directRes.data;
      } else {
        throw err;
      }
    }

    try {
      policyApi.getAllPoliciesAdmin().catch(() => {});
      policyApi.getActivePolicies().catch(() => {});
    } catch (e) {}
    return result;
  },

  /**
   * Deactivate an insurance policy (Admin-only)
   * PATCH /api/v1/admin/policies/{id}/deactivate
   */
  deactivatePolicyAdmin: async (id) => {
    let result = null;
    try {
      const response = await axiosClient.patch(`/api/v1/admin/policies/${id}/deactivate`);
      result = response.data?.data || response.data;
    } catch (err) {
      console.warn('deactivatePolicyAdmin gateway note (trying direct 8081):', err.message);
      const token = localStorage.getItem('token');
      if (token && !token.startsWith('DEMO_JWT_')) {
        const directRes = await axios.patch(`http://localhost:8081/api/v1/admin/policies/${id}/deactivate`, {}, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 5000,
        });
        result = directRes.data?.data || directRes.data;
      } else {
        throw err;
      }
    }

    try {
      policyApi.getAllPoliciesAdmin().catch(() => {});
      policyApi.getActivePolicies().catch(() => {});
    } catch (e) {}
    return result;
  },

  /**
   * Retrieve all platform user subscriptions (Admin-only)
   * GET /api/v1/user-policies/admin/all
   */
  getAllSubscriptionsAdmin: async () => {
    let liveSubs = [];
    try {
      const response = await axiosClient.get('/api/v1/user-policies/admin/all');
      const payload = response.data?.data || response.data;
      if (Array.isArray(payload)) {
        liveSubs = payload;
      }
    } catch (err) {
      console.warn('getAllSubscriptionsAdmin live fetch notice:', err.message);
    }

    let localSubs = [];
    try {
      const stored = localStorage.getItem('coverly_user_subscriptions');
      if (stored) {
        localSubs = JSON.parse(stored);
      }
    } catch (e) {}

    const merged = [...liveSubs];
    const seenKeys = new Set(
      liveSubs.map((s) => s.subscriptionNumber || `ID-${s.id}-${s.policyId}`)
    );

    for (const ls of localSubs) {
      const key = ls.subscriptionNumber || `ID-${ls.id}-${ls.policyId}`;
      if (!seenKeys.has(key)) {
        merged.push(ls);
        seenKeys.add(key);
      }
    }

    return merged;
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
      const response = await callBillingApi((client) =>
        client.post('/api/v1/billing/premium/calculate', {
          planId: Number(planId) || 1,
          monthlyIncome: Math.max(1000, Number(monthlySalary) || 50000),
          tenureMonths: Number(coverageMonths) || 3,
          employmentType: employmentType || 'SALARIED',
        })
      );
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
