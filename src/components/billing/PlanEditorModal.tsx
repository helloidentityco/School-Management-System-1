'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  Crown,
  GitBranch,
  Globe,
  Layers,
  Lock,
  Plus,
  Save,
  ShieldCheck,
  Square,
  Users,
  X,
} from 'lucide-react';
import {
  PLATFORM_MODULES,
  PlanEditorInput,
  PlatformModuleGroup,
  PlatformModuleId,
  SubscriptionPlan,
  formatPKR,
  isRestrictedZeroBranchPlan,
} from '../../lib/types';

interface PlanEditorModalProps {
  open: boolean;
  plan: SubscriptionPlan | null;
  onClose: () => void;
  onSave: (input: PlanEditorInput, existingPlanId?: string) => void;
}

const MODULE_GROUPS: PlatformModuleGroup[] = [
  'Academics & Portal',
  'HR & Operations',
  'Governance & Website',
];

function createInitialForm(plan: SubscriptionPlan | null): {
  name: string;
  code: string;
  audience: string;
  description: string;
  monthlyPrice: string;
  trialDays: string;
  isActive: boolean;
  recommended: boolean;
  multiBranchEnabled: boolean;
  fullWebsiteAccess: boolean;
  studentsUnlimited: boolean;
  maxStudents: string;
  staffUnlimited: boolean;
  maxStaff: string;
  branchesUnlimited: boolean;
  maxBranches: string;
  includedModules: PlatformModuleId[];
  featuresText: string;
} {
  if (!plan) {
    return {
      name: '',
      code: '',
      audience: 'For multi-section schools & academies',
      description:
        'Customizable license package with configurable module entitlements and campus limits.',
      monthlyPrice: '25000',
      trialDays: '7',
      isActive: true,
      recommended: false,
      multiBranchEnabled: false,
      fullWebsiteAccess: false,
      studentsUnlimited: false,
      maxStudents: '1000',
      staffUnlimited: false,
      maxStaff: '80',
      branchesUnlimited: false,
      maxBranches: '3',
      includedModules: [
        'students',
        'student-attendance',
        'marks',
        'homework',
        'calendar',
        'hr',
        'employee-attendance',
        'leaves',
      ],
      featuresText: [
        'Complete Student & HR Core',
        'Daily Employee & Student Attendance',
        'Published Exam Marks & Report Cards',
        'Leave Management Workflow',
      ].join('\n'),
    };
  }

  const isLockedZero = isRestrictedZeroBranchPlan(plan);
  return {
    name: plan.name,
    code: plan.code,
    audience: plan.audience,
    description: plan.description,
    monthlyPrice: String(plan.monthlyPrice),
    trialDays: String(plan.trialDays),
    isActive: plan.isActive,
    recommended: Boolean(plan.recommended),
    multiBranchEnabled: isLockedZero ? false : plan.multiBranchEnabled,
    fullWebsiteAccess: plan.fullWebsiteAccess,
    studentsUnlimited: plan.maxStudents === null,
    maxStudents: plan.maxStudents === null ? '1500' : String(plan.maxStudents),
    staffUnlimited: plan.maxStaff === null,
    maxStaff: plan.maxStaff === null ? '100' : String(plan.maxStaff),
    branchesUnlimited: !isLockedZero && plan.multiBranchEnabled && plan.maxBranches === null,
    maxBranches:
      plan.maxBranches === null || plan.maxBranches === 0
        ? '5'
        : String(plan.maxBranches),
    includedModules: isLockedZero
      ? plan.includedModules.filter((id) => id !== 'branches')
      : [...plan.includedModules],
    featuresText: plan.features.join('\n'),
  };
}

export function PlanEditorModal({
  open,
  plan,
  onClose,
  onSave,
}: PlanEditorModalProps) {
  const [form, setForm] = useState(() => createInitialForm(plan));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setForm(createInitialForm(plan));
      setError(null);
    }
  }, [open, plan]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const groupedModules = useMemo(
    () =>
      MODULE_GROUPS.map((group) => ({
        group,
        items: PLATFORM_MODULES.filter((m) => m.group === group),
      })),
    []
  );

  if (!open) return null;

  const isEditing = Boolean(plan);
  const parsedPrice = Math.max(0, Math.round(Number(form.monthlyPrice) || 0));
  const yearlyEstimate = Math.round(parsedPrice * 0.8);

  const isBranchLockedForPlan = isRestrictedZeroBranchPlan({
    id: plan?.id ?? '',
    code: form.code,
    name: form.name,
  });

  const toggleModule = (moduleId: PlatformModuleId) => {
    if (moduleId === 'branches' && isBranchLockedForPlan) return;
    setForm((prev) => {
      const exists = prev.includedModules.includes(moduleId);
      const nextModules = exists
        ? prev.includedModules.filter((id) => id !== moduleId)
        : [...prev.includedModules, moduleId];
      return {
        ...prev,
        includedModules: nextModules,
        multiBranchEnabled:
          moduleId === 'branches' ? !exists : prev.multiBranchEnabled,
        fullWebsiteAccess:
          moduleId === 'website' ? !exists : prev.fullWebsiteAccess,
      };
    });
  };

  const handleToggleMultiBranch = (next: boolean) => {
    if (isBranchLockedForPlan) return;
    setForm((prev) => {
      const withOrWithoutBranches = next
        ? Array.from(new Set<PlatformModuleId>([...prev.includedModules, 'branches']))
        : prev.includedModules.filter((id) => id !== 'branches');
      return {
        ...prev,
        multiBranchEnabled: next,
        includedModules: withOrWithoutBranches,
      };
    });
  };

  const handleToggleFullWebsite = (next: boolean) => {
    setForm((prev) => {
      const allowBranches = !isBranchLockedForPlan && prev.multiBranchEnabled;
      const nextModules: PlatformModuleId[] = next
        ? PLATFORM_MODULES.filter((m) => allowBranches || m.id !== 'branches').map(
            (m) => m.id
          )
        : prev.includedModules.filter(
            (id) => id !== 'website' && (!isBranchLockedForPlan || id !== 'branches')
          );
      return {
        ...prev,
        fullWebsiteAccess: next,
        includedModules: nextModules,
      };
    });
  };

  const handleNameChange = (name: string) => {
    setForm((prev) => ({
      ...prev,
      name,
      code:
        !isEditing && !prev.code
          ? name
              .trim()
              .toUpperCase()
              .replace(/[^A-Z0-9]+/g, '-')
              .replace(/^-|-$/g, '')
          : prev.code,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Plan Name is required.');
      return;
    }
    if (!form.code.trim()) {
      setError('Plan Code is required (e.g. GROWTH-CAMPUS).');
      return;
    }
    if (!form.description.trim()) {
      setError('Plan Description is required.');
      return;
    }

    const monthlyPrice = Number(form.monthlyPrice);
    if (Number.isNaN(monthlyPrice) || monthlyPrice < 0) {
      setError('Monthly Fee must be 0 or greater.');
      return;
    }

    const trialDays = Number(form.trialDays);
    if (Number.isNaN(trialDays) || trialDays < 0) {
      setError('Trial Days must be 0 or greater.');
      return;
    }

    const maxStudents = form.studentsUnlimited
      ? null
      : Math.max(1, Math.round(Number(form.maxStudents) || 0));
    const maxStaff = form.staffUnlimited
      ? null
      : Math.max(1, Math.round(Number(form.maxStaff) || 0));
    const effectiveMultiBranch = !isBranchLockedForPlan && form.multiBranchEnabled;
    const maxBranches = !effectiveMultiBranch
      ? 0
      : form.branchesUnlimited
      ? null
      : Math.max(1, Math.round(Number(form.maxBranches) || 1));

    const features = form.featuresText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const payload: PlanEditorInput = {
      code: form.code.trim().toUpperCase(),
      name: form.name.trim(),
      audience: form.audience.trim() || 'For modern institutions',
      description: form.description.trim(),
      monthlyPrice: Math.round(monthlyPrice),
      trialDays: Math.round(trialDays),
      maxStudents,
      maxStaff,
      maxBranches,
      multiBranchEnabled: effectiveMultiBranch,
      fullWebsiteAccess: form.fullWebsiteAccess,
      isActive: form.isActive,
      recommended: form.recommended,
      includedModules: isBranchLockedForPlan
        ? form.includedModules.filter((id) => id !== 'branches')
        : form.includedModules,
      features:
        features.length > 0
          ? features
          : [
              `${
                (isBranchLockedForPlan
                  ? form.includedModules.filter((id) => id !== 'branches')
                  : form.includedModules
                ).length
              } Core & Academic Modules`,
            ],
    };

    onSave(payload, plan?.id);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000]/50 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#D4D8E8] bg-[#F4F6FC] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0023BC] text-white shadow-sm">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#000000]">
                {isEditing ? `Edit Plan: ${plan?.name}` : 'Create New Subscription Plan'}
              </h2>
              <p className="text-xs text-[#64748B]">
                Configure pricing, 7-day trial allowance, campus quotas, and module entitlements.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#64748B] transition hover:bg-white hover:text-[#000000]"
            aria-label="Close plan editor"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            {/* Section 1: Plan Identity & Pricing */}
            <section className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#D4D8E8] pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0023BC]">
                  Plan Identity & Pricing
                </h3>
                <span className="rounded-md bg-[#EEF2FF] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#0023BC]">
                  Yearly (-20%): {formatPKR(yearlyEstimate)}/mo
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#000000]">
                    Plan Name *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g. Growth Campus"
                    className="w-full rounded-xl border border-[#D4D8E8] bg-white px-3.5 py-2 text-sm text-[#000000] outline-none transition focus:border-[#0023BC] focus:ring-2 focus:ring-[#0023BC]/15"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#000000]">
                    Plan Code *
                  </label>
                  <input
                    type="text"
                    value={form.code}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        code: e.target.value.toUpperCase().replace(/\s+/g, '-'),
                      }))
                    }
                    placeholder="e.g. GROWTH-CAMPUS"
                    className="w-full rounded-xl border border-[#D4D8E8] bg-white px-3.5 py-2 font-mono text-sm uppercase text-[#000000] outline-none transition focus:border-[#0023BC] focus:ring-2 focus:ring-[#0023BC]/15"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#000000]">
                    Monthly Fee (PKR) *
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center rounded-l-xl border-r border-[#D4D8E8] bg-[#F4F6FC] px-3 text-xs font-bold text-[#0023BC]">
                      PKR
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={form.monthlyPrice}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, monthlyPrice: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[#D4D8E8] bg-white py-2 pl-14 pr-3.5 text-sm tabular-nums text-[#000000] outline-none transition focus:border-[#0023BC] focus:ring-2 focus:ring-[#0023BC]/15"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#000000]">
                    Free Trial Days *
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={form.trialDays}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, trialDays: e.target.value }))
                    }
                    className="w-full rounded-xl border border-[#D4D8E8] bg-white px-3.5 py-2 text-sm tabular-nums text-[#000000] outline-none transition focus:border-[#0023BC] focus:ring-2 focus:ring-[#0023BC]/15"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#000000]">
                    Target Segment Label
                  </label>
                  <input
                    type="text"
                    value={form.audience}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, audience: e.target.value }))
                    }
                    placeholder="e.g. For growing single campuses"
                    className="w-full rounded-xl border border-[#D4D8E8] bg-white px-3.5 py-2 text-sm text-[#000000] outline-none transition focus:border-[#0023BC] focus:ring-2 focus:ring-[#0023BC]/15"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#000000]">
                    Plan Description *
                  </label>
                  <input
                    type="text"
                    value={form.description}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, description: e.target.value }))
                    }
                    placeholder="Short summary shown on plan cards"
                    className="w-full rounded-xl border border-[#D4D8E8] bg-white px-3.5 py-2 text-sm text-[#000000] outline-none transition focus:border-[#0023BC] focus:ring-2 focus:ring-[#0023BC]/15"
                  />
                </div>
              </div>
            </section>

            {/* Section 2: Tier Toggles */}
            <section className="space-y-3">
              <h3 className="border-b border-[#D4D8E8] pb-2 text-xs font-bold uppercase tracking-wider text-[#0023BC]">
                License & Hierarchy Toggles
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <ToggleTile
                  icon={ShieldCheck}
                  title="Active Plan"
                  subtitle="Visible and selectable by Schools on Billing"
                  checked={form.isActive}
                  onChange={(val) => setForm((prev) => ({ ...prev, isActive: val }))}
                />
                <ToggleTile
                  icon={Crown}
                  title="Most Popular Badge"
                  subtitle="Highlight this tier as recommended for tenants"
                  checked={form.recommended}
                  onChange={(val) => setForm((prev) => ({ ...prev, recommended: val }))}
                />
                <ToggleTile
                  icon={GitBranch}
                  title="Multi-Branch Support"
                  subtitle={
                    isBranchLockedForPlan
                      ? 'Locked to 0 branches on Single & Growth Campus'
                      : 'Allow Main Schools to create Level 2 Branches'
                  }
                  checked={!isBranchLockedForPlan && form.multiBranchEnabled}
                  disabled={isBranchLockedForPlan}
                  onChange={handleToggleMultiBranch}
                />
                <ToggleTile
                  icon={Globe}
                  title="Full Website / All Modules Access"
                  subtitle="Enable full custom portal & auto-unlock modules"
                  checked={form.fullWebsiteAccess}
                  onChange={handleToggleFullWebsite}
                />
              </div>
            </section>

            {/* Section 3: Tenant Capacity Quotas */}
            <section className="space-y-3">
              <h3 className="border-b border-[#D4D8E8] pb-2 text-xs font-bold uppercase tracking-wider text-[#0023BC]">
                Tenant Capacity Quotas
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {/* Max Students */}
                <div className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC]/70 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-[#000000]">
                      <Users className="h-3.5 w-3.5 text-[#0023BC]" />
                      Max Students
                    </span>
                    <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-[#0023BC]">
                      <input
                        type="checkbox"
                        checked={form.studentsUnlimited}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            studentsUnlimited: e.target.checked,
                          }))
                        }
                        className="h-3.5 w-3.5 rounded border-[#D4D8E8] accent-[#0023BC]"
                      />
                      Unlimited
                    </label>
                  </div>
                  <input
                    type="number"
                    min={1}
                    disabled={form.studentsUnlimited}
                    value={form.studentsUnlimited ? '' : form.maxStudents}
                    placeholder={form.studentsUnlimited ? 'Unlimited' : '500'}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, maxStudents: e.target.value }))
                    }
                    className="mt-2.5 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 py-1.5 text-sm tabular-nums text-[#000000] outline-none focus:border-[#0023BC] disabled:bg-slate-100 disabled:text-slate-400"
                  />
                </div>

                {/* Max Staff */}
                <div className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC]/70 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-[#000000]">
                      <Users className="h-3.5 w-3.5 text-[#0023BC]" />
                      Max Staff
                    </span>
                    <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-[#0023BC]">
                      <input
                        type="checkbox"
                        checked={form.staffUnlimited}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            staffUnlimited: e.target.checked,
                          }))
                        }
                        className="h-3.5 w-3.5 rounded border-[#D4D8E8] accent-[#0023BC]"
                      />
                      Unlimited
                    </label>
                  </div>
                  <input
                    type="number"
                    min={1}
                    disabled={form.staffUnlimited}
                    value={form.staffUnlimited ? '' : form.maxStaff}
                    placeholder={form.staffUnlimited ? 'Unlimited' : '40'}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, maxStaff: e.target.value }))
                    }
                    className="mt-2.5 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 py-1.5 text-sm tabular-nums text-[#000000] outline-none focus:border-[#0023BC] disabled:bg-slate-100 disabled:text-slate-400"
                  />
                </div>

                {/* Max Branches */}
                <div className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC]/70 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-[#000000]">
                      <GitBranch className="h-3.5 w-3.5 text-[#0023BC]" />
                      Max Branches
                    </span>
                    <label
                      className={`flex items-center gap-1.5 text-[11px] font-medium ${
                        form.multiBranchEnabled
                          ? 'cursor-pointer text-[#0023BC]'
                          : 'cursor-not-allowed text-slate-400'
                      }`}
                    >
                      <input
                        type="checkbox"
                        disabled={!form.multiBranchEnabled}
                        checked={form.multiBranchEnabled && form.branchesUnlimited}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            branchesUnlimited: e.target.checked,
                          }))
                        }
                        className="h-3.5 w-3.5 rounded border-[#D4D8E8] accent-[#0023BC]"
                      />
                      Unlimited
                    </label>
                  </div>
                  <input
                    type="number"
                    min={1}
                    disabled={!form.multiBranchEnabled || form.branchesUnlimited}
                    value={
                      !form.multiBranchEnabled
                        ? '0'
                        : form.branchesUnlimited
                        ? ''
                        : form.maxBranches
                    }
                    placeholder={
                      !form.multiBranchEnabled
                        ? '0 (Single Campus)'
                        : form.branchesUnlimited
                        ? 'Unlimited'
                        : '5'
                    }
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, maxBranches: e.target.value }))
                    }
                    className="mt-2.5 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 py-1.5 text-sm tabular-nums text-[#000000] outline-none focus:border-[#0023BC] disabled:bg-slate-100 disabled:text-slate-400"
                  />
                </div>
              </div>
            </section>

            {/* Section 4: Included Modules Checklist */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4D8E8] pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0023BC]">
                  Included Modules Checklist ({form.includedModules.length} / {PLATFORM_MODULES.length})
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      includedModules: PLATFORM_MODULES.filter(
                        (m) => !isBranchLockedForPlan || m.id !== 'branches'
                      ).map((m) => m.id),
                      multiBranchEnabled: isBranchLockedForPlan ? false : true,
                      fullWebsiteAccess: true,
                    }))
                  }
                  className="text-[11px] font-semibold text-[#0023BC] hover:underline"
                >
                  Select All Modules
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {groupedModules.map(({ group, items }) => (
                  <div
                    key={group}
                    className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC]/60 p-3"
                  >
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#000000]">
                      {group}
                    </p>
                    <div className="space-y-1.5">
                      {items.map((mod) => {
                        const isLockedBranchModule =
                          mod.id === 'branches' && isBranchLockedForPlan;
                        const checked = isLockedBranchModule
                          ? false
                          : form.includedModules.includes(mod.id);
                        return (
                          <button
                            key={mod.id}
                            type="button"
                            disabled={isLockedBranchModule}
                            aria-disabled={isLockedBranchModule}
                            onClick={() => {
                              if (isLockedBranchModule) return;
                              toggleModule(mod.id);
                            }}
                            title={
                              isLockedBranchModule
                                ? 'Exclusive to Premium Multi-Branch plans'
                                : undefined
                            }
                            className={`flex w-full items-start gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                              isLockedBranchModule
                                ? 'cursor-not-allowed border-slate-200 bg-slate-100/80 text-slate-400 opacity-75'
                                : checked
                                ? 'border-[#0023BC]/40 bg-white text-[#000000] shadow-2xs'
                                : 'border-transparent bg-transparent text-[#64748B] hover:bg-white/70'
                            }`}
                          >
                            {isLockedBranchModule ? (
                              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                            ) : checked ? (
                              <CheckSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0023BC]" />
                            ) : (
                              <Square className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                            )}
                            <div>
                              <span className="block font-semibold leading-tight">
                                {mod.label}
                              </span>
                              <span className="mt-0.5 block text-[10px] leading-snug text-[#64748B]">
                                {mod.description}
                              </span>
                              {isLockedBranchModule && (
                                <span className="mt-1 inline-block rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                                  Exclusive to Premium Multi-Branch
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 5: Plan Highlights */}
            <section className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#0023BC]">
                Plan Highlights (one bullet per line)
              </label>
              <textarea
                rows={4}
                value={form.featuresText}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, featuresText: e.target.value }))
                }
                placeholder={'Up to 500 Students\nSingle Campus Only (0 Branches)\nDaily Attendance & HR Directory'}
                className="w-full rounded-xl border border-[#D4D8E8] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#000000] outline-none transition focus:border-[#0023BC] focus:ring-2 focus:ring-[#0023BC]/15"
              />
            </section>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-[#D4D8E8] bg-[#F4F6FC] px-6 py-3.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#D4D8E8] bg-white px-4 py-2 text-xs font-semibold text-[#000000] transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#B8F00F] px-4 py-2 text-xs font-bold text-[#000000] shadow-sm transition hover:bg-[#A6DB09]"
            >
              {isEditing ? (
                <>
                  <Save className="h-3.5 w-3.5" />
                  Save Plan Changes
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  Create Plan
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ToggleTileProps {
  icon: typeof ShieldCheck;
  title: string;
  subtitle: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

function ToggleTile({
  icon: Icon,
  title,
  subtitle,
  checked,
  disabled = false,
  onChange,
}: ToggleTileProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        if (!disabled) onChange(!checked);
      }}
      className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition ${
        disabled
          ? 'cursor-not-allowed border-[#D4D8E8] bg-slate-50 opacity-75'
          : checked
          ? 'border-[#0023BC]/40 bg-[#EEF2FF]'
          : 'border-[#D4D8E8] bg-white hover:bg-[#F4F6FC]'
      }`}
    >
      <div className="flex items-start gap-2.5">
        <div
          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
            checked ? 'bg-[#0023BC] text-white' : 'bg-[#EEF2FF] text-[#0023BC]'
          }`}
        >
          <Icon className="h-3.5 w-3.5" />
        </div>
        <div>
          <p className="text-xs font-bold text-[#000000]">{title}</p>
          <p className="text-[11px] text-[#64748B]">{subtitle}</p>
        </div>
      </div>
      <div
        className={`relative h-5 w-9 shrink-0 rounded-full transition ${
          checked ? 'bg-[#0023BC]' : 'bg-slate-300'
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-4' : 'translate-x-0.5'
          }`}
        />
      </div>
    </button>
  );
}
