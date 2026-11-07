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

  // Monthly Premium Payment Modal State
  const [payingSub, setPayingSub] = useState(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  const { showToast } = useNotification();

  const fetchMyPolicies = async () => {
    setLoading(true);
    try {
      const res = await policyApi.getMySubscriptions();
      setSubscriptions(res.data || []);
    } catch (err) {
      console.error('Failed to load user policies', err);
      showToast('Could not load subscribed policies from microservice.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyPolicies();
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
    setIsPaymentModalOpen(false);
    showToast(`Monthly premium payment of ₹${result.amount} for ${payingSub?.name} captured successfully!`, 'success');
    fetchMyPolicies();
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
            View active insurance coverage, subscription certificates, validity windows, and policy nominee details.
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

      {/* Subscriptions List */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <LoadingSpinner label="Fetching your subscribed policies..." />
        </div>
      ) : subscriptions.length > 0 ? (
        <div className="space-y-4">
          {subscriptions.map((sub) => {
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
      ) : (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
          <ShieldCheck className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">No Subscribed Policies Yet</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            You haven't subscribed to any income protection policies yet. Browse our active policies and choose one that fits your salary level.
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
