import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSpinner = ({ label = 'Loading platform data...', minHeight = 'h-64' }) => {
  return (
    <div className={`flex flex-col items-center justify-center ${minHeight} w-full text-slate-500 gap-3`}>
      <div className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
      </div>
      <span className="text-sm font-medium text-slate-600">{label}</span>
    </div>
  );
};

export default LoadingSpinner;
