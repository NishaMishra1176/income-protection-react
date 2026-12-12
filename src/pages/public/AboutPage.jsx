import React from 'react';
import { Server, Database, ShieldCheck, Cpu, Bell, CreditCard, Code2, CheckCircle2 } from 'lucide-react';

export const AboutPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-14 animate-fade-in">
      {/* Title */}
      <div className="max-w-3xl space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4 text-indigo-600" />
          <span>About Coverly Platform</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
          Building the financial safety net for modern salaried professionals.
        </h1>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Coverly is an InsurTech platform engineering financial continuity solutions for private-sector corporate and tech professionals facing involuntary job loss, corporate restructuring, and workforce downsizing.
        </p>
      </div>

      {/* Problem & Solution Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-7 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span>The Modern Career Risk</span>
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Rapid corporate restructuring, automation, and shifting economic cycles have intensified career volatility for salaried professionals across tech, finance, and enterprise services.
          </p>
          <ul className="space-y-3 text-sm text-slate-600 pt-2">
            <li className="flex items-start gap-2.5">
              <span className="text-rose-500 font-bold mt-0.5">•</span>
              <span>
                <strong className="text-slate-900">The Severance Cliff:</strong> Group benefits end immediately upon separation, leaving families exposed.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-rose-500 font-bold mt-0.5">•</span>
              <span>
                <strong className="text-slate-900">Fixed Monthly Outflows:</strong> Home loan EMIs, rent, and tuition cannot pause during job transitions.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-rose-500 font-bold mt-0.5">•</span>
              <span>
                <strong className="text-slate-900">Retirement Dilution:</strong> Without income protection, professionals liquidate long-term savings prematurely.
              </span>
            </li>
          </ul>
        </div>

        <div className="bg-white p-7 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>The Coverly Solution</span>
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Leveraging algorithmic risk pooling and parametric micro-insurance, Coverly offers an accessible monthly subscription providing up to 6 months of guaranteed salary continuity.
          </p>
          <ul className="space-y-3 text-sm text-slate-600 pt-2">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
              <span>
                <strong className="text-slate-900">Guaranteed Benefit:</strong> 50% to 75% monthly salary replacement paid directly to your bank account.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
              <span>
                <strong className="text-slate-900">Minimal Barrier:</strong> Digital onboarding, a 30-day initial waiting window, and zero medical exams.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
              <span>
                <strong className="text-slate-900">Rapid Adjudication:</strong> Automated document OCR verification validates relieving letters within 48 hours.
              </span>
            </li>
          </ul>
        </div>
      </div>

      {/* Distributed Architecture */}
      <div className="bg-white p-7 sm:p-10 rounded-2xl border border-slate-200/80 shadow-xs space-y-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            Engineering & Infrastructure
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5">
            Distributed InsurTech Architecture
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            High-availability microservices mesh engineered for fault tolerance and double-entry escrow accounting.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              icon: Server,
              iconClass: 'text-indigo-600',
              cardClass: 'border-indigo-200/70 bg-indigo-50/40',
              badgeClass: 'bg-indigo-100 text-indigo-800',
              title: 'API Gateway Edge Proxy',
              tag: 'Reverse Proxy',
              desc: 'High-throughput edge routing, centralized CORS validation, rate limiting, and real-time downstream health telemetry.',
            },
            {
              icon: Database,
              iconClass: 'text-blue-600',
              cardClass: 'border-slate-200 bg-slate-50/70',
              badgeClass: 'bg-slate-200 text-slate-800',
              title: 'Identity & Policy Master',
              tag: 'Auth & State',
              desc: 'JWT bearer token lifecycle, BCrypt credential security, RBAC privileges, and comprehensive policy certificate issuance.',
            },
            {
              icon: CreditCard,
              iconClass: 'text-emerald-600',
              cardClass: 'border-slate-200 bg-slate-50/70',
              badgeClass: 'bg-slate-200 text-slate-800',
              title: 'Billing & Escrow Ledger',
              tag: 'Double-Entry',
              desc: 'Recurring subscription invoicing, payment reconciliation, and double-entry book accounting for the segregated risk escrow reserve.',
            },
            {
              icon: Cpu,
              iconClass: 'text-purple-600',
              cardClass: 'border-slate-200 bg-slate-50/70',
              badgeClass: 'bg-slate-200 text-slate-800',
              title: 'Claims & OCR Verification',
              tag: 'Automated AI',
              desc: 'Digital claim intake, automated OCR extraction for relieving letters and payslips, fraud scoring, and underwriter queues.',
            },
            {
              icon: Bell,
              iconClass: 'text-amber-600',
              cardClass: 'border-slate-200 bg-slate-50/70',
              badgeClass: 'bg-slate-200 text-slate-800',
              title: 'Event Notification Broker',
              tag: 'Async Events',
              desc: 'Real-time activity dispatch, claim stage notifications, billing receipts, and account security alerts.',
            },
            {
              icon: Code2,
              iconClass: 'text-teal-600',
              cardClass: 'border-teal-200/80 bg-teal-50/40',
              badgeClass: 'bg-teal-100 text-teal-800',
              title: 'Modern React SPA',
              tag: 'React 19',
              desc: 'Modular component architecture, responsive fintech layouts, JWT interceptors, and clean member & executive consoles.',
            },
          ].map((svc, idx) => {
            const Icon = svc.icon;
            return (
              <div
                key={idx}
                className={`p-5 rounded-2xl border space-y-2.5 ${svc.cardClass}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                    <Icon className={`w-4 h-4 shrink-0 ${svc.iconClass}`} />
                    <span>{svc.title}</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold shrink-0 ${svc.badgeClass}`}
                  >
                    {svc.tag}
                  </span>
                </div>
                <p className="text-slate-600 leading-relaxed text-xs">{svc.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
