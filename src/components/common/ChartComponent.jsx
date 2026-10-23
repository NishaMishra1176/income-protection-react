import React, { useState } from 'react';
import { formatINR } from '../../utils/formatters';

export const CoverageProjectionChart = ({ monthlySalary = 75000, monthlyBenefit = 50000, durationMonths = 3 }) => {
  const months = ['Month 1', 'Month 2', 'Month 3', 'Month 4', 'Month 5', 'Month 6'];
  const maxVal = Math.max(monthlySalary, monthlyBenefit * 1.2);

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Income Protection vs Living Expenses</h3>
          <p className="text-xs text-slate-500">Simulated monthly safety-net benefit following involuntary job separation</p>
        </div>
        <div className="flex items-center gap-4 text-xs font-medium">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-indigo-600"></span>
            <span className="text-slate-700">Insurance Benefit</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-slate-200"></span>
            <span className="text-slate-500">Regular Salary</span>
          </div>
        </div>
      </div>

      <div className="relative pt-6">
        <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-48 border-b border-slate-200 pb-2">
          {months.map((m, idx) => {
            const hasBenefit = idx < durationMonths;
            const benefitHeight = hasBenefit ? (monthlyBenefit / maxVal) * 100 : 0;
            const salaryHeight = (monthlySalary / maxVal) * 100;

            return (
              <div key={m} className="flex flex-col items-center h-full justify-end group">
                <div className="w-full flex items-end justify-center gap-1 h-full">
                  {/* Regular salary ghost bar */}
                  <div
                    className="w-1/3 bg-slate-100 rounded-t transition-all group-hover:bg-slate-200"
                    style={{ height: `${salaryHeight}%` }}
                    title={`Regular Salary: ${formatINR(monthlySalary)}`}
                  />
                  {/* Protected benefit bar */}
                  <div
                    className={`w-1/2 rounded-t transition-all relative ${
                      hasBenefit
                        ? 'bg-gradient-to-t from-indigo-700 to-indigo-500 shadow-sm group-hover:from-indigo-800 group-hover:to-indigo-600'
                        : 'bg-slate-50 border border-dashed border-slate-200'
                    }`}
                    style={{ height: `${benefitHeight || 8}%` }}
                    title={hasBenefit ? `Payout: ${formatINR(monthlyBenefit)}` : 'Coverage Ended'}
                  >
                    {hasBenefit && (
                      <span className="opacity-0 group-hover:opacity-100 absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] py-0.5 px-1.5 rounded whitespace-nowrap z-10 transition">
                        {formatINR(monthlyBenefit)}
                      </span>
                    )}
                  </div>
                </div>
                <span className="text-[11px] font-medium text-slate-500 mt-2 truncate max-w-full">
                  {m}
                </span>
                <span className={`text-[9px] font-bold ${hasBenefit ? 'text-indigo-600' : 'text-slate-400'}`}>
                  {hasBenefit ? 'COVERED' : 'EXPIRED'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-2">
        <span>Total Guaranteed Payout: <strong className="text-slate-900">{formatINR(monthlyBenefit * durationMonths)}</strong></span>
        <span>Monthly Income Replacement: <strong className="text-emerald-700">{Math.round((monthlyBenefit / monthlySalary) * 100)}% of salary</strong></span>
      </div>
    </div>
  );
};

export const PremiumDistributionDonut = () => {
  const segments = [
    { label: 'Risk Escrow Claims Reserve', pct: 65, color: '#2563eb' },
    { label: 'Re-employment & AI Verification', pct: 20, color: '#0d9488' },
    { label: 'Platform & Micro-insurance Ops', pct: 15, color: '#f59e0b' },
  ];

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm">
      <h3 className="text-sm font-bold text-slate-900 mb-1">Micro-Insurance Premium Allocation</h3>
      <p className="text-xs text-slate-500 mb-4">How every Rupee of your monthly premium is reserved in the micro-insurance ledger</p>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        {/* SVG Donut */}
        <div className="relative w-36 h-36 shrink-0">
          <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
            {/* Background circle */}
            <circle cx="18" cy="18" r="14" fill="transparent" stroke="#f1f5f9" strokeWidth="4.5" />
            {/* Segment 1: 65% */}
            <circle
              cx="18"
              cy="18"
              r="14"
              fill="transparent"
              stroke="#2563eb"
              strokeWidth="4.5"
              strokeDasharray="57.17 30.79"
              strokeDashoffset="0"
            />
            {/* Segment 2: 20% */}
            <circle
              cx="18"
              cy="18"
              r="14"
              fill="transparent"
              stroke="#0d9488"
              strokeWidth="4.5"
              strokeDasharray="17.59 70.37"
              strokeDashoffset="-57.17"
            />
            {/* Segment 3: 15% */}
            <circle
              cx="18"
              cy="18"
              r="14"
              fill="transparent"
              stroke="#f59e0b"
              strokeWidth="4.5"
              strokeDasharray="13.19 74.77"
              strokeDashoffset="-74.76"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-base font-extrabold text-slate-900">100%</span>
            <span className="text-[9px] text-slate-400 uppercase tracking-wider">Solvent</span>
          </div>
        </div>

        {/* Legend */}
        <div className="space-y-2 w-full text-xs">
          {segments.map((s) => (
            <div key={s.label} className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                <span className="text-slate-700 font-medium">{s.label}</span>
              </div>
              <span className="font-bold text-slate-900">{s.pct}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
