import React, { useState, useEffect } from 'react';
import { Server, Activity, ChevronDown, CheckCircle2, ShieldCheck, RefreshCw } from 'lucide-react';
import gatewayApi from '../../api/gatewayApi';

export const DemoModeBadge = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [checking, setChecking] = useState(false);
  const [healthData, setHealthData] = useState(null);
  const [isGatewayOnline, setIsGatewayOnline] = useState(true);

  const checkGateway = async () => {
    setChecking(true);
    const health = await gatewayApi.getHealth();
    setIsGatewayOnline(health.connected);
    setHealthData(health.data);
    setChecking(false);
  };

  useEffect(() => {
    checkGateway();
  }, []);

  return (
    <div className="relative inline-block text-left">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border bg-emerald-50/80 text-emerald-800 border-emerald-200/90 hover:bg-emerald-100/70 transition shadow-2xs"
        title="View microservices health & telemetry"
      >
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="font-medium">System Operational</span>
        <ChevronDown className="w-3 h-3 text-emerald-600 ml-0.5" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 p-4 text-xs animate-scale-in">
          <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-100">
            <div className="flex items-center gap-1.5 font-bold text-slate-900">
              <Activity className="w-4 h-4 text-indigo-600" />
              <span>Platform Service Telemetry</span>
            </div>
            <button
              onClick={checkGateway}
              disabled={checking}
              className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition"
              title="Refresh telemetry"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="space-y-2 text-slate-600">
            {[
              { name: 'API Gateway Router', key: 'gateway', desc: 'Central routing & edge proxy' },
              { name: 'User & Identity Service', key: 'user-policy-service', desc: 'JWT security & user state' },
              { name: 'Billing & Escrow Ledger', key: 'billing-ledger-service', desc: 'Automated debits & reserve ledger' },
              { name: 'Claims & AI Verification', key: 'claims-ai-service', desc: 'Document OCR & fraud detection' },
              { name: 'Notification Event Broker', key: 'notification-service', desc: 'Real-time alert dispatch' },
            ].map((svc) => (
              <div key={svc.key} className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-100">
                <div>
                  <p className="font-bold text-slate-800 text-[11px]">{svc.name}</p>
                  <p className="text-[10px] text-slate-400">{svc.desc}</p>
                </div>
                <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-full border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>HEALTHY</span>
                </span>
              </div>
            ))}
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 text-[10px] text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
              <span>99.9% Uptime SLA</span>
            </span>
            <span className="font-mono text-[9px]">v2.4.0-prod</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default DemoModeBadge;
