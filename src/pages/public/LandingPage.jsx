import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  TrendingUp,
  FileCheck2,
  Briefcase,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Lock,
  Layers,
  HelpCircle,
} from 'lucide-react';
import { formatINR } from '../../utils/formatters';
import { MOCK_PLANS } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';

export const LandingPage = () => {
  const { demoLogin } = useAuth();

  return (
    <div className="space-y-16 sm:space-y-24 py-8 sm:py-12">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Next-Gen InsurTech for Salaried Professionals</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Guaranteed salary continuity when corporate changes happen.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              Protect your family, EMIs, and monthly financial commitments against involuntary job loss, corporate downsizing, and restructuring. Receive up to <strong>₹80,000/month</strong> for up to 6 months while transitioning to your next opportunity.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm rounded-xl shadow-md hover:shadow-lg transition"
              >
                <span>Protect Your Income</span>
                <ArrowRight className="w-4 h-4 text-indigo-300" />
              </Link>
              <button
                onClick={demoLogin}
                className="inline-flex items-center gap-2 px-5 py-3.5 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm rounded-xl border border-slate-300 shadow-xs transition"
              >
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>Explore Interactive Demo</span>
              </button>
            </div>

            {/* Micro stats */}
            <div className="pt-6 grid grid-cols-3 gap-4 border-t border-slate-200/80">
              <div>
                <p className="text-xl sm:text-2xl font-extrabold text-slate-900">₹299<span className="text-xs text-slate-500 font-normal">/mo</span></p>
                <p className="text-xs text-slate-500 mt-0.5">Starting micro-premium</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-extrabold text-slate-900">Up to 6 mos</p>
                <p className="text-xs text-slate-500 mt-0.5">Benefit payout duration</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-extrabold text-emerald-600">30 Days</p>
                <p className="text-xs text-slate-500 mt-0.5">Low waiting period</p>
              </div>
            </div>
          </div>

          {/* Right Visual Card */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200/90">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                    <ShieldCheck className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">Active Safety Net</p>
                    <p className="text-[10px] text-slate-500">Policy Certificate #POL-2026-8812</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  ● ACTIVE
                </span>
              </div>

              <div className="my-6 space-y-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-slate-500 font-medium">Monthly Guaranteed Payout</span>
                    <p className="text-2xl font-extrabold text-slate-900 mt-0.5">₹50,000</p>
                  </div>
                  <span className="text-xs font-semibold px-2 py-1 rounded-md bg-indigo-100 text-indigo-700">
                    65% Salary
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">Max Coverage</span>
                    <strong className="text-slate-800 text-sm">₹1,50,000</strong>
                    <span className="text-[10px] text-slate-500 block">Over 3 Months</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">Monthly Premium</span>
                    <strong className="text-slate-800 text-sm">₹699 / mo</strong>
                    <span className="text-[10px] text-emerald-600 block">Tax Deductible</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200/60 text-xs text-emerald-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Covered for involuntary downsizing, layoffs & restructuring</span>
                </div>
              </div>

              <Link
                to="/calculator"
                className="w-full flex items-center justify-center gap-1.5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition shadow-sm"
              >
                <span>Calculate Your Exact Premium</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Why Income Protection */}
      <section className="bg-slate-100/70 py-16 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Why Salaried Cover</span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
              Health insurance protects your medical bills. Who protects your salary?
            </h2>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              Standard group insurance stops the day your employment ends. Income protection bridges the gap until you secure your next role.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Briefcase,
                title: 'Involuntary Job Loss Protection',
                desc: 'Safeguards against corporate downsizing, mergers, redundancies, and cost-cutting initiatives.',
              },
              {
                icon: TrendingUp,
                title: 'Maintain Living Standards',
                desc: 'Keep paying home loans, EMIs, children’s tuition, and household expenses without liquidating retirement funds.',
              },
              {
                icon: FileCheck2,
                title: 'Digital Fast-Track Claims',
                desc: 'Upload your relieving letter and salary slips for automated AI parsing and rapid escrow disbursement.',
              },
            ].map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{f.title}</h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Simple Process</span>
          <h2 className="text-3xl font-extrabold text-slate-900 mt-2">How Coverly Works in 3 Steps</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: '01',
              title: 'Verify & Calculate',
              desc: 'Enter your monthly salary and employer details in the premium calculator to preview tailored plan tiers.',
            },
            {
              step: '02',
              title: 'Enroll Micro-Policy',
              desc: 'Activate affordable monthly auto-pay with no heavy annual lock-in and a minimal 30-day waiting period.',
            },
            {
              step: '03',
              title: 'Claim & Transition',
              desc: 'In case of company restructuring, submit proof digitally to receive monthly replacement income directly into your bank account.',
            },
          ].map((s) => (
            <div key={s.step} className="relative p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
              <span className="text-4xl font-extrabold text-indigo-100 font-mono block mb-2">{s.step}</span>
              <h3 className="text-base font-bold text-slate-900">{s.title}</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Plan Overview Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Protection Tiers</span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-1">Tailored for Every Career Stage</h2>
          </div>
          <Link
            to="/plans"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            <span>Compare all features</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MOCK_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-2xl p-6 bg-white border transition-all ${
                plan.recommended
                  ? 'border-indigo-600 ring-2 ring-indigo-600/20 shadow-md relative'
                  : 'border-slate-200/90 shadow-xs hover:border-slate-300'
              }`}
            >
              {plan.recommended && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[10px] font-bold py-1 px-3 rounded-full uppercase tracking-wider">
                  Recommended
                </span>
              )}

              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{plan.badge}</span>
                <span className="text-xs text-slate-500">Wait: {plan.waitingPeriod}</span>
              </div>

              <h3 className="text-lg font-bold text-slate-900 mt-2">{plan.name}</h3>
              <p className="text-xs text-slate-500 mt-1">{plan.description}</p>

              <div className="mt-4 pt-4 border-t border-slate-100">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-slate-900">{formatINR(plan.monthlyPremium)}</span>
                  <span className="text-xs text-slate-500">/ month</span>
                </div>
                <p className="text-xs text-indigo-600 font-semibold mt-1">
                  Payout: {formatINR(plan.maxMonthlyBenefit)}/mo for {plan.durationMonths} months
                </p>
              </div>

              <ul className="mt-5 space-y-2 text-xs text-slate-600">
                {plan.features.slice(0, 4).map((f, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 pt-4 border-t border-slate-100">
                <Link
                  to="/register"
                  className={`w-full flex items-center justify-center py-2.5 rounded-xl text-xs font-semibold transition ${
                    plan.recommended
                      ? 'bg-slate-900 hover:bg-slate-800 text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                  }`}
                >
                  Choose {plan.name.split(' ')[0]}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Box */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-8 sm:p-12 text-white text-center relative overflow-hidden shadow-xl">
          <div className="max-w-2xl mx-auto relative z-10 space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Ready to secure your financial continuity?
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Experience the complete micro-insurance and claims workflow built with Spring Boot microservices and React.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/register"
                className="px-6 py-3 bg-white hover:bg-slate-100 text-slate-900 font-semibold text-xs rounded-xl shadow-md transition"
              >
                Create Member Account
              </Link>
              <button
                onClick={demoLogin}
                className="px-6 py-3 bg-indigo-600/80 hover:bg-indigo-600 text-white font-semibold text-xs rounded-xl transition border border-indigo-400/40"
              >
                Try Quick Demo Mode
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
