import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Layers,
  Clock,
  ArrowRight,
  Sparkles,
  Calendar,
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
import billingApi from '../../api/billingApi';
import { getEffectiveUserId } from '../../api/billingClient';
import { formatCurrency, formatDate } from '../../utils/formatters';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import MetricCard from '../../components/common/MetricCard';
import RazorpayCheckoutModal from '../../components/common/RazorpayCheckoutModal';
import {
  CoverageProjectionChart,
  PremiumDistributionDonut,
} from '../../components/common/ChartComponent';

export const UserDashboardOverview = () => {
  const { user } = useAuth();
  const { showToast } = useNotification();
  const [activePolicies, setActivePolicies] = useState([]);
  const [availablePlans, setAvailablePlans] = useState([]);
  const [myClaims, setMyClaims] = useState([]);
  const [ledgerSummary, setLedgerSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [payingSub, setPayingSub] = useState(null);

  const fetchUserData = async () => {
    setLoading(true);
    const resolvedUserId = getEffectiveUserId(user);
    try {
      const [myPoliciesRes, activePlansRes, myClaimsRes, ledgerRes] = await Promise.allSettled([
        policyApi.getMySubscriptions(user),
        policyApi.getActivePolicies(),
        claimsApi.getMyClaims(null, resolvedUserId),
        billingApi.getUserLedgerSummary(resolvedUserId),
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
      if (ledgerRes.status === 'fulfilled') {
        setLedgerSummary(ledgerRes.value || null);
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
    showToast(
      `Monthly premium payment of ₹${result.amount} for ${payingSub?.name} captured successfully!`,
      'success'
    );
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

  const maxCoverageMonths = activePolicies.reduce(
    (max, p) => Math.max(max, Number(p.coverageDurationMonths) || 3),
    3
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
    <div className="space-y-7 animate-fade-in">
      {/* Personalized Welcome Hero */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-[#0b1120] bg-dot-dark p-6 sm:p-8 rounded-3xl text-white shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute -top-12 right-0 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-indigo-200 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
            <span>Income Protection Workspace</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {displayName}
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
            Monitor active coverage timelines, manage monthly AutoPay premiums, and track claim disbursements from your unified safety-net portal.
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
          <Link
            to="/user/plans"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition shadow-md shadow-indigo-600/30"
          >
            <Layers className="w-4 h-4" />
            <span>Browse Policies</span>
          </Link>
          <Link
            to="/user/submit-claim"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/15 transition backdrop-blur-md"
          >
            <FilePlus className="w-4 h-4" />
            <span>File a Claim</span>
          </Link>
        </div>
      </div>

      {/* 4 User Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Active Policies"
          value={activePolicies.length}
          subtitle={activePolicies.length > 0 ? 'Enrolled & Protected' : 'No active policies yet'}
          icon={ShieldCheck}
          color="emerald"
          change={activePolicies.length > 0 ? 'Protected' : undefined}
          trend={activePolicies.length > 0 ? 'up' : undefined}
        />
        <MetricCard
          title="Monthly Benefit"
          value={formatCurrency(totalMonthlyBenefit > 0 ? totalMonthlyBenefit : 0)}
          subtitle="Guaranteed payout on layoff"
          icon={DollarSign}
          color="indigo"
        />
        <MetricCard
          title="Escrow Balance"
          value={formatCurrency(ledgerSummary?.currentBalance ?? totalMonthlyPremium)}
          subtitle={
            ledgerSummary
              ? `${ledgerSummary.entryCount || 0} ledger entries`
              : `${formatCurrency(totalMonthlyPremium)}/mo due`
          }
          icon={Calendar}
          color="teal"
        />
        <MetricCard
          title="Claims Status"
          value={
            pendingClaims > 0
              ? `${pendingClaims} In Review`
              : myClaims.length > 0
              ? `${myClaims.length} Filed`
              : '0 Active'
          }
          subtitle={
            pendingClaims > 0
              ? 'Underwriter Review'
              : myClaims.length > 0
              ? 'All claims processed'
              : 'No pending claims'
          }
          icon={Clock}
          color={pendingClaims > 0 ? 'amber' : myClaims.length > 0 ? 'emerald' : 'slate'}
        />
      </div>

      {/* My Active Policies & Available Insurance Plans */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: My Active Policies */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-5">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900">My Subscribed Policies</h2>
              <p className="text-xs text-slate-500 mt-0.5">Active safety-net policies tied to your account</p>
            </div>
            <Link
              to="/user/policies"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3.5">
            {activePolicies.length > 0 ? (
              activePolicies.map((policy) => (
                <div
                  key={policy.id || policy.subscriptionNumber}
                  className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 hover:border-indigo-200 hover:bg-white transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-slate-900 text-sm">
                        {policy.policyName || `Policy #${policy.policyId}`}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
                        {policy.status || 'ACTIVE'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-mono">
                      Ref: {policy.subscriptionNumber || `SUB-${policy.id}`}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-slate-600 flex-wrap pt-0.5">
                      <span>
                        Benefit:{' '}
                        <strong className="text-slate-900 tabular-nums">
                          {formatCurrency(policy.monthlyIncomeBenefit)}/mo
                        </strong>
                      </span>
                      <span className="text-slate-300">•</span>
                      <span>
                        Premium:{' '}
                        <strong className="text-indigo-700 font-bold tabular-nums">
                          {formatCurrency(policy.monthlyPremium || 299)}/mo
                        </strong>
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Duration: {policy.coverageDurationMonths || 3} Months ({formatDate(policy.startDate)} – {formatDate(policy.endDate)})
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-200/70">
                    <button
                      onClick={() => handlePayMonthlyPremium(policy)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs transition cursor-pointer tabular-nums"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Pay {formatCurrency(policy.monthlyPremium || 299)}</span>
                    </button>
                    <Link
                      to="/user/billing"
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition"
                    >
                      Billing Portal &rarr;
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center bg-slate-50/70 rounded-2xl border border-dashed border-slate-200 space-y-3">
                <ShieldCheck className="w-10 h-10 text-slate-300 mx-auto" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-800">No active policies yet</p>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Protect your income against unexpected layoffs and corporate restructuring.
                  </p>
                </div>
                <Link
                  to="/user/plans"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-xs shadow-sm hover:bg-indigo-700 transition"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Browse Available Plans</span>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Right: Available Insurance Policies Snapshot */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">Available Plans</h2>
                <p className="text-xs text-slate-500 mt-0.5">Active plans ready for enrollment</p>
              </div>
              <Link
                to="/user/plans"
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition"
              >
                <span>Explore</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {availablePlans.slice(0, 3).map((plan) => (
                <div
                  key={plan.id}
                  className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 hover:border-indigo-200 hover:bg-white transition flex items-center justify-between gap-3"
                >
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{plan.name}</p>
                    <p className="text-xs text-slate-500 line-clamp-1">{plan.description}</p>
                    <p className="text-[11px] text-indigo-600 font-semibold pt-0.5">
                      {plan.coverageDurationMonths || 3} Months Protection
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-extrabold text-slate-900 tabular-nums">
                      {formatCurrency(plan.monthlyPremium)}/mo
                    </p>
                    <Link
                      to="/user/plans"
                      className="inline-block mt-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      Details &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <Link
              to="/user/calculator"
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 border border-slate-200 text-slate-800 text-xs font-semibold transition"
            >
              <Calculator className="w-4 h-4 text-indigo-600" />
              <span>Calculate Custom Premium Quote</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Interactive Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <CoverageProjectionChart
            monthlySalary={75000}
            monthlyBenefit={totalMonthlyBenefit > 0 ? totalMonthlyBenefit : 50000}
            durationMonths={maxCoverageMonths}
          />
        </div>
        <div className="lg:col-span-5">
          <PremiumDistributionDonut />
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
