import React, { useEffect, useState } from 'react';
import {
  X,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Loader2,
  Hash,
} from 'lucide-react';
import billingApi from '../../api/billingApi';
import { extractApiError } from '../../api/billingClient';
import { formatCurrency, formatDate } from '../../utils/formatters';

/**
 * Shared modal to inspect a balanced double-entry journal or single ledger entry.
 * Supports lookup by transactionId, journalNumber, or entryId.
 */
export const JournalViewerModal = ({
  isOpen,
  onClose,
  transactionId,
  journalNumber,
  entryId,
  initialEntry,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [journal, setJournal] = useState(null);
  const [singleEntry, setSingleEntry] = useState(initialEntry || null);

  useEffect(() => {
    if (!isOpen) return;
    let mounted = true;

    const load = async () => {
      setLoading(true);
      setError('');
      setJournal(null);
      setSingleEntry(initialEntry || null);

      try {
        if (journalNumber) {
          const data = await billingApi.getJournalByNumber(journalNumber);
          if (mounted) setJournal(data);
        } else if (transactionId) {
          try {
            const data = await billingApi.getJournalByTransactionId(transactionId);
            if (mounted) setJournal(data);
          } catch {
            const primary = await billingApi.getLedgerByTransactionId(transactionId);
            if (mounted) setSingleEntry(primary);
          }
        } else if (entryId) {
          const entry = await billingApi.getLedgerByEntryId(entryId);
          if (mounted) {
            setSingleEntry(entry);
            if (entry?.transactionId) {
              try {
                const j = await billingApi.getJournalByTransactionId(entry.transactionId);
                if (mounted) setJournal(j);
              } catch {
                // Keep single entry if journal header doesn't exist for legacy record
              }
            }
          }
        }
      } catch (err) {
        if (mounted) {
          setError(extractApiError(err, 'Could not load double-entry journal details.'));
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [isOpen, transactionId, journalNumber, entryId, initialEntry]);

  if (!isOpen) return null;

  const entries = journal?.entries || (singleEntry ? [singleEntry] : []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-[#0b1120] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                {journal ? 'Balanced Double-Entry Journal' : 'Financial Ledger Audit Record'}
              </h3>
              <p className="text-[11px] text-slate-400 font-mono">
                {journal?.journalNumber ||
                  journalNumber ||
                  transactionId ||
                  singleEntry?.entryId ||
                  entryId}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            aria-label="Close journal viewer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-500 text-xs">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
              <span>Fetching double-entry journal legs from ledger (:8082)...</span>
            </div>
          ) : error && entries.length === 0 ? (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          ) : (
            <>
              {journal && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">
                      Total Debits
                    </span>
                    <span className="text-sm font-bold text-slate-900 tabular-nums">
                      {formatCurrency(journal.totalDebit)}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">
                      Total Credits
                    </span>
                    <span className="text-sm font-bold text-slate-900 tabular-nums">
                      {formatCurrency(journal.totalCredit)}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">
                      Balance Proof
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold mt-0.5 ${
                        journal.balanced ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {journal.balanced ? 'DR == CR Balanced' : 'Imbalance'}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">
                      Reference Type
                    </span>
                    <span className="text-xs font-bold text-indigo-700">
                      {journal.referenceType || 'PAYMENT'}
                    </span>
                  </div>
                </div>
              )}

              {(journal?.description || singleEntry?.description) && (
                <div className="p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-100 text-xs text-slate-700 flex items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-indigo-600 block mb-0.5">
                      Audit Narration
                    </span>
                    <span>{journal?.description || singleEntry?.description}</span>
                  </div>
                  {(journal?.createdAt || singleEntry?.createdAt) && (
                    <span className="text-[11px] text-slate-500 shrink-0">
                      {formatDate(journal?.createdAt || singleEntry?.createdAt)}
                    </span>
                  )}
                </div>
              )}

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-2.5 px-3">Entry ID</th>
                      <th className="py-2.5 px-3">Account</th>
                      <th className="py-2.5 px-3">Leg Type</th>
                      <th className="py-2.5 px-3 text-right">Amount</th>
                      <th className="py-2.5 px-3 text-right">Balance After</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {entries.map((leg, idx) => {
                      const isCredit = String(leg.entryType).toUpperCase() === 'CREDIT';
                      return (
                        <tr key={leg.entryId || leg.id || idx} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-3 font-mono text-[11px] text-slate-700">
                            <span className="inline-flex items-center gap-1">
                              <Hash className="w-3 h-3 text-slate-400" />
                              {leg.entryId || `LED-${leg.id}`}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            <p className="font-semibold text-slate-900">
                              {leg.accountName || `Account ${leg.accountCode || ''}`}
                            </p>
                            <p className="text-[10px] font-mono text-slate-400">
                              {leg.accountCode || 'USER'} {leg.accountType ? `• ${leg.accountType}` : ''}
                            </p>
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                isCredit
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                              }`}
                            >
                              {isCredit ? (
                                <ArrowDownLeft className="w-3 h-3" />
                              ) : (
                                <ArrowUpRight className="w-3 h-3" />
                              )}
                              {leg.entryType}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right font-bold text-slate-900 tabular-nums">
                            {formatCurrency(leg.amount)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-600 tabular-nums">
                            {leg.balanceAfter != null ? formatCurrency(leg.balanceAfter) : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer"
          >
            Close Audit View
          </button>
        </div>
      </div>
    </div>
  );
};

export default JournalViewerModal;
