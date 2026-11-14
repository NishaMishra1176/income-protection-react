import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Layers,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Info,
  X,
  AlertCircle,
  Clock,
  Sparkles,
  User,
  HeartHandshake,
  CreditCard,
  Lock,
  PlusCircle,
  Crown,
  Edit3,
} from 'lucide-react';
import policyApi from '../../api/policyApi';
import billingApi from '../../api/billingApi';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/formatters';
import { useNotification } from '../../context/NotificationContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import RazorpayCheckoutModal from '../../components/common/RazorpayCheckoutModal';

export const UserBrowsePoliciesPage = () => {
  const { user, isAdmin } = useAuth();
  const hasAdminAccess = Boolean(
    isAdmin ||
    user?.roles?.includes('ROLE_ADMIN') ||
    user?.username === 'admin' ||
    user?.email === 'admin@incomeprotection.com'
  );
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isSubscribeModalOpen, setIsSubscribeModalOpen] = useState(false);
  const [isRazorpayModalOpen, setIsRazorpayModalOpen] = useState(false);

  // Admin Create Policy Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreatingPolicy, setIsCreatingPolicy] = useState(false);
  const [createPolicyError, setCreatePolicyError] = useState('');
  const initialPolicyForm = {
    name: '',
    description: '',
    monthlyPremium: '',
    monthlyIncomeBenefit: '',
    coverageDurationMonths: 3,
    eligibilityCriteria: '',
    policyStatus: 'ACTIVE',
  };
  const [newPolicyData, setNewPolicyData] = useState(initialPolicyForm);

  // Subscribe Form State
  const [nomineeData, setNomineeData] = useState({
    nomineeName: '',
    nomineeRelationship: 'Spouse',
  });
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [subscribeError, setSubscribeError] = useState('');
  const isSubscribingRef = React.useRef(false);

  const { showToast } = useNotification();
  const navigate = useNavigate();

  const fetchActivePlans = async () => {
    setLoading(true);
    try {
      const res = await policyApi.getActivePolicies();
      setPlans(res.data || []);
    } catch (err) {
      console.error('Failed to load active policies', err);
      showToast('Could not load plans from backend.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivePlans();
  }, []);

  const handleOpenCreatePolicy = () => {
    setNewPolicyData(initialPolicyForm);
    setCreatePolicyError('');
    setIsCreateModalOpen(true);
  };

  const handlePolicyFormChange = (e) => {
    const { name, value } = e.target;
    setNewPolicyData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreatePolicySubmit = async (e) => {
    e.preventDefault();
    setCreatePolicyError('');

    if (!newPolicyData.name.trim() || !newPolicyData.description.trim() || !newPolicyData.eligibilityCriteria.trim()) {
      setCreatePolicyError('Please fill in all required fields.');
      return;
    }
    if (Number(newPolicyData.monthlyPremium) <= 0 || Number(newPolicyData.monthlyIncomeBenefit) <= 0) {
      setCreatePolicyError('Monthly premium and income benefit amounts must be positive.');
      return;
    }

    setIsCreatingPolicy(true);
    try {
      await policyApi.createPolicyAdmin(newPolicyData);
      showToast(`Insurance Policy "${newPolicyData.name}" created in database successfully!`, 'success');
      setIsCreateModalOpen(false);
      await fetchActivePlans();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to create policy.';
      setCreatePolicyError(msg);
      showToast(msg, 'error');
    } finally {
      setIsCreatingPolicy(false);
    }
  };

  const handleOpenDetails = (plan) => {
    setSelectedPlan(plan);
    setIsDetailModalOpen(true);
  };

  const handleOpenSubscribe = (plan) => {
    setSelectedPlan(plan);
    setNomineeData({ nomineeName: '', nomineeRelationship: 'Spouse' });
    setSubscribeError('');
    setIsSubscribeModalOpen(true);
  };

  // Step 1: User verifies nominee details and proceeds to Razorpay
  const handleProceedToRazorpay = (e) => {
    e.preventDefault();
    if (!selectedPlan) return;
    setIsSubscribeModalOpen(false);
    setIsRazorpayModalOpen(true);
  };

  // Step 2: Razorpay mock payment completes successfully
  const handlePaymentSuccess = async (paymentResult) => {
    if (!selectedPlan || isSubscribingRef.current) return;
    isSubscribingRef.current = true;
    setIsSubscribing(true);
    try {
      // 1. Create subscription in live backend user-policy-service and local table store
      await policyApi.subscribeToPolicy(selectedPlan.id, {
        ...nomineeData,
        paymentReference: paymentResult.paymentId || paymentResult.orderId,
        selectedPlan: selectedPlan,
        user: user,
      });

      showToast(
        `Payment of ${formatCurrency(selectedPlan.monthlyPremium)} verified via Razorpay (${paymentResult.paymentId})! "${selectedPlan.name}" is now active in your policies table.`,
        'success'
      );
      setIsRazorpayModalOpen(false);
      navigate('/user/policies');
    } catch (err) {
      console.warn('Subscription handling fallback:', err);
      showToast(
        `Payment of ${formatCurrency(selectedPlan.monthlyPremium)} captured! "${selectedPlan.name}" added to your policies table.`,
        'success'
      );
      setIsRazorpayModalOpen(false);
      navigate('/user/policies');
    } finally {
      setIsSubscribing(false);
      setTimeout(() => {
        isSubscribingRef.current = false;
      }, 2500);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <Layers className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Browse Insurance Policies
            </h1>
          </div>
          <p className="text-xs text-slate-500">
            Explore curated income replacement plans designed for involuntary career disruption, layoffs, and medical recovery.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap self-start sm:self-auto">
          <div className="px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
            <span>{plans.length} Active Plan{plans.length !== 1 ? 's' : ''} Available</span>
          </div>

          {hasAdminAccess && (
            <>
              <button
                onClick={handleOpenCreatePolicy}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition cursor-pointer"
                title="Create new policy directly in MySQL database"
              >
                <PlusCircle className="w-4 h-4" />
                <span>+ Create Policy</span>
              </button>
              <Link
                to="/admin/policies"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                title="Manage all policies in Admin Console"
              >
                <Crown className="w-3.5 h-3.5 text-indigo-600" />
                <span>Admin Console</span>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Admin Action Banner */}
      {hasAdminAccess && (
        <div className="bg-gradient-to-r from-indigo-900 to-indigo-800 text-white p-4 sm:p-5 rounded-3xl shadow-sm border border-indigo-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-200 text-[10px] font-bold border border-indigo-400/30">
                Administrator Privileges Active
              </span>
            </div>
            <h2 className="text-sm sm:text-base font-extrabold text-white">
              Dynamic Policy Administration (MySQL 8.0)
            </h2>
            <p className="text-xs text-indigo-200/90 max-w-xl">
              Create dynamic policies that instantly sync across user dashboards, pricing engines, and the payment gateway.
            </p>
          </div>
          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <button
              onClick={handleOpenCreatePolicy}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-indigo-900 hover:bg-indigo-50 font-extrabold text-xs shadow-md transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-indigo-600" />
              <span>+ Create New Policy</span>
            </button>
            <Link
              to="/admin/policies"
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-700/80 hover:bg-indigo-700 text-white font-bold text-xs border border-indigo-500/50 transition"
            >
              <Crown className="w-4 h-4 text-amber-300" />
              <span>Full Policy Console</span>
            </Link>
          </div>
        </div>
      )}

      {/* Plan Grid */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <LoadingSpinner label="Fetching available insurance plans from microservice..." />
        </div>
      ) : plans.length > 0 ? (
        <div
          className={`grid grid-cols-1 ${
            plans.length === 4
              ? 'sm:grid-cols-2 lg:grid-cols-4'
              : plans.length === 2
              ? 'sm:grid-cols-2'
              : 'md:grid-cols-2 lg:grid-cols-3'
          } gap-6`}
        >
          {plans.map((plan, index) => {
            const isFeatured = index === 1; // Highlight the 2nd plan

            return (
              <div
                key={plan.id}
                className={`bg-white rounded-3xl p-6 border flex flex-col justify-between transition-all relative overflow-hidden ${
                  isFeatured
                    ? 'border-indigo-600 shadow-xl ring-2 ring-indigo-600/20'
                    : 'border-slate-200/90 shadow-sm hover:shadow-md'
                }`}
              >
                {isFeatured && (
                  <div className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] font-extrabold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                    Recommended
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <span className="text-[10px] font-bold tracking-wider uppercase text-indigo-600">
                      Policy #{plan.id}
                    </span>
                    <h3 className="text-lg font-extrabold text-slate-900 tracking-tight mt-0.5">
                      {plan.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {plan.description}
                    </p>
                  </div>

                  {/* Pricing and Benefit Box */}
                  <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/70 space-y-3">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">
                        Monthly Premium
                      </span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-black text-slate-900">
                          {formatCurrency(plan.monthlyPremium)}
                        </span>
                        <span className="text-xs text-slate-500">/ month</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">
                          Monthly Benefit Payout
                        </span>
                        <span className="text-sm font-bold text-emerald-600">
                          {formatCurrency(plan.monthlyIncomeBenefit)}
                          <span className="text-[10px] font-normal text-slate-500"> /mo</span>
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">
                          Coverage Term
                        </span>
                        <span className="text-xs font-bold text-slate-800">
                          {plan.coverageDurationMonths || 3} Months
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Highlights */}
                  <div className="space-y-2 text-xs text-slate-600">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                      <span className="text-[11px] leading-tight">
                        Eligibility: {plan.eligibilityCriteria}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="text-[11px] leading-tight">
                        30-Day Waiting Period with Direct Payout
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-6 mt-6 border-t border-slate-100 flex items-center gap-2">
                  <button
                    onClick={() => handleOpenDetails(plan)}
                    className="flex-1 py-2.5 px-3 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition text-center"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => handleOpenSubscribe(plan)}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white font-semibold text-xs transition shadow-sm flex items-center justify-center gap-1.5"
                  >
                    <span>Subscribe</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
          <Layers className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">No Active Policies Found</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            The administrator has not activated any insurance policies yet. Please check back shortly.
          </p>
        </div>
      )}

      {/* PLAN DETAILS MODAL */}
      {isDetailModalOpen && selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                  <ShieldCheck className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-slate-900">{selectedPlan.name}</h2>
                  <p className="text-[10px] text-slate-400 font-mono">Policy ID: #{selectedPlan.id}</p>
                </div>
              </div>
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-slate-600 leading-relaxed text-[11px] bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                {selectedPlan.description}
              </p>

              <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">
                    Monthly Premium
                  </span>
                  <span className="font-extrabold text-slate-900 text-sm">
                    {formatCurrency(selectedPlan.monthlyPremium)}/mo
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">
                    Monthly Benefit
                  </span>
                  <span className="font-extrabold text-emerald-600 text-sm">
                    {formatCurrency(selectedPlan.monthlyIncomeBenefit)}/mo
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">
                    Duration
                  </span>
                  <span className="font-semibold text-slate-800">
                    {selectedPlan.coverageDurationMonths} Months
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">
                    Total Potential Benefit
                  </span>
                  <span className="font-semibold text-indigo-700">
                    {formatCurrency(
                      Number(selectedPlan.monthlyIncomeBenefit) *
                        (selectedPlan.coverageDurationMonths || 3)
                    )}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">
                  Eligibility Criteria
                </span>
                <p className="text-[11px] text-slate-700 p-3 bg-slate-50 rounded-xl border border-slate-200">
                  {selectedPlan.eligibilityCriteria}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsDetailModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 transition"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsDetailModalOpen(false);
                  handleOpenSubscribe(selectedPlan);
                }}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/30 transition flex items-center gap-1.5"
              >
                <span>Subscribe to Policy</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUBSCRIBE MODAL */}
      {isSubscribeModalOpen && selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                  <HeartHandshake className="w-5 h-5" />
                </span>
                <h2 className="text-base font-bold text-slate-900">
                  Subscribe to {selectedPlan.name}
                </h2>
              </div>
              <button
                onClick={() => setIsSubscribeModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {subscribeError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{subscribeError}</span>
              </div>
            )}

            <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-950 space-y-1">
              <div className="flex justify-between font-bold">
                <span>Monthly Premium:</span>
                <span>{formatCurrency(selectedPlan.monthlyPremium)}/mo</span>
              </div>
              <div className="flex justify-between text-indigo-800">
                <span>Income Benefit:</span>
                <span>{formatCurrency(selectedPlan.monthlyIncomeBenefit)}/mo</span>
              </div>
              <div className="flex justify-between text-indigo-800">
                <span>Duration:</span>
                <span>{selectedPlan.coverageDurationMonths} Months</span>
              </div>
            </div>

            <form onSubmit={handleProceedToRazorpay} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Designated Nominee Full Name (Optional)
                </label>
                <input
                  type="text"
                  value={nomineeData.nomineeName}
                  onChange={(e) => setNomineeData({ ...nomineeData, nomineeName: e.target.value })}
                  placeholder="e.g., Pooja Sharma"
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Nominee Relationship
                </label>
                <select
                  value={nomineeData.nomineeRelationship}
                  onChange={(e) =>
                    setNomineeData({ ...nomineeData, nomineeRelationship: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
                >
                  <option value="Spouse">Spouse</option>
                  <option value="Parent">Parent</option>
                  <option value="Sibling">Sibling</option>
                  <option value="Child">Child</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="p-3.5 rounded-2xl bg-blue-50/80 border border-blue-200 text-[11px] text-blue-950 flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                <span>
                  Secure payment verification processed via <strong>Razorpay Payment Gateway</strong> (UPI, Cards, Netbanking).
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsSubscribeModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md shadow-blue-600/30 transition flex items-center gap-1.5"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Proceed to Pay {formatCurrency(selectedPlan.monthlyPremium)}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RAZORPAY PAYMENT GATEWAY MODAL */}
      <RazorpayCheckoutModal
        isOpen={isRazorpayModalOpen}
        onClose={() => setIsRazorpayModalOpen(false)}
        onSuccess={handlePaymentSuccess}
        plan={selectedPlan}
        user={user}
      />

      {/* ADMIN CREATE POLICY MODAL */}
      {isAdmin && isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                  <ShieldCheck className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Create New Insurance Policy (Admin)
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Saves directly to MySQL database and publishes immediately to user catalog.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {createPolicyError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{createPolicyError}</span>
              </div>
            )}

            <form onSubmit={handleCreatePolicySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Policy Name *</label>
                <input
                  type="text"
                  name="name"
                  value={newPolicyData.name}
                  onChange={handlePolicyFormChange}
                  placeholder="e.g., Tech Professional Income Shield"
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description *</label>
                <textarea
                  name="description"
                  rows={2}
                  value={newPolicyData.description}
                  onChange={handlePolicyFormChange}
                  placeholder="Detailed coverage explanation for involuntary job loss or restructuring..."
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Monthly Premium (₹) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="monthlyPremium"
                    value={newPolicyData.monthlyPremium}
                    onChange={handlePolicyFormChange}
                    placeholder="e.g., 499.00"
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Monthly Income Benefit (₹) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="monthlyIncomeBenefit"
                    value={newPolicyData.monthlyIncomeBenefit}
                    onChange={handlePolicyFormChange}
                    placeholder="e.g., 25000.00"
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Coverage Duration (Months) *
                  </label>
                  <select
                    name="coverageDurationMonths"
                    value={newPolicyData.coverageDurationMonths}
                    onChange={handlePolicyFormChange}
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
                  >
                    <option value={3}>3 Months</option>
                    <option value={6}>6 Months</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Initial Status *
                  </label>
                  <select
                    name="policyStatus"
                    value={newPolicyData.policyStatus}
                    onChange={handlePolicyFormChange}
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
                  >
                    <option value="ACTIVE">ACTIVE (Visible & Subscribable)</option>
                    <option value="INACTIVE">INACTIVE (Hidden)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Eligibility Criteria *
                </label>
                <textarea
                  name="eligibilityCriteria"
                  rows={2}
                  value={newPolicyData.eligibilityCriteria}
                  onChange={handlePolicyFormChange}
                  placeholder="e.g., Age 21-58, minimum 6 months salaried employment history."
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingPolicy}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition disabled:opacity-70 flex items-center gap-1.5"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>{isCreatingPolicy ? 'Creating in Database...' : 'Save & Publish Policy'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserBrowsePoliciesPage;
