import React from 'react';
import { AlertCircle } from 'lucide-react';

export const AcademicDisclaimer = ({ compact = false }) => {
  if (compact) {
    return (
      <div className="bg-amber-50 border-b border-amber-200/80 px-4 py-1.5 text-xs text-amber-900 flex items-center justify-center gap-2">
        <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
        <span>
          <strong>MCA Academic Demonstration:</strong> Illustrative income protection prototype. No real insurance policies or real financial transactions are executed.
        </span>
      </div>
    );
  }

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 flex items-start gap-3">
      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
      <div>
        <p className="font-semibold text-amber-950">MCA Academic Project Prototype Notice</p>
        <p className="mt-0.5 text-amber-800 leading-relaxed">
          This platform is created for academic and technical evaluation only. Premium calculations, policies, claims review, and payment transactions are simulated micro-insurance workflows and do not constitute actual legal or insurance coverage.
        </p>
      </div>
    </div>
  );
};

export default AcademicDisclaimer;
