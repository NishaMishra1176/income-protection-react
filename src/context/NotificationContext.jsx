import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info', duration = 4200) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const iconForType = (type) => {
    if (type === 'success') return <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />;
    if (type === 'error') return <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />;
    if (type === 'warning') return <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />;
    return <Info className="w-4 h-4 text-indigo-400 shrink-0" />;
  };

  return (
    <NotificationContext.Provider value={{ showToast, removeToast }}>
      {children}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start justify-between gap-3 p-4 rounded-2xl shadow-xl border text-sm font-medium transition-all duration-300 animate-slide-up backdrop-blur-xl ${
              toast.type === 'success'
                ? 'bg-[#0b1120]/95 text-slate-100 border-emerald-500/40'
                : toast.type === 'error'
                ? 'bg-[#0b1120]/95 text-slate-100 border-rose-500/40'
                : toast.type === 'warning'
                ? 'bg-[#0b1120]/95 text-slate-100 border-amber-500/40'
                : 'bg-[#0b1120]/95 text-slate-100 border-slate-700/80'
            }`}
          >
            <div className="flex items-start gap-2.5 leading-snug">
              <span className="mt-0.5">{iconForType(toast.type)}</span>
              <span>{toast.message}</span>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-white p-0.5 rounded-md transition cursor-pointer shrink-0"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

export default NotificationContext;
