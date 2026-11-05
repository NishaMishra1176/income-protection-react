import React, { useState } from 'react';
import {
  CreditCard,
  Download,
  CheckCircle2,
  Calendar,
  DollarSign,
  ShieldCheck,
  Receipt,
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { MOCK_PAYMENTS } from '../../data/mockData';
import { useNotification } from '../../context/NotificationContext';

export const UserBillingPage = () => {
  const [payments] = useState(MOCK_PAYMENTS);
  const { showToast } = useNotification();

  const handleDownloadInvoice = (payment) => {
    showToast(`Downloading invoice ${payment.invoiceNumber}...`, 'info');
  };

  const totalPaid = payments.reduce((sum, p) => sum + (p.amount || 0), 0);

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
            Review monthly premium debits, tax-deductible invoices, and auto-debit statuses.
          </p>
        </div>

        <div className="px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold self-start sm:self-auto">
          <span>AutoPay Active</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase">
            Total Premiums Paid
          </span>
          <p className="text-2xl font-black text-slate-900">{formatCurrency(totalPaid)}</p>
          <p className="text-[11px] text-slate-500">Across all active coverage months</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase">
            Payment Frequency
          </span>
          <p className="text-2xl font-black text-slate-900">Monthly</p>
          <p className="text-[11px] text-slate-500">AutoPay via Registered Bank Account</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase">
            Next Scheduled Debit
          </span>
          <p className="text-2xl font-black text-indigo-600">05 Dec 2026</p>
          <p className="text-[11px] text-slate-500">Coverage renewal confirmed</p>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Payment Transactions</h2>
          <span className="text-xs text-slate-400">{payments.length} Records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4">Invoice / Receipt</th>
                <th className="py-3 px-4">Covered Plan</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Payment Method</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Download</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70 transition">
                  <td className="py-3.5 px-4 font-bold text-slate-900 font-mono">
                    {p.invoiceNumber}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-slate-800 block">{p.planName}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{p.policyId}</span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">{formatDate(p.date)}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    {formatCurrency(p.amount)}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 text-[11px]">{p.method}</td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>{p.status}</span>
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => handleDownloadInvoice(p)}
                      className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition inline-flex items-center gap-1 text-[11px] font-semibold"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserBillingPage;
