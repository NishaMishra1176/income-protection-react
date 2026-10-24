import React from 'react';
import { ShieldCheck } from 'lucide-react';

export const AcademicDisclaimer = ({ compact = false }) => {
  // Never show an intrusive top banner across the application
  if (compact) {
    return null;
  }

  return (
    <div className="bg-slate-100 border border-slate-200/80 rounded-2xl p-4 text-xs text-slate-600 flex items-start gap-3">
      <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
      <div>
        <p className="font-semibold text-slate-900">Regulatory & Sandbox Information</p>
        <p className="mt-0.5 text-slate-500 leading-relaxed text-[11px]">
          Coverly operates a parametric income protection risk engine. Coverage rules, claims verification, and escrow reserves follow standard micro-insurance guidelines designed for private-sector salaried continuity.
        </p>
      </div>
    </div>
  );
};

export default AcademicDisclaimer;
