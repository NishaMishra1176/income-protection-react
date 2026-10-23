import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSpinner = ({ label = 'Loading platform data...', minHeight = 'h-64' }) => {
  return (
    <div className={`flex flex-col items-center justify-center ${minHeight} w-full text-slate-500`}>
      <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-2.5" />
      <span className="text-xs font-medium text-slate-600">{label}</span>
    </div>
  );
};

export default LoadingSpinner;
