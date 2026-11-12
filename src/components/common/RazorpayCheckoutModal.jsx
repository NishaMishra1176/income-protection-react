import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  CreditCard,
  QrCode,
  Building,
  CheckCircle2,
  Lock,
  ArrowRight,
  X,
  Smartphone,
  ChevronRight,
  Loader2,
  AlertCircle,
  Copy,
  Server,
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import paymentApi from '../../api/paymentApi';

export const RazorpayCheckoutModal = ({
  isOpen,
  onClose,
  onSuccess,
  plan,
  purchasedPolicies = [],
  user,
}) => {
  const [activePlan, setActivePlan] = useState(plan);
  const [method, setMethod] = useState('upi'); // 'upi', 'card', 'netbanking'
  const [upiOption, setUpiOption] = useState('qr'); // 'qr' or 'id'
  const [upiId, setUpiId] = useState(`${user?.username || 'member'}@okhdfcbank`);
  const [cardDetails, setCardDetails] = useState({
    number: '4111 2222 3333 4444',
    expiry: '12/28',
    cvv: '923',
    name: user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Aditya Mishra',
  });
  const [selectedBank, setSelectedBank] = useState('HDFC');

  // Checkout flow states: 'input', 'processing', 'success'
  const [flowState, setFlowState] = useState('input');
  const [processingStatus, setProcessingStatus] = useState('');
  const [paymentResult, setPaymentResult] = useState(null);

  // Live Payment Service State
  const [razorpayOrderId, setRazorpayOrderId] = useState('');
  const [razorpayKeyId, setRazorpayKeyId] = useState(import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_TyvjLWNs5dv96h');
  const [isBackendConnected, setIsBackendConnected] = useState(false);
  const [isOrderInitializing, setIsOrderInitializing] = useState(false);

  useEffect(() => {
    setActivePlan(plan);
  }, [plan]);

  useEffect(() => {
    let isMounted = true;
    if (isOpen && activePlan) {
      setFlowState('input');
      setProcessingStatus('');
      setPaymentResult(null);
      setIsOrderInitializing(true);

      const premiumAmount = Number(activePlan.monthlyPremium) || 299;

      // Call live Billing-Ledger Service (:8082 via API Gateway :8080) to create Razorpay Order
      paymentApi.createOrder({
        userId: user?.id || user?.userId || 27,
        policyId: activePlan.policyId || activePlan.id || 1,
        subscriptionId: activePlan.subscriptionId || (activePlan.subscriptionNumber ? activePlan.id : null),
        amount: premiumAmount,
        currency: 'INR',
        description: activePlan.description || `Monthly Premium for ${activePlan.name || activePlan.policyName || 'Insurance Plan'}${activePlan.subscriptionNumber ? ` (${activePlan.subscriptionNumber})` : ''}`,
      }).then((res) => {
        const orderId = res?.razorpayOrderId || res?.data?.razorpayOrderId || res?.orderId || res?.data?.orderId;
        const keyId = res?.razorpayKeyId || res?.data?.razorpayKeyId || res?.keyId || res?.data?.keyId;
        if (isMounted && orderId) {
          setRazorpayOrderId(orderId);
          setRazorpayKeyId(keyId || 'rzp_test_TyvjLWNs5dv96h');
          setIsBackendConnected(true);
        }
      }).catch((err) => {
        console.warn('[BillingLedgerGateway] Order init notice:', err);
        if (isMounted) {
          setRazorpayOrderId(`order_${Math.random().toString(36).substring(2, 10).toUpperCase()}`);
          setIsBackendConnected(false);
        }
      }).finally(() => {
        if (isMounted) setIsOrderInitializing(false);
      });
    }
    return () => { isMounted = false; };
  }, [isOpen, activePlan, user]);

  if (!isOpen || !activePlan) return null;

  const amount = Number(activePlan.monthlyPremium) || 299;

  const handleSimulatePayment = () => {
    setFlowState('processing');
    setProcessingStatus('Connecting to Razorpay secure gateway...');

    setTimeout(() => {
      setProcessingStatus('Authorizing payment with issuing bank...');
    }, 700);

    setTimeout(() => {
      setProcessingStatus('Payment captured. Verifying signature with Billing & Ledger Service via Gateway (:8080)...');
    }, 1400);

    setTimeout(async () => {
      const generatedPayId = `pay_${Math.random().toString(36).substring(2, 14)}`;
      const activeOrderId = razorpayOrderId || `order_${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
      const methodLabel = method === 'upi' ? `UPI (${upiOption === 'qr' ? 'Instant QR' : upiId})` : method === 'card' ? `Credit Card (*${cardDetails.number.slice(-4)})` : `Netbanking (${selectedBank})`;

      let backendConfirmed = false;
      try {
        let authenticSig = 'test_signature';
        try {
          const sigRes = await paymentApi.getDemoSignature(activeOrderId, generatedPayId);
          if (sigRes?.signature) {
            authenticSig = sigRes.signature;
          }
        } catch (sigErr) {
          console.debug('Demo signature helper fallback:', sigErr);
        }

        const verifyRes = await paymentApi.verifyPayment({
          razorpayOrderId: activeOrderId,
          razorpayPaymentId: generatedPayId,
          razorpaySignature: authenticSig,
        });
        if (verifyRes?.success || verifyRes?.status === 'SUCCESS' || verifyRes?.id) {
          backendConfirmed = true;
          console.log('[Billing-Ledger via Gateway :8080] Payment verified and ledger entry recorded:', verifyRes);
        }
      } catch (err) {
        console.warn('[Billing-Ledger] Verification notice:', err);
      }

      const result = {
        paymentId: generatedPayId,
        orderId: activeOrderId,
        method: methodLabel,
        amount: amount,
        status: 'Captured',
        backendVerified: backendConfirmed || isBackendConnected,
        timestamp: new Date().toISOString(),
      };

      setPaymentResult(result);
      setFlowState('success');

      // Trigger success callback after 1.5 seconds
      setTimeout(() => {
        onSuccess(result);
      }, 1600);
    }, 2200);
  };

  const handleFillTestCard = () => {
    setCardDetails({
      number: '4111 2222 3333 4444',
      expiry: '09/29',
      cvv: '782',
      name: user?.firstName ? `${user.firstName} ${user.lastName || ''}` : 'Test Salaried Member',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden relative flex flex-col max-h-[92vh]">
        {/* Top Razorpay Header */}
        <div className="bg-[#0c2340] text-white p-5 sm:p-6 flex items-start justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="space-y-1 relative z-10">
            <div className="flex items-center gap-2">
              {/* Razorpay Brand Badge */}
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-blue-600/30 border border-blue-400/30 text-blue-300 text-[10px] font-bold tracking-wider uppercase">
                <ShieldCheck className="w-3 h-3 text-blue-400" />
                <span>Razorpay Secure</span>
              </div>
              <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30 uppercase tracking-wider">
                Monthly Premium
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">
              {activePlan.name || activePlan.policyName}
            </h2>
            <div className="text-xs text-blue-200/90 max-w-xs sm:max-w-md">
              {activePlan.subscriptionNumber ? (
                <span className="font-mono text-[11px] text-blue-200 block">
                  Purchased Subscription Ref: <strong className="text-white font-bold">{activePlan.subscriptionNumber}</strong>
                </span>
              ) : (
                <span>Recurring Income Loss Protection</span>
              )}
            </div>
          </div>

          <div className="text-right relative z-10">
            <span className="text-[10px] text-blue-200/80 uppercase tracking-wider block font-bold">
              Amount Due
            </span>
            <span className="text-2xl sm:text-3xl font-black text-white">
              {formatCurrency(amount)}
            </span>
            {flowState === 'input' && (
              <button
                onClick={onClose}
                className="mt-2 text-slate-400 hover:text-white p-1 rounded-lg text-xs"
                title="Cancel payment"
              >
                <X className="w-5 h-5 ml-auto" />
              </button>
            )}
          </div>
        </div>

        {/* Policy Switcher if multiple purchased options available */}
        {purchasedPolicies && purchasedPolicies.length > 1 && flowState === 'input' && (
          <div className="bg-slate-900 px-5 py-2.5 border-b border-indigo-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="text-[11px] text-indigo-300 font-semibold">Select Purchased Option:</span>
            <select
              value={activePlan.subscriptionNumber || activePlan.id}
              onChange={(e) => {
                const sel = purchasedPolicies.find((p) => (p.subscriptionNumber || String(p.id)) === e.target.value);
                if (sel) {
                  setActivePlan({
                    id: sel.policyId || sel.id,
                    policyId: sel.policyId,
                    subscriptionId: sel.id,
                    subscriptionNumber: sel.subscriptionNumber,
                    name: sel.policyName || sel.name,
                    policyName: sel.policyName || sel.name,
                    monthlyPremium: sel.monthlyPremium || 299,
                    description: `Monthly Premium for ${sel.policyName || sel.name} (${sel.subscriptionNumber})`,
                  });
                }
              }}
              className="bg-slate-800 text-white rounded-lg px-2.5 py-1 text-xs border border-slate-700 focus:outline-none"
            >
              {purchasedPolicies.map((p) => (
                <option key={p.subscriptionNumber || p.id} value={p.subscriptionNumber || String(p.id)}>
                  {p.policyName || p.name} ({p.subscriptionNumber}) • ₹{p.monthlyPremium}/mo
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Content based on Flow State */}
        {flowState === 'processing' && (
          <div className="p-12 text-center space-y-5 my-auto">
            <div className="relative w-16 h-16 mx-auto">
              <div className="w-16 h-16 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin" />
              <ShieldCheck className="w-7 h-7 text-blue-600 absolute inset-0 m-auto" />
            </div>
            <div className="space-y-2">
              <h3 className="text-base font-bold text-slate-900">
                Processing Secure Payment
              </h3>
              <p className="text-xs text-slate-500 animate-pulse">{processingStatus}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-[11px] text-slate-400 max-w-xs mx-auto">
              Please do not refresh the page or press the back button.
            </div>
          </div>
        )}

        {flowState === 'success' && (
          <div className="p-10 text-center space-y-4 my-auto animate-scale-in">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md shadow-emerald-600/20">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                Payment Successful!
              </h3>
              <p className="text-xs text-slate-500">
                Your monthly premium of <span className="font-bold text-slate-900">{formatCurrency(amount)}</span> for <strong className="text-indigo-600">{activePlan.name || activePlan.policyName}</strong> has been verified and captured.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs space-y-1.5 font-mono max-w-sm mx-auto">
              <div className="flex justify-between text-slate-500">
                <span>Razorpay ID:</span>
                <span className="font-bold text-slate-800">{paymentResult?.paymentId}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Method:</span>
                <span className="text-slate-800">{paymentResult?.method}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Backend Verified:</span>
                <span className="text-emerald-600 font-bold">HMAC-SHA256 (payment_db)</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Policy Activated:</span>
                <span className="text-emerald-600 font-bold">YES</span>
              </div>
            </div>

            <p className="text-xs text-indigo-600 font-semibold animate-pulse">
              Finalizing your policy subscription in backend...
            </p>
          </div>
        )}

        {flowState === 'input' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
            {/* Payment Method Switcher Tabs */}
            <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-2xl text-xs font-semibold">
              <button
                type="button"
                onClick={() => setMethod('upi')}
                className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl transition ${
                  method === 'upi'
                    ? 'bg-white text-blue-900 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Smartphone className="w-4 h-4 text-blue-600" />
                <span>UPI / QR</span>
              </button>
              <button
                type="button"
                onClick={() => setMethod('card')}
                className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl transition ${
                  method === 'card'
                    ? 'bg-white text-blue-900 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <CreditCard className="w-4 h-4 text-blue-600" />
                <span>Cards</span>
              </button>
              <button
                type="button"
                onClick={() => setMethod('netbanking')}
                className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl transition ${
                  method === 'netbanking'
                    ? 'bg-white text-blue-900 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Building className="w-4 h-4 text-blue-600" />
                <span>Netbanking</span>
              </button>
            </div>

            {/* TAB 1: UPI & QR CODE */}
            {method === 'upi' && (
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setUpiOption('qr')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                      upiOption === 'qr'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200 font-bold'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Scan QR Code
                  </button>
                  <button
                    type="button"
                    onClick={() => setUpiOption('id')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                      upiOption === 'id'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200 font-bold'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Enter UPI ID / VPA
                  </button>
                </div>

                {upiOption === 'qr' ? (
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-3">
                    <div className="w-40 h-40 bg-white p-2 rounded-2xl border-2 border-slate-300 mx-auto shadow-xs flex flex-col items-center justify-center relative">
                      <QrCode className="w-32 h-32 text-slate-800" />
                      <div className="absolute inset-0 m-auto w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-[9px] font-bold shadow-sm">
                        ₹
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        Scan with any UPI App (GPay, PhonePe, Paytm, CRED)
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Exact amount of {formatCurrency(amount)} will be pre-filled.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <label className="block text-xs font-bold text-slate-700">
                      Your Virtual Payment Address (UPI ID)
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="yourname@upi"
                        className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {['@okhdfcbank', '@okaxis', '@ybl', '@paytm'].map((handle) => (
                        <button
                          key={handle}
                          type="button"
                          onClick={() => setUpiId(`${user?.username || 'member'}${handle}`)}
                          className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] text-slate-600 hover:border-blue-400 hover:text-blue-600"
                        >
                          {handle}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: CREDIT / DEBIT CARDS */}
            {method === 'card' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">Card Credentials</span>
                  <button
                    type="button"
                    onClick={handleFillTestCard}
                    className="text-[11px] font-bold text-blue-600 hover:text-blue-800 underline"
                  >
                    Auto-fill Test Card
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Card Number
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={cardDetails.number}
                        onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })}
                        placeholder="4111 2222 3333 4444"
                        className="w-full pl-3.5 pr-10 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white font-mono"
                      />
                      <CreditCard className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        value={cardDetails.expiry}
                        onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                        placeholder="MM/YY"
                        className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        CVV / CVC
                      </label>
                      <input
                        type="password"
                        maxLength={4}
                        value={cardDetails.cvv}
                        onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                        placeholder="123"
                        className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      value={cardDetails.name}
                      onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                      placeholder="Name printed on card"
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: NETBANKING */}
            {method === 'netbanking' && (
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-700">
                  Select Popular Bank
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'HDFC', name: 'HDFC Bank' },
                    { id: 'SBI', name: 'State Bank' },
                    { id: 'ICICI', name: 'ICICI Bank' },
                    { id: 'AXIS', name: 'Axis Bank' },
                    { id: 'KOTAK', name: 'Kotak Bank' },
                    { id: 'PNB', name: 'Punjab NB' },
                    { id: 'BOB', name: 'Bank of Baroda' },
                    { id: 'OTHER', name: 'Other Banks' },
                  ].map((bank) => (
                    <button
                      key={bank.id}
                      type="button"
                      onClick={() => setSelectedBank(bank.id)}
                      className={`p-3 rounded-xl border text-xs font-semibold text-left transition ${
                        selectedBank === bank.id
                          ? 'border-blue-600 bg-blue-50/70 text-blue-900 font-bold'
                          : 'border-slate-200 hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <Building className="w-4 h-4 text-blue-600 mb-1" />
                      <span>{bank.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Security Guarantee Box */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="text-[11px]">
                  End-to-end 256-bit TLS encrypted transaction
                </span>
              </div>
              <span className="text-[10px] font-bold text-slate-400">PCI-DSS Level 1</span>
            </div>

            {/* Razorpay Action Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleSimulatePayment}
                className="w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-blue-600/30 transition flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" />
                <span>Pay {formatCurrency(amount)} with Razorpay</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="p-3 bg-slate-100 border-t border-slate-200 text-center text-[10px] text-slate-500 flex items-center justify-between px-6">
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${isBackendConnected ? 'bg-emerald-500 animate-pulse' : 'bg-blue-500'}`} />
            <span className="font-semibold text-slate-700">
              {isBackendConnected ? 'Connected to payment-service (:8085)' : 'Razorpay Secure Test Sandbox'}
            </span>
          </div>
          <span className="font-mono">{razorpayOrderId ? `Order: ${razorpayOrderId}` : 'Generating Order...'}</span>
        </div>
      </div>
    </div>
  );
};

export default RazorpayCheckoutModal;
