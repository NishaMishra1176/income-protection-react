import React, { useEffect, useState } from 'react';
import {
  X,
  ShieldCheck,
  Calendar,
  Loader2,
  AlertTriangle,
  Ban,
} from 'lucide-react';
import billingApi from '../../api/billingApi';
import { extractApiError } from '../../api/billingClient';
import { formatCurrency, formatDate } from '../../utils/formatters';

/**
 * Shared modal to inspect subscription lifecycle details (GET /api/v1/subscriptions/{id})
 * and cancel active subscriptions (POST /api/v1/subscriptions/{id}/cancel).
 */
export const SubscriptionDetailModal = ({
  isOpen,
  onClose,
  subscriptionId,
  initialSub,
  onCancelled,
}) => {
  const [sub, setSub] = useState(initialSub || null);
  const [loading, setLoading] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelForm, setShowCancelForm] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setShowCancelForm(false);
    setCancelReason('');
    setError('');
    setSub(initialSub || null);

    if (!subscriptionId) return;
    let mounted = true;
    const loadDetail = async () => {
      setLoading(true);
      try {
        const fresh = await billingApi.getSubscriptionById(subscriptionId);
        if (mounted && fresh) setSub(fresh);
      } catch {
        // Fallback silently to initialSub if subscription lives in user-policy-service only
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadDetail();
    return () => {
      mounted = false;
    };
  }, [isOpen, subscriptionId, initialSub]);

  if (!isOpen || !sub) return null;

  const isCancellable = sub.status === 'ACTIVE' || sub.status === 'PENDING';

  const handleConfirmCancel = async (e) => {
    e.preventDefault();
    setCancelling(true);
    setError('');
    try {
      const updated = await billingApi.cancelSubscription(
        sub.id,
        cancelReason.trim() || 'Cancelled by policyholder from billing console'
      );
      setSub(updated);
      setShowCancelForm(false);
      if (onCancelled) onCancelled(updated);
    } catch (err) {
      setError(extractApiError(err, 'Could not cancel subscription.'));
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-[#0b1120] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                {sub.policyName || `Policy #${sub.policyId}`}
              </h3>
              <p className="text-[11px] font-mono text-slate-400">
                {sub.subscriptionNumber || `SUB-${sub.id}`}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-xs">
          {loading && (
            <div className="flex items-center gap-2 text-slate-500">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
              <span>Syncing latest billing schedule...</span>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Status</span>
              <span className="font-bold text-slate-900">{sub.status}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                Billing Cycle
              </span>
              <span className="font-bold text-slate-900">
                {sub.billingCycle || 'MONTHLY'} ({sub.autoRenew ? 'Auto-Renew' : 'Manual'})
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                Monthly Premium
              </span>
              <span className="font-bold text-emerald-700 tabular-nums">
                {formatCurrency(sub.monthlyPremium)}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                Coverage Benefit
              </span>
              <span className="font-bold text-slate-900 tabular-nums">
                {formatCurrency(sub.coverageAmount)}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                Start Date
              </span>
              <span className="font-semibold text-slate-700 flex items-center gap-1 mt-0.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {sub.startDate ? formatDate(sub.startDate) : '—'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                Next Billing / Expiry
              </span>
              <span className="font-semibold text-indigo-700">
                {sub.nextBillingDate
                  ? formatDate(sub.nextBillingDate)
                  : sub.endDate
                  ? formatDate(sub.endDate)
                  : '—'}
              </span>
            </div>
          </div>

          {sub.cancellationReason && (
            <div className="p-3 rounded-xl bg-slate-100 border border-slate-200 text-slate-700">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">
                Cancellation Reason
              </span>
              <span>{sub.cancellationReason}</span>
            </div>
          )}

          {showCancelForm && isCancellable && (
            <form onSubmit={handleConfirmCancel} className="p-4 rounded-xl bg-rose-50/70 border border-rose-200 space-y-3">
              <label className="block font-bold text-rose-900">
                Cancellation Reason
              </label>
              <input
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g., Switched employer or downsizing plan"
                className="w-full px-3 py-2 rounded-xl border border-rose-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCancelForm(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 font-semibold cursor-pointer"
                >
                  Keep Policy
                </button>
                <button
                  type="submit"
                  disabled={cancelling}
                  className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {cancelling && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Confirm Cancellation</span>
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          {isCancellable && !showCancelForm ? (
            <button
              onClick={() => setShowCancelForm(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold transition cursor-pointer"
            >
              <Ban className="w-3.5 h-3.5" />
              <span>Cancel Subscription</span>
            </button>
          ) : (
            <span />
          )}

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionDetailModal;
