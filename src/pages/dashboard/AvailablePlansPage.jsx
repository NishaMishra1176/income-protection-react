import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ShieldCheck, ArrowRight, X, AlertCircle } from 'lucide-react';
import policyApi from '../../api/policyApi';
import { formatINR } from '../../utils/formatters';
import { useNotification } from '../../context/NotificationContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const AvailablePlansPage = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [nomineeName, setNomineeName] = useState('Rohan Mishra');
  const [nomineeRelation, setNomineeRelation] = useState('Spouse');
  const [nomineePhone, setNomineePhone] = useState('+91 98765 00000');
  const [enrolling, setEnrolling] = useState(false);

  const { showToast } = useNotification();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPlans = async () => {
      setLoading(true);
      const res = await policyApi.getAvailablePlans();
      setPlans(res.data || []);
      setLoading(false);
    };
    fetchPlans();
  }, []);

  const handleEnroll = async (e) => {
    e.preventDefault();
    if (!selectedPlan) return;
    setEnrolling(true);

    try {
      const res = await policyApi.enrollPolicy({
        planId: selectedPlan.id,
        planName: selectedPlan.name,
        monthlyPremium: selectedPlan.monthlyPremium,
        monthlyBenefit: selectedPlan.maxMonthlyBenefit,
        durationMonths: selectedPlan.durationMonths,
        nominee: {
          name: nomineeName,
          relation: nomineeRelation,
          phone: nomineePhone,
        },
      });

      showToast(`Successfully enrolled in ${selectedPlan.name}! Certificate generated.`, 'success');
      setSelectedPlan(null);
      navigate('/dashboard/policies');
    } catch (err) {
      showToast('Enrollment simulation encountered an error.', 'error');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Retrieving insurance plan tiers..." />;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Title */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Plan Catalog</span>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Available Micro-Insurance Plans</h1>
        <p className="text-xs text-slate-500 mt-1">
          Explore and subscribe to salary protection tiers. Cancel or upgrade your plan at any monthly renewal.
        </p>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`rounded-3xl p-7 bg-white border flex flex-col justify-between transition-all ${
              plan.recommended
                ? 'border-indigo-600 ring-2 ring-indigo-600/20 shadow-xl relative'
                : 'border-slate-200/90 shadow-xs hover:border-slate-300'
            }`}
          >
            {plan.recommended && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[10px] font-bold py-1 px-3 rounded-full uppercase tracking-wider">
                Recommended Choice
              </span>
            )}

            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{plan.badge}</span>
                <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                  Wait: {plan.waitingPeriod}
                </span>
              </div>

              <h2 className="text-lg font-bold text-slate-900">{plan.name}</h2>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{plan.description}</p>

              <div className="mt-5 py-4 border-y border-slate-100">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-slate-900">{formatINR(plan.monthlyPremium)}</span>
                  <span className="text-xs text-slate-500 font-medium">/ month</span>
                </div>
                <div className="mt-2 text-xs space-y-0.5">
                  <p className="text-indigo-600 font-semibold">
                    Benefit: {formatINR(plan.maxMonthlyBenefit)}/mo for {plan.durationMonths} mos
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Max protection cap: {formatINR(plan.maxTotalBenefit)}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-2 text-xs text-slate-700">
                {(plan.features || []).map((f, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedPlan(plan)}
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-semibold transition ${
                  plan.recommended
                    ? 'bg-slate-900 hover:bg-slate-800 text-white shadow-sm'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                }`}
              >
                <span>Enroll in {plan.name.split(' ')[0]}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Enrollment Modal */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative animate-scale-in">
            <button
              onClick={() => setSelectedPlan(null)}
              className="absolute right-5 top-5 p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Enroll Policy: {selectedPlan.name}</h3>
                <p className="text-[11px] text-slate-500">Monthly AutoPay: {formatINR(selectedPlan.monthlyPremium)}/mo</p>
              </div>
            </div>

            <form onSubmit={handleEnroll} className="space-y-4 mt-6">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <div className="flex justify-between font-medium">
                  <span className="text-slate-500">Monthly Guaranteed Payout</span>
                  <strong className="text-slate-900">{formatINR(selectedPlan.maxMonthlyBenefit)} / month</strong>
                </div>
                <div className="flex justify-between font-medium">
                  <span className="text-slate-500">Coverage Duration</span>
                  <strong className="text-slate-900">{selectedPlan.durationMonths} Months</strong>
                </div>
                <div className="flex justify-between font-medium">
                  <span className="text-slate-500">Total Solvency Pool</span>
                  <strong className="text-emerald-700">{formatINR(selectedPlan.maxTotalBenefit)}</strong>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nominee Full Name *</label>
                <input
                  type="text"
                  value={nomineeName}
                  onChange={(e) => setNomineeName(e.target.value)}
                  placeholder="e.g. Rohan Mishra"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Relationship *</label>
                  <select
                    value={nomineeRelation}
                    onChange={(e) => setNomineeRelation(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option>Spouse</option>
                    <option>Parent</option>
                    <option>Sibling</option>
                    <option>Child</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nominee Contact</label>
                  <input
                    type="tel"
                    value={nomineePhone}
                    onChange={(e) => setNomineePhone(e.target.value)}
                    placeholder="+91 98765 00000"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[10px] text-slate-600 flex items-start gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                <span>
                  Automatic Debit Setup: By activating coverage, your monthly premium is reserved via recurring auto-pay. You can modify coverage or nominee details anytime from your dashboard.
                </span>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedPlan(null)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={enrolling}
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs disabled:opacity-70"
                >
                  {enrolling ? 'Issuing Policy Certificate...' : 'Confirm Simulated Enrollment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AvailablePlansPage;
