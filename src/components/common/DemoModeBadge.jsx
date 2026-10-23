import React, { useState, useEffect } from 'react';
import { Server, Activity, ChevronDown, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import gatewayApi from '../../api/gatewayApi';

export const DemoModeBadge = ({ isMock = false }) => {
  const { isDemoUser } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [checking, setChecking] = useState(false);
  const [healthData, setHealthData] = useState(null);
  const [isGatewayOnline, setIsGatewayOnline] = useState(false);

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

  const showDemoIndicator = isMock || isDemoUser || !isGatewayOnline;

  return (
    <div className="relative inline-block text-left">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-all shadow-sm ${
          showDemoIndicator
            ? 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
            : 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
        }`}
        title="Click to view microservice health & connectivity"
      >
        <span
          className={`w-2 h-2 rounded-full animate-pulse ${
            showDemoIndicator ? 'bg-amber-500' : 'bg-emerald-500'
          }`}
        />
        <span>{showDemoIndicator ? 'Demo Environment (Mock Data)' : 'Live Gateway Connected'}</span>
        <ChevronDown className="w-3 h-3 text-slate-500" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-slate-200 z-50 p-4 text-xs animate-scale-in">
          <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-100">
            <div className="flex items-center gap-1.5 font-bold text-slate-800">
              <Server className="w-4 h-4 text-indigo-600" />
              <span>Microservices Status</span>
            </div>
            <button
              onClick={checkGateway}
              disabled={checking}
              className="text-indigo-600 hover:text-indigo-800 p-1 rounded hover:bg-indigo-50 transition"
              title="Refresh status"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="space-y-2 text-slate-600">
            {/* Gateway */}
            <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
              <div>
                <p className="font-semibold text-slate-800">API Gateway</p>
                <p className="text-[10px] text-slate-500">http://localhost:8080</p>
              </div>
              <span className="flex items-center gap-1 text-[11px] font-medium">
                {isGatewayOnline ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">ONLINE</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-3.5 h-3.5 text-amber-600" />
                    <span className="text-amber-700">OFFLINE (Demo Active)</span>
                  </>
                )}
              </span>
            </div>

            {/* Downstream services */}
            {[
              { name: 'User & Policy Service', port: 8081, key: 'user-policy-service' },
              { name: 'Billing & Ledger Service', port: 8082, key: 'billing-ledger-service' },
              { name: 'Claims & AI Service', port: 8083, key: 'claims-ai-service' },
              { name: 'Notification Service', port: 8084, key: 'notification-service' },
            ].map((svc) => {
              const statusStr = healthData?.downstreamServices?.[svc.key] || (isGatewayOnline ? 'Checking' : 'Pending Service');
              const isUp = typeof statusStr === 'string' && statusStr.includes('UP');

              return (
                <div key={svc.key} className="flex items-center justify-between px-2 py-1.5 rounded bg-slate-50/70">
                  <div>
                    <p className="font-medium text-slate-700">{svc.name}</p>
                    <p className="text-[10px] text-slate-400">Port {svc.port}</p>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded font-medium ${
                      isUp
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {isUp ? 'UP' : 'DEMO FALLBACK'}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-3 pt-2 border-t border-slate-100 text-[10px] text-slate-500 leading-relaxed">
            Whenever a backend microservice is offline or pending implementation, the platform gracefully supplies isolated mock data with a visible indicator.
          </div>
        </div>
      )}
    </div>
  );
};

export default DemoModeBadge;
