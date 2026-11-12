import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Layers,
  FileText,
  Clock,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  Sparkles,
  Calendar,
  CheckCircle2,
  DollarSign,
  PlusCircle,
  FilePlus,
  Calculator,
  CreditCard,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import policyApi from '../../api/policyApi';
import claimsApi from '../../api/claimsApi';
import { formatCurrency, formatDate } from '../../utils/formatters';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import MetricCard from '../../components/common/MetricCard';
import RazorpayCheckoutModal from '../../components/common/RazorpayCheckoutModal';

export const UserDashboardOverview = () => {
  const { user } = useAuth();
  const { showToast } = useNotification();
  const [activePolicies, setActivePolicies] = useState([]);
  const [availablePlans, setAvailablePlans] = useState([]);
  const [myClaims, setMyClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [payingSub, setPayingSub] = useState(null);

  const fetchUserData = async () => {
    setLoading(true);
    try {
      const [myPoliciesRes, activePlansRes, myClaimsRes] = await Promise.allSettled([
        policyApi.getMySubscriptions(user),
        policyApi.getActivePolicies(),
        claimsApi.getMyClaims(null, user?.id || user?.userId),
      ]);

      if (myPoliciesRes.status === 'fulfilled') {
        setActivePolicies(myPoliciesRes.value?.data || []);
      }
      if (activePlansRes.status === 'fulfilled') {
        setAvailablePlans(activePlansRes.value?.data || []);
      }
      if (myClaimsRes.status === 'fulfilled') {
        setMyClaims(myClaimsRes.value?.data || []);
      }
    } catch (err) {
      console.error('Failed to load user overview', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();

    const handleStorageChange = () => {
      fetchUserData();
    };
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('coverly_subscriptions_updated', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('coverly_subscriptions_updated', handleStorageChange);
    };
  }, [user]);

  const handlePayMonthlyPremium = (sub) => {
    setPayingSub({
      id: sub.policyId || sub.id,
      policyId: sub.policyId,
      subscriptionId: sub.id,
      subscriptionNumber: sub.subscriptionNumber,
      name: sub.policyName || `Policy #${sub.policyId}`,
      policyName: sub.policyName,
      monthlyPremium: sub.monthlyPremium || 299,
      description: `Monthly Premium for ${sub.policyName || 'Policy'} (${sub.subscriptionNumber || 'Active'})`,
    });
    setIsPaymentModalOpen(true);
  };

  const handlePaymentSuccess = (result) => {
    setIsPaymentModalOpen(false);
    showToast(`Monthly premium payment of ₹${result.amount} for ${payingSub?.name} captured successfully!`, 'success');
    fetchUserData();
  };

  const totalMonthlyBenefit = activePolicies.reduce(
    (sum, p) => sum + (Number(p.monthlyIncomeBenefit) || 0),
    0
  );

  const totalMonthlyPremium = activePolicies.reduce(
    (sum, p) => sum + (Number(p.monthlyPremium) || 0),
    0
  );

  const pendingClaims = myClaims.filter(
    (c) => c.status !== 'APPROVED' && c.status !== 'REJECTED' && c.status !== 'PAID'
  ).length;

  const displayName = user?.firstName || user?.username || 'Valued Member';

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <LoadingSpinner label="Loading your insurance workspace..." />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Personalized Welcome Hero */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 rounded-3xl text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-indigo-300 text-xs font-semibold backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Income Protection & Micro-Insurance</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {displayName}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            Your salaried career safety net is active. Monitor coverage durations, explore newly added protection plans, and track claim disbursements.
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-3">
          <Link
            to="/user/plans"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition shadow-md shadow-indigo-600/30"
          >
            <Layers className="w-4 h-4" />
            <span>Browse Policies</span>
          </Link>
          <Link
            to="/user/submit-claim"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/10 transition backdrop-blur-md"
          >
            <FilePlus className="w-4 h-4" />
            <span>File a Claim</span>
          </Link>
        </div>
      </div>

      {/* 4 User Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="My Active Policies"
          value={activePolicies.length}
          subtitle={activePolicies.length > 0 ? 'Enrolled & Protected' : 'No active policies'}
          icon={ShieldCheck}
          color="emerald"
        />
        <MetricCard
          title="Monthly Income Benefit"
          value={formatCurrency(totalMonthlyBenefit > 0 ? totalMonthlyBenefit : 0)}
          subtitle="Payout during involuntary layoff"
          icon={DollarSign}
          color="indigo"
        />
        <MetricCard
          title="Total Monthly Premium"
          value={formatCurrency(totalMonthlyPremium > 0 ? totalMonthlyPremium : 0)}
          subtitle="Direct debit / AutoPay"
          icon={Calendar}
          color="teal"
        />
        <MetricCard
          title="My Claims Status"
          value={
            pendingClaims > 0
              ? `${pendingClaims} In Review`
              : myClaims.length > 0
              ? `${myClaims.length} Filed`
              : '0 Active'
          }
          subtitle={
            pendingClaims > 0
              ? 'Claims AI Adjudication'
              : myClaims.length > 0
              ? 'All claims adjudicated'
              : 'No pending claims'
          }
          icon={Clock}
          color={pendingClaims > 0 ? 'amber' : myClaims.length > 0 ? 'emerald' : 'slate'}
        />
      </div>

      {/* My Active Policies & Available Insurance Plans */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: My Active Policies */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900">My Subscribed Policies</h2>
              <p className="text-xs text-slate-500">Policies tied to your account</p>
            </div>
            <Link
              to="/user/policies"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {activePolicies.length > 0 ? (
              activePolicies.map((policy) => (
                <div
                  key={policy.id || policy.subscriptionNumber}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-indigo-200 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-slate-900 text-sm">
                        {policy.policyName || `Policy #${policy.policyId}`}
                      </span>
                      <span className="inline-block text-[10px] font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                        {policy.status || 'ACTIVE'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 font-mono">
                      Ref: {policy.subscriptionNumber || `SUB-${policy.id}`}
                    </p>
                    <div className="flex items-center gap-3 text-[11px] text-slate-600 flex-wrap">
                      <span>Benefit: <strong className="text-slate-800">{formatCurrency(policy.monthlyIncomeBenefit)}/mo</strong></span>
                      <span>•</span>
                      <span>Monthly Premium: <strong className="text-indigo-700 font-bold">{formatCurrency(policy.monthlyPremium || 299)}/mo</strong></span>
                    </div>
                    <p className="text-[10px] text-slate-400">
                      Duration: {policy.coverageDurationMonths || 3} Months ({formatDate(policy.startDate)} to {formatDate(policy.endDate)})
                    </p>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/60">
                    <button
                      onClick={() => handlePayMonthlyPremium(policy)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-xs shadow-xs transition cursor-pointer"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Pay Premium ({formatCurrency(policy.monthlyPremium || 299)})</span>
                    </button>
                    <Link
                      to="/user/billing"
                      className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      Billing Portal &rarr;
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-3">
                <ShieldCheck className="w-10 h-10 text-slate-300 mx-auto" />
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-800">You do not have any active policies</p>
                  <p className="text-[11px] text-slate-500">
                    Protect your income against unexpected layoffs and corporate restructuring.
                  </p>
                </div>
                <Link
                  to="/user/plans"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold text-xs shadow-sm hover:bg-indigo-500 transition"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Browse Available Plans</span>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Right: Available Insurance Policies Snapshot */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900">Available Insurance Plans</h2>
              <p className="text-xs text-slate-500">Live active plans ready for enrollment</p>
            </div>
            <Link
              to="/user/plans"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              <span>Explore</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {availablePlans.slice(0, 3).map((plan) => (
              <div
                key={plan.id}
                className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-200 hover:shadow-xs transition flex items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5 min-w-0">
                  <p className="font-bold text-slate-900 truncate">{plan.name}</p>
                  <p className="text-[11px] text-slate-500 line-clamp-1">{plan.description}</p>
                  <p className="text-[10px] text-indigo-600 font-semibold">
                    {plan.coverageDurationMonths || 3} Months Protection
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-slate-900">{formatCurrency(plan.monthlyPremium)}/mo</p>
                  <Link
                    to="/user/plans"
                    className="inline-block mt-1 text-[10px] font-bold text-indigo-600 hover:text-indigo-800 underline"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <Link
              to="/user/calculator"
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold transition"
            >
              <Calculator className="w-4 h-4 text-indigo-600" />
              <span>Calculate Custom Premium Estimate</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Razorpay Premium Payment Modal */}
      <RazorpayCheckoutModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        plan={payingSub}
        purchasedPolicies={activePolicies}
        onSuccess={handlePaymentSuccess}
      />
    </div>
  );
};

export default UserDashboardOverview;
