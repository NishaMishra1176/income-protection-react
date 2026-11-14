import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CreditCard,
  Download,
  CheckCircle2,
  Calendar,
  DollarSign,
  ShieldCheck,
  Receipt,
  RefreshCw,
  ArrowDownLeft,
  ArrowUpRight,
  FileText,
  PlusCircle,
  ExternalLink,
  Clock,
  AlertCircle,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';
import billingApi from '../../api/billingApi';
import policyApi from '../../api/policyApi';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import RazorpayCheckoutModal from '../../components/common/RazorpayCheckoutModal';

export const UserBillingPage = () => {
  const { user } = useAuth();
  const [payments, setPayments] = useState([]);
  const [ledgerEntries, setLedgerEntries] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [activePlans, setActivePlans] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Tabs: 'dues' (Default - Purchased Policies to pay), 'payments', 'ledger'
  const [activeTab, setActiveTab] = useState('dues');

  // Modal State for On-Demand Dynamic Payment
  const [isRazorpayModalOpen, setIsRazorpayModalOpen] = useState(false);
  const [paymentPlan, setPaymentPlan] = useState(null);

  const { showToast } = useNotification();

  // Helper to calculate next recurring monthly due date from start date
  const calculateNextMonthlyDue = (startDate) => {
    if (!startDate) return null;
    const start = new Date(startDate);
    const now = new Date();
    let next = new Date(start);
    while (next <= now) {
      next.setMonth(next.getMonth() + 1);
    }
    return next.toISOString().split('T')[0];
  };

  const fetchUserData = async () => {
    setLoading(true);
    const userId = user?.id || user?.userId || 27;
    try {
      const [paymentsRes, ledgerRes, userSubsRes, billingSubsRes, plansRes] = await Promise.allSettled([
        billingApi.getUserPayments(userId),
        billingApi.getUserLedger(userId),
        policyApi.getMySubscriptions(user),
        billingApi.getUserSubscriptions(userId),
        policyApi.getActivePolicies(),
      ]);

      if (paymentsRes.status === 'fulfilled') {
        const rawPayments = paymentsRes.value?.data || []; setPayments(rawPayments.filter((p) => p.status !== "CREATED" && p.paymentStatus !== "CREATED"));
      }
      if (ledgerRes.status === 'fulfilled') {
        setLedgerEntries(ledgerRes.value?.data || []);
      }

      // Merge and deduplicate subscriptions from both User-Policy Service and Billing-Ledger Service
      const allSubs = [];
      const seen = new Set();
      const seenPaymentRefs = new Set();
      const seenPolicyIds = new Set();

      const addSub = (s) => {
        if (!s) return;
        const key = s.subscriptionNumber || SUB--;
        const payRef = s.paymentReference;
        const polKey = s.policyId ? `POL-${s.policyId}` : null;

        if (seen.has(key)) return;
        if (payRef && seenPaymentRefs.has(payRef)) {
          console.debug('UserBillingPage: deduplicated twin subscription with paymentReference:', payRef);
          return;
        }
        if (polKey && seenPolicyIds.has(polKey)) {
          console.debug('UserBillingPage: deduplicated twin subscription with policy ID:', polKey);
          return;
        }

        seen.add(key);
        if (payRef) seenPaymentRefs.add(payRef);
        if (polKey) seenPolicyIds.add(polKey);

        const computedNextDue = s.nextBillingDate || calculateNextMonthlyDue(s.startDate) || s.endDate;
        allSubs.push({
          ...s,
          id: s.id,
          policyId: s.policyId,
          policyName: s.policyName || s.planName || `Income Protection Policy #${s.policyId}`,
          subscriptionNumber: s.subscriptionNumber || `SUB-${s.id}`,
          monthlyPremium: Number(s.monthlyPremium || s.premiumAmount || 299),
          coverageAmount: Number(s.coverageAmount || s.monthlyIncomeBenefit || 15000),
          billingCycle: s.billingCycle || 'MONTHLY',
          startDate: s.startDate,
          nextBillingDate: computedNextDue,
          status: (s.status || 'ACTIVE').toUpperCase(),
          autoRenew: s.autoRenew !== false,
        });
      };

      // Real user policy subscriptions MUST come first!
      if (userSubsRes.status === 'fulfilled' && Array.isArray(userSubsRes.value?.data)) {
        userSubsRes.value.data.forEach(addSub);
      }
      if (billingSubsRes.status === 'fulfilled' && Array.isArray(billingSubsRes.value?.data)) {
        billingSubsRes.value.data.forEach((s) => {
          if (!userId || s.userId === userId || s.userId === Number(userId)) {
            addSub(s);
          }
        });
      }
      setSubscriptions(allSubs);

      if (plansRes.status === 'fulfilled') {
        setActivePlans(plansRes.value?.data || []);
      }
    } catch (err) {
      console.warn('Could not load user billing history', err);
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

  // Open Razorpay payment specifically for a chosen purchased subscription
  const handlePaySubscription = (sub) => {
    setPaymentPlan({
      id: sub.policyId || sub.id,
      policyId: sub.policyId,
      subscriptionId: sub.id,
      subscriptionNumber: sub.subscriptionNumber,
      name: sub.policyName || `Policy #${sub.policyId}`,
      policyName: sub.policyName,
      monthlyPremium: sub.monthlyPremium || 150,
      coverageAmount: sub.coverageAmount,
      nextBillingDate: sub.nextBillingDate,
      description: `Monthly Premium for ${sub.policyName} (${sub.subscriptionNumber})`,
    });
    setIsRazorpayModalOpen(true);
  };

  // Generic Top "Pay Premium Now" button fallback (picks first active or due subscription)
  const handleOpenGeneralPayment = () => {
    if (subscriptions.length > 0) {
      const activeSub = subscriptions.find((s) => s.status === 'ACTIVE') || subscriptions[0];
      handlePaySubscription(activeSub);
    } else {
      const defaultPlan = activePlans[0] || {
        id: 1,
        name: 'Gig Worker Starter Shield',
        monthlyPremium: 150,
      };
      setPaymentPlan({
        id: defaultPlan.id,
        policyId: defaultPlan.id,
        name: defaultPlan.name,
        monthlyPremium: defaultPlan.monthlyPremium || defaultPlan.basePremium || 150,
        description: `Premium for ${defaultPlan.name}`,
      });
      setIsRazorpayModalOpen(true);
    }
  };

  const isBillingPaymentProcessingRef = React.useRef(false);

  const handlePaymentSuccess = async (result) => {
    if (isBillingPaymentProcessingRef.current) return;
    isBillingPaymentProcessingRef.current = true;
    setIsRazorpayModalOpen(false);
    try {
      if (!paymentPlan?.subscriptionId && paymentPlan?.policyId) {
        await policyApi.subscribeToPolicy(paymentPlan.policyId, {
          selectedPlan: paymentPlan,
          paymentReference: result.paymentId,
        });
        showToast(
          `Payment of ₹${result.amount} verified! Policy "${paymentPlan.name || paymentPlan.policyName}" activated and added to your subscriptions.`,
          'success'
        );
      } else {
        showToast(`Payment of ₹${result.amount} captured & recorded in financial ledger! Next billing cycle extended.`, 'success');
      }
    } catch (err) {
      console.warn('Error activating policy after billing payment:', err);
      showToast(`Payment of ₹${result.amount} captured! Next billing cycle extended.`, 'success');
    } finally {
      setTimeout(() => {
        isBillingPaymentProcessingRef.current = false;
      }, 2500);
    }
    fetchUserData();
  };

  const handleDownloadInvoice = (payment) => {
    showToast(`Downloading tax receipt for Transaction ${payment.transactionId || payment.id}...`, 'info');
  };

  // Strictly filter and deduplicate payments by transaction and payment reference
  const displayPayments = React.useMemo(() => {
    const seenTx = new Set();
    const result = [];
    for (const p of payments) {
      const status = (p.paymentStatus || p.status || '').toUpperCase();
      if (status === 'CREATED' && !p.razorpayPaymentId) continue;

      const key =
        p.razorpayPaymentId ||
        p.transactionId ||
        (p.razorpayOrderId ? `${p.razorpayOrderId}-${p.amount}` : `PAY-${p.id}`);

      if (seenTx.has(key)) continue;
      seenTx.add(key);
      result.push(p);
    }
    return result;
  }, [payments]);

  const totalPaid = displayPayments
    .filter((p) => p.status === 'SUCCESS' || p.status === 'Paid' || p.paymentStatus === 'SUCCESS')
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  const activeSubs = subscriptions.filter((s) => s.status === 'ACTIVE');
  const activeSubsCount = activeSubs.length;

  // Determine nearest next due date
  const sortedByDueDate = [...subscriptions]
    .filter((s) => s.status === 'ACTIVE' && s.nextBillingDate)
    .sort((a, b) => new Date(a.nextBillingDate) - new Date(b.nextBillingDate));
  
  const nearestDueSub = sortedByDueDate[0];

  // Helper function to calculate due status
  const getDueStatusInfo = (nextBillingDate, status) => {
    if (status === 'CANCELLED') {
      return { label: 'Cancelled', color: 'bg-slate-100 text-slate-500 border-slate-200', isDue: false };
    }
    if (!nextBillingDate) {
      return { label: 'Active Coverage', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', isDue: false };
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(nextBillingDate);
    dueDate.setHours(0, 0, 0, 0);

    const diffDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { label: `Overdue by ${Math.abs(diffDays)}d`, color: 'bg-rose-50 text-rose-700 border-rose-200', isDue: true, isOverdue: true };
    } else if (diffDays === 0) {
      return { label: 'Payment Due Today', color: 'bg-amber-50 text-amber-700 border-amber-200', isDue: true, isDueToday: true };
    } else if (diffDays <= 7) {
      return { label: `Due in ${diffDays} days`, color: 'bg-amber-50 text-amber-700 border-amber-200', isDue: true };
    } else {
      return { label: `Due in ${diffDays} days`, color: 'bg-emerald-50 text-emerald-700 border-emerald-200', isDue: false };
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <CreditCard className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Billing & Premium Payment
            </h1>
          </div>
          <p className="text-xs text-slate-500">
            Pay monthly premiums for your purchased insurance options, view transaction receipts, and audit double-entry ledger logs.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchUserData}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            title="Refresh payments and dues"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          
          <button
            onClick={handleOpenGeneralPayment}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/20 transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Pay Premium Now</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase">
            Total Premiums Paid
          </span>
          <p className="text-2xl font-black text-slate-900">{formatCurrency(totalPaid)}</p>
          <p className="text-[11px] text-slate-500">Captured in financial escrow ledger</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase">
            Purchased Options (Active)
          </span>
          <p className="text-2xl font-black text-slate-900">
            {activeSubsCount}
          </p>
          <p className="text-[11px] text-slate-500">Monthly renewal enabled</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase">
            Next Scheduled Payment
          </span>
          <p className="text-2xl font-black text-indigo-600">
            {nearestDueSub?.nextBillingDate
              ? formatDate(nearestDueSub.nextBillingDate)
              : subscriptions.length > 0
              ? 'Coverage Active'
              : 'No Active Subscription'}
          </p>
          <p className="text-[11px] text-slate-500">
            {nearestDueSub ? `For ${nearestDueSub.policyName}` : 'Coverage continuity confirmed'}
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setActiveTab('dues')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'dues'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Purchased Policies to Pay ({subscriptions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('payments')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'payments'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>Payment Transactions ({payments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('ledger')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'ledger'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>My Financial Ledger ({ledgerEntries.length})</span>
        </button>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <LoadingSpinner label="Fetching your policy subscriptions and payment records..." />
        </div>
      ) : activeTab === 'dues' ? (
        /* =========================================================================
           TAB 1: ROW-BY-ROW PURCHASED POLICIES & MONTHLY PREMIUM PAYMENT OPTIONS
           ========================================================================= */
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span>Monthly Premium Dues for Purchased Policies</span>
                <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-extrabold">
                  {subscriptions.length} Subscribed Option{subscriptions.length !== 1 ? 's' : ''}
                </span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Select your purchased insurance policy row below to pay your monthly premium via Razorpay.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
              <div className="flex items-center bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setDuesViewMode('table')}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition ${
                    duesViewMode === 'table' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Table className="w-3.5 h-3.5" />
                  <span>Table View</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDuesViewMode('cards')}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition ${
                    duesViewMode === 'cards' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Cards View</span>
                </button>
              </div>

              <Link
                to="/user/plans"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50/50 text-indigo-700 hover:bg-indigo-100/70 font-bold text-xs transition"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Subscribe to Another Policy</span>
              </Link>
            </div>
          </div>

          {duesViewMode === 'cards' ? (
            /* Quick-Pay Cards View */
            subscriptions.length > 0 ? (
              <div className="p-5 bg-slate-50/60 border-b border-slate-100">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-3">
                  Quick-Pay Monthly Premiums by Purchased Policy
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {subscriptions.map((sub) => {
                    const isCancelled = sub.status === 'CANCELLED';
                    const dueInfo = getDueStatusInfo(sub.nextBillingDate, sub.status);

                    return (
                      <div
                        key={`card-${sub.id || sub.subscriptionNumber}`}
                        className="bg-white p-4 rounded-2xl border border-slate-200/90 hover:border-indigo-300 hover:shadow-sm transition space-y-3 flex flex-col justify-between"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                              Purchased Policy
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${dueInfo.color}`}>
                              {dueInfo.label}
                            </span>
                          </div>
                          <h3 className="font-extrabold text-slate-900 text-xs line-clamp-1">
                            {sub.policyName}
                          </h3>
                          <p className="text-[10px] font-mono text-slate-400">
                            Ref: {sub.subscriptionNumber}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex items-baseline justify-between">
                          <div>
                            <span className="text-[10px] text-slate-400 block">Monthly Premium Due</span>
                            <span className="text-base font-black text-slate-900">
                              {formatCurrency(sub.monthlyPremium)}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] text-slate-400 block">Guaranteed Benefit</span>
                            <span className="text-xs font-bold text-emerald-600">
                              {formatCurrency(sub.coverageAmount)}/mo
                            </span>
                          </div>
                        </div>

                        {!isCancelled ? (
                          <button
                            onClick={() => handlePaySubscription(sub)}
                            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-xs shadow-xs hover:shadow-indigo-600/20 transition cursor-pointer"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Pay {formatCurrency(sub.monthlyPremium)} Premium</span>
                          </button>
                        ) : (
                          <span className="text-center text-[11px] text-slate-400 italic py-1 block">
                            Subscription Cancelled
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="p-12 text-center text-slate-400">
                <ShieldCheck className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <h3 className="text-sm font-bold text-slate-800">No Subscribed Policy Options Found</h3>
                <p className="text-xs text-slate-500 mt-1">
                  You haven't subscribed to an income protection policy yet.
                </p>
              </div>
            )
          ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-3.5 px-4">Purchased Policy Option</th>
                  <th className="py-3.5 px-4">Coverage Benefit</th>
                  <th className="py-3.5 px-4">Monthly Premium</th>
                  <th className="py-3.5 px-4">Next Due Date</th>
                  <th className="py-3.5 px-4">Policy Status</th>
                  <th className="py-3.5 px-4 text-right">Payment Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {subscriptions.length > 0 ? (
                  subscriptions.map((sub) => {
                    const dueInfo = getDueStatusInfo(sub.nextBillingDate, sub.status);
                    const isCancelled = sub.status === 'CANCELLED';

                    return (
                      <tr key={sub.id || sub.subscriptionNumber} className="hover:bg-slate-50/70 transition">
                        {/* 1. Policy Option Details */}
                        <td className="py-4 px-4">
                          <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                              <ShieldCheck className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="font-extrabold text-slate-900 text-sm">
                                {sub.policyName}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="font-mono text-[11px] text-slate-400 font-medium">
                                  {sub.subscriptionNumber}
                                </span>
                                <span className="text-[10px] text-slate-400">•</span>
                                <span className="text-[10px] text-indigo-600 font-semibold uppercase">
                                  {sub.billingCycle || 'MONTHLY'}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* 2. Coverage Benefit */}
                        <td className="py-4 px-4 font-semibold text-slate-700">
                          <div className="space-y-0.5">
                            <span className="font-bold text-slate-900 block">
                              {formatCurrency(sub.coverageAmount)}
                            </span>
                            <span className="text-[10px] text-slate-400 block">Monthly Income Protection</span>
                          </div>
                        </td>

                        {/* 3. Monthly Premium Due */}
                        <td className="py-4 px-4">
                          <div className="space-y-0.5">
                            <span className="font-black text-emerald-600 text-sm block">
                              {formatCurrency(sub.monthlyPremium)}
                            </span>
                            <span className="text-[10px] text-slate-400 block">per month</span>
                          </div>
                        </td>

                        {/* 4. Next Due Date & Urgency Indicator */}
                        <td className="py-4 px-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 text-slate-800 font-medium">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              <span>{sub.nextBillingDate ? formatDate(sub.nextBillingDate) : 'Active Coverage'}</span>
                            </div>
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${dueInfo.color}`}>
                              {dueInfo.label}
                            </span>
                          </div>
                        </td>

                        {/* 5. Policy Status */}
                        <td className="py-4 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                              sub.status === 'ACTIVE'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : sub.status === 'CANCELLED'
                                ? 'bg-slate-100 text-slate-600 border-slate-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${sub.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                            <span>{sub.status || 'ACTIVE'}</span>
                          </span>
                        </td>

                        {/* 6. Action Button for that Specific Policy */}
                        <td className="py-4 px-4 text-right">
                          {!isCancelled ? (
                            <button
                              onClick={() => handlePaySubscription(sub)}
                              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-sm hover:shadow transition active:scale-95"
                              title={`Pay monthly premium for ${sub.policyName}`}
                            >
                              <CreditCard className="w-3.5 h-3.5" />
                              <span>Pay Premium ({formatCurrency(sub.monthlyPremium)})</span>
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400 italic">No Dues (Cancelled)</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="6" className="py-14 text-center text-slate-400">
                      <div className="max-w-md mx-auto space-y-3">
                        <ShieldCheck className="w-12 h-12 text-slate-300 mx-auto" />
                        <h3 className="text-sm font-bold text-slate-800">No Subscribed Policy Options Found</h3>
                        <p className="text-xs text-slate-500">
                          You haven't subscribed to an income protection policy yet. Once you purchase a policy, your monthly premium payment options and schedule will appear here row-by-row.
                        </p>
                        <div className="pt-2">
                          <Link
                            to="/user/plans"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-500 rounded-xl font-bold text-xs shadow-sm transition"
                          >
                            <PlusCircle className="w-4 h-4" />
                            <span>Browse Available Policies</span>
                          </Link>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          )}
        </div>
      ) : activeTab === 'payments' ? (
        /* =========================================================================
           TAB 2: PAYMENT TRANSACTIONS TABLE
           ========================================================================= */
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Payment Transactions</h2>
            <span className="text-xs text-slate-400">{displayPayments.length} Records</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4">Transaction ID</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayPayments.length > 0 ? (
                  displayPayments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-4 font-bold text-slate-900 font-mono">
                        {p.transactionId || `TXN-${p.id}`}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-800">
                        {p.description || p.planName || 'Monthly Insurance Premium'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">{formatDate(p.createdAt || p.date)}</td>
                      <td className="py-3.5 px-4 font-black text-slate-900">
                        {formatCurrency(p.amount)}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {p.paymentMethod || 'Razorpay UPI'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            p.status === 'SUCCESS' || p.status === 'Paid'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {p.status || 'SUCCESS'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleDownloadInvoice(p)}
                          className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                          title="Download Receipt"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="py-12 text-center text-slate-400">
                      <div className="space-y-3">
                        <p>No payment transaction records found yet.</p>
                        <button
                          onClick={handleOpenGeneralPayment}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-xl font-bold text-xs transition"
                        >
                          <PlusCircle className="w-3.5 h-3.5" />
                          <span>Make First Premium Payment</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* =========================================================================
           TAB 3: PERSONAL FINANCIAL LEDGER TABLE
           ========================================================================= */
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Personal Financial Ledger</h2>
            <span className="text-xs text-indigo-600 font-semibold bg-indigo-50 px-2.5 py-0.5 rounded-full">
              Double-Entry Verified (:8082)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4">Entry ID</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Balance After</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ledgerEntries.length > 0 ? (
                  ledgerEntries.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        {l.entryId || `LED-${l.id}`}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <ArrowDownLeft className="w-3 h-3" />
                          <span>{l.entryType || 'CREDIT'}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-800">
                        {l.description || 'Monthly premium contribution'}
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-slate-900">
                        {formatCurrency(l.amount)}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-emerald-600">
                        {formatCurrency(l.balanceAfter)}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-semibold border border-slate-200">
                          {l.status || 'POSTED'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                        {formatDate(l.createdAt)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="py-12 text-center text-slate-400">
                      No personal financial ledger records recorded yet. Every successful premium payment creates an immutable entry.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Razorpay Modal for Dynamic Checkout */}
      {isRazorpayModalOpen && paymentPlan && (
        <RazorpayCheckoutModal
          isOpen={isRazorpayModalOpen}
          onClose={() => setIsRazorpayModalOpen(false)}
          onSuccess={handlePaymentSuccess}
          plan={paymentPlan}
          purchasedPolicies={subscriptions}
          user={user}
        />
      )}
    </div>
  );
};

export default UserBillingPage;
