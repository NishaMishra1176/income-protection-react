import React from 'react';
import { Server, Database, ShieldCheck, Cpu, Bell, CreditCard, Award, Code2, CheckCircle2 } from 'lucide-react';
import AcademicDisclaimer from '../../components/common/AcademicDisclaimer';

export const AboutPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Title */}
      <div className="max-w-3xl">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">MCA Project Demonstration</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2 tracking-tight">
          About the Income Protection & Micro-Insurance Platform
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
          An end-to-end InsurTech distributed architecture conceptualized and engineered as a Master of Computer Applications (MCA) capstone project.
        </p>
      </div>

      <AcademicDisclaimer />

      {/* Problem & Solution Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-slate-900">The Problem Statement</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Corporate layoffs, economic slowdowns, and aggressive AI automation have created unprecedented job instability for private-sector salaried professionals in India.
          </p>
          <ul className="space-y-2 text-xs text-slate-600">
            <li className="flex items-start gap-2">
              <span className="text-rose-500 font-bold">•</span>
              <span><strong>No statutory safety net:</strong> Unlike many European nations with state unemployment insurance, Indian private workers rely solely on personal savings.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-rose-500 font-bold">•</span>
              <span><strong>Fixed commitments:</strong> High home loan EMIs, rent, and children's school tuition create immediate liquidity distress when employment ceases.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-rose-500 font-bold">•</span>
              <span><strong>Traditional insurance gaps:</strong> Term life and health plans do not replace salary during periods of involuntary job transition.</span>
            </li>
          </ul>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-slate-900">The Micro-Insurance Solution</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Coverly proposes an accessible micro-insurance subscription model where small monthly contributions (₹299–₹899) are pooled into a transparent reserve ledger.
          </p>
          <ul className="space-y-2 text-xs text-slate-600">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Guaranteed Benefit:</strong> 50% to 75% monthly salary replacement for 3 to 6 months.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Minimal Barrier:</strong> Transparent online registration, 30-day waiting periods, and no medical tests.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Digital Verification:</strong> Fast-track claim processing via automated document parsing and underwriter sign-off.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Distributed Architecture */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-xs space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Technical Foundation</span>
          <h2 className="text-2xl font-bold text-slate-900 mt-1">Microservices Architecture Breakdown</h2>
          <p className="text-xs text-slate-500 mt-1">
            Built following microservices best practices with Spring Boot, Spring Cloud Gateway, and React.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          {/* Gateway */}
          <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/40 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Server className="w-4 h-4 text-indigo-600" />
                <span>API Gateway</span>
              </div>
              <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-indigo-100 text-indigo-800 font-bold">
                Port 8080
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              Single entry point reverse proxy for routing, CORS management, request logging, and aggregated health telemetry.
            </p>
            <div className="pt-2 border-t border-indigo-100 text-[10px] font-mono text-indigo-900">
              Routes: /api/v1/auth, /api/v1/users, /api/v1/billing, /api/v1/claims
            </div>
          </div>

          {/* User & Policy */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Database className="w-4 h-4 text-blue-600" />
                <span>User & Policy Service</span>
              </div>
              <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-slate-200 text-slate-800 font-bold">
                Port 8081
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              JWT authentication, user onboarding, role-based access control (ROLE_USER, ROLE_ADMIN), and policy master lifecycle.
            </p>
            <div className="pt-2 border-t border-slate-200 text-[10px] font-mono text-slate-700">
              BCrypt hashing, JWT Bearer tokens, JPA / Hibernate
            </div>
          </div>

          {/* Billing & Ledger */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                <span>Billing & Ledger Service</span>
              </div>
              <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-slate-200 text-slate-800 font-bold">
                Port 8082
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              Recurring premium invoicing, simulated payment gateway integration, and double-entry escrow risk pool balance tracking.
            </p>
            <div className="pt-2 border-t border-slate-200 text-[10px] font-mono text-slate-700">
              Double-entry book, transaction receipts, audit log
            </div>
          </div>

          {/* Claims & AI */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Cpu className="w-4 h-4 text-purple-600" />
                <span>Claims & AI Service</span>
              </div>
              <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-slate-200 text-slate-800 font-bold">
                Port 8083
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              Job-loss claim intake, layoff notice validation, OCR document evaluation, and fraud risk score generation.
            </p>
            <div className="pt-2 border-t border-slate-200 text-[10px] font-mono text-slate-700">
              Verification rules, document analysis, status workflow
            </div>
          </div>

          {/* Notification */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Bell className="w-4 h-4 text-amber-600" />
                <span>Notification Service</span>
              </div>
              <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-slate-200 text-slate-800 font-bold">
                Port 8084
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              Asynchronous event notifications for policy renewals, claim adjudication decisions, and security alerts.
            </p>
            <div className="pt-2 border-t border-slate-200 text-[10px] font-mono text-slate-700">
              In-app dispatch, simulated SMS/Email triggers
            </div>
          </div>

          {/* Frontend */}
          <div className="p-4 rounded-xl border border-teal-200 bg-teal-50/40 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Code2 className="w-4 h-4 text-teal-600" />
                <span>Modern React SPA</span>
              </div>
              <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-teal-100 text-teal-800 font-bold">
                Port 5173
              </span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              Built with React 19, Vite, Tailwind CSS v4, and React Router. Complete InsurTech dashboard with fallback demo mode.
            </p>
            <div className="pt-2 border-t border-teal-100 text-[10px] font-mono text-teal-900">
              Responsive layouts, JWT auth context, Axios client
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
