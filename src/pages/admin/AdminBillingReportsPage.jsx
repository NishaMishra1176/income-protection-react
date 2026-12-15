import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  FileSpreadsheet,
  Search,
  RefreshCw,
  ArrowDownLeft,
  ArrowUpRight,
  Layers,
  Scale,
  BookOpen,
  Landmark,
  PlusCircle,
  X,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Trash2,
  RotateCcw,
  Receipt,
  Calculator,
} from 'lucide-react';
import billingApi from '../../api/billingApi';
import { extractApiError } from '../../api/billingClient';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { useNotification } from '../../context/NotificationContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import JournalViewerModal from '../../components/billing/JournalViewerModal';
import SubscriptionDetailModal from '../../components/billing/SubscriptionDetailModal';

const REFERENCE_TYPES = ['ADJUSTMENT', 'PAYMENT', 'REFUND', 'CLAIM_PAYOUT', 'REVERSAL', 'SUBSCRIPTION'];

const asArray = (val) => {
  if (Array.isArray(val)) return val;
  if (Array.isArray(val?.data)) return val.data;
  return [];
};

export const AdminBillingReportsPage = () => {
  const { showToast } = useNotification();

  const [trialBalance, setTrialBalance] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [journals, setJournals] = useState([]);
  const [ledgerEntries, setLedgerEntries] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [plans, setPlans] = useState([]);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState('trial-balance');
  const [searchTerm, setSearchTerm] = useState('');

  // Account Statement Drawer State
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [statementEntries, setStatementEntries] = useState([]);
  const [loadingStatement, setLoadingStatement] = useState(false);

  // Shared Modals
  const [journalModal, setJournalModal] = useState({
    isOpen: false,
    transactionId: null,
    journalNumber: null,
    entryId: null,
    initialEntry: null,
  });
  const [subModal, setSubModal] = useState({
    isOpen: false,
    subscriptionId: null,
    initialSub: null,
  });

  // Post Balanced Journal Modal State (POST /api/v1/ledger/journals)
  const [isPostJournalOpen, setIsPostJournalOpen] = useState(false);
  const [postingJournal, setPostingJournal] = useState(false);
  const [journalForm, setJournalForm] = useState({
    referenceType: 'ADJUSTMENT',
    userId: '',
    subscriptionId: '',
    description: '',
    lines: [
      { accountCode: '1001', entryType: 'DEBIT', amount: '', description: 'Debit leg' },
      { accountCode: '4001', entryType: 'CREDIT', amount: '', description: 'Credit leg' },
    ],
  });

  // Create Plan Modal State (POST /api/v1/billing/plans)
  const [isCreatePlanOpen, setIsCreatePlanOpen] = useState(false);
  const [creatingPlan, setCreatingPlan] = useState(false);
  const [planForm, setPlanForm] = useState({
    planCode: '',
    name: '',
    description: '',
    basePremium: '349',
    coverageAmount: '25000',
    durationDays: '30',
    minIncome: '10000',
    maxIncome: '75000',
    dailyBenefitAmount: '850',
    waitingPeriodDays: '7',
    active: true,
  });

  // Admin Payment Reconciliation Tool inside Subscriptions/Payments Tab
  const [paymentUserIdQuery, setPaymentUserIdQuery] = useState('');
  const [adminPayments, setAdminPayments] = useState([]);
  const [adminUserSummary, setAdminUserSummary] = useState(null);
  const [loadingAdminPayments, setLoadingAdminPayments] = useState(false);

  // Live diagnostics & auto-refresh
  const [connectionError, setConnectionError] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  // Admin Premium Calculation Quick Test (POST /api/v1/billing/premium/calculate)
  const [calcSample, setCalcSample] = useState(null);
  const [calculatingSample, setCalculatingSample] = useState(false);

  const fetchAllAccountingData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [tbRes, accRes, jrnRes, ledRes, subRes, planRes, healthRes] = await Promise.allSettled([
        billingApi.getTrialBalanceAdmin(),
        billingApi.getChartOfAccountsAdmin(),
        billingApi.getAllJournalsAdmin(),
        billingApi.getAllLedgerAdmin(),
        billingApi.getAllSubscriptionsAdmin(),
        billingApi.getPlans(),
        billingApi.getHealth(),
      ]);

      const rejectedAdmin = [tbRes, accRes, jrnRes, ledRes, subRes].filter((r) => r.status === 'rejected');
      if (healthRes.status === 'fulfilled') {
        setHealth(healthRes.value);
        setConnectionError(
          rejectedAdmin.length === 5
            ? extractApiError(rejectedAdmin[0].reason, 'Admin role or JWT required for ledger audit endpoints.')
            : ''
        );
      } else {
        setHealth(null);
        setConnectionError(
          extractApiError(
            healthRes.reason,
            'Billing & Ledger microservice (:8082) is offline. Start billing-ledger-service on port 8082 for live trial balance & journals.'
          )
        );
      }

      if (tbRes.status === 'fulfilled') setTrialBalance(tbRes.value);
      if (accRes.status === 'fulfilled') setAccounts(asArray(accRes.value));
      if (jrnRes.status === 'fulfilled') setJournals(asArray(jrnRes.value));

      const ledgerList = ledRes.status === 'fulfilled' ? asArray(ledRes.value) : [];
      if (ledRes.status === 'fulfilled') setLedgerEntries(ledgerList);

      const subsList = subRes.status === 'fulfilled' ? asArray(subRes.value) : [];
      if (subRes.status === 'fulfilled') setSubscriptions(subsList);
      if (planRes.status === 'fulfilled') setPlans(asArray(planRes.value));

      // Auto-populate platform payments across known user IDs when no explicit filter is active
      const discoveredUserIds = Array.from(
        new Set(
          [...subsList.map((s) => s.userId), ...ledgerList.map((l) => l.userId)].filter(Boolean)
        )
      ).slice(0, 8);
      if (discoveredUserIds.length > 0 && !paymentUserIdQuery.trim()) {
        const paymentBatches = await Promise.allSettled(
          discoveredUserIds.map((uid) => billingApi.getUserPayments(uid))
        );
        const merged = [];
        const seenPaymentIds = new Set();
        paymentBatches.forEach((b) => {
          if (b.status === 'fulfilled') {
            asArray(b.value).forEach((p) => {
              const key = p.transactionId || `PAY-${p.id}`;
              if (!seenPaymentIds.has(key)) {
                seenPaymentIds.add(key);
                merged.push(p);
              }
            });
          }
        });
        merged.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        setAdminPayments(merged);
      }
      setLastSyncedAt(new Date());
    } catch (err) {
      console.error('Failed to load admin billing reports:', err);
      showToast('Could not refresh accounting records.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast, paymentUserIdQuery]);

  useEffect(() => {
    fetchAllAccountingData();
  }, [fetchAllAccountingData]);

  useEffect(() => {
    if (!autoRefresh) return undefined;
    const timer = setInterval(() => {
      fetchAllAccountingData(true);
    }, 15000);
    return () => clearInterval(timer);
  }, [autoRefresh, fetchAllAccountingData]);

  const handleOpenStatement = async (account) => {
    setSelectedAccount(account);
    setLoadingStatement(true);
    setStatementEntries([]);
    try {
      const list = await billingApi.getAccountStatementAdmin(account.accountCode);
      setStatementEntries(asArray(list));
    } catch (err) {
      showToast(extractApiError(err, `Failed to load statement for ${account.accountCode}.`), 'error');
    } finally {
      setLoadingStatement(false);
    }
  };

  // Journal Builder Helpers
  const journalTotals = useMemo(() => {
    let debit = 0;
    let credit = 0;
    journalForm.lines.forEach((line) => {
      const amt = Number(line.amount) || 0;
      if (line.entryType === 'DEBIT') debit += amt;
      else credit += amt;
    });
    const isBalanced = debit > 0 && Math.abs(debit - credit) < 0.005;
    return { debit, credit, isBalanced };
  }, [journalForm.lines]);

  const handleAddJournalLine = () => {
    setJournalForm((prev) => ({
      ...prev,
      lines: [
        ...prev.lines,
        { accountCode: accounts[0]?.accountCode || '1001', entryType: 'CREDIT', amount: '', description: '' },
      ],
    }));
  };

  const handleUpdateJournalLine = (idx, field, value) => {
    setJournalForm((prev) => ({
      ...prev,
      lines: prev.lines.map((l, i) => (i === idx ? { ...l, [field]: value } : l)),
    }));
  };

  const handleRemoveJournalLine = (idx) => {
    if (journalForm.lines.length <= 2) return;
    setJournalForm((prev) => ({
      ...prev,
      lines: prev.lines.filter((_, i) => i !== idx),
    }));
  };

  const handlePostJournalSubmit = async (e) => {
    e.preventDefault();
    if (!journalTotals.isBalanced) {
      showToast('Total Debits must equal Total Credits and be greater than zero.', 'error');
      return;
    }
    setPostingJournal(true);
    try {
      const payload = {
        referenceType: journalForm.referenceType,
        userId: journalForm.userId ? Number(journalForm.userId) : undefined,
        subscriptionId: journalForm.subscriptionId ? Number(journalForm.subscriptionId) : undefined,
        currency: 'INR',
        description: journalForm.description.trim(),
        lines: journalForm.lines.map((l) => ({
          accountCode: l.accountCode.trim(),
          entryType: l.entryType,
          amount: Number(l.amount),
          description: l.description?.trim() || journalForm.description.trim(),
        })),
      };
      const created = await billingApi.createJournalAdmin(payload);
      showToast(`Posted balanced journal ${created?.journalNumber || ''}.`, 'success');
      setIsPostJournalOpen(false);
      fetchAllAccountingData();
    } catch (err) {
      showToast(extractApiError(err, 'Failed to post double-entry journal.'), 'error');
    } finally {
      setPostingJournal(false);
    }
  };

  const handleCreatePlanSubmit = async (e) => {
    e.preventDefault();
    setCreatingPlan(true);
    try {
      const created = await billingApi.createPlan({
        planCode: planForm.planCode.trim().toUpperCase(),
        name: planForm.name.trim(),
        description: planForm.description.trim(),
        basePremium: Number(planForm.basePremium),
        coverageAmount: Number(planForm.coverageAmount),
        durationDays: Number(planForm.durationDays),
        minIncome: Number(planForm.minIncome),
        maxIncome: Number(planForm.maxIncome),
        dailyBenefitAmount: planForm.dailyBenefitAmount ? Number(planForm.dailyBenefitAmount) : undefined,
        waitingPeriodDays: planForm.waitingPeriodDays ? Number(planForm.waitingPeriodDays) : undefined,
        active: Boolean(planForm.active),
      });
      showToast(`Created billing plan "${created?.name || planForm.name}".`, 'success');
      setIsCreatePlanOpen(false);
      fetchAllAccountingData();
    } catch (err) {
      showToast(extractApiError(err, 'Could not create premium plan.'), 'error');
    } finally {
      setCreatingPlan(false);
    }
  };

  const handleCalculatePlanSample = async (plan) => {
    setCalculatingSample(true);
    try {
      const res = await billingApi.calculatePremium({
        planId: plan.id,
        monthlyIncome: 35000,
        tenureMonths: 12,
      });
      setCalcSample({ planName: plan.name, ...res });
    } catch (err) {
      showToast(extractApiError(err, 'Premium quote calculation failed.'), 'error');
    } finally {
      setCalculatingSample(false);
    }
  };

  const handleLoadUserPaymentsAdmin = async (e) => {
    if (e) e.preventDefault();
    const qVal = paymentUserIdQuery.trim();
    if (!qVal) {
      setAdminUserSummary(null);
      fetchAllAccountingData(false);
      return;
    }
    setLoadingAdminPayments(true);
    try {
      if (qVal.startsWith('order_')) {
        const p = await billingApi.getPaymentByOrderId(qVal);
        setAdminPayments(p ? [p] : []);
        setAdminUserSummary(null);
      } else {
        const [listRes, summaryRes] = await Promise.allSettled([
          billingApi.getUserPayments(qVal),
          billingApi.getUserLedgerSummary(qVal),
        ]);
        setAdminPayments(listRes.status === 'fulfilled' ? asArray(listRes.value) : []);
        setAdminUserSummary(summaryRes.status === 'fulfilled' ? summaryRes.value : null);
      }
    } catch (err) {
      showToast(extractApiError(err, 'Failed to fetch user payments.'), 'error');
      setAdminPayments([]);
      setAdminUserSummary(null);
    } finally {
      setLoadingAdminPayments(false);
    }
  };

  const handleAdminPaymentStatusChange = async (paymentId, status) => {
    try {
      await billingApi.updatePaymentStatus(paymentId, {
        status,
        failureReason: status === 'FAILED' ? 'Marked failed by Finance Admin' : undefined,
      });
      showToast(`Payment #${paymentId} updated to ${status}.`, 'success');
      handleLoadUserPaymentsAdmin();
      fetchAllAccountingData();
    } catch (err) {
      showToast(extractApiError(err, 'Status update failed.'), 'error');
    }
  };

  const handleAdminRefundPayment = async (paymentId) => {
    try {
      await billingApi.refundPayment(paymentId, 'Admin reconciliation refund');
      showToast(`Payment #${paymentId} refunded & reversal journal posted.`, 'success');
      handleLoadUserPaymentsAdmin();
      fetchAllAccountingData();
    } catch (err) {
      showToast(extractApiError(err, 'Refund failed.'), 'error');
    }
  };

  const q = searchTerm.toLowerCase().trim();

  const filteredAccounts = accounts.filter(
    (a) =>
      !q ||
      a.accountCode?.toLowerCase().includes(q) ||
      a.accountName?.toLowerCase().includes(q) ||
      a.accountType?.toLowerCase().includes(q)
  );

  const filteredJournals = journals.filter(
    (j) =>
      !q ||
      j.journalNumber?.toLowerCase().includes(q) ||
      j.transactionId?.toLowerCase().includes(q) ||
      j.description?.toLowerCase().includes(q) ||
      j.referenceType?.toLowerCase().includes(q)
  );

  const filteredLedger = ledgerEntries.filter(
    (l) =>
      !q ||
      l.entryId?.toLowerCase().includes(q) ||
      l.transactionId?.toLowerCase().includes(q) ||
      l.journalNumber?.toLowerCase().includes(q) ||
      l.accountCode?.toLowerCase().includes(q) ||
      l.description?.toLowerCase().includes(q) ||
      String(l.userId || '').includes(q)
  );

  const filteredSubscriptions = subscriptions.filter(
    (s) =>
      !q ||
      s.subscriptionNumber?.toLowerCase().includes(q) ||
      s.policyName?.toLowerCase().includes(q) ||
      s.status?.toLowerCase().includes(q) ||
      String(s.userId || '').includes(q)
  );

  const activeSubsCount = subscriptions.filter((s) => s.status === 'ACTIVE').length;
  const mrr = subscriptions
    .filter((s) => s.status === 'ACTIVE')
    .reduce((sum, s) => sum + (Number(s.monthlyPremium) || 0), 0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <FileSpreadsheet className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Billing, Accounting & Trial Balance
            </h1>
            {health?.status === 'UP' && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                Service UP (:8082)
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Double-entry general ledger, chart of accounts, trial balance verification, journal posting, and plan administration.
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
          >
            {autoRefresh ? 'Live Sync: ON' : 'Live Sync: OFF'}
          </button>
          <button
            onClick={() => fetchAllAccountingData(false)}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition cursor-pointer"
            title="Refresh all financial telemetry"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setIsPostJournalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#0b1120] hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-indigo-400" />
            <span>Post Journal</span>
          </button>
          <button
            onClick={() => setIsCreatePlanOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Plan</span>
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
            onClick={() => fetchAllAccountingData(false)}
            className="px-3 py-1 rounded-lg bg-amber-600 text-white font-bold text-[11px] hover:bg-amber-700 shrink-0 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Trial Balance Integrity
          </span>
          <div className="flex items-center gap-2">
            {trialBalance?.balanced ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber-500" />
            )}
            <p className="text-lg font-bold text-slate-900">
              {trialBalance?.balanced ? 'DR == CR Balanced' : 'Reconcile Pending'}
            </p>
          </div>
          <p className="text-[11px] text-slate-500">
            {trialBalance?.accountCount ?? accounts.length} ledger accounts verified
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Platform Total Debits
          </span>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">
            {formatCurrency(trialBalance?.totalDebits ?? 0)}
          </p>
          <p className="text-[11px] text-slate-500">Across {journals.length} double-entry journals</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Platform Total Credits
          </span>
          <p className="text-2xl font-bold text-emerald-600 tabular-nums">
            {formatCurrency(trialBalance?.totalCredits ?? 0)}
          </p>
          <p className="text-[11px] text-slate-500">{ledgerEntries.length} total ledger line items</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Active Subscriptions (MRR)
          </span>
          <p className="text-2xl font-bold text-indigo-600 tabular-nums">
            {formatCurrency(mrr)}
          </p>
          <p className="text-[11px] text-slate-500">
            {activeSubsCount} active of {subscriptions.length} total
          </p>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'trial-balance', label: 'Trial Balance', icon: Scale },
            { id: 'accounts', label: `Chart of Accounts (${accounts.length})`, icon: Landmark },
            { id: 'journals', label: `Journals (${journals.length})`, icon: BookOpen },
            { id: 'ledger', label: `Ledger Lines (${ledgerEntries.length})`, icon: FileSpreadsheet },
            { id: 'subscriptions', label: `Subscriptions & Payments (${subscriptions.length})`, icon: Receipt },
            { id: 'plans', label: `Plans (${plans.length})`, icon: Layers },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#0b1120] text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Filter accounts, JRN-, TXN-, SUB-..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <LoadingSpinner label="Auditing trial balance, journals, and subscriptions..." />
        </div>
      ) : activeTab === 'trial-balance' ? (
        /* TAB 1: TRIAL BALANCE */
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Platform-Wide Double-Entry Trial Balance
              </h2>
              <p className="text-[11px] text-slate-500">
                As of {trialBalance?.asOf ? formatDate(trialBalance.asOf) : 'Current'} • Currency:{' '}
                {trialBalance?.currency || 'INR'}
              </p>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                trialBalance?.balanced
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              {trialBalance?.balanced ? 'BALANCED (SUM DR == SUM CR)' : 'UNBALANCED'}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Account Name</th>
                  <th className="py-3 px-4">Type / Normal</th>
                  <th className="py-3 px-4 text-right">Total Debits</th>
                  <th className="py-3 px-4 text-right">Total Credits</th>
                  <th className="py-3 px-4 text-right">Net Balance</th>
                  <th className="py-3 px-4 text-right">Statement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(trialBalance?.accounts || []).map((row) => (
                  <tr key={row.accountCode} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-indigo-700">{row.accountCode}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900">{row.accountName}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                        {row.accountType} ({row.normalBalance})
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-slate-800">
                      {formatCurrency(row.totalDebits)}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-slate-800">
                      {formatCurrency(row.totalCredits)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold tabular-nums text-slate-900">
                      {formatCurrency(row.netBalance)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleOpenStatement(row)}
                        className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-[11px] font-bold transition cursor-pointer"
                      >
                        Statement
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              {trialBalance && (
                <tfoot>
                  <tr className="bg-slate-900 text-white font-bold text-xs">
                    <td colSpan="3" className="py-3 px-4">
                      Grand Totals
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums">
                      {formatCurrency(trialBalance.totalDebits)}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums">
                      {formatCurrency(trialBalance.totalCredits)}
                    </td>
                    <td colSpan="2" className="py-3 px-4 text-right text-emerald-400">
                      {trialBalance.balanced ? 'Difference: ₹0.00' : 'Audit Required'}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      ) : activeTab === 'accounts' ? (
        /* TAB 2: CHART OF ACCOUNTS */
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Chart of Accounts</h2>
            <span className="text-xs text-slate-400">{filteredAccounts.length} Accounts</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4">Account Code</th>
                  <th className="py-3 px-4">Name & Description</th>
                  <th className="py-3 px-4">Classification</th>
                  <th className="py-3 px-4">Normal Balance</th>
                  <th className="py-3 px-4 text-right">Live Balance</th>
                  <th className="py-3 px-4 text-right">Statement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAccounts.map((acc) => (
                  <tr key={acc.accountCode} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-indigo-700">{acc.accountCode}</td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{acc.accountName}</p>
                      <p className="text-[11px] text-slate-400">{acc.description || 'System ledger account'}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold border border-indigo-200">
                        {acc.accountType}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-600">{acc.normalBalance}</td>
                    <td className="py-3.5 px-4 text-right font-bold text-slate-900 tabular-nums">
                      {formatCurrency(acc.balance)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleOpenStatement(acc)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 text-white hover:bg-slate-800 text-[11px] font-bold transition cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Postings</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === 'journals' ? (
        /* TAB 3: DOUBLE-ENTRY JOURNALS */
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Balanced Double-Entry Journals</h2>
            <button
              onClick={() => setIsPostJournalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 transition cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Post New Journal</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4">Journal # / TXN</th>
                  <th className="py-3 px-4">Reference</th>
                  <th className="py-3 px-4">Narration</th>
                  <th className="py-3 px-4 text-right">Total Debit</th>
                  <th className="py-3 px-4 text-right">Total Credit</th>
                  <th className="py-3 px-4">Balanced</th>
                  <th className="py-3 px-4 text-right">Legs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredJournals.map((j) => (
                  <tr key={j.journalNumber || j.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4 font-mono">
                      <p className="font-bold text-slate-900">{j.journalNumber}</p>
                      <p className="text-[10px] text-slate-400">{j.transactionId}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                        {j.referenceType || 'PAYMENT'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 max-w-xs truncate">{j.description}</td>
                    <td className="py-3.5 px-4 text-right font-bold text-slate-900 tabular-nums">
                      {formatCurrency(j.totalDebit)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-emerald-700 tabular-nums">
                      {formatCurrency(j.totalCredit)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          j.balanced ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {j.balanced ? 'Balanced' : 'Mismatch'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() =>
                          setJournalModal({
                            isOpen: true,
                            journalNumber: j.journalNumber,
                            transactionId: j.transactionId,
                            entryId: null,
                            initialEntry: null,
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-[11px] font-bold transition cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{j.entries?.length || 2} Legs</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === 'ledger' ? (
        /* TAB 4: ALL LEDGER ENTRIES */
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">All Financial Ledger Line Postings</h2>
            <span className="text-xs text-slate-400">{filteredLedger.length} Entries</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4">Entry / Journal</th>
                  <th className="py-3 px-4">Account</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-right">Balance After</th>
                  <th className="py-3 px-4 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLedger.map((l) => {
                  const isCredit = String(l.entryType).toUpperCase() === 'CREDIT';
                  return (
                    <tr key={l.entryId || l.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-4 font-mono">
                        <p className="font-bold text-slate-900">{l.entryId || `LED-${l.id}`}</p>
                        <p className="text-[10px] text-slate-400">{l.journalNumber || l.transactionId}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-bold text-indigo-700">{l.accountCode || `USER_${l.userId}`}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            isCredit
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {isCredit ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                          {l.entryType}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 max-w-xs truncate">{l.description}</td>
                      <td className="py-3.5 px-4 text-right font-bold text-slate-900 tabular-nums">
                        {formatCurrency(l.amount)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-emerald-700 tabular-nums">
                        {formatCurrency(l.balanceAfter)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() =>
                            setJournalModal({
                              isOpen: true,
                              transactionId: l.transactionId,
                              journalNumber: l.journalNumber,
                              entryId: l.entryId,
                              initialEntry: l,
                            })
                          }
                          className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-[11px] font-bold transition cursor-pointer"
                        >
                          Journal
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === 'subscriptions' ? (
        /* TAB 5: SUBSCRIPTIONS & USER PAYMENT RECONCILIATION */
        <div className="space-y-6">
          {/* Subscriptions Table */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">All Platform Policy Subscriptions</h2>
              <span className="text-xs text-slate-400">{filteredSubscriptions.length} Total</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-4">Subscription #</th>
                    <th className="py-3 px-4">User ID</th>
                    <th className="py-3 px-4">Policy Plan</th>
                    <th className="py-3 px-4">Premium</th>
                    <th className="py-3 px-4">Next Billing</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSubscriptions.map((s) => (
                    <tr key={s.id || s.subscriptionNumber} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{s.subscriptionNumber}</td>
                      <td className="py-3.5 px-4 font-mono text-slate-600">#{s.userId}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800">{s.policyName}</td>
                      <td className="py-3.5 px-4 font-bold text-indigo-700 tabular-nums">
                        {formatCurrency(s.monthlyPremium)}/mo
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{formatDate(s.nextBillingDate)}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            s.status === 'ACTIVE'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : s.status === 'CANCELLED'
                              ? 'bg-slate-100 text-slate-600 border-slate-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setSubModal({ isOpen: true, subscriptionId: s.id, initialSub: s })}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-[11px] font-semibold cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Payment Reconciliation Panel */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">User Payment Audit & Reconciliation</h2>
                <p className="text-[11px] text-slate-500">
                  Auto-loaded across active users, or filter by User ID / Razorpay Order ID (order_...) to inspect balance, update status, or refund.
                </p>
              </div>
              <form onSubmit={handleLoadUserPaymentsAdmin} className="flex items-center gap-2">
                <input
                  type="text"
                  value={paymentUserIdQuery}
                  onChange={(e) => setPaymentUserIdQuery(e.target.value)}
                  placeholder="User ID or order_..."
                  className="w-40 px-3 py-1.5 rounded-xl border border-slate-200 text-xs"
                />
                <button
                  type="submit"
                  disabled={loadingAdminPayments}
                  className="px-3.5 py-1.5 rounded-xl bg-[#0b1120] text-white text-xs font-bold hover:bg-slate-800 transition cursor-pointer"
                >
                  {loadingAdminPayments ? 'Loading...' : 'Lookup'}
                </button>
              </form>
            </div>
            {adminUserSummary && (
              <div className="px-4 py-3 bg-indigo-50/70 border-b border-indigo-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="font-bold text-slate-800">
                  Account {adminUserSummary.accountCode} (User #{adminUserSummary.userId})
                </span>
                <div className="flex items-center gap-4 tabular-nums">
                  <span>Balance: <strong>{formatCurrency(adminUserSummary.currentBalance)}</strong></span>
                  <span className="text-emerald-700">Credits: <strong>{formatCurrency(adminUserSummary.totalCredits)}</strong></span>
                  <span className="text-amber-700">Debits: <strong>{formatCurrency(adminUserSummary.totalDebits)}</strong></span>
                </div>
              </div>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-4">ID / Transaction</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {adminPayments.length > 0 ? (
                    adminPayments.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-mono">
                          <span className="font-bold text-slate-900">#{p.id} • {p.transactionId}</span>
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-900 tabular-nums">
                          {formatCurrency(p.amount)}
                        </td>
                        <td className="py-3 px-4 text-slate-600">{p.paymentMethod}</td>
                        <td className="py-3 px-4 font-bold">{p.status}</td>
                        <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                          {p.transactionId && (
                            <button
                              onClick={() =>
                                setJournalModal({
                                  isOpen: true,
                                  transactionId: p.transactionId,
                                  journalNumber: null,
                                  entryId: null,
                                  initialEntry: null,
                                })
                              }
                              className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-[11px] font-bold cursor-pointer"
                            >
                              Journal
                            </button>
                          )}
                          {p.status !== 'SUCCESS' && p.status !== 'REFUNDED' && (
                            <button
                              onClick={() => handleAdminPaymentStatusChange(p.id, 'SUCCESS')}
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[11px] font-bold cursor-pointer"
                            >
                              Mark SUCCESS
                            </button>
                          )}
                          {p.status === 'SUCCESS' && (
                            <button
                              onClick={() => handleAdminRefundPayment(p.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 text-[11px] font-bold cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Refund</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-slate-400">
                        Enter a User ID and click Load Payments to audit user settlements.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* TAB 6: PREMIUM PLANS + QUOTE TESTER */
        <div className="space-y-4">
          {calcSample && (
            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase text-indigo-600 block">
                  Sample Premium Quote ({calcSample.planName})
                </span>
                <p className="font-bold text-slate-900">
                  Monthly: {formatCurrency(calcSample.monthlyPremium || calcSample.totalPremium)} • GST/Adjusted Quote verified via :8082
                </p>
              </div>
              <button onClick={() => setCalcSample(null)} className="text-slate-500 hover:text-slate-800 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-mono text-[10px] font-bold">
                      {plan.planCode || `PLAN-${plan.id}`}
                    </span>
                    <span className="text-[11px] font-bold text-emerald-700">
                      {plan.active === false ? 'Inactive' : 'Active'}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{plan.name}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2">{plan.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs tabular-nums">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Base Premium</span>
                    <span className="font-bold text-indigo-600 text-base">{formatCurrency(plan.basePremium)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Max Coverage</span>
                    <span className="font-bold text-slate-900">{formatCurrency(plan.coverageAmount)}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleCalculatePlanSample(plan)}
                  disabled={calculatingSample}
                  className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition cursor-pointer"
                >
                  <Calculator className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Test Premium Calc (₹35k / 12m)</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Account Statement Drawer Modal */}
      {selectedAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[88vh] flex flex-col">
            <div className="bg-[#0b1120] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold">
                  Account Statement: {selectedAccount.accountCode} — {selectedAccount.accountName}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {selectedAccount.accountType} • Normal {selectedAccount.normalBalance}
                </p>
              </div>
              <button
                onClick={() => setSelectedAccount(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1">
              {loadingStatement ? (
                <div className="py-12 flex justify-center">
                  <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
                </div>
              ) : statementEntries.length > 0 ? (
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px]">
                      <th className="py-2.5 px-3">Entry / Journal</th>
                      <th className="py-2.5 px-3">Type</th>
                      <th className="py-2.5 px-3">Narration</th>
                      <th className="py-2.5 px-3 text-right">Amount</th>
                      <th className="py-2.5 px-3 text-right">Balance After</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {statementEntries.map((e) => (
                      <tr key={e.entryId || e.id}>
                        <td className="py-2.5 px-3 font-mono text-[11px]">
                          <p className="font-bold text-slate-900">{e.entryId}</p>
                          <p className="text-slate-400">{e.journalNumber}</p>
                        </td>
                        <td className="py-2.5 px-3 font-bold">{e.entryType}</td>
                        <td className="py-2.5 px-3 text-slate-700">{e.description}</td>
                        <td className="py-2.5 px-3 text-right font-bold tabular-nums">{formatCurrency(e.amount)}</td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                          {e.balanceAfter != null ? formatCurrency(e.balanceAfter) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-center py-10 text-xs text-slate-400">
                  No postings recorded yet for account {selectedAccount.accountCode}.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Post Balanced Double-Entry Journal Modal */}
      {isPostJournalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
            <div className="bg-[#0b1120] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="text-sm font-bold">Post Balanced Double-Entry Journal (SUM DR == SUM CR)</h3>
              <button onClick={() => setIsPostJournalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handlePostJournalSubmit} className="p-6 space-y-4 text-xs overflow-y-auto flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Reference Type</label>
                  <select
                    value={journalForm.referenceType}
                    onChange={(e) => setJournalForm((p) => ({ ...p, referenceType: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    {REFERENCE_TYPES.map((rt) => (
                      <option key={rt} value={rt}>{rt}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">User ID (Optional)</label>
                  <input
                    type="number"
                    value={journalForm.userId}
                    onChange={(e) => setJournalForm((p) => ({ ...p, userId: e.target.value }))}
                    placeholder="e.g. 1"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Subscription ID (Optional)</label>
                  <input
                    type="number"
                    value={journalForm.subscriptionId}
                    onChange={(e) => setJournalForm((p) => ({ ...p, subscriptionId: e.target.value }))}
                    placeholder="e.g. 10"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Journal Narration *</label>
                <input
                  type="text"
                  required
                  value={journalForm.description}
                  onChange={(e) => setJournalForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="e.g. Manual actuarial reserve adjustment"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">Journal Legs</span>
                  <button
                    type="button"
                    onClick={handleAddJournalLine}
                    className="text-indigo-600 font-bold hover:underline cursor-pointer"
                  >
                    + Add Line
                  </button>
                </div>
                {journalForm.lines.map((line, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-2.5 rounded-xl border border-slate-200/70">
                    <div className="col-span-4">
                      <input
                        type="text"
                        required
                        list="chart-account-codes"
                        value={line.accountCode}
                        onChange={(e) => handleUpdateJournalLine(idx, 'accountCode', e.target.value)}
                        placeholder="Account Code"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-mono"
                      />
                    </div>
                    <div className="col-span-3">
                      <select
                        value={line.entryType}
                        onChange={(e) => handleUpdateJournalLine(idx, 'entryType', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-bold"
                      >
                        <option value="DEBIT">DEBIT</option>
                        <option value="CREDIT">CREDIT</option>
                      </select>
                    </div>
                    <div className="col-span-4">
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        required
                        value={line.amount}
                        onChange={(e) => handleUpdateJournalLine(idx, 'amount', e.target.value)}
                        placeholder="Amount"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white tabular-nums"
                      />
                    </div>
                    <div className="col-span-1 text-right">
                      {journalForm.lines.length > 2 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveJournalLine(idx)}
                          className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                <datalist id="chart-account-codes">
                  {accounts.map((a) => (
                    <option key={a.accountCode} value={a.accountCode}>
                      {a.accountName}
                    </option>
                  ))}
                </datalist>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 text-white flex items-center justify-between tabular-nums">
                <div>
                  <span className="text-slate-400 mr-3">DEBITS: <strong>{formatCurrency(journalTotals.debit)}</strong></span>
                  <span className="text-slate-400">CREDITS: <strong>{formatCurrency(journalTotals.credit)}</strong></span>
                </div>
                <span className={`font-bold ${journalTotals.isBalanced ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {journalTotals.isBalanced ? 'Balanced (Ready)' : 'Unbalanced'}
                </span>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsPostJournalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={postingJournal || !journalTotals.isBalanced}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {postingJournal && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Post Journal</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Billing Plan Modal (POST /api/v1/billing/plans) */}
      {isCreatePlanOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="bg-[#0b1120] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="text-sm font-bold">Create Micro-Insurance Billing Plan</h3>
              <button onClick={() => setIsCreatePlanOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreatePlanSubmit} className="p-6 space-y-3 text-xs overflow-y-auto flex-1">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Plan Code *</label>
                  <input
                    type="text"
                    required
                    value={planForm.planCode}
                    onChange={(e) => setPlanForm((p) => ({ ...p, planCode: e.target.value }))}
                    placeholder="SILVER_PRO"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Plan Name *</label>
                  <input
                    type="text"
                    required
                    value={planForm.name}
                    onChange={(e) => setPlanForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Gig Shield Pro"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <input
                  type="text"
                  value={planForm.description}
                  onChange={(e) => setPlanForm((p) => ({ ...p, description: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Base Premium *</label>
                  <input
                    type="number"
                    required
                    value={planForm.basePremium}
                    onChange={(e) => setPlanForm((p) => ({ ...p, basePremium: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Coverage *</label>
                  <input
                    type="number"
                    required
                    value={planForm.coverageAmount}
                    onChange={(e) => setPlanForm((p) => ({ ...p, coverageAmount: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Duration Days *</label>
                  <input
                    type="number"
                    required
                    value={planForm.durationDays}
                    onChange={(e) => setPlanForm((p) => ({ ...p, durationDays: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Min Income *</label>
                  <input
                    type="number"
                    required
                    value={planForm.minIncome}
                    onChange={(e) => setPlanForm((p) => ({ ...p, minIncome: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Max Income *</label>
                  <input
                    type="number"
                    required
                    value={planForm.maxIncome}
                    onChange={(e) => setPlanForm((p) => ({ ...p, maxIncome: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreatePlanOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingPlan}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {creatingPlan && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Plan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Shared Double-Entry Journal Modal */}
      <JournalViewerModal
        isOpen={journalModal.isOpen}
        onClose={() => setJournalModal((p) => ({ ...p, isOpen: false }))}
        transactionId={journalModal.transactionId}
        journalNumber={journalModal.journalNumber}
        entryId={journalModal.entryId}
        initialEntry={journalModal.initialEntry}
      />

      {/* Shared Subscription Details / Cancel Modal */}
      <SubscriptionDetailModal
        isOpen={subModal.isOpen}
        onClose={() => setSubModal((p) => ({ ...p, isOpen: false }))}
        subscriptionId={subModal.subscriptionId}
        initialSub={subModal.initialSub}
        onCancelled={() => {
          showToast('Subscription cancelled by Admin.', 'success');
          fetchAllAccountingData();
        }}
      />
    </div>
  );
};

export default AdminBillingReportsPage;
