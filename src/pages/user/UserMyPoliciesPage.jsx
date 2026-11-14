import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  ShieldCheck,
  Calendar,
  AlertCircle,
  Download,
  XCircle,
  CheckCircle2,
  RefreshCw,
  PlusCircle,
  Info,
  CreditCard,
  Search,
  LayoutGrid,
  Table as TableIcon,
  Filter,
  DollarSign,
  UserCheck,
} from 'lucide-react';
import policyApi from '../../api/policyApi';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { useNotification } from '../../context/NotificationContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import RazorpayCheckoutModal from '../../components/common/RazorpayCheckoutModal';

export const UserMyPoliciesPage = () => {
  const { user } = useAuth();
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'grid'
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL', 'ACTIVE', 'CANCELLED'

  // Monthly Premium Payment Modal State
  const [payingSub, setPayingSub] = useState(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  const { showToast } = useNotification();

  const isPaymentProcessingRef = React.useRef(false);

  const fetchMyPolicies = async () => {
    setLoading(true);
    try {
      const res = await policyApi.getMySubscriptions(user);
      const list = res.data || [];
      // Deduplicate twin subscriptions sharing the same paymentReference
      const deduped = [];
      const seenPayRefs = new Set();
      const seenKeys = new Set();
      const seenPolicyIds = new Set();
      for (const s of list) {
        const key = s.subscriptionNumber || `SUB-${s.id}`;
        const pRef = s.paymentReference;
        const polKey = s.policyId ? `POL-${s.policyId}` : null;
        if (seenKeys.has(key)) continue;
        if (pRef && seenPayRefs.has(pRef)) continue;
        if (polKey && seenPolicyIds.has(polKey)) continue;
        seenKeys.add(key);
        if (pRef) seenPayRefs.add(pRef);
        if (polKey) seenPolicyIds.add(polKey);
        deduped.push(s);
      }
      setSubscriptions(deduped);
    } catch (err) {
      console.error('Failed to load user policies', err);
      showToast('Could not load subscribed policies from microservice.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyPolicies();

    // Listen for storage changes if a policy was purchased on another tab/view
    const handleStorageChange = () => {
      fetchMyPolicies();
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
      name: sub.policyName,
      policyName: sub.policyName,
      monthlyPremium: sub.monthlyPremium || 299,
      description: `Monthly Premium for ${sub.policyName} (${sub.subscriptionNumber})`,
    });
    setIsPaymentModalOpen(true);
  };

  const handlePaymentSuccess = (result) => {
    if (isPaymentProcessingRef.current) return;
    isPaymentProcessingRef.current = true;
    setIsPaymentModalOpen(false);
    showToast(`Monthly premium payment of ₹${result.amount} for ${payingSub?.name} captured successfully!`, 'success');
    fetchMyPolicies();
    setTimeout(() => {
      isPaymentProcessingRef.current = false;
    }, 2500);
  };

  const handleCancelSubscription = async (sub) => {
    if (!window.confirm(`Are you sure you want to cancel your subscription to "${sub.policyName || sub.subscriptionNumber}"?`)) {
      return;
    }

    setCancellingId(sub.id);
    try {
      await policyApi.cancelSubscription(sub.id);
      showToast(`Subscription ${sub.subscriptionNumber || sub.id} cancelled successfully.`, 'info');
      fetchMyPolicies();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Cancellation failed.';
      showToast(msg, 'error');
    } finally {
      setCancellingId(null);
    }
  };

  const handleDownloadCertificate = (sub) => {
    showToast(`Downloading policy certificate for ${sub.subscriptionNumber || sub.id}...`, 'info');
  };

  const filteredSubscriptions = subscriptions.filter((sub) => {
    const q = (searchQuery || '').trim().toLowerCase();
    const policyName = (sub.policyName || '').toLowerCase();
    const subNum = (sub.subscriptionNumber || '').toLowerCase();
    const nominee = (sub.nomineeName || '').toLowerCase();
    const policyId = sub.policyId ? String(sub.policyId) : '';

    const matchesSearch =
      !q ||
      policyName.includes(q) ||
      subNum.includes(q) ||
      nominee.includes(q) ||
      policyId.includes(q);

    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' && (sub.status === 'ACTIVE' || !sub.status)) ||
      (statusFilter === 'CANCELLED' && sub.status === 'CANCELLED');

    return matchesSearch && matchesStatus;
  });

  const totalMonthlyBenefit = subscriptions
    .filter((s) => s.status === 'ACTIVE' || !s.status)
    .reduce((sum, s) => sum + (Number(s.monthlyIncomeBenefit) || 0), 0);

  const totalMonthlyPremium = subscriptions
    .filter((s) => s.status === 'ACTIVE' || !s.status)
    .reduce((sum, s) => sum + (Number(s.monthlyPremium) || 0), 0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <FileText className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              My Subscribed Policies
            </h1>
          </div>
          <p className="text-xs text-slate-500">
            View active insurance coverage, subscription certificates, validity windows, and policy nominee details in table or card format.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchMyPolicies}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            title="Refresh policies"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Link
            to="/user/plans"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/20 transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add More Coverage</span>
          </Link>
        </div>
      </div>

      {/* Metric Quick Stats */}
      {subscriptions.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Total Subscribed Policies
              </span>
              <p className="text-xl font-black text-slate-900">
                {subscriptions.length} Policy{subscriptions.length !== 1 ? 'ies' : ''}
              </p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Monthly Payout Protection
              </span>
              <p className="text-xl font-black text-emerald-600">
                {formatCurrency(totalMonthlyBenefit)}
                <span className="text-xs font-normal text-slate-400">/mo</span>
              </p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Total Monthly Premium
              </span>
              <p className="text-xl font-black text-slate-900">
                {formatCurrency(totalMonthlyPremium)}
                <span className="text-xs font-normal text-slate-400">/mo</span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Filter and View Toggle Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-2xs">
        <div className="flex flex-1 items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by policy name, reference number, nominee..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-600"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active Policies</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>

        {/* View Mode Toggle: Table View vs Card View */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-end sm:self-auto">
          <button
            onClick={() => setViewMode('table')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              viewMode === 'table'
                ? 'bg-white text-indigo-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <TableIcon className="w-3.5 h-3.5" />
            <span>Table View</span>
          </button>
          <button
            onClick={() => setViewMode('grid')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              viewMode === 'grid'
                ? 'bg-white text-indigo-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Cards View</span>
          </button>
        </div>
      </div>

      {/* Subscriptions Content */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <LoadingSpinner label="Fetching your subscribed policies..." />
        </div>
      ) : filteredSubscriptions.length > 0 ? (
        viewMode === 'table' ? (
          /* =========================================================================
             USER POLICY TABLE VIEW
             ========================================================================= */
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm">User Subscribed Policies Table</span>
                <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-extrabold">
                  {filteredSubscriptions.length} Record{filteredSubscriptions.length !== 1 ? 's' : ''}
                </span>
              </div>
              <span className="text-[11px] text-slate-400">Real-time synchronized policy subscriptions</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                    <th className="py-3.5 px-4">Policy & Subscription Reference</th>
                    <th className="py-3.5 px-4">Monthly Benefit</th>
                    <th className="py-3.5 px-4">Monthly Premium</th>
                    <th className="py-3.5 px-4">Coverage Window</th>
                    <th className="py-3.5 px-4">Nominee Details</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSubscriptions.map((sub) => {
                    const isActive = sub.status === 'ACTIVE' || !sub.status;

                    return (
                      <tr key={sub.id || sub.subscriptionNumber} className="hover:bg-slate-50/70 transition">
                        {/* Policy Name & Subscription Ref */}
                        <td className="py-4 px-4">
                          <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                              <ShieldCheck className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="font-extrabold text-slate-900 text-sm">
                                {sub.policyName || `Policy #${sub.policyId}`}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="font-mono text-[11px] text-indigo-600 font-medium">
                                  {sub.subscriptionNumber || `SUB-${sub.id}`}
                                </span>
                                {sub.incomeTier && (
                                  <>
                                    <span className="text-[10px] text-slate-400">•</span>
                                    <span className="text-[10px] text-slate-500 font-semibold">
                                      {sub.incomeTier}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Monthly Benefit */}
                        <td className="py-4 px-4">
                          <span className="font-black text-emerald-600 text-sm block">
                            {formatCurrency(sub.monthlyIncomeBenefit)}
                          </span>
                          <span className="text-[10px] text-slate-400">/month payout</span>
                        </td>

                        {/* Monthly Premium */}
                        <td className="py-4 px-4">
                          <span className="font-extrabold text-slate-900 text-sm block">
                            {formatCurrency(sub.monthlyPremium)}
                          </span>
                          <span className="text-[10px] text-slate-400">/month recurring</span>
                        </td>

                        {/* Coverage Window */}
                        <td className="py-4 px-4">
                          <div className="space-y-0.5">
                            <span className="font-medium text-slate-800 block">
                              {formatDate(sub.startDate)} – {formatDate(sub.endDate)}
                            </span>
                            <span className="text-[10px] text-indigo-600 font-semibold block">
                              {sub.coverageDurationMonths || 3} Months Tenure
                            </span>
                          </div>
                        </td>

                        {/* Nominee */}
                        <td className="py-4 px-4">
                          <div className="space-y-0.5">
                            <span className="font-semibold text-slate-900 block">
                              {sub.nomineeName || 'Primary Account Holder'}
                            </span>
                            <span className="text-[10px] text-slate-500 block">
                              {sub.nomineeRelationship ? `Relationship: ${sub.nomineeRelationship}` : 'Self'}
                            </span>
                          </div>
                        </td>

                        {/* Status */}
                        <td className="py-4 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                              isActive
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                            <span>{sub.status || 'ACTIVE'}</span>
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {isActive && (
                              <button
                                onClick={() => handlePayMonthlyPremium(sub)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-xs shadow-2xs transition cursor-pointer"
                                title="Pay recurring monthly premium"
                              >
                                <CreditCard className="w-3 h-3" />
                                <span>Pay Premium</span>
                              </button>
                            )}

                            <button
                              onClick={() => handleDownloadCertificate(sub)}
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
                              title="Download Policy Certificate"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>

                            {isActive && (
                              <button
                                onClick={() => handleCancelSubscription(sub)}
                                disabled={cancellingId === sub.id}
                                className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 transition disabled:opacity-50"
                                title="Cancel Policy Subscription"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* =========================================================================
             USER POLICY CARDS VIEW
             ========================================================================= */
          <div className="space-y-4">
            {filteredSubscriptions.map((sub) => {
              const isActive = sub.status === 'ACTIVE' || !sub.status;

              return (
                <div
                  key={sub.id || sub.subscriptionNumber}
                  className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm hover:shadow-md transition-all space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
                          {sub.policyName || `Policy #${sub.policyId}`}
                        </h3>
                        <p className="text-xs text-indigo-600 font-mono font-medium">
                          Subscription Ref: {sub.subscriptionNumber || `SUB-${sub.id}`}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold self-start sm:self-auto ${
                        isActive
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isActive ? 'bg-emerald-500' : 'bg-rose-500'
                        }`}
                      />
                      {sub.status || 'ACTIVE'}
                    </span>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-50/70 border border-slate-200/70 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">
                        Monthly Benefit
                      </span>
                      <span className="font-extrabold text-emerald-600 text-sm">
                        {formatCurrency(sub.monthlyIncomeBenefit)}/mo
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">
                        Monthly Premium
                      </span>
                      <span className="font-bold text-slate-900 text-sm">
                        {formatCurrency(sub.monthlyPremium)}/mo
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">
                        Coverage Window
                      </span>
                      <span className="font-medium text-slate-700">
                        {formatDate(sub.startDate)} to {formatDate(sub.endDate)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">
                        Designated Nominee
                      </span>
                      <span className="font-medium text-slate-700">
                        {sub.nomineeName ? `${sub.nomineeName} (${sub.nomineeRelationship || 'Nominee'})` : 'Primary Account Holder'}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Involuntary job loss protection is currently in good standing.</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {isActive && (
                        <button
                          onClick={() => handlePayMonthlyPremium(sub)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-xs shadow-xs transition cursor-pointer"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Pay Monthly Premium ({formatCurrency(sub.monthlyPremium)})</span>
                        </button>
                      )}
                      <button
                        onClick={() => handleDownloadCertificate(sub)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Certificate</span>
                      </button>
                      {isActive && (
                        <button
                          onClick={() => handleCancelSubscription(sub)}
                          disabled={cancellingId === sub.id}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 text-rose-600 font-semibold text-xs hover:bg-rose-50 transition disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{cancellingId === sub.id ? 'Cancelling...' : 'Cancel Policy'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
          <ShieldCheck className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">No Subscribed Policies Found</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {searchQuery || statusFilter !== 'ALL'
              ? 'No policies match your search or filter criteria. Clear filters to see all subscriptions.'
              : "You haven't subscribed to any income protection policies yet. Browse our active policies and choose one that fits your salary level."}
          </p>
          <div className="pt-2">
            <Link
              to="/user/plans"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Browse Active Plans</span>
            </Link>
          </div>
        </div>
      )}

      {/* Direct Razorpay Checkout Modal for Purchased Subscriptions */}
      {isPaymentModalOpen && payingSub && (
        <RazorpayCheckoutModal
          isOpen={isPaymentModalOpen}
          onClose={() => setIsPaymentModalOpen(false)}
          onSuccess={handlePaymentSuccess}
          plan={payingSub}
          purchasedPolicies={subscriptions}
          user={user}
        />
      )}
    </div>
  );
};

export default UserMyPoliciesPage;
