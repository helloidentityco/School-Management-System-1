'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  FileText,
  GitBranch,
  Layers,
  PlusCircle,
  Save,
  ShieldAlert,
  Sliders,
  Sparkles,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  ModuleOverrideState,
  PLATFORM_MODULES,
  School,
  SubscriptionStatus,
  TenantPaymentMethod,
  canCreateBranch,
  formatIsoDateReadable,
  formatPKR,
  formatShortDate,
  getEffectiveMonthlyFee,
  getTodayIsoDate,
  getTrialDaysRemaining,
  resolveSchoolPlan,
} from '../../lib/types';

interface TenantManageDrawerProps {
  school: School | null;
  onClose: () => void;
}

type DrawerTab = 'plan' | 'modules' | 'payments';
type ControlStatusOption = 'active' | 'trial' | 'suspended';

const PAYMENT_METHODS: TenantPaymentMethod[] = [
  'Bank Transfer',
  'Cash',
  'Card / Online',
  'Cheque',
];

export function TenantManageDrawer({ school, onClose }: TenantManageDrawerProps) {
  const {
    schools,
    plans,
    tenantPayments,
    updateTenantControls,
    extendSchoolTrial,
    markTrialExpired,
    setTenantModuleOverride,
    recordTenantPayment,
  } = useTenant();

  const [activeTab, setActiveTab] = useState<DrawerTab>('plan');

  // Plan & Trial tab state
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [customFeeInput, setCustomFeeInput] = useState<string>('');
  const [controlStatus, setControlStatus] = useState<ControlStatusOption>('active');
  const [auditNote, setAuditNote] = useState<string>('');

  // Fee Payments tab state
  const [payAmount, setPayAmount] = useState<string>('');
  const [payMethod, setPayMethod] = useState<TenantPaymentMethod>('Bank Transfer');
  const [payRef, setPayRef] = useState<string>('');
  const [payPeriod, setPayPeriod] = useState<string>('Dec 2026 Monthly');
  const [payNotes, setPayNotes] = useState<string>('');

  const liveSchool = useMemo(
    () => (school ? schools.find((s) => s.id === school.id) ?? school : null),
    [school, schools]
  );

  const resolvedPlan = useMemo(
    () => (liveSchool ? resolveSchoolPlan(liveSchool, plans) : undefined),
    [liveSchool, plans]
  );

  const parentMainSchool = useMemo(() => {
    if (!liveSchool || !liveSchool.parentSchoolId) return null;
    return schools.find((s) => s.id === liveSchool.parentSchoolId) ?? null;
  }, [liveSchool, schools]);

  const effectiveMonthlyFee = useMemo(
    () => (liveSchool ? getEffectiveMonthlyFee(liveSchool, plans) : 0),
    [liveSchool, plans]
  );

  useEffect(() => {
    if (!liveSchool) return;
    const matched = resolveSchoolPlan(liveSchool, plans) ?? plans[0];
    setSelectedPlanId(matched?.id ?? '');
    setCustomFeeInput(
      typeof liveSchool.customMonthlyFee === 'number'
        ? String(liveSchool.customMonthlyFee)
        : ''
    );
    const derivedStatus: ControlStatusOption =
      !liveSchool.isActive || liveSchool.subscriptionStatus === 'expired'
        ? 'suspended'
        : liveSchool.subscriptionStatus === 'trial'
        ? 'trial'
        : 'active';
    setControlStatus(derivedStatus);
    setAuditNote(liveSchool.auditNote ?? '');

    const feeEstimate = getEffectiveMonthlyFee(liveSchool, plans) || matched?.monthlyPrice || 35000;
    setPayAmount(String(feeEstimate));
    setPayRef(`TXN-${Date.now().toString().slice(-5)}`);
    setPayNotes('');
  }, [liveSchool?.id]);

  useEffect(() => {
    if (!liveSchool) return;
    const derivedStatus: ControlStatusOption =
      !liveSchool.isActive || liveSchool.subscriptionStatus === 'expired'
        ? 'suspended'
        : liveSchool.subscriptionStatus === 'trial'
        ? 'trial'
        : 'active';
    setControlStatus(derivedStatus);
  }, [liveSchool?.subscriptionStatus, liveSchool?.isActive]);

  useEffect(() => {
    if (!liveSchool) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [liveSchool, onClose]);

  const schoolPayments = useMemo(() => {
    if (!liveSchool) return [];
    return tenantPayments
      .filter((p) => p.schoolId === liveSchool.id)
      .sort((a, b) => b.paidDate.localeCompare(a.paidDate));
  }, [liveSchool, tenantPayments]);

  const overrideSummary = useMemo(() => {
    const overrides = liveSchool?.moduleOverrides ?? {};
    let granted = 0;
    let revoked = 0;
    Object.values(overrides).forEach((val) => {
      if (val === 'enabled') granted += 1;
      if (val === 'disabled') revoked += 1;
    });
    return { granted, revoked };
  }, [liveSchool?.moduleOverrides]);

  if (!liveSchool) return null;

  const isMain = canCreateBranch(liveSchool);
  const daysRemaining = getTrialDaysRemaining(liveSchool.trialEndsAt);
  const selectedPlanObj = plans.find((p) => p.id === selectedPlanId) ?? resolvedPlan;

  const handleSaveControls = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedCustomFee =
      customFeeInput.trim() === ''
        ? null
        : Math.max(0, Math.round(Number(customFeeInput) || 0));

    const nextSubscriptionStatus: SubscriptionStatus =
      controlStatus === 'trial'
        ? 'trial'
        : controlStatus === 'active'
        ? 'active'
        : 'expired';

    updateTenantControls(liveSchool.id, {
      planId: selectedPlanId,
      customMonthlyFee: parsedCustomFee,
      subscriptionStatus: nextSubscriptionStatus,
      isActive: controlStatus !== 'suspended',
      auditNote,
    });
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Math.max(0, Math.round(Number(payAmount) || 0));
    if (numericAmount <= 0) return;

    const created = recordTenantPayment({
      schoolId: liveSchool.id,
      amount: numericAmount,
      method: payMethod,
      referenceNo: payRef,
      periodLabel: payPeriod,
      notes: payNotes,
      paidDate: getTodayIsoDate(),
    });

    if (created) {
      setPayRef(`TXN-${Date.now().toString().slice(-5)}`);
      setPayNotes('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#000000]/45 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="flex h-full w-full max-w-2xl flex-col border-l border-[#D4D8E8] bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="border-b border-[#D4D8E8] bg-[#F4F6FC] px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-sm ${
                  isMain ? 'bg-[#000000]' : 'bg-[#0023BC]'
                }`}
              >
                {isMain ? (
                  <Building2 className="h-5 w-5" />
                ) : (
                  <GitBranch className="h-5 w-5" />
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                      isMain
                        ? 'bg-[#000000] text-white'
                        : 'bg-[#EEF2FF] text-[#0023BC]'
                    }`}
                  >
                    {isMain ? 'Main Organization' : 'Branch Campus'}
                  </span>
                  <span className="rounded-md border border-[#D4D8E8] bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-[#64748B]">
                    {liveSchool.code}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      !liveSchool.isActive || liveSchool.subscriptionStatus === 'expired'
                        ? 'bg-rose-50 text-rose-700'
                        : liveSchool.subscriptionStatus === 'trial'
                        ? 'bg-sky-50 text-[#0023BC]'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {!liveSchool.isActive
                      ? 'Suspended'
                      : liveSchool.subscriptionStatus === 'trial'
                      ? `7-Day Trial (${daysRemaining}d left)`
                      : liveSchool.subscriptionStatus === 'expired'
                      ? 'Expired / Past Due'
                      : 'Active (Paid)'}
                  </span>
                </div>
                <h2 className="mt-1.5 text-lg font-bold text-[#000000]">
                  {liveSchool.name}
                </h2>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  {liveSchool.city}
                  {parentMainSchool ? ` · Branch of ${parentMainSchool.name}` : ' · Level 1 Root Tenant'}
                  {' · '}
                  <strong className="font-semibold tabular-nums text-[#000000]">
                    {formatPKR(effectiveMonthlyFee)}/mo
                  </strong>{' '}
                  current fee
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#64748B] transition hover:bg-white hover:text-[#000000]"
              aria-label="Close tenant drawer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* 3-Tab Switcher */}
          <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-[#D4D8E8] bg-white p-1">
            {(
              [
                { id: 'plan', label: 'Plan & Trial', icon: CalendarClock },
                { id: 'modules', label: 'Module Access', icon: Sliders },
                { id: 'payments', label: 'Fee Payments', icon: FileText },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                    isSelected
                      ? 'bg-[#0023BC] text-white shadow-sm'
                      : 'text-[#64748B] hover:bg-[#F4F6FC] hover:text-[#000000]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Tab Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {activeTab === 'plan' && (
            <div className="space-y-5">
              {/* Trial & Renewal Window Card */}
              <div className="rounded-2xl border border-[#D4D8E8] bg-[#F4F6FC] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#0023BC]">
                      Trial & Renewal Window
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-sm font-bold text-[#000000]">
                      <span>
                        {resolvedPlan?.name ??
                          (/trial/i.test(liveSchool.planName)
                            ? 'No Paid Plan Selected'
                            : liveSchool.planName)}
                      </span>
                      {liveSchool.subscriptionStatus === 'trial' && (
                        <span className="inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-200">
                          7-Day Free Trial · {daysRemaining} day{daysRemaining === 1 ? '' : 's'} left
                        </span>
                      )}
                      {liveSchool.subscriptionStatus === 'expired' && (
                        <span className="inline-flex items-center rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-200">
                          Trial / Billing Window Expired
                        </span>
                      )}
                      {liveSchool.subscriptionStatus === 'active' && (
                        <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                          Active Plan
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      Trial / Period Ends:{' '}
                      <span className="font-semibold text-[#000000]">
                        {formatShortDate(liveSchool.trialEndsAt)}
                      </span>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => extendSchoolTrial(liveSchool.id, 7)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0023BC] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#001B91]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Extend Trial (+7 Days)
                    </button>
                    <button
                      type="button"
                      onClick={() => markTrialExpired(liveSchool.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      Simulate Trial Expired
                    </button>
                  </div>
                </div>
              </div>

              {/* Subscription Controls Form */}
              <form
                onSubmit={handleSaveControls}
                className="space-y-4 rounded-2xl border border-[#D4D8E8] bg-white p-5"
              >
                <div className="flex items-center justify-between border-b border-[#D4D8E8] pb-3">
                  <h3 className="text-sm font-bold text-[#000000]">
                    Subscription & Fee Controls
                  </h3>
                  <span className="text-[11px] font-medium text-[#64748B]">
                    Tenant Account Governance
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#000000]">
                      Assigned Plan
                    </label>
                    <select
                      value={selectedPlanId}
                      onChange={(e) => setSelectedPlanId(e.target.value)}
                      className="w-full rounded-xl border border-[#D4D8E8] bg-white px-3 py-2 text-sm text-[#000000] outline-none focus:border-[#0023BC]"
                    >
                      {plans.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({formatPKR(p.monthlyPrice)}/mo)
                          {!p.isActive ? ' [Archived]' : ''}
                        </option>
                      ))}
                    </select>
                    {selectedPlanObj && (
                      <p className="mt-1 text-[11px] text-[#64748B]">
                        {selectedPlanObj.branchAllowanceLabel} · {selectedPlanObj.maxStudentsLabel}{' '}
                        students
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label className="text-xs font-semibold text-[#000000]">
                        Custom Monthly Fee (PKR)
                      </label>
                      {customFeeInput !== '' && (
                        <button
                          type="button"
                          onClick={() => setCustomFeeInput('')}
                          className="text-[11px] font-semibold text-[#0023BC] hover:underline"
                        >
                          Use Plan Default
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center rounded-l-xl border-r border-[#D4D8E8] bg-[#F4F6FC] px-3 text-xs font-bold text-[#0023BC]">
                        PKR
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={500}
                        value={customFeeInput}
                        onChange={(e) => setCustomFeeInput(e.target.value)}
                        placeholder={
                          selectedPlanObj
                            ? `Default: ${formatPKR(selectedPlanObj.monthlyPrice)}`
                            : 'Plan default'
                        }
                        className="w-full rounded-xl border border-[#D4D8E8] bg-white py-2 pl-14 pr-3 text-sm tabular-nums text-[#000000] outline-none focus:border-[#0023BC]"
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-[#64748B]">
                      Leave blank to inherit assigned tier fee.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#000000]">
                    Subscription Status
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        {
                          value: 'active',
                          label: 'Active (Paid)',
                          activeStyle: 'border-emerald-300 bg-emerald-50 text-emerald-800',
                        },
                        {
                          value: 'trial',
                          label: 'Trial',
                          activeStyle: 'border-[#0023BC] bg-[#EEF2FF] text-[#000000]',
                        },
                        {
                          value: 'suspended',
                          label: 'Suspended',
                          activeStyle: 'border-rose-300 bg-rose-50 text-rose-800',
                        },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setControlStatus(opt.value)}
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                          controlStatus === opt.value
                            ? opt.activeStyle
                            : 'border-[#D4D8E8] bg-white text-[#64748B] hover:bg-[#F4F6FC]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#000000]">
                    Audit Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={auditNote}
                    onChange={(e) => setAuditNote(e.target.value)}
                    placeholder="e.g. Negotiated annual enterprise rate with 3-branch bundle"
                    className="w-full rounded-xl border border-[#D4D8E8] bg-white px-3.5 py-2 text-sm text-[#000000] outline-none focus:border-[#0023BC]"
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#B8F00F] px-4 py-2 text-xs font-bold text-[#000000] shadow-sm transition hover:bg-[#A6DB09]"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save Subscription Controls
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'modules' && (
            <div className="space-y-4">
              {/* Summary Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4D8E8] bg-[#F4F6FC] p-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0023BC]">
                    Per-Tenant Module Overrides
                  </p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]">
                    <span>Baseline Plan:</span>
                    <strong className="font-semibold text-[#000000]">
                      {resolvedPlan?.name ??
                        (/trial/i.test(liveSchool.planName)
                          ? 'No Paid Plan Selected'
                          : liveSchool.planName)}
                    </strong>
                    {liveSchool.subscriptionStatus === 'trial' && (
                      <span className="inline-flex items-center rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-200">
                        7-Day Free Trial
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold tabular-nums">
                  <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-700">
                    +{overrideSummary.granted} Granted
                  </span>
                  <span className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-rose-700">
                    -{overrideSummary.revoked} Revoked
                  </span>
                </div>
              </div>

              {/* Modules List */}
              <div className="divide-y divide-[#D4D8E8] rounded-2xl border border-[#D4D8E8] bg-white">
                {PLATFORM_MODULES.map((mod) => {
                  const override: ModuleOverrideState =
                    liveSchool.moduleOverrides?.[mod.id] ?? 'default';
                  const inPlan = Boolean(
                    mod.alwaysUnlocked || resolvedPlan?.includedModules.includes(mod.id)
                  );
                  const isBranchRuleBlocked = mod.id === 'branches' && !isMain;

                  return (
                    <div
                      key={mod.id}
                      className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-[#000000]">
                            {mod.label}
                          </span>
                          {mod.alwaysUnlocked ? (
                            <span className="rounded-full bg-[#EEF2FF] px-2 py-0.5 text-[10px] font-semibold text-[#0023BC]">
                              Always Unlocked
                            </span>
                          ) : inPlan ? (
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                              In Plan
                            </span>
                          ) : (
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-[#64748B]">
                              Not in Plan
                            </span>
                          )}
                          {override !== 'default' && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                override === 'enabled'
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-rose-600 text-white'
                              }`}
                            >
                              {override === 'enabled' ? 'Overridden (+)' : 'Overridden (-)'}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#64748B]">
                          {isBranchRuleBlocked
                            ? 'Strict 2-level hierarchy: Level 2 Branches cannot create sub-branches.'
                            : mod.description}
                        </p>
                      </div>

                      <div className="inline-flex shrink-0 items-center rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-0.5 text-[11px] font-semibold">
                        {(
                          [
                            { id: 'default', label: 'Plan Default' },
                            { id: 'enabled', label: 'Force Enable' },
                            { id: 'disabled', label: 'Force Disable' },
                          ] as const
                        ).map((btn) => {
                          const active = override === btn.id;
                          return (
                            <button
                              key={btn.id}
                              type="button"
                              disabled={isBranchRuleBlocked && btn.id === 'enabled'}
                              onClick={() =>
                                setTenantModuleOverride(liveSchool.id, mod.id, btn.id)
                              }
                              className={`rounded-lg px-2.5 py-1 transition disabled:cursor-not-allowed disabled:opacity-40 ${
                                active
                                  ? btn.id === 'enabled'
                                    ? 'bg-emerald-600 text-white shadow-xs'
                                    : btn.id === 'disabled'
                                    ? 'bg-rose-600 text-white shadow-xs'
                                    : 'bg-white text-[#000000] shadow-xs'
                                  : 'text-[#64748B] hover:text-[#000000]'
                              }`}
                            >
                              {btn.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'payments' && (
            <div className="space-y-5">
              {/* Record Fee Settlement Form */}
              <form
                onSubmit={handleRecordPayment}
                className="space-y-4 rounded-2xl border border-[#D4D8E8] bg-white p-5"
              >
                <div className="flex items-center justify-between border-b border-[#D4D8E8] pb-3">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-[#0023BC]" />
                    <h3 className="text-sm font-bold text-[#000000]">
                      Record Fee Settlement
                    </h3>
                  </div>
                  <span className="text-[11px] text-[#64748B]">
                    Activates tenant & marks Paid
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#000000]">
                      Amount (PKR) *
                    </label>
                    <div className="relative">
                      <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center rounded-l-xl border-r border-[#D4D8E8] bg-[#F4F6FC] px-3 text-xs font-bold text-[#0023BC]">
                        PKR
                      </span>
                      <input
                        type="number"
                        min={1}
                        required
                        value={payAmount}
                        onChange={(e) => setPayAmount(e.target.value)}
                        className="w-full rounded-xl border border-[#D4D8E8] bg-white py-2 pl-14 pr-3 text-sm tabular-nums text-[#000000] outline-none focus:border-[#0023BC]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#000000]">
                      Payment Method
                    </label>
                    <select
                      value={payMethod}
                      onChange={(e) =>
                        setPayMethod(e.target.value as TenantPaymentMethod)
                      }
                      className="w-full rounded-xl border border-[#D4D8E8] bg-white px-3 py-2 text-sm text-[#000000] outline-none focus:border-[#0023BC]"
                    >
                      {PAYMENT_METHODS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#000000]">
                      Reference #
                    </label>
                    <input
                      type="text"
                      value={payRef}
                      onChange={(e) => setPayRef(e.target.value)}
                      placeholder="e.g. TXN-88421"
                      className="w-full rounded-xl border border-[#D4D8E8] bg-white px-3 py-2 font-mono text-sm text-[#000000] outline-none focus:border-[#0023BC]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#000000]">
                      Billing Period
                    </label>
                    <input
                      type="text"
                      value={payPeriod}
                      onChange={(e) => setPayPeriod(e.target.value)}
                      placeholder="e.g. Dec 2026 Monthly"
                      className="w-full rounded-xl border border-[#D4D8E8] bg-white px-3 py-2 text-sm text-[#000000] outline-none focus:border-[#0023BC]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#000000]">
                    Settlement Notes
                  </label>
                  <input
                    type="text"
                    value={payNotes}
                    onChange={(e) => setPayNotes(e.target.value)}
                    placeholder="Optional bank memo or invoice note"
                    className="w-full rounded-xl border border-[#D4D8E8] bg-white px-3 py-2 text-sm text-[#000000] outline-none focus:border-[#0023BC]"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#B8F00F] px-4 py-2 text-xs font-bold text-[#000000] shadow-sm transition hover:bg-[#A6DB09]"
                  >
                    <PlusCircle className="h-3.5 w-3.5" />
                    Record Payment & Activate
                  </button>
                </div>
              </form>

              {/* Tenant Payment History Table */}
              <div className="overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white">
                <div className="flex items-center justify-between border-b border-[#D4D8E8] bg-[#F4F6FC] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-[#0023BC]" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#000000]">
                      Fee Payment History ({schoolPayments.length})
                    </h4>
                  </div>
                  <span className="text-xs font-semibold tabular-nums text-[#0023BC]">
                    Total:{' '}
                    {formatPKR(
                      schoolPayments.reduce((sum, p) => sum + p.amount, 0)
                    )}
                  </span>
                </div>

                {schoolPayments.length === 0 ? (
                  <div className="p-8 text-center text-xs text-[#64748B]">
                    No fee settlements recorded yet for {liveSchool.name}.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#D4D8E8] text-[#64748B]">
                          <th className="px-4 py-2.5 font-semibold">Paid Date</th>
                          <th className="px-4 py-2.5 font-semibold">Period</th>
                          <th className="px-4 py-2.5 font-semibold">Amount</th>
                          <th className="px-4 py-2.5 font-semibold">Method & Ref</th>
                          <th className="px-4 py-2.5 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#D4D8E8] text-[#000000]">
                        {schoolPayments.map((payment) => (
                          <tr key={payment.id} className="hover:bg-[#F4F6FC]/70">
                            <td className="px-4 py-3 whitespace-nowrap font-medium">
                              {formatIsoDateReadable(payment.paidDate)}
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-semibold">{payment.periodLabel}</p>
                              {payment.notes && (
                                <p className="text-[11px] text-[#64748B]">
                                  {payment.notes}
                                </p>
                              )}
                            </td>
                            <td className="px-4 py-3 font-bold tabular-nums whitespace-nowrap">
                              {formatPKR(payment.amount)}
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-medium">{payment.method}</p>
                              <p className="font-mono text-[10px] text-[#64748B]">
                                {payment.referenceNo}
                              </p>
                            </td>
                            <td className="px-4 py-3">
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                                <CheckCircle2 className="h-3 w-3" />
                                {payment.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
