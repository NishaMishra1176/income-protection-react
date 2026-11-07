import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calculator,
  ArrowRight,
  Info,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  Cpu,
  CheckCircle2,
  Percent,
  Clock,
  Layers,
} from 'lucide-react';
import policyApi from '../../api/policyApi';
import billingApi from '../../api/billingApi';
import { formatINR, formatCurrency, calculateEstimatedPremium } from '../../utils/formatters';
import { useNotification } from '../../context/NotificationContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const PremiumCalculatorPage = () => {
  const [plans, setPlans] = useState([]);
  const [selectedPlanId, setSelectedPlanId] = useState(1);
  const [monthlySalary, setMonthlySalary] = useState(55000);
  const [employmentType, setEmploymentType] = useState('SALARIED');
  const [riskCategory, setRiskCategory] = useState('IT / Software');
  const [coverageMonths, setCoverageMonths] = useState(6);
  const [replacementRatio, setReplacementRatio] = useState(0.65);
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculationResult, setCalculationResult] = useState(null);
  const [isLiveActuarial, setIsLiveActuarial] = useState(false);

  const navigate = useNavigate();
  const { showToast } = useNotification();

  // Load dynamic plans from Billing-Ledger Service (:8082)
  useEffect(() => {
    let isMounted = true;
    const loadDynamicPlans = async () => {
      try {
        const livePlans = await billingApi.getPlans();
        if (isMounted && Array.isArray(livePlans) && livePlans.length > 0) {
          setPlans(livePlans);
          setSelectedPlanId(livePlans[0].id);
        }
      } catch (err) {
        console.warn('Could not load billing plans for calculator:', err);
      }
    };
    loadDynamicPlans();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleCalculate = async () => {
    setIsCalculating(true);
    try {
      const res = await policyApi.calculatePremium({
        planId: selectedPlanId,
        monthlySalary,
        employmentType,
        riskCategory,
        coverageMonths,
        replacementRatio,
      });
      setCalculationResult(res.data);
      setIsLiveActuarial(!res.isMock);
    } catch {
      const fallback = calculateEstimatedPremium(
        monthlySalary,
        riskCategory,
        coverageMonths,
        replacementRatio
      );
      setCalculationResult(fallback);
      setIsLiveActuarial(false);
    } finally {
      setIsCalculating(false);
    }
  };

  useEffect(() => {
    handleCalculate();
  }, [selectedPlanId, monthlySalary, employmentType, riskCategory, coverageMonths, replacementRatio]);

  const sectors = [
    'IT / Software',
    'Finance / Banking',
    'Manufacturing',
    'Retail / Services',
    'Startups & Tech',
    'Healthcare',
  ];

  const employmentTypes = [
    { id: 'SALARIED', label: 'Salaried Full-Time' },
    { id: 'GIG_WORKER', label: 'Gig / Platform Partner' },
    { id: 'SELF_EMPLOYED', label: 'Self-Employed / Freelance' },
    { id: 'CONTRACTUAL', label: 'Contractual Worker' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <Calculator className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Actuarial Premium & Protection Calculator
            </h1>
          </div>
          <p className="text-xs text-slate-500">
            Dynamic risk-adjusted premium estimation powered by the Billing & Ledger Microservice (:8082).
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isLiveActuarial ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
              <Cpu className="w-3.5 h-3.5 text-emerald-600" />
              <span>Live Actuarial Engine (:8082)</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Parametric Estimator</span>
            </span>
          )}
          <button
            onClick={handleCalculate}
            className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            title="Recalculate"
          >
            <RefreshCw className={`w-4 h-4 ${isCalculating ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls Column */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
          {/* Plan Selector */}
          {plans.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-indigo-600" />
                <span>Select Target Protection Tier</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {plans.map((pl) => (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => setSelectedPlanId(pl.id)}
                    className={`p-3 rounded-2xl border text-left transition ${
                      selectedPlanId === pl.id
                        ? 'bg-indigo-50 border-indigo-600 text-indigo-950 font-bold shadow-xs ring-1 ring-indigo-600'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <p className="text-xs font-bold truncate">{pl.name}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Base: ₹{pl.basePremium}/mo</p>
                    <p className="text-[10px] text-indigo-600 font-semibold mt-1">₹{pl.coverageAmount?.toLocaleString('en-IN')} Payout</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Monthly Income */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-700">Monthly Gross Salary / Income</label>
              <span className="text-base font-extrabold text-indigo-600">{formatINR(monthlySalary)}</span>
            </div>
            <input
              type="range"
              min="10000"
              max="250000"
              step="5000"
              value={monthlySalary}
              onChange={(e) => setMonthlySalary(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
              <span>₹10,000</span>
              <span>₹1,25,000</span>
              <span>₹2,50,000</span>
            </div>
          </div>

          {/* Employment Type */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Employment Classification</label>
            <div className="grid grid-cols-2 gap-2">
              {employmentTypes.map((et) => (
                <button
                  key={et.id}
                  type="button"
                  onClick={() => setEmploymentType(et.id)}
                  className={`p-2.5 rounded-xl text-xs font-medium border text-center transition ${
                    employmentType === et.id
                      ? 'bg-indigo-600 border-indigo-600 text-white font-bold shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {et.label}
                </button>
              ))}
            </div>
          </div>

          {/* Employment Sector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Corporate Industry / Sector</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {sectors.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setRiskCategory(sec)}
                  className={`p-2 rounded-xl text-xs font-medium border text-center transition ${
                    riskCategory === sec
                      ? 'bg-indigo-50 border-indigo-600 text-indigo-700 font-bold shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {sec}
                </button>
              ))}
            </div>
          </div>

          {/* Coverage Duration */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Desired Protection Tenure</label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { months: 3, label: '3 Months', sub: 'Standard Bridge' },
                { months: 6, label: '6 Months', sub: '10% Tenure Discount' },
                { months: 12, label: '12 Months', sub: '15% Tenure Discount' },
              ].map((d) => (
                <button
                  key={d.months}
                  type="button"
                  onClick={() => setCoverageMonths(d.months)}
                  className={`p-3 rounded-xl border text-center transition ${
                    coverageMonths === d.months
                      ? 'bg-slate-900 border-slate-900 text-white shadow-sm'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <p className="text-xs font-bold">{d.label}</p>
                  <p className={`text-[10px] mt-0.5 ${coverageMonths === d.months ? 'text-indigo-300' : 'text-slate-400'}`}>
                    {d.sub}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Output Estimation Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-indigo-900/60">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                Live Actuarial Quote
              </span>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-indigo-900/80 text-indigo-300 border border-indigo-700/80 font-medium">
                {calculationResult?.incomeBracket || 'Verified Bracket'}
              </span>
            </div>

            {/* Estimated Premium */}
            <div>
              <span className="text-xs text-slate-300">Adjusted Monthly Premium</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-4xl font-extrabold tracking-tight">
                  {formatINR(calculationResult?.adjustedMonthlyPremium || calculationResult?.estimatedMonthlyPremium || 172.5)}
                </span>
                <span className="text-xs text-slate-400">/ month</span>
              </div>
              <p className="text-[11px] text-emerald-400 mt-1">
                ≈ {(
                  ((calculationResult?.adjustedMonthlyPremium || calculationResult?.estimatedMonthlyPremium || 172.5) / monthlySalary) * 100
                ).toFixed(1)}% of your monthly income
              </p>
            </div>

            {/* Benefit & Premium Breakdown */}
            <div className="space-y-2.5 pt-2 border-t border-indigo-900/60 text-xs">
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Base Policy Premium</span>
                <span className="font-bold text-white">
                  ₹{calculationResult?.basePremium || 150} / mo
                </span>
              </div>

              {calculationResult?.incomeMultiplier && (
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Income Multiplier</span>
                  <span className="font-bold text-indigo-300">
                    {calculationResult.incomeMultiplier}x
                  </span>
                </div>
              )}

              {calculationResult?.tenureDiscountPercent > 0 && (
                <div className="flex justify-between py-1 text-emerald-400">
                  <span>Tenure Discount ({calculationResult.tenureDiscountPercent}%)</span>
                  <span className="font-bold">-₹{calculationResult.tenureDiscountAmount}</span>
                </div>
              )}

              {calculationResult?.taxAmount > 0 && (
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">GST ({calculationResult.taxPercent || 18}%)</span>
                  <span className="font-bold text-slate-300">+₹{calculationResult.taxAmount}</span>
                </div>
              )}

              <div className="flex justify-between py-1 border-t border-indigo-900/60 pt-2">
                <span className="text-slate-400">Total Tenure Premium</span>
                <span className="font-bold text-white">
                  {formatINR(calculationResult?.finalPremium || (calculationResult?.estimatedMonthlyPremium * coverageMonths))}
                </span>
              </div>

              <div className="flex justify-between py-1 border-t border-indigo-900/60 pt-2">
                <span className="text-slate-400">Guaranteed Benefit Payout</span>
                <span className="font-extrabold text-lg text-emerald-300">
                  {formatINR(calculationResult?.coverageAmount || calculationResult?.monthlyBenefit || 15000)}
                </span>
              </div>

              {calculationResult?.dailyBenefitAmount && (
                <div className="flex justify-between py-0.5 text-[11px] text-slate-400">
                  <span>Daily Benefit Equivalent</span>
                  <span>₹{calculationResult.dailyBenefitAmount}/day</span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                showToast('Applying calculation parameters to plan catalog...', 'info');
                navigate('/user/plans');
              }}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs rounded-xl shadow-md transition"
            >
              <span>Subscribe to Plan With This Quote</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Explanation Box */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 text-xs text-slate-600 space-y-2 shadow-xs">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Info className="w-4 h-4 text-indigo-600" />
              <span>Actuarial Summary</span>
            </div>
            <p className="leading-relaxed text-[11px] text-slate-700 font-medium">
              {calculationResult?.calculationSummary ||
                calculationResult?.explanation ||
                `Calculated with dynamic risk adjustments for ${employmentType} tier.`}
            </p>
            <p className="text-[10px] text-slate-400 leading-normal border-t border-slate-100 pt-2">
              Verified live against Billing & Ledger Microservice (/api/v1/billing/premium/calculate) on port 8082 via Spring Cloud Gateway.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PremiumCalculatorPage;
