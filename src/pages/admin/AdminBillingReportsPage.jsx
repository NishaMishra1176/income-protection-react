import React, { useState } from 'react';
import {
  Receipt,
  TrendingUp,
  CreditCard,
  Download,
  Search,
  ShieldCheck,
  CheckCircle2,
  DollarSign,
  PieChart,
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { MOCK_PAYMENTS, MOCK_LEDGER } from '../../data/mockData';
import MetricCard from '../../components/common/MetricCard';

export const AdminBillingReportsPage = () => {
  const [payments] = useState(MOCK_PAYMENTS);
  const [ledgerEntries] = useState(MOCK_LEDGER);
  const [activeTab, setActiveTab] = useState('payments');
  const [searchQuery, setSearchQuery] = useState('');

  const totalCollected = payments.reduce((acc, p) => acc + (p.amount || 0), 0);

  const filteredPayments = payments.filter(
    (p) =>
      p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.planName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredLedger = ledgerEntries.filter(
    (l) =>
      l.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <Receipt className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Billing, Premium Ledger & Financial Reports
            </h1>
          </div>
          <p className="text-xs text-slate-500">
            Audit subscription premium inflows, escrow solvency reserves, and automated payout disbursement ledgers.
          </p>
        </div>

        <div className="px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold self-start sm:self-auto">
          <span>Solvency Pool: ₹18.4 Cr</span>
        </div>
      </div>

      {/* Summary Financial Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Gross Premium Pool"
          value={formatCurrency(18400000)}
          change="100% Escrow Backed"
          trend="up"
          subtitle="Regulatory Reserves"
          icon={ShieldCheck}
          color="emerald"
        />
        <MetricCard
          title="Monthly Run-Rate"
          value={formatCurrency(48500)}
          change="+12.4% MoM"
          trend="up"
          subtitle="Recurring Subscriptions"
          icon={TrendingUp}
          color="indigo"
        />
        <MetricCard
          title="Average Premium"
          value={formatCurrency(699)}
          subtitle="Per Active Member"
          icon={DollarSign}
          color="teal"
        />
        <MetricCard
          title="Claims Loss Ratio"
          value="4.2%"
          change="Healthy Margin"
          trend="up"
          subtitle="Below 15% Cap"
          icon={PieChart}
          color="indigo"
        />
      </div>

      {/* Navigation Tabs and Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('payments')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              activeTab === 'payments'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Premium Payment Receipts ({payments.length})
          </button>
          <button
            onClick={() => setActiveTab('ledger')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              activeTab === 'ledger'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Immutable Double-Entry Ledger ({ledgerEntries.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search transactions..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
          />
        </div>
      </div>

      {/* Main Content: Payments or Ledger */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {activeTab === 'payments' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4">Transaction ID & Invoice</th>
                  <th className="py-3 px-4">Plan & Policy Ref</th>
                  <th className="py-3 px-4">Payment Date</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-900 block font-mono">{p.id}</span>
                      <span className="text-[10px] text-slate-400">{p.invoiceNumber}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-800 block">{p.planName}</span>
                      <span className="text-[10px] text-indigo-600 font-mono">{p.policyId}</span>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4">Entry Ref</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Account Type</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Running Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLedger.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{l.id}</td>
                    <td className="py-3.5 px-4 text-slate-600">{formatDate(l.date)}</td>
                    <td className="py-3.5 px-4 font-medium text-slate-800">{l.description}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          l.type === 'Credit'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-indigo-100 text-indigo-800'
                        }`}
                      >
                        {l.type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {formatCurrency(l.amount)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-emerald-700 font-semibold">
                      {formatCurrency(l.balance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminBillingReportsPage;
