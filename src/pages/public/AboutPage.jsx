import React from 'react';
import { Server, Database, ShieldCheck, Cpu, Bell, CreditCard, Award, Code2, CheckCircle2, Lock, Users2, Landmark } from 'lucide-react';

export const AboutPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      {/* Title */}
      <div className="max-w-3xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
          <span>About Coverly Platform</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
          Building the safety net for modern salaried professionals.
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          Coverly is an InsurTech platform engineering financial continuity solutions for private-sector corporate and tech professionals facing involuntary job loss, corporate restructuring, and workforce downsizing.
        </p>
      </div>

      {/* Problem & Solution Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-7 sm:p-9 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span>The Modern Career Risk</span>
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Rapid corporate restructuring, AI automation, and shifting economic cycles have intensified career volatility for salaried professionals across tech, finance, and corporate services.
          </p>
          <ul className="space-y-2.5 text-xs text-slate-600 pt-2">
            <li className="flex items-start gap-2.5">
              <span className="text-rose-500 font-bold">•</span>
              <span><strong>The Severance Cliff:</strong> Traditional group insurance terminates immediately upon employment separation, leaving families vulnerable.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-rose-500 font-bold">•</span>
              <span><strong>Fixed Monthly Outflows:</strong> Home loan EMIs, rent, medical obligations, and school fees cannot pause during career transitions.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-rose-500 font-bold">•</span>
              <span><strong>Retirement Dilution:</strong> Without dedicated income protection, professionals are forced to prematurely liquidate long-term investments.</span>
            </li>
          </ul>
        </div>

        <div className="bg-white p-7 sm:p-9 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>The Coverly Solution</span>
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            By leveraging algorithmic risk pooling and parametric micro-insurance, Coverly offers an accessible monthly subscription that provides up to 6 months of guaranteed replacement salary.
          </p>
          <ul className="space-y-2.5 text-xs text-slate-600 pt-2">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Guaranteed Benefit:</strong> 50% to 75% monthly take-home salary replacement paid directly into your bank account.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Minimal Barrier:</strong> Transparent digital onboarding, a short 30-day initial waiting period, and zero medical exams.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Rapid Digital Adjudication:</strong> Automated document OCR verification validates relieving notices within 48 hours.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Distributed Architecture */}
      <div className="bg-white p-7 sm:p-10 rounded-3xl border border-slate-200/90 shadow-xs space-y-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Engineering & Design</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Distributed InsurTech Architecture</h2>
          <p className="text-xs text-slate-500 mt-1">
            Engineered with a high-availability microservices mesh ensuring fault-tolerance and segregated risk accounting.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-xs">
          {/* Gateway */}
          <div className="p-5 rounded-2xl border border-indigo-100 bg-indigo-50/40 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Server className="w-4 h-4 text-indigo-600" />
                <span>API Gateway Edge Proxy</span>
              </div>
              <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-indigo-100 text-indigo-800 font-bold">
                Reverse Proxy
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              High-throughput edge routing, centralized CORS validation, rate limiting, and real-time downstream health telemetry.
            </p>
          </div>

          {/* User & Policy */}
          <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Database className="w-4 h-4 text-blue-600" />
                <span>Identity & Policy Master</span>
              </div>
              <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-slate-200 text-slate-800 font-bold">
                Auth & State
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              JWT bearer token lifecycle, BCrypt credential security, RBAC privileges, and comprehensive policy certificate issuance.
            </p>
          </div>

          {/* Billing & Ledger */}
          <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                <span>Billing & Escrow Ledger</span>
              </div>
              <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-slate-200 text-slate-800 font-bold">
                Double-Entry
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              Recurring subscription invoicing, payment reconciliation, and double-entry book accounting for the segregated risk escrow reserve.
            </p>
          </div>

          {/* Claims & AI */}
          <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Cpu className="w-4 h-4 text-purple-600" />
                <span>Claims & OCR Verification</span>
              </div>
              <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-slate-200 text-slate-800 font-bold">
                Automated AI
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              Digital claim intake, automated OCR extraction for relieving letters and payslips, fraud scoring, and underwriter adjudication queues.
            </p>
          </div>

          {/* Notification */}
          <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Bell className="w-4 h-4 text-amber-600" />
                <span>Event Notification Broker</span>
              </div>
              <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-slate-200 text-slate-800 font-bold">
                Async Events
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              Real-time activity dispatch, claim stage notifications, billing receipts, and security alerts.
            </p>
          </div>

          {/* Frontend */}
          <div className="p-5 rounded-2xl border border-teal-200 bg-teal-50/40 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Code2 className="w-4 h-4 text-teal-600" />
                <span>Modern React SPA</span>
              </div>
              <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-teal-100 text-teal-800 font-bold">
                React 19
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              Modular component hierarchy, responsive layouts, JWT interceptors, and high-trust InsurTech fintech dashboard experience.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
