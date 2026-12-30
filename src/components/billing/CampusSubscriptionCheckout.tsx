'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Crown,
  FileText,
  GitBranch,
  Globe,
  Landmark,
  Lock,
  Paperclip,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  Users,
  Wallet,
  XCircle,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { SuperAdminPaymentsPanel } from './SuperAdminPaymentsPanel';
import { formatFileSize } from '../../lib/pdf-utils';
import {
  MAX_PAYMENT_PROOF_BYTES,
  validatePaymentProofDataUrl,
} from '../../lib/subscription-utils';
import {
  BillingCycle,
  PLATFORM_MODULES,
  SubscriptionPlan,
  TenantPaymentMethod,
  canCreateBranch,
  formatIsoDateReadable,
  formatPKR,
  formatShortDate,
  getEffectiveMonthlyFee,
  getTodayIsoDate,
  resolveSchoolPlan,
} from '../../lib/types';

interface CampusSubscriptionCheckoutProps {
  compact?: boolean;
  onSubmitted?: () => void;
}

type CheckoutPaymentOption = 'Bank Transfer' | 'JazzCash' | 'EasyPaisa' | 'Card / Online';

async function copyTextSafely(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for restricted iframe environments
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function CampusSubscriptionCheckout({
  compact = false,
  onSubmitted,
}: CampusSubscriptionCheckoutProps) {
  const {
    activeSchool,
    parentSchool,
    activePlans,
    plans,
    platformPaymentAccounts,
    tenantPayments,
    submitSubscriptionPayment,
    showToast,
  } = useTenant();

  const checkoutSectionRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const visiblePlans = useMemo(
    () => activePlans.filter((p) => p.isActive),
    [activePlans]
  );

  const currentResolvedPlan = useMemo(
    () => resolveSchoolPlan(activeSchool, plans),
    [activeSchool, plans]
  );

  const defaultSelectedPlanId = useMemo(() => {
    if (
      currentResolvedPlan &&
      visiblePlans.some((p) => p.id === currentResolvedPlan.id)
    ) {
      return currentResolvedPlan.id;
    }
    const popular = visiblePlans.find((p) => p.recommended);
    return popular?.id ?? visiblePlans[0]?.id ?? '';
  }, [currentResolvedPlan, visiblePlans]);

  const [billingCycle, setBillingCycle] = useState<BillingCycle>(
    activeSchool.billingCycle ?? 'yearly'
  );
  const [selectedPlanId, setSelectedPlanId] = useState<string>(defaultSelectedPlanId);

  // Sync selected plan if catalog changes or campus changes
  useEffect(() => {
    if (!visiblePlans.some((p) => p.id === selectedPlanId)) {
      setSelectedPlanId(defaultSelectedPlanId);
    }
  }, [visiblePlans, selectedPlanId, defaultSelectedPlanId]);

  const enabledMethods = useMemo<CheckoutPaymentOption[]>(() => {
    const list: CheckoutPaymentOption[] = [];
    if (platformPaymentAccounts.bank.isEnabled) list.push('Bank Transfer');
    if (platformPaymentAccounts.jazzCash.isEnabled) list.push('JazzCash');
    if (platformPaymentAccounts.easyPaisa.isEnabled) list.push('EasyPaisa');
    list.push('Card / Online');
    return list;
  }, [platformPaymentAccounts]);

  const [paymentMethod, setPaymentMethod] = useState<CheckoutPaymentOption>(
    () => enabledMethods[0] ?? 'Card / Online'
  );

  useEffect(() => {
    if (!enabledMethods.includes(paymentMethod)) {
      setPaymentMethod(enabledMethods[0] ?? 'Card / Online');
    }
  }, [enabledMethods, paymentMethod]);

  const [transactionRef, setTransactionRef] = useState('');
  const [paymentDate, setPaymentDate] = useState<string>(() => getTodayIsoDate());
  const [proofNote, setProofNote] = useState('');
  const [proofFileName, setProofFileName] = useState<string | null>(null);
  const [proofFileSize, setProofFileSize] = useState<number | null>(null);
  const [proofDataUrl, setProofDataUrl] = useState<string | null>(null);
  const [cardHolderName, setCardHolderName] = useState('');
  const [cardLast4, setCardLast4] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [receiptError, setReceiptError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [lastSubmittedRef, setLastSubmittedRef] = useState<string | null>(null);

  const hasValidProof = useMemo(() => {
    if (!proofDataUrl || !proofDataUrl.trim()) return false;
    return validatePaymentProofDataUrl(proofDataUrl).ok;
  }, [proofDataUrl]);
  const isImageProof = Boolean(proofDataUrl && proofDataUrl.startsWith('data:image/'));

  const campusPayments = useMemo(
    () =>
      tenantPayments
        .filter((p) => p.schoolId === activeSchool.id)
        .sort((a, b) => {
          const aKey = a.submittedAt || a.paidDate || '';
          const bKey = b.submittedAt || b.paidDate || '';
          return bKey.localeCompare(aKey);
        }),
    [tenantPayments, activeSchool.id]
  );

  const pendingRequest = useMemo(
    () => campusPayments.find((p) => p.status === 'Pending') ?? null,
    [campusPayments]
  );

  const latestRejectedRequest = useMemo(() => {
    if (pendingRequest) return null;
    const latest = campusPayments[0];
    return latest && latest.status === 'Rejected' ? latest : null;
  }, [campusPayments, pendingRequest]);

  const selectedPlan: SubscriptionPlan | null = useMemo(
    () => visiblePlans.find((p) => p.id === selectedPlanId) ?? visiblePlans[0] ?? null,
    [visiblePlans, selectedPlanId]
  );

  const isMain = canCreateBranch(activeSchool);
  const isTrial = activeSchool.subscriptionStatus === 'trial';
  const isExpired = activeSchool.subscriptionStatus === 'expired';
  const isActive = activeSchool.subscriptionStatus === 'active';
  const currentMonthlyFee = getEffectiveMonthlyFee(activeSchool, plans);

  const isExpiringSoon = useMemo(() => {
    if (!isActive || !activeSchool.subscriptionExpiresAt) return false;
    const expMs = new Date(activeSchool.subscriptionExpiresAt).getTime();
    if (!Number.isFinite(expMs)) return false;
    const diffDays = (expMs - Date.now()) / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= 7;
  }, [isActive, activeSchool.subscriptionExpiresAt]);

  const statusMeta = useMemo(() => {
    if (pendingRequest) {
      return {
        label: 'Pending Verification',
        className: 'border-amber-200 bg-amber-50 text-amber-800',
        icon: Clock,
      };
    }
    if (isExpired) {
      return {
        label: 'Expired',
        className: 'border-rose-200 bg-rose-50 text-rose-700',
        icon: AlertTriangle,
      };
    }
    if (latestRejectedRequest) {
      return {
        label: 'Rejected',
        className: 'border-rose-200 bg-rose-50 text-rose-700',
        icon: XCircle,
      };
    }
    if (isTrial) {
      return {
        label: 'Trial',
        className: 'border-[#C7D2FE] bg-[#EEF2FF] text-[#0023BC]',
        icon: Sparkles,
      };
    }
    if (isExpiringSoon) {
      return {
        label: 'Expiring Soon',
        className: 'border-amber-200 bg-amber-50 text-amber-800',
        icon: Clock,
      };
    }
    return {
      label: 'Active',
      className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
      icon: CheckCircle2,
    };
  }, [pendingRequest, isExpired, latestRejectedRequest, isTrial, isExpiringSoon]);

  const StatusIcon = statusMeta.icon;

  const isCurrentActivePlanCard = (plan: SubscriptionPlan) => {
    if (!isActive) return false;
    return (
      currentResolvedPlan?.id === plan.id ||
      activeSchool.planName.toLowerCase() === plan.name.toLowerCase()
    );
  };

  const payableAmount = useMemo(() => {
    if (!selectedPlan) return 0;
    return billingCycle === 'yearly'
      ? selectedPlan.yearlyMonthlyPrice * 12
      : selectedPlan.monthlyPrice;
  }, [selectedPlan, billingCycle]);

  const yearlySavingsAmount = useMemo(() => {
    if (!selectedPlan) return 0;
    return Math.max(0, selectedPlan.monthlyPrice * 12 - selectedPlan.yearlyMonthlyPrice * 12);
  }, [selectedPlan]);

  const handleSelectPlan = (plan: SubscriptionPlan) => {
    setSelectedPlanId(plan.id);
    setFormError(null);
    window.setTimeout(() => {
      checkoutSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);
  };

  const handleCopy = async (key: string, value: string, label: string) => {
    const ok = await copyTextSafely(value);
    if (ok) {
      setCopiedKey(key);
      showToast({
        title: `${label} copied`,
        description: `${value} copied to clipboard.`,
        variant: 'info',
      });
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    }
  };

  const handleProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormError(null);
    setReceiptError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = new Set([
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/webp',
      'application/pdf',
    ]);
    const lowerName = file.name.toLowerCase();
    const hasAllowedExt =
      lowerName.endsWith('.png') ||
      lowerName.endsWith('.jpg') ||
      lowerName.endsWith('.jpeg') ||
      lowerName.endsWith('.webp') ||
      lowerName.endsWith('.pdf');

    if (!allowedTypes.has(file.type) && !hasAllowedExt) {
      const msg = 'Upload a PNG, JPG, WEBP image or PDF receipt file.';
      setFormError(msg);
      setReceiptError(msg);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size <= 0) {
      const msg = 'The selected file appears to be empty.';
      setFormError(msg);
      setReceiptError(msg);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > MAX_PAYMENT_PROOF_BYTES) {
      const msg = `Proof file exceeds the 1.5 MB limit (${formatFileSize(file.size)} selected).`;
      setFormError(msg);
      setReceiptError(msg);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
      const msg = 'Could not read the selected file. Please try again.';
      setFormError(msg);
      setReceiptError(msg);
    };
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const check = validatePaymentProofDataUrl(dataUrl);
      if (!check.ok) {
        const msg = check.error ?? 'Invalid payment proof format.';
        setFormError(msg);
        setReceiptError(msg);
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
      setProofFileName(file.name.trim());
      setProofFileSize(file.size);
      setProofDataUrl(dataUrl);
      setReceiptError(null);
      setFormError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveProof = (showRequiredError = true) => {
    setProofFileName(null);
    setProofFileSize(null);
    setProofDataUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (showRequiredError) {
      setReceiptError('Please upload your payment receipt before submitting.');
    } else {
      setReceiptError(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setLastSubmittedRef(null);

    if (pendingRequest) {
      setFormError(
        `Request ${pendingRequest.referenceCode || pendingRequest.referenceNo} is already pending review.`
      );
      return;
    }

    if (!selectedPlan) {
      setFormError('Please select an active subscription plan first.');
      return;
    }

    const isCardOnline = paymentMethod === 'Card / Online';
    const sanitizedLast4 = cardLast4.replace(/\D/g, '').slice(-4);

    let effectiveRef = transactionRef.trim();
    if (isCardOnline) {
      if (sanitizedLast4.length !== 4) {
        setFormError('Enter the last 4 digits of the card for demo online checkout.');
        return;
      }
      effectiveRef = `CARD-${sanitizedLast4}-${Date.now().toString().slice(-4)}`;
    } else if (!effectiveRef) {
      setFormError('Transaction Reference ID / TID is required for manual transfers.');
      return;
    }

    if (!paymentDate.trim()) {
      setFormError('Please select the payment date.');
      return;
    }

    if (!proofDataUrl || !proofDataUrl.trim()) {
      const msg = 'Please upload your payment receipt before submitting.';
      setFormError(msg);
      setReceiptError(msg);
      return;
    }

    const proofCheck = validatePaymentProofDataUrl(proofDataUrl);
    if (!proofCheck.ok) {
      const msg = proofCheck.error ?? 'Invalid payment proof file.';
      setFormError(msg);
      setReceiptError(msg);
      return;
    }

    const noteParts = [
      isCardOnline
        ? `Demo online card checkout (masked •••• ${sanitizedLast4}${
            cardHolderName.trim() ? ` · ${cardHolderName.trim()}` : ''
          })`
        : '',
      proofNote.trim(),
    ].filter(Boolean);

    const result = submitSubscriptionPayment({
      schoolId: activeSchool.id,
      planId: selectedPlan.id,
      billingCycle,
      amount: payableAmount,
      method: paymentMethod as TenantPaymentMethod,
      transactionRef: effectiveRef,
      paymentDate: paymentDate.trim(),
      periodLabel: `${selectedPlan.name} · ${
        billingCycle === 'yearly' ? 'Yearly (12 Months)' : 'Monthly'
      }`,
      proofFileName: proofFileName?.trim() || 'payment-receipt',
      proofDataUrl: proofDataUrl.trim(),
      proofNote: noteParts.join(' — ') || undefined,
    });

    if (!result.ok) {
      setFormError(result.error ?? 'Could not submit payment request.');
      return;
    }

    setLastSubmittedRef(result.payment?.referenceCode ?? effectiveRef);
    setTransactionRef('');
    setProofNote('');
    setCardHolderName('');
    setCardLast4('');
    handleRemoveProof(false);
    onSubmitted?.();
  };

  const isManualTransfer = paymentMethod !== 'Card / Online';

  return (
    <div className="space-y-6">
      {/* Active Campus Plan Summary Header */}
      <div className="rounded-2xl border border-[#D4D8E8] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.className}`}
              >
                <StatusIcon className="h-3.5 w-3.5" />
                {statusMeta.label}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-[#64748B]">
                <Building2 className="h-3.5 w-3.5 text-[#0023BC]" />
                {activeSchool.name}{' '}
                {!isMain && parentSchool ? `(Branch of ${parentSchool.name})` : '(Main School)'}
              </span>
            </div>

            <h2 className="mt-2.5 text-xl font-bold tracking-tight text-[#000000]">
              Current Plan: {currentResolvedPlan?.name ?? activeSchool.planName}
            </h2>
            <p className="mt-1 text-xs text-[#64748B]">
              Compare available PKR tiers below, transfer your subscription fee using the
              live platform receiving accounts, and submit your proof for Super Admin
              verification.
            </p>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-3 sm:flex sm:items-center">
            <div className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] px-4 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                Current Rate
              </p>
              <p className="mt-0.5 text-lg font-extrabold tabular-nums text-[#000000]">
                {formatPKR(currentMonthlyFee)}
                <span className="text-xs font-medium text-[#64748B]">/mo</span>
              </p>
            </div>
            <div className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] px-4 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                {isTrial || isExpired ? 'Trial Window' : 'Valid Through'}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-[#000000]">
                <CalendarClock className="h-3.5 w-3.5 text-[#0023BC]" />
                {isActive && activeSchool.subscriptionExpiresAt
                  ? formatShortDate(activeSchool.subscriptionExpiresAt)
                  : formatShortDate(activeSchool.trialEndsAt)}
              </p>
            </div>
          </div>
        </div>

        {/* Pending Verification Banner (Duplicate-Pending Lock) */}
        {pendingRequest && (
          <div
            role="status"
            className="mt-4 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50/90 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <Clock className="h-4 w-4" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-amber-950">
                    Payment Request Awaiting Super Admin Approval
                  </p>
                  <span className="rounded-md border border-amber-300 bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-amber-900">
                    {pendingRequest.referenceCode || pendingRequest.referenceNo}
                  </span>
                </div>
                <p className="mt-1 text-xs text-amber-900/90">
                  Submitted{' '}
                  <strong className="font-semibold tabular-nums">
                    {formatPKR(pendingRequest.amount)}
                  </strong>{' '}
                  via <strong className="font-semibold">{pendingRequest.method}</strong> for{' '}
                  <strong className="font-semibold">
                    {pendingRequest.planName ?? 'Selected Plan'}
                  </strong>
                  {pendingRequest.billingCycle
                    ? ` (${pendingRequest.billingCycle === 'yearly' ? 'Yearly' : 'Monthly'})`
                    : ''}
                  . New submissions are locked until this request is approved or rejected.
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-200">
              <Lock className="h-3 w-3" />
              Pending Review
            </span>
          </div>
        )}

        {/* Latest Rejection Reason Banner */}
        {latestRejectedRequest && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50/90 p-4"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
              <XCircle className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-bold text-rose-950">
                  Previous Submission Rejected — Action Required
                </p>
                <span className="rounded-md border border-rose-200 bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-rose-700">
                  {latestRejectedRequest.referenceCode || latestRejectedRequest.referenceNo}
                </span>
              </div>
              <p className="mt-1 text-xs font-semibold text-rose-900">
                Reason:{' '}
                <span className="font-normal">
                  {latestRejectedRequest.rejectionReason ||
                    'Payment could not be verified. Please double-check your TID and upload a clear receipt.'}
                </span>
              </p>
              <p className="mt-1 text-[11px] text-rose-700">
                Please correct the details below and submit a new payment request.
              </p>
            </div>
          </div>
        )}

        {lastSubmittedRef && !pendingRequest && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>Submission {lastSubmittedRef} received.</span>
          </div>
        )}
      </div>

      {/* STEP 1 — Read-Only Subscription Plan Cards (Matching Super Admin Layout) */}
      <section className="space-y-4">
        <div className="flex flex-col gap-4 rounded-2xl border border-[#D4D8E8] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                {isActive
                  ? `Active Plan: ${currentResolvedPlan?.name ?? activeSchool.planName}`
                  : isTrial
                  ? 'Active Status: 7-Day Free Trial'
                  : 'Subscription Renewal Required'}
              </span>
              <span className="text-xs font-semibold text-[#0023BC]">
                Step 1 of 2 · Choose Plan (Read-Only)
              </span>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              {activeSchool.name} ·{' '}
              {!isMain && parentSchool
                ? `Level 2 Branch of ${parentSchool.name}`
                : 'Level 1 Main School'}
            </p>
          </div>

          {/* Monthly / Yearly Toggle */}
          <div className="inline-flex items-center self-start rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-1">
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                billingCycle === 'monthly'
                  ? 'bg-white text-[#000000] shadow-sm'
                  : 'text-[#64748B] hover:text-[#000000]'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('yearly')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                billingCycle === 'yearly'
                  ? 'bg-white text-[#000000] shadow-sm'
                  : 'text-[#64748B] hover:text-[#000000]'
              }`}
            >
              Yearly
              <span className="rounded-full bg-[#B8F00F] px-1.5 py-0.5 text-[10px] font-bold text-[#000000]">
                Save 20%
              </span>
            </button>
          </div>
        </div>

        {/* Responsive 3-column Plan Grid */}
        {visiblePlans.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D4D8E8] bg-white p-10 text-center">
            <p className="text-sm font-semibold text-[#000000]">
              No active subscription plans are currently published.
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              Contact Platform Super Admin to enable a subscription tier.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {visiblePlans.map((plan) => {
              const displayMonthly =
                billingCycle === 'yearly' ? plan.yearlyMonthlyPrice : plan.monthlyPrice;
              const annualTotal = plan.yearlyMonthlyPrice * 12;
              const isPopular = Boolean(plan.recommended);
              const isSelected = selectedPlan?.id === plan.id;
              const isCurrent = isCurrentActivePlanCard(plan);

              return (
                <div
                  key={plan.id}
                  className={`relative flex flex-col rounded-2xl border bg-white p-6 transition ${
                    isPopular
                      ? 'border-[#0023BC] ring-2 ring-[#0023BC]/15 shadow-lg shadow-[#0023BC]/10'
                      : isSelected
                      ? 'border-[#0023BC] ring-1 ring-[#0023BC]/20 shadow-sm'
                      : 'border-[#D4D8E8] hover:border-[#0023BC]/50 hover:shadow-sm'
                  }`}
                >
                  {isPopular && (
                    <div className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-[#B8F00F] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#000000] shadow-sm">
                      <Crown className="h-3 w-3" />
                      MOST POPULAR
                    </div>
                  )}

                  {/* Top Row: Badges */}
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#0023BC]">
                        {plan.audience}
                      </span>
                      {isCurrent && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          <ShieldCheck className="h-3 w-3" />
                          Active
                        </span>
                      )}
                    </div>
                    <span className="rounded-md bg-[#F4F6FC] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#64748B]">
                      {plan.code}
                    </span>
                  </div>

                  {/* Plan Title & Description */}
                  <div>
                    <h3 className="text-lg font-bold text-[#000000]">{plan.name}</h3>
                    <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[#64748B]">
                      {plan.description}
                    </p>
                  </div>

                  {/* Pricing */}
                  <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-y border-[#D4D8E8] py-4">
                    <div>
                      <span className="text-2xl font-extrabold tabular-nums text-[#000000]">
                        {formatPKR(displayMonthly)}
                      </span>
                      <span className="text-xs font-medium text-[#64748B]">
                        {' '}
                        / campus / month
                      </span>
                      {billingCycle === 'yearly' ? (
                        <p className="mt-0.5 text-[11px] font-medium tabular-nums text-emerald-700">
                          Billed yearly ({formatPKR(annualTotal)}/yr · Save{' '}
                          {formatPKR(
                            Math.max(0, plan.monthlyPrice * 12 - annualTotal)
                          )}
                          )
                        </p>
                      ) : (
                        <p className="mt-0.5 text-[11px] tabular-nums text-[#64748B]">
                          Yearly equivalent: {formatPKR(plan.yearlyMonthlyPrice)}/mo (-20%)
                        </p>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#F4F6FC] px-2.5 py-1 text-[11px] font-semibold tabular-nums text-[#000000]">
                      <Sparkles className="h-3 w-3 text-[#0023BC]" />
                      {plan.trialDays}-Day Trial
                    </span>
                  </div>

                  {/* Capacity Spec Box */}
                  <div className="mt-4 space-y-2 rounded-xl bg-[#F4F6FC] p-3.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[#64748B]">
                        <Users className="h-3.5 w-3.5 text-[#0023BC]" />
                        Students Capacity
                      </span>
                      <span className="font-semibold tabular-nums text-[#000000]">
                        {plan.maxStudentsLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[#64748B]">
                        <Building2 className="h-3.5 w-3.5 text-[#0023BC]" />
                        Staff / HR Seats
                      </span>
                      <span className="font-semibold tabular-nums text-[#000000]">
                        {plan.maxStaffLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[#64748B]">
                        <GitBranch className="h-3.5 w-3.5 text-[#0023BC]" />
                        Branch Hierarchy
                      </span>
                      <span
                        className={`text-right font-semibold ${
                          plan.multiBranchEnabled ? 'text-emerald-700' : 'text-[#000000]'
                        }`}
                      >
                        {plan.multiBranchEnabled ? 'Multi-Branch' : '0 Branches'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[#64748B]">
                        <Globe className="h-3.5 w-3.5 text-[#0023BC]" />
                        Website Access
                      </span>
                      <span
                        className={`font-semibold ${
                          plan.fullWebsiteAccess ? 'text-emerald-700' : 'text-[#64748B]'
                        }`}
                      >
                        {plan.fullWebsiteAccess ? 'Full Website Access' : 'Core Portal'}
                      </span>
                    </div>
                  </div>

                  {/* Included Modules Pills */}
                  {!compact && (
                    <div className="mt-4">
                      <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                        Included Modules ({plan.includedModules.length})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {plan.includedModules.slice(0, 6).map((modId) => {
                          const meta = PLATFORM_MODULES.find((m) => m.id === modId);
                          return (
                            <span
                              key={modId}
                              className="inline-flex items-center gap-1 rounded-md border border-[#D4D8E8] bg-white px-2 py-0.5 text-[11px] font-medium text-[#000000]"
                            >
                              <Check className="h-2.5 w-2.5 text-[#0023BC]" />
                              {meta?.label ?? modId}
                            </span>
                          );
                        })}
                        {plan.includedModules.length > 6 && (
                          <span className="rounded-md bg-[#EEF2FF] px-2 py-0.5 text-[11px] font-semibold text-[#0023BC]">
                            +{plan.includedModules.length - 6} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Features Checklist */}
                  <ul className="mt-4 flex-1 space-y-2 border-t border-[#D4D8E8] pt-3.5">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2 text-xs text-[#000000]"
                      >
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-[#0023BC]">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                        <span className="leading-snug">{feat}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Read-Only Plan Selection CTA */}
                  <div className="mt-5 pt-2">
                    <button
                      type="button"
                      onClick={() => handleSelectPlan(plan)}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                        isSelected
                          ? 'bg-[#0023BC] text-white shadow-sm hover:bg-[#001B91]'
                          : isCurrent
                          ? 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                          : 'border border-[#D4D8E8] bg-[#F4F6FC] text-[#000000] hover:border-[#0023BC] hover:bg-[#EEF2FF]'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" />
                          Selected for Payment
                        </>
                      ) : isCurrent ? (
                        <>
                          <ShieldCheck className="h-4 w-4" />
                          Current Active Plan
                        </>
                      ) : (
                        <>Select {plan.name}</>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* STEP 2 — Payment Method & Proof Submission */}
      {selectedPlan && (
        <section
          ref={checkoutSectionRef}
          className="scroll-mt-24 rounded-2xl border border-[#D4D8E8] bg-white p-5 sm:p-6"
        >
          <div className="flex flex-col gap-3 border-b border-[#D4D8E8] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-xs font-semibold text-[#0023BC]">
                <CreditCard className="h-3.5 w-3.5" />
                Step 2 of 2 · Payment &amp; Proof Submission
              </div>
              <h3 className="mt-2 text-lg font-bold text-[#000000]">
                Pay for {selectedPlan.name} ({billingCycle === 'yearly' ? 'Yearly' : 'Monthly'})
              </h3>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Transfer the exact PKR amount to any enabled platform account below and
                submit your transaction reference for Super Admin verification.
              </p>
            </div>

            <div className="shrink-0 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-4 py-2.5 text-left sm:text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#0023BC]">
                Total Payable (PKR)
              </p>
              <p className="text-xl font-extrabold tabular-nums text-[#000000]">
                {formatPKR(payableAmount)}
              </p>
              {billingCycle === 'yearly' && (
                <p className="text-[11px] font-semibold tabular-nums text-emerald-700">
                  Saves {formatPKR(yearlySavingsAmount)} / year
                </p>
              )}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: Payment Method Selector & Live Account Details */}
            <div className="space-y-4 lg:col-span-6">
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Choose Payment Method
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {enabledMethods.map((method) => {
                    const active = paymentMethod === method;
                    const Icon =
                      method === 'Bank Transfer'
                        ? Landmark
                        : method === 'JazzCash'
                        ? Smartphone
                        : method === 'EasyPaisa'
                        ? Wallet
                        : CreditCard;
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => {
                          setPaymentMethod(method);
                          setFormError(null);
                        }}
                        className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                          active
                            ? 'border-[#0023BC] bg-[#EEF2FF] text-[#0023BC] shadow-xs'
                            : 'border-[#D4D8E8] bg-white text-[#000000] hover:bg-[#F4F6FC]'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{method}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Account Details Box */}
              {paymentMethod === 'Bank Transfer' && platformPaymentAccounts.bank.isEnabled && (
                <div className="space-y-3 rounded-2xl border border-[#D4D8E8] bg-[#F4F6FC] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Landmark className="h-4 w-4 text-[#0023BC]" />
                      <span className="text-xs font-bold text-[#000000]">
                        {platformPaymentAccounts.bank.bankName}
                      </span>
                    </div>
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      Live Account
                    </span>
                  </div>

                  <DetailCopyRow
                    label="Account Title"
                    value={platformPaymentAccounts.bank.accountTitle}
                  />
                  <DetailCopyRow
                    label="Account Number"
                    value={platformPaymentAccounts.bank.accountNumber}
                    mono
                    copyKey="bank-acc"
                    copiedKey={copiedKey}
                    onCopy={(val) => handleCopy('bank-acc', val, 'Account Number')}
                  />
                  <DetailCopyRow
                    label="IBAN"
                    value={platformPaymentAccounts.bank.iban}
                    mono
                    copyKey="bank-iban"
                    copiedKey={copiedKey}
                    onCopy={(val) => handleCopy('bank-iban', val, 'IBAN')}
                  />
                  <DetailCopyRow
                    label="Branch"
                    value={platformPaymentAccounts.bank.branch}
                  />
                </div>
              )}

              {paymentMethod === 'JazzCash' && platformPaymentAccounts.jazzCash.isEnabled && (
                <div className="space-y-3 rounded-2xl border border-rose-200 bg-rose-50/40 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Smartphone className="h-4 w-4 text-rose-700" />
                      <span className="text-xs font-bold text-[#000000]">
                        JazzCash Wallet Transfer
                      </span>
                    </div>
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      Live Account
                    </span>
                  </div>
                  <DetailCopyRow
                    label="Account Title"
                    value={platformPaymentAccounts.jazzCash.accountTitle}
                  />
                  <DetailCopyRow
                    label="Mobile Number"
                    value={platformPaymentAccounts.jazzCash.mobileNumber}
                    mono
                    copyKey="jazzcash-num"
                    copiedKey={copiedKey}
                    onCopy={(val) => handleCopy('jazzcash-num', val, 'JazzCash Number')}
                  />
                  {platformPaymentAccounts.jazzCash.instructions && (
                    <p className="rounded-lg border border-rose-200/70 bg-white px-3 py-2 text-[11px] leading-relaxed text-[#64748B]">
                      {platformPaymentAccounts.jazzCash.instructions}
                    </p>
                  )}
                </div>
              )}

              {paymentMethod === 'EasyPaisa' && platformPaymentAccounts.easyPaisa.isEnabled && (
                <div className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Wallet className="h-4 w-4 text-emerald-700" />
                      <span className="text-xs font-bold text-[#000000]">
                        EasyPaisa Wallet Transfer
                      </span>
                    </div>
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      Live Account
                    </span>
                  </div>
                  <DetailCopyRow
                    label="Account Title"
                    value={platformPaymentAccounts.easyPaisa.accountTitle}
                  />
                  <DetailCopyRow
                    label="Mobile Number"
                    value={platformPaymentAccounts.easyPaisa.mobileNumber}
                    mono
                    copyKey="easypaisa-num"
                    copiedKey={copiedKey}
                    onCopy={(val) => handleCopy('easypaisa-num', val, 'EasyPaisa Number')}
                  />
                  {platformPaymentAccounts.easyPaisa.instructions && (
                    <p className="rounded-lg border border-emerald-200/70 bg-white px-3 py-2 text-[11px] leading-relaxed text-[#64748B]">
                      {platformPaymentAccounts.easyPaisa.instructions}
                    </p>
                  )}
                </div>
              )}

              {paymentMethod === 'Card / Online' && (
                <div className="space-y-2.5 rounded-2xl border border-[#C7D2FE] bg-[#EEF2FF]/60 p-4">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-[#0023BC]" />
                    <span className="text-xs font-bold text-[#000000]">
                      Demo Online Card Checkout
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#64748B]">
                    Only masked last-4 card digits are recorded for verification — never
                    enter full card numbers, CVV, or PIN. Submissions still enter the Super
                    Admin approval queue.
                  </p>
                </div>
              )}
            </div>

            {/* Right: Proof Upload & Submission Form */}
            <form onSubmit={handleSubmit} className="space-y-4 lg:col-span-6">
              {pendingRequest && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                  <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                  <span>
                    Form locked while request{' '}
                    <strong className="font-mono">
                      {pendingRequest.referenceCode || pendingRequest.referenceNo}
                    </strong>{' '}
                    is awaiting Super Admin review.
                  </span>
                </div>
              )}

              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                  <span>{formError}</span>
                </div>
              )}

              <fieldset disabled={Boolean(pendingRequest)} className="space-y-4 disabled:opacity-65">
                {isManualTransfer ? (
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#000000]">
                        Transaction Reference ID / TID *
                      </label>
                      <input
                        type="text"
                        required
                        value={transactionRef}
                        onChange={(e) => setTransactionRef(e.target.value)}
                        placeholder="e.g. MEZN-9284102 or TID"
                        className="w-full min-h-[40px] rounded-xl border border-[#D4D8E8] bg-white px-3.5 py-2 font-mono text-sm text-[#000000] outline-none transition focus:border-[#0023BC] focus:ring-2 focus:ring-[#0023BC]/15"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#000000]">
                        Payment Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={paymentDate}
                        onChange={(e) => setPaymentDate(e.target.value)}
                        className="w-full min-h-[40px] rounded-xl border border-[#D4D8E8] bg-white px-3.5 py-2 text-sm text-[#000000] outline-none transition focus:border-[#0023BC] focus:ring-2 focus:ring-[#0023BC]/15"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                    <div className="sm:col-span-1">
                      <label className="mb-1 block text-xs font-semibold text-[#000000]">
                        Card Last 4 Digits *
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        required
                        value={cardLast4}
                        onChange={(e) =>
                          setCardLast4(e.target.value.replace(/\D/g, '').slice(0, 4))
                        }
                        placeholder="4242"
                        className="w-full min-h-[40px] rounded-xl border border-[#D4D8E8] bg-white px-3.5 py-2 font-mono text-sm text-[#000000] outline-none transition focus:border-[#0023BC] focus:ring-2 focus:ring-[#0023BC]/15"
                      />
                    </div>
                    <div className="sm:col-span-1">
                      <label className="mb-1 block text-xs font-semibold text-[#000000]">
                        Cardholder Name
                      </label>
                      <input
                        type="text"
                        value={cardHolderName}
                        onChange={(e) => setCardHolderName(e.target.value)}
                        placeholder="Optional name"
                        className="w-full min-h-[40px] rounded-xl border border-[#D4D8E8] bg-white px-3.5 py-2 text-sm text-[#000000] outline-none transition focus:border-[#0023BC] focus:ring-2 focus:ring-[#0023BC]/15"
                      />
                    </div>
                    <div className="sm:col-span-1">
                      <label className="mb-1 block text-xs font-semibold text-[#000000]">
                        Payment Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={paymentDate}
                        onChange={(e) => setPaymentDate(e.target.value)}
                        className="w-full min-h-[40px] rounded-xl border border-[#D4D8E8] bg-white px-3.5 py-2 text-sm text-[#000000] outline-none transition focus:border-[#0023BC] focus:ring-2 focus:ring-[#0023BC]/15"
                      />
                    </div>
                  </div>
                )}

                {/* Strictly Required Payment Receipt Upload (All Payment Methods) */}
                <div>
                  <label className="mb-1 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#000000]">
                    <span>Payment Receipt Upload</span>
                    <span className="text-rose-600">* Required</span>
                    <span className="font-normal text-[#64748B]">
                      (PNG, JPG, WEBP, PDF · Max 1.5 MB)
                    </span>
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    aria-required="true"
                    accept=".png,.jpg,.jpeg,.webp,.pdf,image/png,image/jpeg,image/webp,application/pdf"
                    onChange={handleProofUpload}
                    className="hidden"
                  />
                  {proofFileName && proofDataUrl ? (
                    <div className="flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-center gap-3">
                        {isImageProof ? (
                          <img
                            src={proofDataUrl}
                            alt={`Preview of ${proofFileName}`}
                            className="h-12 w-12 shrink-0 rounded-lg border border-emerald-200 bg-white object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-white text-emerald-700">
                            <FileText className="h-5 w-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 truncate text-xs font-semibold text-[#000000]">
                            <Paperclip className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                            <span className="truncate">{proofFileName}</span>
                          </p>
                          <p className="text-[11px] tabular-nums text-[#64748B]">
                            {proofFileSize ? formatFileSize(proofFileSize) : 'Attached'} · Verified &amp; Ready
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-semibold text-[#0023BC] transition hover:bg-[#EEF2FF]"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          Replace
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveProof(true)}
                          className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#C7D2FE] bg-[#F4F6FC] px-4 py-3 text-xs font-semibold text-[#0023BC] transition hover:border-[#0023BC] hover:bg-[#EEF2FF]"
                      >
                        <Upload className="h-4 w-4 shrink-0" />
                        <span>Upload Payment Receipt / Screenshot *</span>
                      </button>
                      <p
                        role="alert"
                        className={`mt-1.5 flex items-center gap-1.5 text-xs font-medium ${
                          receiptError ? 'text-rose-600' : 'text-amber-700'
                        }`}
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          {receiptError || 'Please upload your payment receipt before submitting.'}
                        </span>
                      </p>
                    </>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#000000]">
                    Receipt / Proof Note (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={proofNote}
                    onChange={(e) => setProofNote(e.target.value)}
                    placeholder="Sender name, bank branch, or extra verification notes..."
                    className="w-full rounded-xl border border-[#D4D8E8] bg-white px-3.5 py-2 text-xs leading-relaxed text-[#000000] outline-none transition focus:border-[#0023BC] focus:ring-2 focus:ring-[#0023BC]/15"
                  />
                </div>

                <button
                  type="submit"
                  disabled={Boolean(pendingRequest) || !hasValidProof}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#B8F00F] px-4 py-3 text-sm font-bold text-[#000000] shadow-sm transition hover:bg-[#A6DB09] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send className="h-4 w-4 shrink-0" />
                  <span>
                    Submit {formatPKR(payableAmount)} for Verification
                  </span>
                </button>
              </fieldset>
            </form>
          </div>
        </section>
      )}

      {/* Read-Only Subscription Payment History (Scoped to Active Campus) */}
      {!compact && <SuperAdminPaymentsPanel mode="history" />}
    </div>
  );
}

interface DetailCopyRowProps {
  label: string;
  value: string;
  mono?: boolean;
  copyKey?: string;
  copiedKey?: string | null;
  onCopy?: (value: string) => void;
}

function DetailCopyRow({
  label,
  value,
  mono = false,
  copyKey,
  copiedKey,
  onCopy,
}: DetailCopyRowProps) {
  const isCopied = Boolean(copyKey && copiedKey === copyKey);
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-[#D4D8E8]/80 bg-white px-3 py-2">
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
          {label}
        </p>
        <p
          className={`truncate text-xs font-semibold text-[#000000] ${
            mono ? 'font-mono' : ''
          }`}
        >
          {value}
        </p>
      </div>
      {copyKey && onCopy && (
        <button
          type="button"
          onClick={() => onCopy(value)}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] px-2.5 py-1 text-[11px] font-semibold text-[#0023BC] transition hover:border-[#0023BC] hover:bg-[#EEF2FF]"
        >
          {isCopied ? (
            <>
              <Check className="h-3 w-3 text-emerald-600" />
              <span className="text-emerald-700">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              Copy
            </>
          )}
        </button>
      )}
    </div>
  );
}
