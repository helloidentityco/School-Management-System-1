'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowLeft,
  Building2,
  Check,
  Clock,
  GitBranch,
  Lock,
  ShieldAlert,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import { MODULE_PLACEHOLDERS } from '../lib/navigation';
import { ROLE_META, canCreateBranch, isMainSchool } from '../lib/types';
import { CampusLevelBadge } from '../components/ui/BrandMark';

export function ModulePlaceholderPage() {
  const pathname = usePathname() ?? '/dashboard';
  const {
    activeRole,
    activeSchool,
    parentSchool,
    setActiveRole,
    setActiveSchoolId,
  } = useTenant();

  const meta = MODULE_PLACEHOLDERS[pathname.replace(/\/+$/, '') || '/'];

  if (!meta) {
    return (
      <div className="rounded-xl border border-[#D4D8E8] bg-white p-8 text-center">
        <h1 className="font-display text-lg font-semibold text-[#000000]">Module Not Found</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          The requested workspace route is not registered in Phase 1.
        </p>
        <Link
          href="/dashboard"
          className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#000000] px-4 text-xs font-semibold text-white hover:bg-[#171717]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return to Overview</span>
        </Link>
      </div>
    );
  }

  const isRoleAllowed = meta.allowedRoles.includes(activeRole);
  const blockedByBranchRule =
    Boolean(meta.requiresMainSchoolForSchoolAdmin) &&
    activeRole === 'SCHOOL_ADMIN' &&
    !canCreateBranch(activeSchool);

  const resolvedTitle = meta.roleTitles?.[activeRole] ?? meta.defaultTitle;
  const Icon = meta.icon;
  const activeIsMain = isMainSchool(activeSchool);

  /* Role Guard State */
  if (!isRoleAllowed) {
    const primaryAllowedRole = meta.allowedRoles[0];
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-rose-200 bg-white p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-rose-600">Role Access Guard</p>
            <h1 className="mt-1 font-display text-xl font-bold text-[#000000]">
              {meta.defaultTitle} is not available in {ROLE_META[activeRole].label} view
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              This route is restricted to{' '}
              <span className="font-semibold text-[#000000]">
                {meta.allowedRoles.map((r) => ROLE_META[r].label).join(', ')}
              </span>
              . Switch to an authorized role or return to your overview dashboard.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#000000] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#171717]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Overview</span>
              </Link>
              <button
                type="button"
                onClick={() => setActiveRole(primaryAllowedRole)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-white px-4 text-xs font-semibold text-[#000000] transition-colors hover:bg-slate-50"
              >
                <span>Switch to {ROLE_META[primaryAllowedRole].shortLabel}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* Strict 2-Level Branch Hierarchy Guard State */
  if (blockedByBranchRule) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-amber-200 bg-white p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
            <Lock className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-amber-700">
              2-Level Hierarchy Guard · Branch Restriction
            </p>
            <h1 className="mt-1 font-display text-xl font-bold text-[#000000]">
              Branch campuses cannot create or manage sub-branches
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              You are currently viewing <span className="font-semibold text-[#000000]">{activeSchool.name}</span>,
              which is a Level 2 Branch linked to{' '}
              <span className="font-semibold text-[#000000]">
                {parentSchool?.name ?? 'its Main School'}
              </span>{' '}
              (<code className="font-mono text-xs text-slate-700">parentSchoolId !== null</code>).
              Only Level 1 Main Schools can manage branches.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {parentSchool && (
                <button
                  type="button"
                  onClick={() => setActiveSchoolId(parentSchool.id)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#001B91]"
                >
                  <Building2 className="h-3.5 w-3.5" />
                  <span>Switch to {parentSchool.name} (Main)</span>
                </button>
              )}
              <Link
                href="/dashboard"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-white px-4 text-xs font-semibold text-[#000000] transition-colors hover:bg-slate-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Overview</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* Authorized Placeholder Module View */
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#000000] transition-colors w-fit"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Overview</span>
        </Link>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>Active Campus:</span>
          <span className="font-semibold text-[#000000]">{activeSchool.name}</span>
          <CampusLevelBadge isMain={activeIsMain} />
        </div>
      </div>

      {/* Coming in Next Phase Hero Card */}
      <div className="rounded-xl border border-[#D4D8E8] bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] text-[#0023BC]">
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-200/80">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Coming in Next Phase · {meta.phase}</span>
                </span>
                <span className="font-mono text-xs text-slate-400">{meta.path}</span>
              </div>

              <h1 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-[#000000]">
                {resolvedTitle}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
                {meta.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Context & Planned Scope */}
        <div className="mt-7 grid grid-cols-1 gap-6 border-t border-slate-100 pt-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-display text-sm font-semibold text-[#000000]">
              Planned {meta.phase} Capabilities
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              {meta.plannedCapabilities.map((cap) => (
                <li key={cap} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] p-4 text-xs space-y-3">
            <h3 className="font-display text-xs font-semibold text-[#000000]">
              Verified Route Guard Context
            </h3>
            <dl className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Active Role</dt>
                <dd className="font-semibold text-[#0023BC]">{ROLE_META[activeRole].label}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Active Tenant</dt>
                <dd className="font-medium text-[#000000] truncate">{activeSchool.name}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Hierarchy Level</dt>
                <dd className="inline-flex items-center gap-1 font-medium text-[#000000]">
                  <GitBranch className="h-3 w-3 text-slate-400" />
                  <span>{activeIsMain ? 'Level 1 Main School' : 'Level 2 Branch'}</span>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Authorized Roles</dt>
                <dd className="text-right font-medium text-slate-700">
                  {meta.allowedRoles.map((r) => ROLE_META[r].shortLabel).join(', ')}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
