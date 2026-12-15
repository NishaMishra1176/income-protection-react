import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  CreditCard,
  Download,
  Calendar,
  ShieldCheck,
  Receipt,
  RefreshCw,
  ArrowDownLeft,
  ArrowUpRight,
  FileText,
  PlusCircle,
  BookOpen,
  Table,
  LayoutGrid,
  RotateCcw,
  Search,
  Eye,
  X,
  Loader2,
  Wallet,
  Calculator,
  AlertTriangle,
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';
import billingApi from '../../api/billingApi';
import { extractApiError, getEffectiveUserId } from '../../api/billingClient';
import policyApi from '../../api/policyApi';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import RazorpayCheckoutModal from '../../components/common/RazorpayCheckoutModal';
import JournalViewerModal from '../../components/billing/JournalViewerModal';
import SubscriptionDetailModal from '../../components/billing/SubscriptionDetailModal';

const SUB_STATUS_FILTERS = ['ALL', 'ACTIVE', 'PENDING', 'CANCELLED', 'EXPIRED', 'PAYMENT_FAILED'];

const asArray = (val) => {
  if (Array.isArray(val)) return val;
  if (Array.isArray(val?.data)) return val.data;
  return [];
};

export const UserBillingPage = () => {
  const { user } = useAuth();
  const { showToast } = useNotification();

  const [payments, setPayments] = useState([]);
  const [ledgerEntries, setLedgerEntries] = useState([]);
  const [ledgerSummary, setLedgerSummary] = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);
  const [activePlans, setActivePlans] = useState([]);
  const [serviceHealth, setServiceHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  // Tabs & view state
  const [activeTab, setActiveTab] = useState('dues'); // 'dues' | 'payments' | 'ledger'
  const [duesViewMode, setDuesViewMode] = useState('table'); // 'table' | 'cards'
  const [subStatusFilter, setSubStatusFilter] = useState('ALL');

  // Lookup state (Payments & Ledger)
  const [paymentLookupQuery, setPaymentLookupQuery] = useState('');
  const [lookedUpPayment, setLookedUpPayment] = useState(null);
  const [isLookingUpPayment, setIsLookingUpPayment] = useState(false);

  const [ledgerLookupQuery, setLedgerLookupQuery] = useState('');

  // Checkout Modal State
  const [isRazorpayModalOpen, setIsRazorpayModalOpen] = useState(false);
  const [paymentPlan, setPaymentPlan] = useState(null);

  // Shared Modals State
  const [journalModalState, setJournalModalState] = useState({
    isOpen: false,
    transactionId: null,
    journalNumber: null,
    entryId: null,
    initialEntry: null,
  });
  const [subModalState, setSubModalState] = useState({
    isOpen: false,
    subscriptionId: null,
    initialSub: null,
  });

  // Direct Subscription Creation Modal (POST /api/v1/subscriptions)
  const [isCreateSubOpen, setIsCreateSubOpen] = useState(false);
  const [newSubForm, setNewSubForm] = useState({
    policyId: '',
    durationMonths: 12,
    autoRenew: true,
  });
  const [isCreatingSub, setIsCreatingSub] = useState(false);

  // Direct Simulated Payment Modal (POST /api/v1/payments)
  const [isDirectPayOpen, setIsDirectPayOpen] = useState(false);
  const [directPayForm, setDirectPayForm] = useState({
    subscriptionId: '',
    amount: '',
    paymentMethod: 'UPI',
    status: 'SUCCESS',
    description: 'Monthly premium payment',
  });
  const [isProcessingDirectPay, setIsProcessingDirectPay] = useState(false);

  // Refund prompt modal
  const [refundTarget, setRefundTarget] = useState(null);
  const [refundReason, setRefundReason] = useState('Policyholder requested refund');
  const [isRefunding, setIsRefunding] = useState(false);

  // Live diagnostics & auto-sync state
  const [connectionError, setConnectionError] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  // Live Premium Calculator modal (POST /api/v1/billing/premium/calculate)
  const [isQuoteOpen, setIsQuoteOpen] = useState(false);
  const [quoteForm, setQuoteForm] = useState({ planId: '', monthlyIncome: '35000', tenureMonths: '12' });
  const [quoteResult, setQuoteResult] = useState(null);
  const [calculatingQuote, setCalculatingQuote] = useState(false);

  const userId = getEffectiveUserId(user);

  const calculateNextMonthlyDue = (startDate) => {
    if (!startDate) return null;
    const start = new Date(startDate);
    const now = new Date();
    const next = new Date(start);
    while (next <= now) {
      next.setMonth(next.getMonth() + 1);
    }
    return next.toISOString().split('T')[0];
  };

  const fetchUserData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const billingSubsCall =
        subStatusFilter === 'ACTIVE'
          ? billingApi.getActiveUserSubscriptions(userId)
          : subStatusFilter === 'EXPIRED'
          ? billingApi.getExpiredUserSubscriptions(userId)
          : billingApi.getUserSubscriptions(
              userId,
              subStatusFilter !== 'ALL' ? subStatusFilter : undefined
            );

      const [
        paymentsRes,
        summaryRes,
        ledgerRes,
        userSubsRes,
        billingSubsRes,
        plansRes,
        billingPlansRes,
        healthRes,
      ] = await Promise.allSettled([
        billingApi.getUserPayments(userId),
        billingApi.getUserLedgerSummary(userId),
        billingApi.getUserLedger(userId),
        policyApi.getMySubscriptions(user),
        billingSubsCall,
        policyApi.getActivePolicies(),
        billingApi.getPlans(),
        billingApi.getHealth(),
      ]);

      const billingRejected = [paymentsRes, summaryRes, ledgerRes, billingSubsRes].filter(
        (r) => r.status === 'rejected'
      );
      if (healthRes.status === 'fulfilled') {
        setServiceHealth(healthRes.value);
        setConnectionError(
          billingRejected.length === 4
            ? extractApiError(billingRejected[0].reason, 'Unable to authorize billing/ledger queries.')
            : ''
        );
      } else {
        setServiceHealth(null);
        setConnectionError(
          extractApiError(
            healthRes.reason,
            'Billing & Ledger microservice (:8082) is offline. Start billing-ledger-service on port 8082 to view live balances and entries.'
          )
        );
      }

      if (paymentsRes.status === 'fulfilled') {
        const rawPayments = asArray(paymentsRes.value);
        setPayments(rawPayments.filter((p) => p.status !== 'CREATED' && p.paymentStatus !== 'CREATED'));
      }

      if (summaryRes.status === 'fulfilled' && summaryRes.value) {
        setLedgerSummary(summaryRes.value);
        if (Array.isArray(summaryRes.value.entries)) {
          setLedgerEntries(summaryRes.value.entries);
        } else if (ledgerRes.status === 'fulfilled') {
          setLedgerEntries(asArray(ledgerRes.value));
        }
      } else if (ledgerRes.status === 'fulfilled') {
        setLedgerEntries(asArray(ledgerRes.value));
      }
      setLastSyncedAt(new Date());

      // Merge and deduplicate subscriptions across User-Policy and Billing-Ledger services
      const allSubs = [];
      const seen = new Set();
      const seenPaymentRefs = new Set();
      const seenPolicyIds = new Set();

      const addSub = (s) => {
        if (!s) return;
        const normalizedStatus = (s.status || 'ACTIVE').toUpperCase();
        if (subStatusFilter !== 'ALL' && normalizedStatus !== subStatusFilter) return;

        const key = s.subscriptionNumber || `SUB-${s.id}`;
        const payRef = s.paymentReference;
        const polKey = s.policyId ? `POL-${s.policyId}` : null;

        if (seen.has(key)) return;
        if (payRef && seenPaymentRefs.has(payRef)) return;
        if (polKey && seenPolicyIds.has(polKey)) return;

        seen.add(key);
        if (payRef) seenPaymentRefs.add(payRef);
        if (polKey) seenPolicyIds.add(polKey);

        const computedNextDue = s.nextBillingDate || calculateNextMonthlyDue(s.startDate) || s.endDate;
        allSubs.push({
          ...s,
          id: s.id,
          policyId: s.policyId,
          policyName: s.policyName || s.planName || `Income Protection Policy #${s.policyId}`,
          subscriptionNumber: key,
          monthlyPremium: Number(s.monthlyPremium || s.premiumAmount || 299),
          coverageAmount: Number(s.coverageAmount || s.monthlyIncomeBenefit || 15000),
          billingCycle: s.billingCycle || 'MONTHLY',
          startDate: s.startDate,
          nextBillingDate: computedNextDue,
          status: normalizedStatus,
          autoRenew: s.autoRenew !== false,
        });
      };

      if (billingSubsRes.status === 'fulfilled') {
        asArray(billingSubsRes.value).forEach((s) => {
          if (!userId || s.userId === userId || s.userId === Number(userId)) {
            addSub(s);
          }
        });
      }
      if (userSubsRes.status === 'fulfilled') {
        asArray(userSubsRes.value).forEach(addSub);
      }
      setSubscriptions(allSubs);

      const mergedPlans =
        plansRes.status === 'fulfilled' && asArray(plansRes.value).length > 0
          ? asArray(plansRes.value)
          : billingPlansRes.status === 'fulfilled'
          ? asArray(billingPlansRes.value)
          : [];
      setActivePlans(mergedPlans);
    } catch (err) {
      console.warn('Could not load user billing history', err);
    } finally {
      setLoading(false);
    }
  }, [user, userId, subStatusFilter]);

  useEffect(() => {
    fetchUserData();

    const handleStorageChange = () => fetchUserData(true);
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('coverly_subscriptions_updated', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('coverly_subscriptions_updated', handleStorageChange);
    };
  }, [fetchUserData]);

  useEffect(() => {
    if (!autoRefresh) return undefined;
    const timer = setInterval(() => {
      fetchUserData(true);
    }, 15000);
    return () => clearInterval(timer);
  }, [autoRefresh, fetchUserData]);

  const handleCalculateQuoteSubmit = async (e) => {
    e.preventDefault();
    setCalculatingQuote(true);
    try {
      const res = await billingApi.calculatePremium({
        planId: Number(quoteForm.planId || activePlans[0]?.id || 1),
        monthlyIncome: Number(quoteForm.monthlyIncome) || 35000,
        tenureMonths: Number(quoteForm.tenureMonths) || 12,
      });
      setQuoteResult(res);
    } catch (err) {
      showToast(extractApiError(err, 'Failed to calculate premium quote.'), 'error');
    } finally {
      setCalculatingQuote(false);
    }
  };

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

  const isBillingPaymentProcessingRef = useRef(false);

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
          `Payment of ₹${result.amount} verified! Policy "${paymentPlan.name || paymentPlan.policyName}" activated.`,
          'success'
        );
      } else {
        showToast(
          `Payment of ₹${result.amount} verified & recorded in double-entry ledger! Next billing cycle extended.`,
          'success'
        );
      }
    } catch (err) {
      console.warn('Error activating policy after billing payment:', err);
      showToast(`Payment of ₹${result.amount} captured!`, 'success');
    } finally {
      setTimeout(() => {
        isBillingPaymentProcessingRef.current = false;
      }, 2500);
    }
    window.dispatchEvent(new Event('coverly_subscriptions_updated'));
    fetchUserData();
  };

  const handleCreateBillingSubscription = async (e) => {
    e.preventDefault();
    const chosenPlan = activePlans.find((p) => String(p.id) === String(newSubForm.policyId)) || activePlans[0];
    if (!chosenPlan) {
      showToast('Select a policy plan first.', 'error');
      return;
    }
    setIsCreatingSub(true);
    try {
      const created = await billingApi.createSubscription({
        userId: Number(userId),
        policyId: Number(chosenPlan.id),
        policyName: chosenPlan.name,
        premiumAmount: Number(chosenPlan.monthlyPremium || chosenPlan.basePremium || 299),
        coverageAmount: Number(chosenPlan.monthlyIncomeBenefit || chosenPlan.coverageAmount || 15000),
        durationMonths: Number(newSubForm.durationMonths) || 12,
        autoRenew: Boolean(newSubForm.autoRenew),
      });
      showToast(
        `Subscription ${created?.subscriptionNumber || ''} created (${created?.status || 'PENDING'}).`,
        'success'
      );
      setIsCreateSubOpen(false);
      fetchUserData();
    } catch (err) {
      showToast(extractApiError(err, 'Failed to create subscription.'), 'error');
    } finally {
      setIsCreatingSub(false);
    }
  };

  const handleDirectPaymentSubmit = async (e) => {
    e.preventDefault();
    if (!directPayForm.amount || Number(directPayForm.amount) <= 0) {
      showToast('Enter a valid amount greater than 0.', 'error');
      return;
    }
    setIsProcessingDirectPay(true);
    try {
      const sub = subscriptions.find((s) => String(s.id) === String(directPayForm.subscriptionId));
      const res = await billingApi.processDirectPayment({
        userId: Number(userId),
        subscriptionId: sub ? Number(sub.id) : undefined,
        policyId: sub?.policyId ? Number(sub.policyId) : undefined,
        planId: activePlans[0]?.id ? Number(activePlans[0].id) : 1,
        amount: Number(directPayForm.amount),
        currency: 'INR',
        paymentMethod: directPayForm.paymentMethod,
        status: directPayForm.status,
        idempotencyKey: `DIR-${userId}-${Date.now()}`,
        description: directPayForm.description || 'Direct premium settlement',
      });
      showToast(
        `Direct payment ${res?.transactionId || ''} recorded (${res?.status || directPayForm.status}).`,
        'success'
      );
      setIsDirectPayOpen(false);
      fetchUserData();
    } catch (err) {
      showToast(extractApiError(err, 'Direct payment failed.'), 'error');
    } finally {
      setIsProcessingDirectPay(false);
    }
  };

  const handleConfirmRefund = async (e) => {
    e.preventDefault();
    if (!refundTarget) return;
    setIsRefunding(true);
    try {
      const refunded = await billingApi.refundPayment(refundTarget.id, refundReason);
      showToast(
        `Payment ${refunded?.transactionId || refundTarget.id} refunded & reversal journal posted.`,
        'success'
      );
      setRefundTarget(null);
      fetchUserData();
    } catch (err) {
      showToast(extractApiError(err, 'Refund failed.'), 'error');
    } finally {
      setIsRefunding(false);
    }
  };

  const handlePaymentLookup = async (e) => {
    e.preventDefault();
    const q = paymentLookupQuery.trim();
    if (!q) {
      setLookedUpPayment(null);
      return;
    }
    setIsLookingUpPayment(true);
    try {
      const result = q.startsWith('order_')
        ? await billingApi.getPaymentByOrderId(q)
        : await billingApi.getPaymentById(q);
      setLookedUpPayment(result);
    } catch (err) {
      setLookedUpPayment(null);
      showToast(extractApiError(err, `No payment found for "${q}".`), 'error');
    } finally {
      setIsLookingUpPayment(false);
    }
  };

  const handleLedgerLookup = async (e) => {
    e.preventDefault();
    const q = ledgerLookupQuery.trim();
    if (!q) return;
    if (q.toUpperCase().startsWith('JRN-')) {
      setJournalModalState({ isOpen: true, journalNumber: q, transactionId: null, entryId: null, initialEntry: null });
    } else if (q.toUpperCase().startsWith('LED-')) {
      setJournalModalState({ isOpen: true, entryId: q, transactionId: null, journalNumber: null, initialEntry: null });
    } else {
      setJournalModalState({ isOpen: true, transactionId: q, entryId: null, journalNumber: null, initialEntry: null });
    }
  };

  const handleDownloadInvoice = (payment) => {
    const lines = [
      'COVERLY INCOME PROTECTION — TAX & PREMIUM RECEIPT',
      '=================================================',
      `Transaction ID : ${payment.transactionId || `TXN-${payment.id}`}`,
      `Order ID       : ${payment.razorpayOrderId || 'N/A'}`,
      `Payment ID     : ${payment.razorpayPaymentId || 'N/A'}`,
      `Ledger Entry   : ${payment.ledgerEntryId || 'POSTED'}`,
      `Date           : ${formatDate(payment.createdAt || payment.date)}`,
      `Description    : ${payment.description || 'Monthly Insurance Premium'}`,
      `Method         : ${payment.paymentMethod || 'Razorpay'}`,
      `Amount Paid    : ${formatCurrency(payment.amount)} (${payment.currency || 'INR'})`,
      `Status         : ${payment.status || 'SUCCESS'}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `receipt-${payment.transactionId || payment.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded receipt for ${payment.transactionId || `TXN-${payment.id}`}.`, 'success');
  };

  const displayPayments = useMemo(() => {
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

  const activeSubsCount = subscriptions.filter((s) => s.status === 'ACTIVE').length;

  const nearestDueSub = [...subscriptions]
    .filter((s) => s.status === 'ACTIVE' && s.nextBillingDate)
    .sort((a, b) => new Date(a.nextBillingDate) - new Date(b.nextBillingDate))[0];

  const getDueStatusInfo = (nextBillingDate, status) => {
    if (status === 'CANCELLED') {
      return { label: 'Cancelled', color: 'bg-slate-100 text-slate-500 border-slate-200' };
    }
    if (status === 'EXPIRED') {
      return { label: 'Expired', color: 'bg-slate-100 text-slate-600 border-slate-200' };
    }
    if (status === 'PAYMENT_FAILED') {
      return { label: 'Payment Failed', color: 'bg-rose-50 text-rose-700 border-rose-200' };
    }
    if (!nextBillingDate) {
      return { label: 'Active Coverage', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(nextBillingDate);
    dueDate.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { label: `Overdue by ${Math.abs(diffDays)}d`, color: 'bg-rose-50 text-rose-700 border-rose-200' };
    }
    if (diffDays === 0) {
      return { label: 'Payment Due Today', color: 'bg-amber-50 text-amber-700 border-amber-200' };
    }
    if (diffDays <= 7) {
      return { label: `Due in ${diffDays}d`, color: 'bg-amber-50 text-amber-700 border-amber-200' };
    }
    return { label: `Due in ${diffDays}d`, color: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <CreditCard className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Billing & Financial Ledger
            </h1>
            {serviceHealth?.status === 'UP' && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                Service Live (:8082)
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Account ID #{userId} • Live subscriptions, Razorpay checkout, direct settlements, refunds, and double-entry ledger.
            {lastSyncedAt && (
              <span className="ml-2 text-slate-400">
                (Synced {lastSyncedAt.toLocaleTimeString()})
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoRefresh((prev) => !prev)}
            className={`px-3 py-2 rounded-xl border text-[11px] font-bold transition cursor-pointer ${
              autoRefresh
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-white text-slate-500'
            }`}
            title="Toggle automatic 15-second live ledger refresh"
          >
            {autoRefresh ? 'Live Sync: ON' : 'Live Sync: OFF'}
          </button>

          <button
            onClick={() => fetchUserData(false)}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition cursor-pointer"
            title="Refresh billing data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => {
              setQuoteForm({
                planId: activePlans[0]?.id || '1',
                monthlyIncome: '35000',
                tenureMonths: '12',
              });
              setQuoteResult(null);
              setIsQuoteOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition cursor-pointer"
          >
            <Calculator className="w-4 h-4 text-indigo-600" />
            <span>Quote Premium</span>
          </button>

          <button
            onClick={() => {
              setDirectPayForm({
                subscriptionId: subscriptions[0]?.id || '',
                amount: subscriptions[0]?.monthlyPremium || 299,
                paymentMethod: 'UPI',
                status: 'SUCCESS',
                description: 'Direct premium settlement',
              });
              setIsDirectPayOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition cursor-pointer"
          >
            <Wallet className="w-4 h-4 text-indigo-600" />
            <span>Direct Pay</span>
          </button>

          <button
            onClick={handleOpenGeneralPayment}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-sm transition cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Pay via Razorpay</span>
          </button>
        </div>
      </div>

      {connectionError && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{connectionError}</span>
          </div>
          <button
            onClick={() => fetchUserData(false)}
            className="px-3 py-1 rounded-lg bg-amber-600 text-white font-bold text-[11px] hover:bg-amber-700 shrink-0 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            Escrow Account Balance
          </span>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">
            {formatCurrency(ledgerSummary?.currentBalance ?? totalPaid)}
          </p>
          <p className="text-[11px] text-slate-500 tabular-nums">
            {ledgerSummary
              ? `CR ${formatCurrency(ledgerSummary.totalCredits)} • DR ${formatCurrency(ledgerSummary.totalDebits)}`
              : 'Verified in financial ledger'}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            Total Premiums Paid
          </span>
          <p className="text-2xl font-bold text-emerald-600 tabular-nums">
            {formatCurrency(totalPaid)}
          </p>
          <p className="text-[11px] text-slate-500">
            Across {displayPayments.length} transaction{displayPayments.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            Active Subscriptions
          </span>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">{activeSubsCount}</p>
          <p className="text-[11px] text-slate-500">
            {subscriptions.length} shown ({subStatusFilter})
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            Next Scheduled Payment
          </span>
          <p className="text-xl font-bold text-indigo-600 tabular-nums">
            {nearestDueSub?.nextBillingDate
              ? formatDate(nearestDueSub.nextBillingDate)
              : subscriptions.length > 0
              ? 'Coverage Active'
              : 'No Active Due'}
          </p>
          <p className="text-[11px] text-slate-500 truncate">
            {nearestDueSub ? nearestDueSub.policyName : 'Auto-renewal monitored'}
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setActiveTab('dues')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'dues'
              ? 'bg-[#0b1120] text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Subscriptions ({subscriptions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('payments')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'payments'
              ? 'bg-[#0b1120] text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>Payment Transactions ({displayPayments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('ledger')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'ledger'
              ? 'bg-[#0b1120] text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Financial Ledger ({ledgerEntries.length})</span>
        </button>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <LoadingSpinner label="Syncing subscriptions, payments, and double-entry ledger..." />
        </div>
      ) : activeTab === 'dues' ? (
        /* TAB 1: SUBSCRIPTIONS */
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Policy Subscriptions & Monthly Billing Schedule
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Filter subscriptions by lifecycle status, inspect schedule details, pay premiums, or cancel renewals.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setDuesViewMode('table')}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    duesViewMode === 'table' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Table className="w-3.5 h-3.5" />
                  <span>Table</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDuesViewMode('cards')}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    duesViewMode === 'cards' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Cards</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setNewSubForm({
                    policyId: activePlans[0]?.id || '',
                    durationMonths: 12,
                    autoRenew: true,
                  });
                  setIsCreateSubOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 font-bold text-xs transition cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>New Subscription</span>
              </button>

              <Link
                to="/user/plans"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs transition"
              >
                <span>Browse Plans</span>
              </Link>
            </div>
          </div>

          {/* Status Filter Chips */}
          <div className="px-5 py-3 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center gap-1.5">
            {SUB_STATUS_FILTERS.map((st) => (
              <button
                key={st}
                onClick={() => setSubStatusFilter(st)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                  subStatusFilter === st
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {duesViewMode === 'cards' ? (
            subscriptions.length > 0 ? (
              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {subscriptions.map((sub) => {
                  const isCancelled = sub.status === 'CANCELLED' || sub.status === 'EXPIRED';
                  const dueInfo = getDueStatusInfo(sub.nextBillingDate, sub.status);
                  return (
                    <div
                      key={`card-${sub.id || sub.subscriptionNumber}`}
                      className="bg-white p-4 rounded-2xl border border-slate-200 hover:border-indigo-300 transition space-y-3 flex flex-col justify-between"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                            {sub.status}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${dueInfo.color}`}>
                            {dueInfo.label}
                          </span>
                        </div>
                        <h3 className="font-bold text-slate-900 text-sm line-clamp-1">{sub.policyName}</h3>
                        <p className="text-[11px] font-mono text-slate-400">{sub.subscriptionNumber}</p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-baseline justify-between tabular-nums">
                        <div>
                          <span className="text-[10px] text-slate-400 block">Monthly Premium</span>
                          <span className="text-base font-bold text-slate-900">{formatCurrency(sub.monthlyPremium)}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 block">Coverage</span>
                          <span className="text-xs font-bold text-emerald-600">{formatCurrency(sub.coverageAmount)}/mo</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {!isCancelled && (
                          <button
                            onClick={() => handlePaySubscription(sub)}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition cursor-pointer"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Pay {formatCurrency(sub.monthlyPremium)}</span>
                          </button>
                        )}
                        <button
                          onClick={() =>
                            setSubModalState({ isOpen: true, subscriptionId: sub.id, initialSub: sub })
                          }
                          className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                          title="Inspect or cancel subscription"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-12 text-center text-slate-400 text-xs">
                No subscriptions match filter <span className="font-bold">{subStatusFilter}</span>.
              </div>
            )
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                    <th className="py-3.5 px-4">Policy Option</th>
                    <th className="py-3.5 px-4">Coverage</th>
                    <th className="py-3.5 px-4">Monthly Premium</th>
                    <th className="py-3.5 px-4">Next Due</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {subscriptions.length > 0 ? (
                    subscriptions.map((sub) => {
                      const dueInfo = getDueStatusInfo(sub.nextBillingDate, sub.status);
                      const isInactive = sub.status === 'CANCELLED' || sub.status === 'EXPIRED';

                      return (
                        <tr key={sub.id || sub.subscriptionNumber} className="hover:bg-slate-50/70 transition">
                          <td className="py-4 px-4">
                            <p className="font-bold text-slate-900 text-sm">{sub.policyName}</p>
                            <p className="font-mono text-[11px] text-slate-400">
                              {sub.subscriptionNumber} • {sub.billingCycle}
                            </p>
                          </td>
                          <td className="py-4 px-4 font-bold text-slate-800 tabular-nums">
                            {formatCurrency(sub.coverageAmount)}
                          </td>
                          <td className="py-4 px-4 font-bold text-emerald-700 tabular-nums">
                            {formatCurrency(sub.monthlyPremium)}/mo
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              <span>{sub.nextBillingDate ? formatDate(sub.nextBillingDate) : '—'}</span>
                            </div>
                            <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${dueInfo.color}`}>
                              {dueInfo.label}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                sub.status === 'ACTIVE'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : sub.status === 'PAYMENT_FAILED'
                                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                                  : 'bg-slate-100 text-slate-600 border-slate-200'
                              }`}
                            >
                              {sub.status}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-right space-x-2 whitespace-nowrap">
                            <button
                              onClick={() =>
                                setSubModalState({ isOpen: true, subscriptionId: sub.id, initialSub: sub })
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 text-[11px] font-semibold transition cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Details</span>
                            </button>
                            {!isInactive && (
                              <button
                                onClick={() => handlePaySubscription(sub)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] transition cursor-pointer"
                              >
                                <CreditCard className="w-3.5 h-3.5" />
                                <span>Pay {formatCurrency(sub.monthlyPremium)}</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" className="py-12 text-center text-slate-400">
                        No subscriptions found for filter <span className="font-bold">{subStatusFilter}</span>.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : activeTab === 'payments' ? (
        /* TAB 2: PAYMENT TRANSACTIONS */
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Payment Transactions</h2>
              <p className="text-[11px] text-slate-500">
                Inspect double-entry journal postings, download tax receipts, or initiate eligible refunds.
              </p>
            </div>
            <form onSubmit={handlePaymentLookup} className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={paymentLookupQuery}
                  onChange={(e) => setPaymentLookupQuery(e.target.value)}
                  placeholder="Lookup Payment ID or order_..."
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <button
                type="submit"
                disabled={isLookingUpPayment}
                className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition cursor-pointer"
              >
                {isLookingUpPayment ? '...' : 'Find'}
              </button>
              {lookedUpPayment && (
                <button
                  type="button"
                  onClick={() => {
                    setLookedUpPayment(null);
                    setPaymentLookupQuery('');
                  }}
                  className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </form>
          </div>

          {lookedUpPayment && (
            <div className="p-4 bg-indigo-50/70 border-b border-indigo-100 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase text-indigo-600 block">
                  Payment Lookup Result (#{lookedUpPayment.id})
                </span>
                <p className="font-bold text-slate-900 font-mono">
                  {lookedUpPayment.transactionId} • {formatCurrency(lookedUpPayment.amount)} ({lookedUpPayment.status})
                </p>
              </div>
              {lookedUpPayment.transactionId && (
                <button
                  onClick={() =>
                    setJournalModalState({
                      isOpen: true,
                      transactionId: lookedUpPayment.transactionId,
                      journalNumber: null,
                      entryId: null,
                      initialEntry: null,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Inspect Double-Entry Journal</span>
                </button>
              )}
            </div>
          )}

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
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayPayments.length > 0 ? (
                  displayPayments.map((p) => {
                    const isSuccess = p.status === 'SUCCESS' || p.status === 'Paid';
                    return (
                      <tr key={p.id || p.transactionId} className="hover:bg-slate-50/70 transition">
                        <td className="py-3.5 px-4 font-bold text-slate-900 font-mono">
                          <p>{p.transactionId || `TXN-${p.id}`}</p>
                          {p.razorpayOrderId && (
                            <p className="text-[10px] font-normal text-slate-400">{p.razorpayOrderId}</p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-slate-800">
                          {p.description || p.planName || 'Monthly Insurance Premium'}
                        </td>
                        <td className="py-3.5 px-4 text-slate-500">{formatDate(p.createdAt || p.date)}</td>
                        <td className="py-3.5 px-4 font-bold text-slate-900 tabular-nums">
                          {formatCurrency(p.amount)}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">{p.paymentMethod || 'RAZORPAY'}</td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              isSuccess
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : p.status === 'REFUNDED'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}
                          >
                            {p.status || 'SUCCESS'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1">
                          {p.transactionId && (
                            <button
                              onClick={() =>
                                setJournalModalState({
                                  isOpen: true,
                                  transactionId: p.transactionId,
                                  journalNumber: null,
                                  entryId: null,
                                  initialEntry: null,
                                })
                              }
                              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition cursor-pointer"
                              title="View balanced double-entry journal"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              <span>Journal</span>
                            </button>
                          )}
                          {isSuccess && p.id && (
                            <button
                              onClick={() => {
                                setRefundTarget(p);
                                setRefundReason('Policyholder requested refund');
                              }}
                              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg transition cursor-pointer"
                              title="Refund & post double-entry reversal"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Refund</span>
                            </button>
                          )}
                          <button
                            onClick={() => handleDownloadInvoice(p)}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition cursor-pointer"
                            title="Download Receipt"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="7" className="py-12 text-center text-slate-400">
                      No payment transaction records found yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* TAB 3: PERSONAL FINANCIAL LEDGER */
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Double-Entry Financial Ledger</h2>
              <p className="text-[11px] text-slate-500">
                Account <span className="font-mono font-semibold">{ledgerSummary?.accountCode || `USER_${userId}`}</span> • Click any transaction to audit both Debit and Credit journal legs.
              </p>
            </div>

            <form onSubmit={handleLedgerLookup} className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={ledgerLookupQuery}
                  onChange={(e) => setLedgerLookupQuery(e.target.value)}
                  placeholder="Lookup TXN-, LED-, or JRN-..."
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition cursor-pointer"
              >
                Inspect
              </button>
            </form>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4">Entry / Journal</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Balance After</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4 text-right">Journal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ledgerEntries.length > 0 ? (
                  ledgerEntries.map((l) => {
                    const isCredit = String(l.entryType).toUpperCase() === 'CREDIT';
                    return (
                      <tr key={l.entryId || l.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3.5 px-4 font-mono">
                          <p className="font-bold text-slate-900">{l.entryId || `LED-${l.id}`}</p>
                          {l.journalNumber && (
                            <p className="text-[10px] text-slate-400">{l.journalNumber}</p>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              isCredit
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            {isCredit ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                            <span>{l.entryType || 'CREDIT'}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-medium text-slate-800">
                          <p>{l.description || 'Monthly premium contribution'}</p>
                          {l.transactionId && (
                            <p className="text-[10px] font-mono text-slate-400">{l.transactionId}</p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-900 tabular-nums">
                          {formatCurrency(l.amount)}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-emerald-700 tabular-nums">
                          {formatCurrency(l.balanceAfter)}
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 text-[11px]">{formatDate(l.createdAt)}</td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() =>
                              setJournalModalState({
                                isOpen: true,
                                transactionId: l.transactionId || null,
                                journalNumber: l.journalNumber || null,
                                entryId: l.entryId || null,
                                initialEntry: l,
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-[11px] font-bold transition cursor-pointer"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>Legs</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="7" className="py-12 text-center text-slate-400">
                      No financial ledger entries recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Subscription Modal (POST /api/v1/subscriptions) */}
      {isCreateSubOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-[#0b1120] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="text-sm font-bold">Create Billing Subscription</h3>
              <button onClick={() => setIsCreateSubOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateBillingSubscription} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Insurance Policy Plan</label>
                <select
                  value={newSubForm.policyId}
                  onChange={(e) => setNewSubForm((prev) => ({ ...prev, policyId: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {activePlans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatCurrency(p.monthlyPremium || p.basePremium)}/mo
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Duration (Months)</label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={newSubForm.durationMonths}
                  onChange={(e) => setNewSubForm((prev) => ({ ...prev, durationMonths: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <label className="flex items-center gap-2 font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={newSubForm.autoRenew}
                  onChange={(e) => setNewSubForm((prev) => ({ ...prev, autoRenew: e.target.checked }))}
                />
                <span>Enable monthly auto-renewal</span>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateSubOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingSub}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isCreatingSub && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Create Subscription</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Direct Simulated Payment Modal (POST /api/v1/payments) */}
      {isDirectPayOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-[#0b1120] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="text-sm font-bold">Direct Payment Settlement (:8082)</h3>
              <button onClick={() => setIsDirectPayOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleDirectPaymentSubmit} className="p-6 space-y-4 text-xs">
              {subscriptions.length > 0 && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Subscription (Optional)</label>
                  <select
                    value={directPayForm.subscriptionId}
                    onChange={(e) => {
                      const sub = subscriptions.find((s) => String(s.id) === e.target.value);
                      setDirectPayForm((prev) => ({
                        ...prev,
                        subscriptionId: e.target.value,
                        amount: sub ? sub.monthlyPremium : prev.amount,
                      }));
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="">General Plan Payment</option>
                    {subscriptions.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.policyName} ({s.subscriptionNumber}) — {formatCurrency(s.monthlyPremium)}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Amount (INR)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={directPayForm.amount}
                    onChange={(e) => setDirectPayForm((prev) => ({ ...prev, amount: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Method</label>
                  <select
                    value={directPayForm.paymentMethod}
                    onChange={(e) => setDirectPayForm((prev) => ({ ...prev, paymentMethod: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="UPI">UPI</option>
                    <option value="CARD">CARD</option>
                    <option value="NETBANKING">NETBANKING</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Outcome Status</label>
                <select
                  value={directPayForm.status}
                  onChange={(e) => setDirectPayForm((prev) => ({ ...prev, status: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                >
                  <option value="SUCCESS">SUCCESS (Posts double-entry journal)</option>
                  <option value="PENDING">PENDING</option>
                  <option value="FAILED">FAILED</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <input
                  type="text"
                  value={directPayForm.description}
                  onChange={(e) => setDirectPayForm((prev) => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsDirectPayOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessingDirectPay}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isProcessingDirectPay && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Submit Payment</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Refund Confirmation Modal */}
      {refundTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-[#0b1120] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="text-sm font-bold">Refund & Double-Entry Reversal</h3>
              <button onClick={() => setRefundTarget(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleConfirmRefund} className="p-6 space-y-4 text-xs">
              <p className="text-slate-600">
                Refund <strong className="text-slate-900">{formatCurrency(refundTarget.amount)}</strong> for{' '}
                <span className="font-mono">{refundTarget.transactionId}</span>? This marks the payment as{' '}
                <strong>REFUNDED</strong> and posts an offsetting reversal journal.
              </p>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Refund Reason</label>
                <input
                  type="text"
                  required
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRefundTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 cursor-pointer"
                >
                  Keep Payment
                </button>
                <button
                  type="submit"
                  disabled={isRefunding}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isRefunding && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Confirm Refund</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Razorpay Modal */}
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

      {/* Double-Entry Journal Modal */}
      <JournalViewerModal
        isOpen={journalModalState.isOpen}
        onClose={() => setJournalModalState((prev) => ({ ...prev, isOpen: false }))}
        transactionId={journalModalState.transactionId}
        journalNumber={journalModalState.journalNumber}
        entryId={journalModalState.entryId}
        initialEntry={journalModalState.initialEntry}
      />

      {/* Live Premium Quote Modal (POST /api/v1/billing/premium/calculate) */}
      {isQuoteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-[#0b1120] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="text-sm font-bold">Live Premium Calculator (:8082)</h3>
              <button onClick={() => setIsQuoteOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCalculateQuoteSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Insurance Plan</label>
                <select
                  value={quoteForm.planId}
                  onChange={(e) => setQuoteForm((p) => ({ ...p, planId: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                >
                  {activePlans.map((pl) => (
                    <option key={pl.id} value={pl.id}>
                      {pl.name} ({formatCurrency(pl.basePremium || pl.monthlyPremium)}/mo base)
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Monthly Income (INR)</label>
                  <input
                    type="number"
                    min="1000"
                    required
                    value={quoteForm.monthlyIncome}
                    onChange={(e) => setQuoteForm((p) => ({ ...p, monthlyIncome: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tenure (Months)</label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    required
                    value={quoteForm.tenureMonths}
                    onChange={(e) => setQuoteForm((p) => ({ ...p, tenureMonths: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              {quoteResult && (
                <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Adjusted Monthly Premium:</span>
                    <strong className="text-indigo-700 tabular-nums">
                      {formatCurrency(quoteResult.adjustedMonthlyPremium || quoteResult.monthlyPremium)}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Final Total (incl. 18% GST):</span>
                    <strong className="text-slate-900 tabular-nums">
                      {formatCurrency(quoteResult.finalPremium || quoteResult.totalPremium)}
                    </strong>
                  </div>
                  {quoteResult.calculationSummary && (
                    <p className="text-[11px] text-slate-500 pt-1">{quoteResult.calculationSummary}</p>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsQuoteOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={calculatingQuote}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {calculatingQuote && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Calculate Quote</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Subscription Details / Cancel Modal */}
      <SubscriptionDetailModal
        isOpen={subModalState.isOpen}
        onClose={() => setSubModalState((prev) => ({ ...prev, isOpen: false }))}
        subscriptionId={subModalState.subscriptionId}
        initialSub={subModalState.initialSub}
        onCancelled={() => {
          showToast('Subscription cancelled & notification triggered.', 'success');
          fetchUserData();
        }}
      />
    </div>
  );
};

export default UserBillingPage;
