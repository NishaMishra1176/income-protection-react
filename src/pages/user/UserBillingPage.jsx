import React, { useState, useEffect } from 'react';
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
  const [activeTab, setActiveTab] = useState('payments'); // 'payments' or 'ledger'

  // Modal State for On-Demand Dynamic Payment
  const [isRazorpayModalOpen, setIsRazorpayModalOpen] = useState(false);
  const [paymentPlan, setPaymentPlan] = useState(null);

  const { showToast } = useNotification();

  const fetchUserData = async () => {
    setLoading(true);
    const userId = user?.id || 1;
    try {
      const [paymentsRes, ledgerRes, userSubsRes, billingSubsRes, plansRes] = await Promise.allSettled([
        billingApi.getUserPayments(userId),
        billingApi.getUserLedger(userId),
        policyApi.getMySubscriptions(),
        billingApi.getUserSubscriptions(userId),
        policyApi.getActivePolicies(),
      ]);

      if (paymentsRes.status === 'fulfilled') {
        setPayments(paymentsRes.value?.data || []);
      }
      if (ledgerRes.status === 'fulfilled') {
        setLedgerEntries(ledgerRes.value?.data || []);
      }

      // Combine subscriptions
      let combinedSubs = [];
      if (userSubsRes.status === 'fulfilled' && Array.isArray(userSubsRes.value?.data)) {
        combinedSubs = userSubsRes.value.data;
      }
      if (combinedSubs.length === 0 && billingSubsRes.status === 'fulfilled' && Array.isArray(billingSubsRes.value?.data)) {
        combinedSubs = billingSubsRes.value.data;
      }
      setSubscriptions(combinedSubs);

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
  }, [user]);

  const handleOpenPayment = () => {
    const activeSub = subscriptions.find((s) => (s.status || '').toUpperCase() === 'ACTIVE') || subscriptions[0];
    const defaultPlan = activePlans[0] || {
      id: 1,
      name: 'Gig Worker Essential Income Shield',
      monthlyPremium: 299,
    };

    setPaymentPlan({
      id: activeSub?.policyId || defaultPlan.id,
      name: activeSub?.policyName || defaultPlan.name,
      monthlyPremium: activeSub?.monthlyPremium || defaultPlan.monthlyPremium,
    });
    setIsRazorpayModalOpen(true);
  };

  const handlePaymentSuccess = (result) => {
    setIsRazorpayModalOpen(false);
    showToast(`Payment of ₹${result.amount} captured & recorded in financial ledger!`, 'success');
    fetchUserData();
  };

  const handleDownloadInvoice = (payment) => {
    showToast(`Downloading tax receipt for Transaction ${payment.transactionId || payment.id}...`, 'info');
  };

  const totalPaid = payments
    .filter((p) => p.status === 'SUCCESS' || p.status === 'Paid')
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  const activeSub = subscriptions.find((s) => (s.status || '').toUpperCase() === 'ACTIVE') || subscriptions[0];
  const activeSubsCount = subscriptions.filter((s) => (s.status || '').toUpperCase() === 'ACTIVE').length;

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
              Billing & Premium Payment History
            </h1>
          </div>
          <p className="text-xs text-slate-500">
            Review live monthly premium debits, tax-deductible invoices, and immutable financial ledger entries.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchUserData}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            title="Refresh payments"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          
          <button
            onClick={handleOpenPayment}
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
            Active Subscriptions
          </span>
          <p className="text-2xl font-black text-slate-900">
            {activeSubsCount}
          </p>
          <p className="text-[11px] text-slate-500">Monthly renewal enabled</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase">
            Next Scheduled Debit
          </span>
          <p className="text-2xl font-black text-indigo-600">
            {activeSub?.nextBillingDate
              ? formatDate(activeSub.nextBillingDate)
              : subscriptions.length > 0
              ? 'Active Coverage'
              : 'No Active Subscription'}
          </p>
          <p className="text-[11px] text-slate-500">Coverage continuity confirmed</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setActiveTab('payments')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
            activeTab === 'payments'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          Payment Transactions ({payments.length})
        </button>
        <button
          onClick={() => setActiveTab('ledger')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
            activeTab === 'ledger'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          My Financial Ledger ({ledgerEntries.length})
        </button>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <LoadingSpinner label="Fetching your payment ledger records..." />
        </div>
      ) : activeTab === 'payments' ? (
        /* Invoices Table */
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Payment Transactions</h2>
            <span className="text-xs text-slate-400">{payments.length} Records</span>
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
                {payments.length > 0 ? (
                  payments.map((p) => (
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
                          onClick={handleOpenPayment}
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
        /* My Ledger Entries */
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
          user={user}
        />
      )}
    </div>
  );
};

export default UserBillingPage;
