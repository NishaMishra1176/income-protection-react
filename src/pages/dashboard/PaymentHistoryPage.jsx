import React, { useState, useEffect } from 'react';
import { CreditCard, Download, ShieldCheck, CheckCircle2, BookOpen, AlertCircle, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import billingApi from '../../api/billingApi';
import paymentApi from '../../api/paymentApi';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useNotification } from '../../context/NotificationContext';
import { formatINR, formatDate } from '../../utils/formatters';

export const PaymentHistoryPage = () => {
  const [payments, setPayments] = useState([]);
  const [ledgerEntries, setLedgerEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('invoices'); // 'invoices' | 'ledger'
  const { showToast } = useNotification();

  useEffect(() => {
    const fetchBillingData = async () => {
      setLoading(true);
      const [pmtRes, ledgerRes] = await Promise.all([
        billingApi.getPayments(),
        billingApi.getLedgerEntries(),
      ]);

      let basePayments = pmtRes.data || [];

      // Also retrieve live payments from MySQL payment_db via Payment Service (:8085)
      try {
        const liveRes = await paymentApi.getUserPayments(1);
        if (liveRes?.data && Array.isArray(liveRes.data) && liveRes.data.length > 0) {
          const formattedLive = liveRes.data.map((p) => ({
            id: `TXN-RZP-${p.id}`,
            invoiceNumber: p.receipt || `INV-RZP-${p.id}`,
            policyId: `POL-${p.policyId}`,
            planName: `Policy #${p.policyId} (Razorpay Verified)`,
            amount: p.amount,
            date: p.transactionDate ? p.transactionDate.split('T')[0] : p.createdAt?.split('T')[0],
            method: `Razorpay (${p.paymentMethod || 'UPI'})`,
            status: p.paymentStatus === 'SUCCESS' ? 'Paid' : p.paymentStatus,
            razorpayPaymentId: p.razorpayPaymentId,
            razorpayOrderId: p.razorpayOrderId,
            receiptUrl: '#',
          }));
          // Prepend live transactions from payment_db
          basePayments = [...formattedLive, ...basePayments];
        }
      } catch (err) {
        console.warn('Notice from Payment Service (:8085):', err);
      }

      setPayments(basePayments);
      setLedgerEntries(ledgerRes.data || []);
      setLoading(false);
    };
    fetchBillingData();
  }, []);

  const handleDownloadReceipt = (invoiceNum) => {
    showToast(`Downloaded payment receipt for ${invoiceNum} (simulated).`, 'success');
  };

  if (loading) {
    return <LoadingSpinner label="Retrieving billing and ledger transactions..." />;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Title */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Financial Ledger</span>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Payment History & Escrow Ledger</h1>
        <p className="text-xs text-slate-500 mt-1">
          Review premium invoice receipts and transparent double-entry solvency pool ledger entries.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setActiveTab('invoices')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'invoices'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Premium Invoices ({payments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('ledger')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'ledger'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Solvency Risk Pool Ledger ({ledgerEntries.length})</span>
        </button>
      </div>

      {/* Tab 1: Premium Invoices */}
      {activeTab === 'invoices' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-5 font-bold">Invoice & Transaction</th>
                  <th className="py-3.5 px-5 font-bold">Policy & Plan</th>
                  <th className="py-3.5 px-5 font-bold">Billing Date</th>
                  <th className="py-3.5 px-5 font-bold">Payment Method</th>
                  <th className="py-3.5 px-5 font-bold">Amount</th>
                  <th className="py-3.5 px-5 font-bold">Status</th>
                  <th className="py-3.5 px-5 font-bold text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-4 px-5">
                      <span className="font-bold text-slate-900 font-mono block">{p.invoiceNumber}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{p.id}</span>
                    </td>
                    <td className="py-4 px-5">
                      <span className="font-semibold text-slate-900 block">{p.planName}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{p.policyId}</span>
                    </td>
                    <td className="py-4 px-5 text-slate-600">
                      {formatDate(p.date)}
                    </td>
                    <td className="py-4 px-5">
                      <span className="text-slate-800 font-medium">{p.method}</span>
                    </td>
                    <td className="py-4 px-5">
                      <strong className="text-slate-900 text-sm font-mono">{formatINR(p.amount)}</strong>
                    </td>
                    <td className="py-4 px-5">
                      <StatusBadge status={p.status} size="sm" />
                    </td>
                    <td className="py-4 px-5 text-right">
                      <button
                        onClick={() => handleDownloadReceipt(p.invoiceNumber)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-slate-200 hover:bg-slate-100 rounded-lg font-semibold text-[11px] text-slate-700 transition"
                      >
                        <Download className="w-3.5 h-3.5 text-indigo-600" />
                        <span>PDF</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Escrow Ledger Book */}
      {activeTab === 'ledger' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Transparent Double-Entry Risk Escrow</p>
              <p className="mt-0.5 text-slate-600 leading-relaxed text-[11px]">
                In a decentralized micro-insurance architecture, monthly premiums are held in an auditable escrow pool account to guarantee claims solvency.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px]">
                    <th className="py-3.5 px-5 font-bold">Ledger ID</th>
                    <th className="py-3.5 px-5 font-bold">Timestamp</th>
                    <th className="py-3.5 px-5 font-bold">Transaction Type</th>
                    <th className="py-3.5 px-5 font-bold">Escrow Account</th>
                    <th className="py-3.5 px-5 font-bold">Amount</th>
                    <th className="py-3.5 px-5 font-bold">Balance After</th>
                    <th className="py-3.5 px-5 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {ledgerEntries.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50/60 transition">
                      <td className="py-4 px-5 font-mono font-bold text-slate-900">
                        {l.id}
                      </td>
                      <td className="py-4 px-5 text-slate-600">
                        {formatDate(l.timestamp)}
                      </td>
                      <td className="py-4 px-5">
                        <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                          {l.amount > 0 ? (
                            <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <ArrowUpRight className="w-3.5 h-3.5 text-rose-600" />
                          )}
                          <span>{l.transactionType}</span>
                        </span>
                        <span className="text-[10px] text-slate-400 block">{l.description}</span>
                      </td>
                      <td className="py-4 px-5 font-mono text-[11px] text-slate-600">
                        {l.accountRef}
                      </td>
                      <td className="py-4 px-5">
                        <span className={`font-mono font-bold text-sm ${l.amount > 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                          {l.amount > 0 ? `+${formatINR(l.amount)}` : `-${formatINR(Math.abs(l.amount))}`}
                        </span>
                      </td>
                      <td className="py-4 px-5 font-mono text-slate-900 font-semibold">
                        {formatINR(l.balanceAfter)}
                      </td>
                      <td className="py-4 px-5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-800">
                          {l.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Financial Security & Escrow Compliance Note */}
      <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-600 flex items-start gap-3">
        <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed text-[11px]">
          <strong>Bank-Grade Financial Security:</strong> All billing transactions and AutoPay schedules are encrypted via 256-bit TLS protocols. Premium receipts and escrow balances are reconciled with daily ledger integrity audits.
        </p>
      </div>
    </div>
  );
};

export default PaymentHistoryPage;
