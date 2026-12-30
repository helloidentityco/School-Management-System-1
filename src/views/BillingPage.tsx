'use client';

import { useMemo, useState } from 'react';
import {
  Archive,
  Building2,
  Check,
  ClipboardCheck,
  CreditCard,
  Crown,
  GitBranch,
  Globe,
  Landmark,
  Layers,
  Pencil,
  Plus,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Timer,
  Users,
} from 'lucide-react';
import { CampusSubscriptionCheckout } from '../components/billing/CampusSubscriptionCheckout';
import { PlanEditorModal } from '../components/billing/PlanEditorModal';
import { SuperAdminPaymentAccountsEditor } from '../components/billing/SuperAdminPaymentAccountsEditor';
import { SuperAdminPaymentsPanel } from '../components/billing/SuperAdminPaymentsPanel';
import { useTenant } from '../context/TenantContext';
import {
  PLATFORM_MODULES,
  PlanEditorInput,
  SubscriptionPlan,
  formatNumber,
  formatPKR,
  resolveSchoolPlan,
} from '../lib/types';

export function BillingPage() {
  const {
    activeSchool,
    activeRole,
    hasPermission,
    schools,
    plans,
    tenantPayments,
    createPlan,
    updatePlan,
    togglePlanPopular,
    togglePlanArchived,
    showToast,
  } = useTenant();

  const isSuperAdmin = activeRole === 'SUPER_ADMIN';
  const isSchoolAdmin = activeRole === 'SCHOOL_ADMIN';
  const canManagePlans = isSuperAdmin || hasPermission('subscription_plans');
  const canApprovePayments = isSuperAdmin || hasPermission('payment_approvals');
  const canManageAccounts = isSuperAdmin || hasPermission('payment_accounts');
  const isPlatformBillingAdmin =
    isSuperAdmin || canManagePlans || canApprovePayments || canManageAccounts;

  const firstPermittedTab: 'PLANS' | 'PAYMENT_APPROVALS' | 'PAYMENT_ACCOUNTS' =
    canManagePlans
      ? 'PLANS'
      : canApprovePayments
      ? 'PAYMENT_APPROVALS'
      : 'PAYMENT_ACCOUNTS';

  const [superAdminTab, setSuperAdminTab] = useState<
    'PLANS' | 'PAYMENT_APPROVALS' | 'PAYMENT_ACCOUNTS'
  >(firstPermittedTab);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'ARCHIVED'>('ALL');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [confirmArchiveId, setConfirmArchiveId] = useState<string | null>(null);

  const effectiveTab =
    (superAdminTab === 'PLANS' && canManagePlans) ||
    (superAdminTab === 'PAYMENT_APPROVALS' && canApprovePayments) ||
    (superAdminTab === 'PAYMENT_ACCOUNTS' && canManageAccounts)
      ? superAdminTab
      : firstPermittedTab;

  const pendingPaymentsCount = useMemo(
    () => tenantPayments.filter((p) => p.status === 'Pending').length,
    [tenantPayments]
  );

  // Super Admin KPIs & per-plan campus usage (tenant metadata counts only; zero student/staff rosters)
  const kpis = useMemo(() => {
    const activePlanList = plans.filter((p) => p.isActive);
    const tenantSubscriptions = schools.filter(
      (s) => s.subscriptionStatus === 'active' || s.subscriptionStatus === 'trial'
    ).length;
    const activeTrials = schools.filter((s) => s.subscriptionStatus === 'trial').length;
    const sortedActive = [...activePlanList].sort(
      (a, b) => b.monthlyPrice - a.monthlyPrice
    );
    const highestTier = sortedActive[0] ?? plans[0] ?? null;

    return {
      activePlansCount: activePlanList.length,
      totalPlansCount: plans.length,
      tenantSubscriptions,
      activeTrials,
      highestTier,
    };
  }, [plans, schools]);

  const tenantCountsByPlanId = useMemo(() => {
    const map = new Map<string, number>();
    schools.forEach((s) => {
      if (s.subscriptionStatus === 'trial' && !s.planId) return;
      const matched = resolveSchoolPlan(s, plans);
      if (matched) {
        map.set(matched.id, (map.get(matched.id) ?? 0) + 1);
      }
    });
    return map;
  }, [schools, plans]);

  const filteredPlans = useMemo(() => {
    if (statusFilter === 'ACTIVE') return plans.filter((p) => p.isActive);
    if (statusFilter === 'ARCHIVED') return plans.filter((p) => !p.isActive);
    return plans;
  }, [plans, statusFilter]);

  if (!isPlatformBillingAdmin && !isSchoolAdmin) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#D4D8E8] bg-white p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF2FF] text-[#0023BC]">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-[#000000]">
          Billing Restricted to Campus Administration
        </h2>
        <p className="mt-1.5 text-sm text-[#64748B]">
          Only School / Branch Admins and Platform Super Admin can view or manage
          subscription plans.
        </p>
      </div>
    );
  }

  const handleOpenCreate = () => {
    setEditingPlan(null);
    setEditorOpen(true);
  };

  const handleOpenEdit = (plan: SubscriptionPlan) => {
    setEditingPlan(plan);
    setEditorOpen(true);
  };

  const handleSavePlan = (input: PlanEditorInput, existingPlanId?: string) => {
    if (existingPlanId) {
      updatePlan(existingPlanId, input);
    } else {
      createPlan(input);
    }
    setEditorOpen(false);
    setEditingPlan(null);
  };

  const handleArchiveClick = (plan: SubscriptionPlan) => {
    const inUseCount = tenantCountsByPlanId.get(plan.id) ?? 0;
    if (plan.isActive && inUseCount > 0 && confirmArchiveId !== plan.id) {
      setConfirmArchiveId(plan.id);
      showToast({
        title: `${inUseCount} campus${inUseCount > 1 ? 'es' : ''} currently on "${plan.name}"`,
        description: 'Click "Confirm Archive" again to archive this tier from new signups.',
        variant: 'warning',
      });
      return;
    }
    setConfirmArchiveId(null);
    togglePlanArchived(plan.id);
  };

  if (isPlatformBillingAdmin) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 rounded-2xl border border-[#D4D8E8] bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#EEF2FF] px-3 py-1 text-xs font-semibold text-[#0023BC]">
              <Layers className="h-3.5 w-3.5" />
              Module & License Management · Platform Catalog
            </div>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-[#000000]">
              Editable Subscription Plans & Feature Licensing
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">
              Create, price, customize module entitlements, spotlight, or archive
              subscription tiers persisted across the platform.
            </p>
          </div>
          {canManagePlans && (
            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#B8F00F] px-4 py-2.5 text-sm font-bold text-[#000000] shadow-sm transition hover:bg-[#A6DB09]"
            >
              <Plus className="h-4 w-4" />
              Create New Plan
            </button>
          )}
        </div>

        {/* Platform Billing Section Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4D8E8] bg-white px-5 py-3">
          <div className="inline-flex flex-wrap items-center rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-1">
            {canManagePlans && (
              <button
                type="button"
                onClick={() => setSuperAdminTab('PLANS')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
                  effectiveTab === 'PLANS'
                    ? 'bg-[#0023BC] text-white shadow-sm'
                    : 'text-[#64748B] hover:text-[#000000]'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                Subscription Plans ({plans.length})
              </button>
            )}
            {canApprovePayments && (
              <button
                type="button"
                onClick={() => setSuperAdminTab('PAYMENT_APPROVALS')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
                  effectiveTab === 'PAYMENT_APPROVALS'
                    ? 'bg-[#0023BC] text-white shadow-sm'
                    : 'text-[#64748B] hover:text-[#000000]'
                }`}
              >
                <ClipboardCheck className="h-3.5 w-3.5" />
                <span>Payment Approvals</span>
                <span
                  className={`inline-flex min-w-[18px] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                    pendingPaymentsCount > 0
                      ? effectiveTab === 'PAYMENT_APPROVALS'
                        ? 'bg-[#B8F00F] text-[#000000]'
                        : 'bg-amber-200 text-amber-950'
                      : effectiveTab === 'PAYMENT_APPROVALS'
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {pendingPaymentsCount}
                </span>
              </button>
            )}
            {canManageAccounts && (
              <button
                type="button"
                onClick={() => setSuperAdminTab('PAYMENT_ACCOUNTS')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
                  effectiveTab === 'PAYMENT_ACCOUNTS'
                    ? 'bg-[#0023BC] text-white shadow-sm'
                    : 'text-[#64748B] hover:text-[#000000]'
                }`}
              >
                <Landmark className="h-3.5 w-3.5" />
                Payment Accounts
              </button>
            )}
          </div>
          <p className="text-xs text-[#64748B]">
            {effectiveTab === 'PLANS'
              ? 'Manage PKR plans, pricing, seat limits, and module licenses.'
              : effectiveTab === 'PAYMENT_APPROVALS'
              ? 'Verify transfer receipts, activate campus subscriptions, and audit payment history.'
              : 'Manage Bank Transfer / IBAN, JazzCash, and EasyPaisa receiving account details.'}
          </p>
        </div>

        {effectiveTab === 'PAYMENT_ACCOUNTS' ? (
          <SuperAdminPaymentAccountsEditor />
        ) : effectiveTab === 'PAYMENT_APPROVALS' ? (
          <SuperAdminPaymentsPanel />
        ) : (
          <>

        {/* Top KPI Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-[#D4D8E8] bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Active Plans
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#0023BC]">
                <Layers className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-extrabold tabular-nums text-[#000000]">
              {formatNumber(kpis.activePlansCount)}
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              of {formatNumber(kpis.totalPlansCount)} configured tiers
            </p>
          </div>

          <div className="rounded-2xl border border-[#D4D8E8] bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Tenant Subscriptions
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Building2 className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-extrabold tabular-nums text-[#000000]">
              {formatNumber(kpis.tenantSubscriptions)}
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              Active & trial campuses subscribed
            </p>
          </div>

          <div className="rounded-2xl border border-[#D4D8E8] bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Active 7-Day Trials
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-[#0023BC]">
                <Timer className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-extrabold tabular-nums text-[#000000]">
              {formatNumber(kpis.activeTrials)}
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              In onboarding evaluation window
            </p>
          </div>

          <div className="rounded-2xl border border-[#D4D8E8] bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Highest Tier Plan
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <Crown className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-extrabold tabular-nums text-[#000000]">
              {kpis.highestTier ? formatPKR(kpis.highestTier.monthlyPrice) : formatPKR(0)}
              <span className="text-xs font-medium text-[#64748B]">/mo</span>
            </p>
            <p className="mt-1 truncate text-xs font-semibold text-[#0023BC]">
              {kpis.highestTier?.name ?? '—'}
            </p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4D8E8] bg-white px-5 py-3.5">
          <div className="inline-flex items-center rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-1">
            {(
              [
                { key: 'ALL', label: `All Plans (${plans.length})` },
                {
                  key: 'ACTIVE',
                  label: `Active (${plans.filter((p) => p.isActive).length})`,
                },
                {
                  key: 'ARCHIVED',
                  label: `Archived (${plans.filter((p) => !p.isActive).length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  statusFilter === tab.key
                    ? 'bg-white text-[#000000] shadow-sm'
                    : 'text-[#64748B] hover:text-[#000000]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-[#64748B]">
            Changes immediately sync with Tenant Billing & School Portal Upgrades.
          </p>
        </div>

        {/* Editable Plan Cards */}
        {filteredPlans.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D4D8E8] bg-white p-10 text-center">
            <p className="text-sm font-semibold text-[#000000]">
              No plans match the selected filter
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              Switch to All Plans or click "+ Create New Plan" to configure a new tier.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
            {filteredPlans.map((plan) => {
              const campusUsage = tenantCountsByPlanId.get(plan.id) ?? 0;
              const isConfirmingArchive = confirmArchiveId === plan.id;

              return (
                <div
                  key={plan.id}
                  className={`relative flex flex-col rounded-2xl border bg-white p-6 transition ${
                    !plan.isActive
                      ? 'border-[#D4D8E8] bg-slate-50/70 opacity-85'
                      : plan.recommended
                      ? 'border-[#0023BC] ring-2 ring-[#0023BC]/15 shadow-lg shadow-[#0023BC]/10'
                      : 'border-[#D4D8E8] hover:border-[#0023BC]/50 hover:shadow-sm'
                  }`}
                >
                  {/* Top Badges */}
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          plan.isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {plan.isActive ? (
                          <ShieldCheck className="h-3 w-3" />
                        ) : (
                          <Archive className="h-3 w-3" />
                        )}
                        {plan.isActive ? 'Active' : 'Archived'}
                      </span>
                      {plan.recommended && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#B8F00F] px-2.5 py-0.5 text-[11px] font-bold text-[#000000]">
                          <Crown className="h-3 w-3" />
                          Most Popular
                        </span>
                      )}
                    </div>
                    <span className="rounded-md bg-[#EEF2FF] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0023BC]">
                      {plan.code}
                    </span>
                  </div>

                  {/* Plan Title & Description */}
                  <div>
                    <h3 className="text-lg font-bold text-[#000000]">{plan.name}</h3>
                    <p className="mt-0.5 text-xs font-medium text-[#0023BC]">
                      {plan.audience}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
                      {plan.description}
                    </p>
                  </div>

                  {/* Pricing & Trial */}
                  <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-y border-[#D4D8E8] py-4">
                    <div>
                      <span className="text-2xl font-extrabold tabular-nums text-[#000000]">
                        {formatPKR(plan.monthlyPrice)}
                      </span>
                      <span className="text-xs text-[#64748B]"> / month</span>
                      <p className="mt-0.5 text-[11px] font-medium tabular-nums text-emerald-700">
                        Yearly: {formatPKR(plan.yearlyMonthlyPrice)}/mo (-20%)
                      </p>
                    </div>
                    <div className="text-right text-xs">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#F4F6FC] px-2.5 py-1 font-semibold tabular-nums text-[#000000]">
                        <Sparkles className="h-3 w-3 text-[#0023BC]" />
                        {plan.trialDays}-Day Trial
                      </span>
                      <p className="mt-1 text-[11px] tabular-nums text-[#64748B]">
                        {formatNumber(campusUsage)}{' '}
                        {campusUsage === 1 ? 'campus' : 'campuses'} on tier
                      </p>
                    </div>
                  </div>

                  {/* Quotas & Hierarchy Rule */}
                  <div className="mt-4 space-y-2 rounded-xl bg-[#F4F6FC] p-3.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-[#64748B]">
                        <Users className="h-3.5 w-3.5 text-[#0023BC]" />
                        Students / Staff
                      </span>
                      <span className="font-semibold tabular-nums text-[#000000]">
                        {plan.maxStudentsLabel} · {plan.maxStaffLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-[#64748B]">
                        <GitBranch className="h-3.5 w-3.5 text-[#0023BC]" />
                        Branches
                      </span>
                      <span
                        className={`font-semibold ${
                          plan.multiBranchEnabled ? 'text-emerald-700' : 'text-[#000000]'
                        }`}
                      >
                        {plan.branchAllowanceLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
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

                  {/* Highlights */}
                  <ul className="mt-4 flex-1 space-y-1.5 border-t border-[#D4D8E8] pt-3">
                    {plan.features.slice(0, 4).map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2 text-xs text-[#64748B]"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0023BC]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Card Actions */}
                  <div className="mt-5 space-y-2 border-t border-[#D4D8E8] pt-4">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(plan)}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0023BC] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#001B91]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit Plan & Pricing
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={!plan.isActive}
                        onClick={() => togglePlanPopular(plan.id)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] px-3 py-1.5 text-xs font-semibold text-[#000000] transition hover:border-[#0023BC] hover:bg-[#EEF2FF] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Crown className="h-3.5 w-3.5 text-[#0023BC]" />
                        {plan.recommended ? 'Unmark Popular' : 'Mark Popular'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleArchiveClick(plan)}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                          !plan.isActive
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : isConfirmingArchive
                            ? 'border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100'
                            : 'border-[#D4D8E8] bg-white text-[#64748B] hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800'
                        }`}
                      >
                        {plan.isActive ? (
                          <>
                            <Archive className="h-3.5 w-3.5" />
                            {isConfirmingArchive ? 'Confirm Archive' : 'Archive'}
                          </>
                        ) : (
                          <>
                            <RotateCcw className="h-3.5 w-3.5" />
                            Restore
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
          </>
        )}

        <PlanEditorModal
          open={editorOpen}
          plan={editingPlan}
          onClose={() => {
            setEditorOpen(false);
            setEditingPlan(null);
          }}
          onSave={handleSavePlan}
        />
      </div>
    );
  }

  // SCHOOL_ADMIN Subscription & Billing View
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="rounded-2xl border border-[#D4D8E8] bg-white p-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#EEF2FF] px-3 py-1 text-xs font-semibold text-[#0023BC]">
          <CreditCard className="h-3.5 w-3.5" />
          Campus Subscription & Billing Checkout
        </div>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-[#000000]">
          Subscription & Payment for {activeSchool.name}
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Compare active plans in PKR, transfer via Bank / IBAN, JazzCash, or
          EasyPaisa, and submit your payment proof for Super Admin verification.
        </p>
      </div>

      {/* Read-Only Plan Comparison + Direct Checkout */}
      <CampusSubscriptionCheckout />
    </div>
  );
}
