import React from 'react';
import { formatINR } from '../../utils/formatters';

export const CoverageProjectionChart = ({
  monthlySalary = 75000,
  monthlyBenefit = 50000,
  durationMonths = 3,
}) => {
  const months = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6'];
  const safeSalary = Math.max(Number(monthlySalary) || 75000, 1);
  const safeBenefit = Math.max(Number(monthlyBenefit) || 0, 0);
  const maxVal = Math.max(safeSalary, safeBenefit * 1.15);

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between h-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h3 className="text-base font-bold text-slate-900">Coverage Continuity Projection</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Monthly replacement benefit vs. baseline salary across a 6-month transition window
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-medium shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-indigo-600" />
            <span className="text-slate-700">Protected Payout</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-slate-200" />
            <span className="text-slate-500">Salary Baseline</span>
          </div>
        </div>
      </div>

      <div className="relative pt-4">
        <div className="grid grid-cols-6 gap-3 sm:gap-4 items-end h-48 border-b border-slate-200 pb-3">
          {months.map((m, idx) => {
            const hasBenefit = idx < durationMonths && safeBenefit > 0;
            const benefitHeight = hasBenefit ? Math.max((safeBenefit / maxVal) * 100, 12) : 6;
            const salaryHeight = Math.max((safeSalary / maxVal) * 100, 16);

            return (
              <div key={m} className="flex flex-col items-center h-full justify-end group">
                <div className="w-full flex items-end justify-center gap-1.5 h-full">
                  <div
                    className="w-1/3 bg-slate-100 rounded-t-md transition-all duration-200 group-hover:bg-slate-200"
                    style={{ height: `${salaryHeight}%` }}
                    title={`Baseline Salary: ${formatINR(safeSalary)}`}
                  />
                  <div
                    className={`w-1/2 rounded-t-md transition-all duration-200 relative ${
                      hasBenefit
                        ? 'bg-gradient-to-t from-indigo-600 to-indigo-500 shadow-xs group-hover:from-indigo-700 group-hover:to-indigo-500'
                        : 'bg-slate-50 border border-dashed border-slate-200'
                    }`}
                    style={{ height: `${benefitHeight}%` }}
                    title={hasBenefit ? `Payout: ${formatINR(safeBenefit)}` : 'Post-Coverage Window'}
                  >
                    {hasBenefit && (
                      <span className="opacity-0 group-hover:opacity-100 pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 bg-[#0b1120] text-white text-[11px] font-semibold py-1 px-2 rounded-md whitespace-nowrap z-10 shadow-md transition tabular-nums">
                        {formatINR(safeBenefit)}
                      </span>
                    )}
                  </div>
                </div>
                <span className="text-xs font-semibold text-slate-600 mt-2.5">{m}</span>
                <span
                  className={`text-[10px] font-bold tracking-wide uppercase ${
                    hasBenefit ? 'text-indigo-600' : 'text-slate-400'
                  }`}
                >
                  {hasBenefit ? 'Covered' : 'Ended'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-2">
        <span>
          Total Safety Net:{' '}
          <strong className="text-slate-900 tabular-nums">
            {formatINR(safeBenefit * durationMonths)}
          </strong>
        </span>
        <span>
          Salary Replacement:{' '}
          <strong className="text-emerald-700 tabular-nums">
            {Math.min(Math.round((safeBenefit / safeSalary) * 100), 100)}% covered
          </strong>
        </span>
      </div>
    </div>
  );
};

export const PremiumDistributionDonut = () => {
  const segments = [
    { label: 'Escrow Claims Reserve', pct: 65, color: '#4f46e5' },
    { label: 'AI Claims & Re-employment', pct: 20, color: '#0d9488' },
    { label: 'Platform Operations', pct: 15, color: '#f59e0b' },
  ];

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between h-full">
      <div>
        <h3 className="text-base font-bold text-slate-900">Escrow Premium Allocation</h3>
        <p className="text-xs text-slate-500 mt-0.5 mb-5">
          Transparent allocation across our segregated risk reserve
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="relative w-36 h-36 shrink-0">
          <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
            <circle cx="18" cy="18" r="14" fill="transparent" stroke="#f1f5f9" strokeWidth="4.2" />
            <circle
              cx="18"
              cy="18"
              r="14"
              fill="transparent"
              stroke="#4f46e5"
              strokeWidth="4.2"
              strokeDasharray="57.17 30.79"
              strokeDashoffset="0"
            />
            <circle
              cx="18"
              cy="18"
              r="14"
              fill="transparent"
              stroke="#0d9488"
              strokeWidth="4.2"
              strokeDasharray="17.59 70.37"
              strokeDashoffset="-57.17"
            />
            <circle
              cx="18"
              cy="18"
              r="14"
              fill="transparent"
              stroke="#f59e0b"
              strokeWidth="4.2"
              strokeDasharray="13.19 74.77"
              strokeDashoffset="-74.76"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-extrabold text-slate-900 tabular-nums">100%</span>
            <span className="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider">
              Solvent
            </span>
          </div>
        </div>

        <div className="space-y-2.5 w-full text-xs">
          {segments.map((s) => (
            <div
              key={s.label}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-50/80 border border-slate-100"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: s.color }}
                />
                <span className="text-slate-700 font-medium truncate">{s.label}</span>
              </div>
              <span className="font-bold text-slate-900 tabular-nums ml-2">{s.pct}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
