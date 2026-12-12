import React, { useState, useEffect } from 'react';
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
  Calculator,
  Zap,
} from 'lucide-react';
import { formatINR } from '../../utils/formatters';
import policyApi from '../../api/policyApi';
import { useAuth } from '../../context/AuthContext';

export const LandingPage = () => {
  const { user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [loadingPlans, setLoadingPlans] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchDynamicPlans = async () => {
      setLoadingPlans(true);
      try {
        const res = await policyApi.getActivePolicies();
        if (isMounted) {
          setPlans(res.data || []);
        }
      } catch (err) {
        console.warn('Could not load dynamic landing plans', err);
      } finally {
        if (isMounted) setLoadingPlans(false);
      }
    };
    fetchDynamicPlans();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="space-y-20 sm:space-y-28 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-grid-slate border-b border-slate-200/70">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[420px] bg-gradient-to-tr from-indigo-500/12 via-teal-400/10 to-sky-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-indigo-200/80 shadow-xs text-indigo-700 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                <span>Parametric Income Protection for Salaried Professionals</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold text-slate-900 tracking-tight leading-[1.1]">
                Guaranteed salary continuity when{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-teal-600">
                  corporate shifts
                </span>{' '}
                happen.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                Protect your family, home EMIs, and monthly commitments against involuntary job loss, downsizing, and restructuring. Receive up to{' '}
                <strong className="text-slate-900 font-semibold">₹80,000/month</strong> for up to 6 months while transitioning to your next role.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#0b1120] hover:bg-slate-800 text-white font-semibold text-sm rounded-xl shadow-md shadow-slate-900/10 transition"
                >
                  <span>Protect Your Income</span>
                  <ArrowRight className="w-4 h-4 text-indigo-300" />
                </Link>
                <Link
                  to="/calculator"
                  className="inline-flex items-center gap-2 px-5 py-3.5 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm rounded-xl border border-slate-300/90 shadow-xs transition"
                >
                  <Calculator className="w-4 h-4 text-indigo-600" />
                  <span>Estimate Premium</span>
                </Link>
              </div>

              {/* Micro stats */}
              <div className="pt-7 grid grid-cols-3 gap-4 sm:gap-6 border-t border-slate-200/80 max-w-xl">
                <div>
                  <p className="text-xl sm:text-[1.65rem] font-extrabold text-slate-900 tabular-nums whitespace-nowrap">
                    ₹299<span className="text-xs text-slate-500 font-medium">/mo</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-1 font-medium">Starting micro-premium</p>
                </div>
                <div>
                  <p className="text-xl sm:text-[1.65rem] font-extrabold text-slate-900 tabular-nums whitespace-nowrap">
                    6 Months
                  </p>
                  <p className="text-xs text-slate-500 mt-1 font-medium">Max payout duration</p>
                </div>
                <div>
                  <p className="text-xl sm:text-[1.65rem] font-extrabold text-emerald-600 tabular-nums whitespace-nowrap">
                    30 Days
                  </p>
                  <p className="text-xs text-slate-500 mt-1 font-medium">Short waiting period</p>
                </div>
              </div>
            </div>

            {/* Right Visual Card */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md">
                {/* Ambient backplate */}
                <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-indigo-600/15 via-teal-500/10 to-slate-900/5 blur-xl pointer-events-none" />

                <div className="relative bg-white rounded-3xl p-6 sm:p-7 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.14)] border border-slate-200/90">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm shadow-indigo-600/30">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">Active Safety Net</p>
                        <p className="text-xs text-slate-500 font-mono">POL-2026-8812</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      ACTIVE
                    </span>
                  </div>

                  <div className="my-5 space-y-3.5">
                    <div className="p-4 rounded-2xl bg-[#0b1120] text-white flex items-center justify-between">
                      <div>
                        <span className="text-xs text-slate-400 font-medium">
                          Guaranteed Monthly Payout
                        </span>
                        <p className="text-3xl font-extrabold text-white mt-0.5 tabular-nums">
                          ₹50,000
                        </p>
                      </div>
                      <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                        65% Salary
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                        <span className="text-slate-500 text-[11px] uppercase font-bold tracking-wider block">
                          Total Shield
                        </span>
                        <strong className="text-slate-900 text-base font-extrabold tabular-nums mt-0.5 block">
                          ₹1,50,000
                        </strong>
                        <span className="text-xs text-slate-500">3 Months Tenure</span>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                        <span className="text-slate-500 text-[11px] uppercase font-bold tracking-wider block">
                          Micro-Premium
                        </span>
                        <strong className="text-slate-900 text-base font-extrabold tabular-nums mt-0.5 block">
                          ₹699 / mo
                        </strong>
                        <span className="text-xs text-emerald-600 font-semibold">AutoPay Ready</span>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 text-xs text-emerald-900 flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="leading-snug font-medium">
                        Covers involuntary layoffs, downsizing, and restructuring with 48-hr AI OCR claim triage.
                      </span>
                    </div>
                  </div>

                  <Link
                    to="/calculator"
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition shadow-sm shadow-indigo-600/20"
                  >
                    <span>Calculate Your Exact Quote</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Income Protection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
            Why Salaried Cover
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3 tracking-tight">
            Health insurance covers hospital bills. Who protects your paycheck?
          </h2>
          <p className="text-base text-slate-600 mt-3 leading-relaxed">
            Employer group benefits stop the day your employment ends. Coverly bridges the financial cliff until you land your next offer.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Briefcase,
              accent: 'bg-indigo-50 text-indigo-600 border-indigo-100',
              title: 'Involuntary Job Loss Protection',
              desc: 'Safeguards your monthly cash flow against corporate downsizing, mergers, redundancies, and restructuring.',
            },
            {
              icon: TrendingUp,
              accent: 'bg-teal-50 text-teal-600 border-teal-100',
              title: 'Protect EMIs & Family Lifestyle',
              desc: 'Continue paying home loans, rent, tuition, and household obligations without liquidating long-term investments.',
            },
            {
              icon: FileCheck2,
              accent: 'bg-emerald-50 text-emerald-600 border-emerald-100',
              title: 'AI-Assisted Fast-Track Claims',
              desc: 'Submit your relieving letter and payslips digitally for automated OCR verification and direct escrow payout.',
            },
          ].map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                className="bg-white p-7 rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_32px_-12px_rgba(15,23,42,0.1)] hover:border-slate-300/80 transition-all duration-200"
              >
                <div
                  className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-5 ${f.accent}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">{f.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How it Works */}
      <section className="bg-white border-y border-slate-200/80 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
              Parametric Workflow
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3 tracking-tight">
              How Coverly works in 3 simple steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            {[
              {
                step: '01',
                title: 'Verify & Estimate',
                desc: 'Use the actuarial premium calculator with your salary and sector to preview tailored protection tiers.',
                icon: Calculator,
              },
              {
                step: '02',
                title: 'Subscribe Monthly',
                desc: 'Activate flexible monthly AutoPay with zero annual lock-in and a short 30-day waiting window.',
                icon: Lock,
              },
              {
                step: '03',
                title: 'Claim & Transition',
                desc: 'Upload separation documents digitally to unlock monthly salary replacement directly to your bank.',
                icon: Zap,
              },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.step}
                  className="relative p-7 rounded-2xl bg-slate-50/70 border border-slate-200/80 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <span className="text-xs font-bold font-mono px-2.5 py-1 rounded-lg bg-[#0b1120] text-white">
                        STEP {s.step}
                      </span>
                      <Icon className="w-5 h-5 text-indigo-600" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">{s.title}</h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Plan Overview Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Protection Tiers
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1.5 tracking-tight">
              Tailored for every career stage
            </h2>
          </div>
          <Link
            to="/plans"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1.5 transition"
          >
            <span>Compare full feature matrix</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loadingPlans ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="rounded-2xl p-6 bg-white border border-slate-200 animate-pulse space-y-4"
              >
                <div className="h-4 bg-slate-200 rounded w-1/3" />
                <div className="h-6 bg-slate-200 rounded w-3/4" />
                <div className="h-10 bg-slate-100 rounded" />
                <div className="h-20 bg-slate-100 rounded" />
                <div className="h-10 bg-slate-200 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 ${
              plans.length === 4
                ? 'sm:grid-cols-2 lg:grid-cols-4'
                : plans.length === 2
                ? 'sm:grid-cols-2'
                : 'sm:grid-cols-2 lg:grid-cols-3'
            } gap-6`}
          >
            {plans.map((plan) => {
              const targetLink = user?.roles?.includes('ROLE_ADMIN')
                ? '/admin/policies'
                : user
                ? '/user/plans'
                : '/register';

              return (
                <div
                  key={plan.id}
                  className={`rounded-2xl p-6 bg-white border flex flex-col justify-between transition-all duration-200 relative overflow-hidden ${
                    plan.recommended
                      ? 'border-indigo-600 ring-2 ring-indigo-600/15 shadow-lg'
                      : 'border-slate-200/90 shadow-xs hover:border-slate-300 hover:shadow-md'
                  }`}
                >
                  {plan.recommended && (
                    <span className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                      Recommended
                    </span>
                  )}

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                        {plan.badge || `Tier #${plan.id}`}
                      </span>
                      <span className="text-[11px] text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full font-medium">
                        {plan.waitingPeriod || '30 Days'} wait
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                    <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                      {plan.description}
                    </p>

                    <div className="mt-5 pt-4 border-t border-slate-100">
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-extrabold text-slate-900 tabular-nums">
                          {formatINR(plan.monthlyPremium)}
                        </span>
                        <span className="text-xs text-slate-500 font-medium">/ month</span>
                      </div>
                      <p className="text-xs text-emerald-700 font-semibold mt-1.5 tabular-nums">
                        Payout: {formatINR(plan.monthlyIncomeBenefit || plan.maxMonthlyBenefit)}/mo ·{' '}
                        {plan.coverageDurationMonths || plan.durationMonths || 3} mos
                      </p>
                    </div>

                    <ul className="mt-5 space-y-2.5 text-xs text-slate-600">
                      {(plan.features || []).slice(0, 3).map((f, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span className="leading-snug">{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <Link
                      to={targetLink}
                      className={`w-full flex items-center justify-center py-2.5 rounded-xl text-sm font-semibold transition ${
                        plan.recommended
                          ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-600/20'
                          : 'bg-slate-900 hover:bg-slate-800 text-white'
                      }`}
                    >
                      {user ? 'Subscribe in Dashboard' : `Choose ${plan.name.split(' ')[0]}`}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* CTA Box */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0b1120] bg-dot-dark rounded-3xl p-8 sm:p-14 text-white text-center relative overflow-hidden shadow-2xl border border-slate-800">
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[500px] h-[250px] bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="max-w-2xl mx-auto relative z-10 space-y-5">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Ready to secure your monthly paycheck?
            </h2>
            <p className="text-base text-slate-300 leading-relaxed">
              Activate peace of mind with transparent monthly micro-premiums, automated underwriting, and guaranteed salary continuity.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
              <Link
                to="/register"
                className="px-6 py-3 bg-white hover:bg-slate-100 text-slate-900 font-semibold text-sm rounded-xl shadow-md transition"
              >
                Enroll Now
              </Link>
              <Link
                to="/plans"
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl transition border border-indigo-400/30"
              >
                Compare All Plans
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
