import React, { useEffect, useState } from 'react';
import MockAdBanner from '../components/MockAdBanner';

const PLAN_CATALOG = [
  {
    key: 'FREE',
    name: 'Free',
    tagline: 'For new practitioners getting started',
    monthlyPrice: 0,
    yearlyPrice: 0,
    monthlyLimit: 10,
    unlimited: false,
    popular: false,
    features: [
      'Basic doctor profile',
      'Up to 10 appointments / month',
      'Basic dashboard overview',
      'Standard directory listing',
    ],
  },
  {
    key: 'PRO',
    name: 'Professional',
    tagline: 'Best for growing clinics & active doctors',
    monthlyPrice: 499,
    yearlyPrice: 4790,
    monthlyLimit: 50,
    unlimited: false,
    popular: true,
    features: [
      'Up to 50 appointments / month',
      'Patient & booking management',
      'Advanced practice analytics',
      'AI recommendation eligibility',
      'Priority support',
    ],
  },
  {
    key: 'PREMIUM',
    name: 'Premium',
    tagline: 'Full capacity with featured visibility',
    monthlyPrice: 999,
    yearlyPrice: 9590,
    monthlyLimit: null,
    unlimited: true,
    popular: false,
    features: [
      'Everything in Professional',
      'Unlimited monthly appointments',
      'Featured doctor profile placement',
      'Additional AI triage insights',
      'Dedicated premium support',
    ],
  },
];

const COMPARISON_ROWS = [
  { label: 'Monthly appointments', free: '10 / mo', pro: '50 / mo', premium: 'Unlimited' },
  { label: 'Doctor profile & directory', free: 'Basic', pro: 'Enhanced', premium: 'Featured' },
  { label: 'Appointment management', free: '✓', pro: '✓', premium: '✓' },
  { label: 'Practice analytics', free: 'Basic', pro: 'Advanced', premium: 'Advanced+' },
  { label: 'AI recommendation visibility', free: 'Standard', pro: 'Priority', premium: 'Featured' },
  { label: 'Support level', free: 'Standard', pro: 'Priority', premium: '24/7 Premium' },
];

function DoctorSubscription() {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const doctorKey = user?.id || user?.email || 'default';
  const billingStorageKey = `doctor_billing_${doctorKey}`;
  const subStorageKey = `doctor_subscription_${doctorKey}`;
  const paymentStorageKey = `doctor_payment_method_${doctorKey}`;

  const [billingCycle, setBillingCycle] = useState('MONTHLY');
  const [current, setCurrent] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(subStorageKey) || 'null');
      if (saved) return saved;
    } catch {
      // ignore
    }
    return {
      plan: 'FREE',
      active: true,
      expiryDate: null,
      monthlyLimit: 10,
      unlimited: false,
      monthlyUsed: 0,
      billingCycle: 'MONTHLY',
    };
  });

  const [billingHistory, setBillingHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(billingStorageKey) || '[]');
    } catch {
      return [];
    }
  });

  const [savedPaymentMethod, setSavedPaymentMethod] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(paymentStorageKey) || 'null') || {
        type: 'CARD',
        label: 'Visa •••• 4242 (Demo)',
        detail: 'Expires 12/28',
      };
    } catch {
      return { type: 'CARD', label: 'Visa •••• 4242 (Demo)', detail: 'Expires 12/28' };
    }
  });

  const [loading, setLoading] = useState(true);
  const [syncWarning, setSyncWarning] = useState('');
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Demo Checkout Modal state
  const [checkoutPlan, setCheckoutPlan] = useState(null);
  const [paymentTab, setPaymentTab] = useState('CARD');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('123');
  const [cardName, setCardName] = useState(user?.name || 'Dr. Practitioner');
  const [upiId, setUpiId] = useState('doctor@okaxis');
  const [bankName, setBankName] = useState('HDFC Bank (Demo)');
  const [processingPayment, setProcessingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(null);
  const [checkoutError, setCheckoutError] = useState('');

  // Confirm downgrade to FREE modal
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [downgrading, setDowngrading] = useState(false);

  const loadSubscriptionData = async () => {
    const token = localStorage.getItem('token');
    setLoading(true);
    setSyncWarning('');

    try {
      if (!token) {
        setLoading(false);
        return;
      }

      const meRes = await fetch(`${API_BASE_URL}/api/subscriptions/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (meRes.ok) {
        const data = await meRes.json();
        const merged = {
          ...data,
          billingCycle: current?.billingCycle || 'MONTHLY',
        };
        setCurrent(merged);
        localStorage.setItem(subStorageKey, JSON.stringify(merged));
      } else if (meRes.status === 401 || meRes.status === 403) {
        // Keep the authenticated doctor on the page instead of redirecting to /login
        setSyncWarning('Showing local subscription preview. Re-login if your backend session expired.');
      }
    } catch {
      setSyncWarning('Backend subscription service unreachable. Showing saved subscription preview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubscriptionData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getPriceForCycle = (planObj) => {
    return billingCycle === 'YEARLY' ? planObj.yearlyPrice : planObj.monthlyPrice;
  };

  const openCheckout = (planObj) => {
    setFeedback({ type: '', message: '' });
    setCheckoutError('');
    setPaymentSuccess(null);
    if (planObj.key === 'FREE') {
      setConfirmCancelOpen(true);
      return;
    }
    setCheckoutPlan(planObj);
  };

  const validateDemoPayment = () => {
    if (paymentTab === 'CARD') {
      const digits = cardNumber.replace(/\s+/g, '');
      if (digits.length < 12 || !cardExpiry.trim() || cardCvv.trim().length < 3 || !cardName.trim()) {
        return 'Please enter valid demo card details.';
      }
    } else if (paymentTab === 'UPI') {
      if (!upiId.includes('@')) {
        return 'Please enter a valid demo UPI ID (e.g. doctor@okaxis).';
      }
    }
    return '';
  };

  const persistSubscriptionUpdate = async (planKey, cycle, paymentSummary, amountPaid) => {
    const token = localStorage.getItem('token');
    let updatedFromServer = null;

    if (token) {
      try {
        const res = await fetch(`${API_BASE_URL}/api/subscriptions/activate`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ plan: planKey }),
        });
        if (res.ok) {
          updatedFromServer = await res.json();
        }
      } catch {
        // Fallback to local update if offline
      }
    }

    const planCatalogItem = PLAN_CATALOG.find((p) => p.key === planKey) || PLAN_CATALOG[0];
    const nextExpiry =
      planKey === 'FREE'
        ? null
        : new Date(Date.now() + (cycle === 'YEARLY' ? 365 : 30) * 86400000)
            .toISOString()
            .slice(0, 10);

    const nextSub = {
      plan: updatedFromServer?.plan || planKey,
      active: true,
      expiryDate: updatedFromServer?.expiryDate || nextExpiry,
      monthlyLimit: updatedFromServer?.monthlyLimit ?? planCatalogItem.monthlyLimit,
      unlimited: updatedFromServer?.unlimited ?? planCatalogItem.unlimited,
      monthlyUsed: updatedFromServer?.monthlyUsed ?? current.monthlyUsed ?? 0,
      billingCycle: cycle,
    };

    setCurrent(nextSub);
    localStorage.setItem(subStorageKey, JSON.stringify(nextSub));

    const txId = `TXN_DEMO_${Date.now().toString(36).toUpperCase()}`;
    if (amountPaid > 0) {
      const invoice = {
        id: txId,
        date: new Date().toISOString().slice(0, 10),
        plan: planCatalogItem.name,
        cycle: cycle === 'YEARLY' ? 'Yearly' : 'Monthly',
        amount: amountPaid,
        method: paymentSummary.label,
        status: 'Paid (Demo)',
      };
      const updatedHistory = [invoice, ...billingHistory];
      setBillingHistory(updatedHistory);
      localStorage.setItem(billingStorageKey, JSON.stringify(updatedHistory));

      setSavedPaymentMethod(paymentSummary);
      localStorage.setItem(paymentStorageKey, JSON.stringify(paymentSummary));
    }

    return { nextSub, txId };
  };

  const handleDemoPay = async (e) => {
    e.preventDefault();
    if (!checkoutPlan) return;

    const validationError = validateDemoPayment();
    if (validationError) {
      setCheckoutError(validationError);
      return;
    }

    setCheckoutError('');
    setProcessingPayment(true);

    await new Promise((resolve) => setTimeout(resolve, 1100));

    const paymentSummary =
      paymentTab === 'CARD'
        ? {
            type: 'CARD',
            label: `Card •••• ${cardNumber.replace(/\s+/g, '').slice(-4) || '4242'} (Demo)`,
            detail: `Expires ${cardExpiry}`,
          }
        : paymentTab === 'UPI'
          ? { type: 'UPI', label: `UPI (${upiId}) (Demo)`, detail: 'Instant Demo UPI' }
          : { type: 'NETBANKING', label: bankName, detail: 'Demo Net Banking' };

    const amountPaid = getPriceForCycle(checkoutPlan);
    const { txId } = await persistSubscriptionUpdate(checkoutPlan.key, billingCycle, paymentSummary, amountPaid);

    setProcessingPayment(false);
    setPaymentSuccess({
      txId,
      planName: checkoutPlan.name,
      amount: amountPaid,
    });
    setFeedback({
      type: 'success',
      message: `Upgraded to ${checkoutPlan.name} (${billingCycle === 'YEARLY' ? 'Yearly' : 'Monthly'}) • Demo Transaction ${txId}`,
    });
  };

  const handleConfirmDowngrade = async () => {
    setDowngrading(true);
    await persistSubscriptionUpdate('FREE', 'MONTHLY', savedPaymentMethod, 0);
    setDowngrading(false);
    setConfirmCancelOpen(false);
    setFeedback({ type: 'success', message: 'Your subscription has been switched to the Free plan.' });
  };

  const currentPlanMeta = PLAN_CATALOG.find((p) => p.key === current?.plan) || PLAN_CATALOG[0];
  const usagePct =
    current?.unlimited || !current?.monthlyLimit
      ? 15
      : Math.min(100, Math.round(((current?.monthlyUsed || 0) / current.monthlyLimit) * 100));

  return (
    <div className="flex flex-col gap-6 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black text-zinc-900 tracking-tight">Subscription &amp; Billing</h2>
          <p className="text-zinc-500 text-sm">
            Manage your practice plan, monthly appointment capacity, and billing preferences.
          </p>
        </div>
        <span className="self-start sm:self-auto text-xs font-semibold px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
          Demo Billing Mode · No Real Charges
        </span>
      </div>

      {syncWarning && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-800">
          {syncWarning}
        </div>
      )}

      {feedback.message && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Current Subscription Card */}
      <section className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-xs">
        {loading ? (
          <div className="py-4 text-sm text-zinc-500">Loading current subscription...</div>
        ) : (
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="text-xs uppercase font-bold text-zinc-400 tracking-wider">Current Plan</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                  {current?.active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="flex items-baseline gap-3">
                <h3 className="text-2xl font-black text-blue-600">{currentPlanMeta.name}</h3>
                <span className="text-sm text-zinc-500">
                  ({current?.billingCycle === 'YEARLY' ? 'Yearly billing' : 'Monthly billing'})
                </span>
              </div>
              <p className="text-xs text-zinc-500">
                {current?.expiryDate
                  ? `Next renewal / expiry: ${current.expiryDate}`
                  : 'Free tier does not expire'}
              </p>
            </div>

            <div className="flex-1 max-w-md bg-blue-50/60 border border-blue-100 rounded-xl p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-700">
                <span>Monthly Appointments Used</span>
                <span>
                  {current?.monthlyUsed || 0} / {current?.unlimited ? 'Unlimited' : current?.monthlyLimit || 10}
                </span>
              </div>
              <div className="mt-2 h-2 w-full rounded-full bg-blue-100 overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-300"
                  style={{ width: `${usagePct}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {current?.plan !== 'FREE' && (
                <button
                  type="button"
                  onClick={() => setConfirmCancelOpen(true)}
                  className="px-4 py-2 rounded-xl border border-zinc-300 hover:bg-zinc-50 text-xs font-semibold text-zinc-700 cursor-pointer transition-colors"
                >
                  Downgrade to Free
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Billing Cycle Toggle + Plans */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h3 className="text-lg font-bold text-zinc-900">Available Plans</h3>
          <div className="inline-flex items-center bg-white border border-zinc-200 rounded-xl p-1 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setBillingCycle('MONTHLY')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                billingCycle === 'MONTHLY' ? 'bg-blue-600 text-white' : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('YEARLY')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                billingCycle === 'YEARLY' ? 'bg-blue-600 text-white' : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Yearly <span className="ml-1 text-[10px] opacity-90">(Save 20%)</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PLAN_CATALOG.map((planObj) => {
            const isCurrent = current?.plan === planObj.key;
            const price = getPriceForCycle(planObj);
            return (
              <div
                key={planObj.key}
                className={`bg-white rounded-2xl p-6 border flex flex-col justify-between transition-all ${
                  planObj.popular
                    ? 'border-blue-500 ring-2 ring-blue-100 shadow-sm'
                    : 'border-zinc-200 shadow-xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-lg font-bold text-zinc-900">{planObj.name}</h4>
                    {planObj.popular && (
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-600 text-white">
                        Recommended
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">{planObj.tagline}</p>

                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-black text-zinc-900">
                      {price === 0 ? '₹0' : `₹${price}`}
                    </span>
                    <span className="text-xs text-zinc-500">
                      {price === 0 ? '/ forever' : billingCycle === 'YEARLY' ? '/ year' : '/ month'}
                    </span>
                  </div>

                  <ul className="mt-5 flex flex-col gap-2.5 text-xs text-zinc-700">
                    {planObj.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <span className="text-emerald-600 font-bold">✓</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => openCheckout(planObj)}
                  className={`mt-6 w-full py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    isCurrent
                      ? 'bg-zinc-100 text-zinc-500 cursor-default'
                      : planObj.popular
                        ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
                        : 'bg-blue-50 hover:bg-blue-100 text-blue-700 cursor-pointer'
                  }`}
                >
                  {isCurrent ? 'Current Plan' : planObj.key === 'FREE' ? 'Switch to Free' : `Upgrade to ${planObj.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Feature Comparison */}
      <section className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-xs">
        <h3 className="text-base font-bold text-zinc-900 mb-4">Plan Feature Comparison</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 text-zinc-500 uppercase text-xs">
                <th className="py-2.5 pr-4 font-semibold">Feature</th>
                <th className="py-2.5 px-4 font-semibold">Free</th>
                <th className="py-2.5 px-4 font-semibold text-blue-700">Professional</th>
                <th className="py-2.5 pl-4 font-semibold">Premium</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.label}>
                  <td className="py-3 pr-4 font-medium text-zinc-800">{row.label}</td>
                  <td className="py-3 px-4 text-zinc-600">{row.free}</td>
                  <td className="py-3 px-4 font-semibold text-blue-700">{row.pro}</td>
                  <td className="py-3 pl-4 text-zinc-800">{row.premium}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Payment Method & Billing History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-zinc-900">Payment Method</h3>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-zinc-100 text-zinc-600">
                Test Mode
              </span>
            </div>
            <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <p className="text-sm font-semibold text-zinc-900">{savedPaymentMethod.label}</p>
              <p className="text-xs text-zinc-500 mt-1">{savedPaymentMethod.detail}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => openCheckout(PLAN_CATALOG.find((p) => p.key === 'PRO'))}
            className="w-full py-2 rounded-xl border border-zinc-300 hover:bg-zinc-50 text-xs font-semibold text-zinc-700 cursor-pointer"
          >
            Update Demo Payment Method
          </button>
        </section>

        <section className="lg:col-span-2 bg-white border border-zinc-200 rounded-2xl p-6 shadow-xs">
          <h3 className="text-base font-bold text-zinc-900 mb-4">Billing History</h3>
          {billingHistory.length === 0 ? (
            <div className="py-8 text-center text-xs sm:text-sm text-zinc-500 border border-dashed border-zinc-200 rounded-xl">
              No demo transactions yet. Upgrade to a paid plan to see invoices here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 text-zinc-500 uppercase text-xs">
                    <th className="py-2 pr-3 font-semibold">Date</th>
                    <th className="py-2 px-3 font-semibold">Plan</th>
                    <th className="py-2 px-3 font-semibold">Transaction ID</th>
                    <th className="py-2 px-3 font-semibold">Amount</th>
                    <th className="py-2 pl-3 font-semibold text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {billingHistory.map((inv) => (
                    <tr key={inv.id}>
                      <td className="py-2.5 pr-3 font-mono text-xs text-zinc-600">{inv.date}</td>
                      <td className="py-2.5 px-3 font-medium text-zinc-900">
                        {inv.plan} ({inv.cycle})
                      </td>
                      <td className="py-2.5 px-3 font-mono text-xs text-zinc-500">{inv.id}</td>
                      <td className="py-2.5 px-3 font-semibold text-zinc-900">₹{inv.amount}</td>
                      <td className="py-2.5 pl-3 text-right">
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {inv.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Sponsored Mock Ad */}
      <MockAdBanner adKey="conference" variant="compact" />

      {/* Demo Payment Checkout Modal */}
      {checkoutPlan && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-checkout-title"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-zinc-200 w-full max-w-lg overflow-hidden shadow-xl">
            <div className="bg-blue-600 text-white px-6 py-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded bg-white/20">
                  Demo Payment · Test Mode
                </span>
                <h3 id="demo-checkout-title" className="text-lg font-bold mt-1">
                  Subscribe to {checkoutPlan.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close checkout"
                onClick={() => setCheckoutPlan(null)}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {paymentSuccess ? (
              <div className="p-6 text-center flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl font-bold">
                  ✓
                </div>
                <h4 className="text-lg font-bold text-zinc-900">Payment Successful (Demo)</h4>
                <p className="text-sm text-zinc-600">
                  Your <strong>{paymentSuccess.planName}</strong> subscription is now active.
                </p>
                <p className="text-xs font-mono bg-zinc-100 px-3 py-1.5 rounded-lg text-zinc-700">
                  Transaction ID: {paymentSuccess.txId}
                </p>
                <button
                  type="button"
                  onClick={() => setCheckoutPlan(null)}
                  className="mt-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleDemoPay} className="p-6 flex flex-col gap-4 text-sm">
                <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-4 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-zinc-900">{checkoutPlan.name} Plan</p>
                    <p className="text-xs text-zinc-500">
                      {billingCycle === 'YEARLY' ? 'Annual billing' : 'Monthly billing'}
                    </p>
                  </div>
                  <p className="text-xl font-black text-blue-600">₹{getPriceForCycle(checkoutPlan)}</p>
                </div>

                {/* Payment Method Tabs */}
                <div className="flex bg-zinc-100 p-1 rounded-xl text-xs font-semibold">
                  {[
                    { id: 'CARD', label: 'Card' },
                    { id: 'UPI', label: 'UPI' },
                    { id: 'NETBANKING', label: 'Net Banking' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setPaymentTab(tab.id);
                        setCheckoutError('');
                      }}
                      className={`flex-1 py-2 rounded-lg cursor-pointer transition-colors ${
                        paymentTab === tab.id ? 'bg-white text-blue-600 shadow-xs' : 'text-zinc-600'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {paymentTab === 'CARD' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="col-span-2">
                      <label className="block text-xs font-semibold text-zinc-600 mb-1">Cardholder Name</label>
                      <input
                        type="text"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        className="w-full border border-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-semibold text-zinc-600 mb-1">Demo Card Number</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full border border-zinc-300 rounded-lg px-3 py-2 font-mono focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-600 mb-1">Expiry</label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full border border-zinc-300 rounded-lg px-3 py-2 font-mono focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-600 mb-1">CVV</label>
                      <input
                        type="password"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full border border-zinc-300 rounded-lg px-3 py-2 font-mono focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                )}

                {paymentTab === 'UPI' && (
                  <div>
                    <label className="block text-xs font-semibold text-zinc-600 mb-1">Demo UPI ID</label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="doctor@okaxis"
                      className="w-full border border-zinc-300 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                )}

                {paymentTab === 'NETBANKING' && (
                  <div>
                    <label className="block text-xs font-semibold text-zinc-600 mb-1">Select Demo Bank</label>
                    <select
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="w-full border border-zinc-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:border-blue-500"
                    >
                      <option>HDFC Bank (Demo)</option>
                      <option>ICICI Bank (Demo)</option>
                      <option>State Bank of India (Demo)</option>
                      <option>Axis Bank (Demo)</option>
                    </select>
                  </div>
                )}

                {checkoutError && (
                  <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {checkoutError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={processingPayment}
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold cursor-pointer transition-colors"
                >
                  {processingPayment
                    ? 'Processing Demo Payment...'
                    : `Pay ₹${getPriceForCycle(checkoutPlan)} & Subscribe (Demo)`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Confirm Downgrade Modal */}
      {confirmCancelOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-zinc-200 w-full max-w-md p-6 shadow-xl">
            <h3 className="text-lg font-bold text-zinc-900">Switch to Free Plan?</h3>
            <p className="mt-2 text-sm text-zinc-600">
              Your monthly appointment limit will be adjusted to 10 appointments/month. You can upgrade again anytime.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmCancelOpen(false)}
                className="px-4 py-2 rounded-xl border border-zinc-300 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 cursor-pointer"
              >
                Keep Current Plan
              </button>
              <button
                type="button"
                disabled={downgrading}
                onClick={handleConfirmDowngrade}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {downgrading ? 'Updating...' : 'Confirm Switch to Free'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DoctorSubscription;
