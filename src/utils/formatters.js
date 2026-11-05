/**
 * Utility formatters and calculation helpers for Coverly Income Protection Platform
 */

export const formatINR = (amount) => {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatCurrency = formatINR;

export const formatDate = (dateString) => {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(d);
  } catch {
    return dateString;
  }
};

export const getStatusBadgeClass = (status) => {
  const s = (status || '').toLowerCase();
  if (s.includes('active') || s.includes('approved') || s.includes('success') || s.includes('paid')) {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (s.includes('review') || s.includes('pending') || s.includes('submitted') || s.includes('evaluat')) {
    return 'bg-amber-50 text-amber-700 border-amber-200';
  }
  if (s.includes('reject') || s.includes('failed') || s.includes('cancelled') || s.includes('lapsed')) {
    return 'bg-rose-50 text-rose-700 border-rose-200';
  }
  return 'bg-slate-100 text-slate-700 border-slate-200';
};

/**
 * Parametric Risk Model Calculation for Involuntary Job Loss Insurance
 * @param {number} monthlySalary - User's declared monthly salary
 * @param {string} riskCategory - 'IT / Software', 'Finance / Banking', 'Manufacturing', 'Retail / Services', 'Startups'
 * @param {number} coverageMonths - 3, 6, or 9 months
 * @param {number} replacementRatio - Percentage of salary covered (default 50% or 70%)
 */
export const calculateEstimatedPremium = (
  monthlySalary = 50000,
  riskCategory = 'IT / Software',
  coverageMonths = 3,
  replacementRatio = 0.6
) => {
  const salary = Math.max(15000, Number(monthlySalary) || 0);
  const monthlyBenefit = Math.round(salary * replacementRatio);
  const totalCoverage = monthlyBenefit * coverageMonths;

  // Base rate per 1000 of coverage per month based on risk profile
  const riskFactors = {
    'IT / Software': 1.15,
    'Finance / Banking': 1.05,
    'Manufacturing': 1.0,
    'Retail / Services': 1.25,
    'Startups & Tech': 1.35,
    'Government / PSU': 0.85,
    'Healthcare': 0.95,
  };

  const riskFactor = riskFactors[riskCategory] || 1.1;

  // Monthly premium estimation: roughly 0.8% - 1.5% of monthly salary
  const baseMonthlyPremium = Math.round((salary * 0.012) * (coverageMonths / 3) * 0.85 * riskFactor);

  return {
    monthlySalary: salary,
    monthlyBenefit,
    coverageMonths,
    totalCoverage,
    estimatedMonthlyPremium: Math.max(299, baseMonthlyPremium),
    riskCategory,
    replacementRatio: Math.round(replacementRatio * 100),
    explanation: `Based on a ${Math.round(replacementRatio * 100)}% monthly income replacement (${formatINR(monthlyBenefit)}/mo) for ${coverageMonths} months across ${riskCategory} sector risk weight (${riskFactor}x).`,
  };
};
