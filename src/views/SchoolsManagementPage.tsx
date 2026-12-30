'use client';

import { Fragment, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  BarChart3,
  Building2,
  ChevronDown,
  ChevronRight,
  CornerDownRight,
  CreditCard,
  Eye,
  GitBranch,
  Lock,
  PieChart,
  Plus,
  Power,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Timer,
  TrendingUp,
  X,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import {
  ROLE_META,
  School,
  canCreateBranch,
  formatNumber,
  formatPKR,
  formatShortDate,
  getChildBranches,
  getEffectiveMonthlyFee,
  getParentSchool,
  getSchoolBranchAllowance,
  getTrialDaysRemaining,
  resolveSchoolPlan,
} from '../lib/types';
import { CampusLevelBadge, SubscriptionBadge } from '../components/ui/BrandMark';
import { AddBranchModal } from '../components/schools/AddBranchModal';
import { RegisterMainSchoolModal } from '../components/schools/RegisterMainSchoolModal';
import { TenantManageDrawer } from '../components/schools/TenantManageDrawer';

type FilterStatus = 'all' | 'active' | 'trial' | 'expired_suspended';

export function SchoolsManagementPage() {
  const { activeRole, hasPermission } = useTenant();

  if (activeRole === 'SUPER_ADMIN' || hasPermission('schools_branches')) {
    return <SuperAdminSchoolsConsole />;
  }

  if (activeRole === 'SCHOOL_ADMIN') {
    return <SchoolAdminBranchesView />;
  }

  return (
    <div className="mx-auto max-w-2xl rounded-xl border border-rose-200 bg-white p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs font-semibold text-rose-600">Role Access Guard</p>
          <h1 className="mt-1 font-display text-xl font-bold text-[#000000]">
            Schools & Branches management is restricted to Admins
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            You are currently viewing as{' '}
            <span className="font-semibold text-[#000000]">{ROLE_META[activeRole].label}</span>.
            Only Super Admin or Main School Admins may manage schools and branch campuses.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex min-h-[40px] sm:h-9 sm:min-h-[36px] items-center gap-1.5 rounded-lg bg-[#000000] px-4 text-xs font-semibold text-white hover:bg-[#171717]"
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

/* ============================================================================
 * SUPER ADMIN CONSOLE (/dashboard/schools) — TENANT SUBSCRIPTIONS & BILLING
 * ========================================================================== */
const DONUT_COLORS = ['#0023BC', '#B8F00F', '#000000', '#3B82F6', '#64748B'];

function SuperAdminSchoolsConsole() {
  const {
    schools,
    mainSchools,
    plans,
    tenantPayments,
    setActiveSchoolId,
  } = useTenant();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [planFilter, setPlanFilter] = useState<string>('ALL');
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});
  const [branchTargetSchool, setBranchTargetSchool] = useState<School | null>(null);
  const [inspectSchool, setInspectSchool] = useState<School | null>(null);
  const [manageTargetSchool, setManageTargetSchool] = useState<School | null>(null);
  const [registerModalOpen, setRegisterModalOpen] = useState(false);

  // KPI Metrics (strictly account/billing metadata — zero student/teacher personal records)
  const billingKpis = useMemo(() => {
    const activePaid = schools.filter(
      (s) => s.isActive && s.subscriptionStatus === 'active'
    );
    const activeTrials = schools.filter(
      (s) => s.isActive && s.subscriptionStatus === 'trial'
    );
    const expiredOrSuspended = schools.filter(
      (s) => !s.isActive || s.subscriptionStatus === 'expired'
    );
    const mrr = activePaid.reduce(
      (sum, s) => sum + getEffectiveMonthlyFee(s, plans),
      0
    );
    const paidPayments = tenantPayments.filter((p) => p.status === 'Paid');
    const totalCollected = paidPayments.reduce((sum, p) => sum + p.amount, 0);

    return {
      mrr,
      totalCollected,
      paidSettlementsCount: paidPayments.length,
      activePaidCount: activePaid.length,
      activeTrialsCount: activeTrials.length,
      expiredOrSuspendedCount: expiredOrSuspended.length,
    };
  }, [schools, plans, tenantPayments]);

  // Analytics Chart 1: Tenants by Subscription Plan (SVG Donut + Breakdown)
  const planDistribution = useMemo(() => {
    const buckets = new Map<string, { label: string; count: number }>();

    schools.forEach((s) => {
      if (s.subscriptionStatus === 'trial' && !s.planId) {
        const prev = buckets.get('__trial') ?? { label: '7-Day Free Trial', count: 0 };
        buckets.set('__trial', { label: prev.label, count: prev.count + 1 });
        return;
      }
      const matched = resolveSchoolPlan(s, plans);
      const key = matched?.id ?? s.planName;
      const label = matched?.name ?? s.planName;
      const prev = buckets.get(key) ?? { label, count: 0 };
      buckets.set(key, { label: prev.label, count: prev.count + 1 });
    });

    const total = Math.max(1, schools.length);
    let cumulativePct = 0;
    return Array.from(buckets.entries())
      .map(([key, item], idx) => {
        const pct = Math.round((item.count / total) * 100);
        const startPct = cumulativePct;
        cumulativePct += (item.count / total) * 100;
        return {
          key,
          label: item.label,
          count: item.count,
          pct,
          fraction: (item.count / total) * 100,
          startPct,
          color: DONUT_COLORS[idx % DONUT_COLORS.length],
        };
      })
      .sort((a, b) => b.count - a.count);
  }, [schools, plans]);

  // Analytics Chart 2: Monthly Fee Revenue by Organization (Main School + its Branches)
  const revenueByOrganization = useMemo(() => {
    const rows = mainSchools.map((main) => {
      const branches = getChildBranches(schools, main.id);
      const orgCampuses = [main, ...branches];
      const monthlyRevenue = orgCampuses
        .filter((c) => c.isActive && c.subscriptionStatus === 'active')
        .reduce((sum, c) => sum + getEffectiveMonthlyFee(c, plans), 0);
      return {
        id: main.id,
        name: main.name,
        code: main.code,
        campusCount: orgCampuses.length,
        monthlyRevenue,
        isTrial: main.subscriptionStatus === 'trial' && monthlyRevenue === 0,
      };
    });

    const sorted = rows.sort((a, b) => b.monthlyRevenue - a.monthlyRevenue);
    const maxRevenue = Math.max(1, ...sorted.map((r) => r.monthlyRevenue));
    return { items: sorted, maxRevenue };
  }, [mainSchools, schools, plans]);

  const matchesFilter = (school: School): boolean => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      school.name.toLowerCase().includes(q) ||
      school.code.toLowerCase().includes(q) ||
      school.city.toLowerCase().includes(q);
    if (!matchesSearch) return false;

    if (statusFilter === 'active') {
      if (!(school.isActive && school.subscriptionStatus === 'active')) return false;
    } else if (statusFilter === 'trial') {
      if (!(school.isActive && school.subscriptionStatus === 'trial')) return false;
    } else if (statusFilter === 'expired_suspended') {
      if (school.isActive && school.subscriptionStatus !== 'expired') return false;
    }

    if (planFilter !== 'ALL') {
      if (planFilter === '__TRIAL') {
        if (school.subscriptionStatus !== 'trial') return false;
      } else {
        const matched = resolveSchoolPlan(school, plans);
        if (matched?.id !== planFilter) return false;
      }
    }

    return true;
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || statusFilter !== 'all' || planFilter !== 'ALL';

  const filteredGroups = useMemo(() => {
    return mainSchools
      .map((main) => {
        const allBranches = getChildBranches(schools, main.id);
        const matchingBranches = allBranches.filter(matchesFilter);
        const mainMatches = matchesFilter(main);
        if (!mainMatches && matchingBranches.length === 0) return null;
        return {
          main,
          branches: hasActiveFilters
            ? mainMatches && matchingBranches.length === 0
              ? allBranches
              : matchingBranches
            : allBranches,
          totalBranchCount: allBranches.length,
        };
      })
      .filter((group): group is NonNullable<typeof group> => group !== null);
  }, [mainSchools, schools, plans, searchQuery, statusFilter, planFilter, hasActiveFilters]);

  const toggleExpand = (mainId: string) => {
    setCollapsedIds((prev) => ({ ...prev, [mainId]: !prev[mainId] }));
  };

  const handleOpenBilling = (schoolId: string) => {
    setActiveSchoolId(schoolId);
    router.push('/dashboard/billing');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#D4D8E8] bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EEF2FF] px-3 py-1 text-xs font-semibold text-[#0023BC]">
            <Building2 className="h-3.5 w-3.5" />
            Tenant Subscriptions &amp; Billing Governance
          </div>
          <h1 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-[#000000]">
            Schools, Branches &amp; Tenant Billing
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Govern Level 1 Main Organizations and Level 2 Branch Campuses, adjust plans,
            override module access, and settle fees — with zero access to school-level student or
            teacher records.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRegisterModalOpen(true)}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#B8F00F] px-4 text-xs font-bold text-[#000000] shadow-sm transition-colors hover:bg-[#A6DB09] whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Register Main School</span>
        </button>
      </div>

      {/* 5 Top KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-[#D4D8E8] bg-white p-4">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Monthly Recurring (MRR)
            </p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#0023BC]">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 font-display text-xl font-extrabold text-[#000000] tabular-nums">
            {formatPKR(billingKpis.mrr)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Across active paid campuses</p>
        </div>

        <div className="rounded-2xl border border-[#D4D8E8] bg-white p-4">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Total Collected
            </p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Banknote className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 font-display text-xl font-extrabold text-[#000000] tabular-nums">
            {formatPKR(billingKpis.totalCollected)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {formatNumber(billingKpis.paidSettlementsCount)} approved paid settlements
          </p>
        </div>

        <div className="rounded-2xl border border-[#D4D8E8] bg-white p-4">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Active Paid Accounts
            </p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <CreditCard className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 font-display text-2xl font-extrabold text-[#000000] tabular-nums">
            {formatNumber(billingKpis.activePaidCount)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            of {formatNumber(schools.length)} total campuses
          </p>
        </div>

        <div className="rounded-2xl border border-[#D4D8E8] bg-white p-4">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Active 7-Day Trials
            </p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-[#0023BC]">
              <Timer className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 font-display text-2xl font-extrabold text-[#000000] tabular-nums">
            {formatNumber(billingKpis.activeTrialsCount)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Live trial countdowns</p>
        </div>

        <div className="rounded-2xl border border-[#D4D8E8] bg-white p-4">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Expired / Past Due
            </p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-700">
              <ShieldAlert className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 font-display text-2xl font-extrabold text-[#000000] tabular-nums">
            {formatNumber(billingKpis.expiredOrSuspendedCount)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Expired trials or suspended</p>
        </div>
      </div>

      {/* Visual Analytics Row (Pure SVG / CSS Charts) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Donut Chart: Tenants by Subscription Plan */}
        <div className="rounded-2xl border border-[#D4D8E8] bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#0023BC]">
                <PieChart className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#000000]">
                  Tenants by Subscription Plan
                </h2>
                <p className="text-[11px] text-slate-500">
                  Distribution across Main Schools &amp; Branch Campuses
                </p>
              </div>
            </div>
            <span className="rounded-lg bg-[#F4F6FC] px-2.5 py-1 text-xs font-semibold tabular-nums text-[#000000]">
              {formatNumber(schools.length)} Campuses
            </span>
          </div>

          <div className="flex flex-col items-center gap-6 sm:flex-row">
            {/* SVG Donut */}
            <div className="relative h-40 w-40 shrink-0">
              <svg viewBox="0 0 42 42" className="h-full w-full -rotate-90">
                <circle
                  cx="21"
                  cy="21"
                  r="15.915"
                  fill="transparent"
                  stroke="#EEF2FF"
                  strokeWidth="6"
                />
                {planDistribution.map((seg) => (
                  <circle
                    key={seg.key}
                    cx="21"
                    cy="21"
                    r="15.915"
                    fill="transparent"
                    stroke={seg.color}
                    strokeWidth="6"
                    strokeDasharray={`${seg.fraction} ${100 - seg.fraction}`}
                    strokeDashoffset={-seg.startPct}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl font-extrabold tabular-nums text-[#000000]">
                  {formatNumber(schools.length)}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Tenants
                </span>
              </div>
            </div>

            {/* Legend */}
            <div className="w-full flex-1 space-y-2.5">
              {planDistribution.map((seg) => (
                <div key={seg.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-semibold text-[#000000]">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      {seg.label}
                    </span>
                    <span className="tabular-nums font-semibold text-slate-600">
                      {formatNumber(seg.count)} ({seg.pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EEF2FF]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.max(4, seg.fraction)}%`,
                        backgroundColor: seg.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bar Chart: Monthly Fee Revenue by Organization */}
        <div className="rounded-2xl border border-[#D4D8E8] bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#0023BC]">
                <BarChart3 className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#000000]">
                  Monthly Fee Revenue by Organization
                </h2>
                <p className="text-[11px] text-slate-500">
                  Combined Main Organization + Level 2 Branch recurring fee
                </p>
              </div>
            </div>
            <span className="rounded-lg bg-[#F4F6FC] px-2.5 py-1 text-xs font-semibold tabular-nums text-[#0023BC]">
              MRR: {formatPKR(billingKpis.mrr)}
            </span>
          </div>

          <div className="space-y-3">
            {revenueByOrganization.items.map((org, idx) => {
              const widthPct =
                org.monthlyRevenue > 0
                  ? Math.max(8, Math.round((org.monthlyRevenue / revenueByOrganization.maxRevenue) * 100))
                  : 0;
              return (
                <div key={org.id} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0 truncate">
                      <span className="font-semibold text-[#000000]">{org.name}</span>
                      <span className="ml-1.5 text-[11px] text-slate-500">
                        ({org.campusCount} {org.campusCount === 1 ? 'campus' : 'campuses'})
                      </span>
                    </div>
                    <span className="shrink-0 font-bold tabular-nums text-[#000000]">
                      {org.monthlyRevenue > 0
                        ? `${formatPKR(org.monthlyRevenue)}/mo`
                        : org.isTrial
                        ? 'PKR 0 (Trial)'
                        : 'PKR 0/mo'}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F4F6FC]">
                    <div
                      className={`h-full rounded-full transition-all ${
                        idx === 0 ? 'bg-[#000000]' : 'bg-[#0023BC]'
                      }`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filter & Search Toolbar + Tenant Table */}
      <div className="overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search organization or branch name, code, or city..."
              className="min-h-[40px] sm:h-9 sm:min-h-[36px] w-full rounded-xl border border-[#D4D8E8] bg-slate-50/70 pl-9 pr-3 text-xs text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Status Filter */}
            <div
              role="group"
              aria-label="Filter campuses by status"
              className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-1"
            >
              {(
                [
                  ['all', 'All Statuses'],
                  ['active', 'Active'],
                  ['trial', 'Trial'],
                  ['expired_suspended', 'Expired / Suspended'],
                ] as [FilterStatus, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStatusFilter(key)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                    statusFilter === key
                      ? 'bg-white text-[#000000] shadow-xs'
                      : 'text-slate-600 hover:text-[#000000]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Plan Filter */}
            <select
              aria-label="Filter by subscription plan"
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
              className="min-h-[40px] sm:h-9 sm:min-h-[36px] rounded-xl border border-[#D4D8E8] bg-white px-3 text-xs font-semibold text-[#000000] outline-none focus:border-[#0023BC]"
            >
              <option value="ALL">All Plans</option>
              <option value="__TRIAL">7-Day Trial Window</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Grouped Multi-Tenant Table */}
        {filteredGroups.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-[#000000]">No matching campuses found</p>
            <p className="mt-1 text-xs text-slate-500">
              Try clearing your search query or adjusting the Status or Plan filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setPlanFilter('ALL');
              }}
              className="mt-4 inline-flex h-8 items-center rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-semibold text-[#000000] hover:bg-slate-50"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto overscroll-x-contain">
            <table className="w-full min-w-[820px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-[#F4F6FC] text-xs font-semibold text-slate-500">
                  <th className="py-3 pl-5 pr-4">Organization / Branch</th>
                  <th className="px-4 py-3">Plan Tier</th>
                  <th className="px-4 py-3">Status &amp; Trial</th>
                  <th className="px-4 py-3">Monthly Fee</th>
                  <th className="px-4 py-3">Trial / Period Ends</th>
                  <th className="py-3 pl-4 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredGroups.map(({ main, branches, totalBranchCount }) => {
                  const isCollapsed = Boolean(collapsedIds[main.id]);
                  const mainTrialDays = getTrialDaysRemaining(main.trialEndsAt);
                  const mainResolvedPlan = resolveSchoolPlan(main, plans);
                  const mainFee = getEffectiveMonthlyFee(main, plans);
                  const branchAllowance = getSchoolBranchAllowance(main, plans, schools);

                  return (
                    <Fragment key={main.id}>
                      {/* LEVEL 1 MAIN ORGANIZATION ROW */}
                      <tr className="transition-colors hover:bg-[#F4F6FC]/70">
                        <td className="py-4 pl-5 pr-4">
                          <div className="flex items-start gap-2">
                            <button
                              type="button"
                              onClick={() => toggleExpand(main.id)}
                              aria-label={isCollapsed ? 'Expand branches' : 'Collapse branches'}
                              className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-[#000000]"
                            >
                              {isCollapsed ? (
                                <ChevronRight className="h-3.5 w-3.5" />
                              ) : (
                                <ChevronDown className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold text-[#000000]">{main.name}</span>
                                <CampusLevelBadge isMain />
                                {!main.isActive && (
                                  <span className="inline-flex items-center rounded-md bg-rose-50 px-1.5 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-200/80">
                                    Suspended
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums">
                                {main.code} · {main.city} · {totalBranchCount}{' '}
                                {totalBranchCount === 1 ? 'branch' : 'branches'}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4 text-xs">
                          <p className="font-semibold text-[#000000]">
                            {mainResolvedPlan?.name ?? main.planName}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {main.billingCycle === 'yearly' ? 'Yearly billing' : 'Monthly billing'}
                            {typeof main.customMonthlyFee === 'number' ? ' · Custom Fee' : ''}
                          </p>
                          <span
                            className={`mt-1 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset whitespace-nowrap ${
                              branchAllowance.allowBranches
                                ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/80'
                                : 'bg-slate-100 text-slate-600 ring-slate-200/80'
                            }`}
                          >
                            {!branchAllowance.allowBranches && <Lock className="h-2.5 w-2.5 shrink-0" />}
                            <span>{branchAllowance.statusLabel}</span>
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex flex-col items-start gap-1">
                            <SubscriptionBadge status={main.subscriptionStatus} />
                            {main.subscriptionStatus === 'trial' && (
                              <span className="text-[11px] font-medium tabular-nums text-[#0023BC]">
                                {mainTrialDays}d left in trial
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-4 text-xs whitespace-nowrap">
                          <span className="font-bold tabular-nums text-[#000000]">
                            {main.subscriptionStatus === 'trial' && mainFee === 0
                              ? 'PKR 0'
                              : formatPKR(mainFee)}
                          </span>
                          <span className="text-slate-500"> / mo</span>
                        </td>

                        <td className="px-4 py-4 text-xs font-medium text-slate-600">
                          {formatShortDate(main.trialEndsAt)}
                        </td>

                        <td className="py-4 pl-4 pr-5 text-right">
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            {/* STRICT 2-LEVEL + PLAN LIMIT RULE: + Add Branch ONLY enabled for eligible Level 1 Main Schools */}
                            {canCreateBranch(main) && (
                              branchAllowance.allowed ? (
                                <button
                                  type="button"
                                  onClick={() => setBranchTargetSchool(main)}
                                  className="inline-flex min-h-[40px] sm:h-8 sm:min-h-[32px] items-center gap-1 rounded-lg border border-[#C7D2FE] bg-[#EEF2FF]/80 px-2.5 text-xs font-semibold text-[#0023BC] transition-colors hover:bg-[#E5EAFF] whitespace-nowrap"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                  <span>Add Branch</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled
                                  title={
                                    branchAllowance.errorMessage ||
                                    '0 Branches Included · Upgrade to Premium Multi-Branch'
                                  }
                                  className="inline-flex min-h-[40px] sm:h-8 sm:min-h-[32px] cursor-not-allowed items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 px-2.5 text-xs font-semibold text-slate-400 whitespace-nowrap"
                                >
                                  <Lock className="h-3 w-3 shrink-0" />
                                  <span>Add Branch</span>
                                </button>
                              )
                            )}

                            <button
                              type="button"
                              onClick={() => setInspectSchool(main)}
                              className="inline-flex min-h-[40px] sm:h-8 sm:min-h-[32px] items-center gap-1 rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-semibold text-[#000000] transition-colors hover:border-[#A5B4FC] hover:text-[#0023BC] whitespace-nowrap"
                            >
                              <Eye className="h-3 w-3" />
                              <span>Inspect</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setManageTargetSchool(main)}
                              className="inline-flex min-h-[40px] sm:h-8 sm:min-h-[32px] items-center gap-1.5 rounded-lg bg-[#0023BC] px-3 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#001B91] whitespace-nowrap"
                            >
                              <SlidersHorizontal className="h-3 w-3" />
                              <span>Manage</span>
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* LEVEL 2 BRANCH CAMPUS ROWS (NO "+ Add Branch" ALLOWED) */}
                      {!isCollapsed &&
                        branches.map((branch) => {
                          const branchTrialDays = getTrialDaysRemaining(branch.trialEndsAt);
                          const branchPlan = resolveSchoolPlan(branch, plans);
                          const branchFee = getEffectiveMonthlyFee(branch, plans);

                          return (
                            <tr
                              key={branch.id}
                              className="bg-slate-50/50 transition-colors hover:bg-[#F4F6FC]"
                            >
                              <td className="py-3.5 pl-12 pr-4">
                                <div className="flex items-start gap-2">
                                  <CornerDownRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="font-medium text-slate-800">
                                        {branch.name}
                                      </span>
                                      <CampusLevelBadge isMain={false} />
                                      {!branch.isActive && (
                                        <span className="inline-flex items-center rounded-md bg-rose-50 px-1.5 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-200/80">
                                          Suspended
                                        </span>
                                      )}
                                    </div>
                                    <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                                      {branch.code} · {branch.city} · Level 2 Branch
                                    </p>
                                  </div>
                                </div>
                              </td>

                              <td className="px-4 py-3.5 text-xs">
                                <p className="font-medium text-slate-700">
                                  {branchPlan?.name ?? branch.planName}
                                </p>
                                {typeof branch.customMonthlyFee === 'number' && (
                                  <span className="text-[11px] text-[#0023BC]">Custom Fee</span>
                                )}
                              </td>

                              <td className="px-4 py-3.5">
                                <div className="flex flex-col items-start gap-1">
                                  <SubscriptionBadge status={branch.subscriptionStatus} />
                                  {branch.subscriptionStatus === 'trial' && (
                                    <span className="text-[11px] font-medium tabular-nums text-[#0023BC]">
                                      {branchTrialDays}d left
                                    </span>
                                  )}
                                </div>
                              </td>

                              <td className="px-4 py-3.5 text-xs whitespace-nowrap">
                                <span className="font-bold tabular-nums text-slate-800">
                                  {branch.subscriptionStatus === 'trial' && branchFee === 0
                                    ? 'PKR 0'
                                    : formatPKR(branchFee)}
                                </span>
                                <span className="text-slate-500"> / mo</span>
                              </td>

                              <td className="px-4 py-3.5 text-xs text-slate-600">
                                {formatShortDate(branch.trialEndsAt)}
                              </td>

                              <td className="py-3.5 pl-4 pr-5 text-right">
                                <div className="inline-flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setInspectSchool(branch)}
                                    className="inline-flex min-h-[40px] sm:h-8 sm:min-h-[32px] items-center gap-1 rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-semibold text-[#000000] transition-colors hover:border-[#A5B4FC] hover:text-[#0023BC] whitespace-nowrap"
                                  >
                                    <Eye className="h-3 w-3" />
                                    <span>Inspect</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => setManageTargetSchool(branch)}
                                    className="inline-flex min-h-[40px] sm:h-8 sm:min-h-[32px] items-center gap-1.5 rounded-lg bg-[#000000] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#171717] whitespace-nowrap"
                                  >
                                    <SlidersHorizontal className="h-3 w-3" />
                                    <span>Manage</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Tenant Metadata Inspection Modal (Zero Student/Teacher records) */}
      {inspectSchool && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="inspect-tenant-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000]/45 p-4 backdrop-blur-[1px]"
          onClick={() => setInspectSchool(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <CampusLevelBadge isMain={inspectSchool.parentSchoolId === null} />
                  <SubscriptionBadge status={inspectSchool.subscriptionStatus} />
                </div>
                <h2
                  id="inspect-tenant-title"
                  className="mt-2 font-display text-lg font-bold text-[#000000]"
                >
                  {inspectSchool.name}
                </h2>
                <p className="text-xs text-slate-500">
                  Tenant metadata inspection · School-level student &amp; teacher records hidden
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectSchool(null)}
                aria-label="Close metadata modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#000000]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="grid grid-cols-1 gap-3.5 px-6 py-5 text-xs sm:grid-cols-2">
              <div className="rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] p-3">
                <dt className="text-slate-500">Tenant Code / Slug</dt>
                <dd className="mt-1 font-mono font-semibold text-[#000000]">{inspectSchool.code}</dd>
              </div>
              <div className="rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] p-3">
                <dt className="text-slate-500">City</dt>
                <dd className="mt-1 font-semibold text-[#000000]">{inspectSchool.city}</dd>
              </div>
              <div className="rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] p-3">
                <dt className="text-slate-500">Campus Admin</dt>
                <dd className="mt-1 font-semibold text-[#000000]">{inspectSchool.adminName}</dd>
                <dd className="mt-0.5 font-mono text-[11px] text-slate-600">
                  {inspectSchool.adminEmail}
                </dd>
              </div>
              <div className="rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] p-3">
                <dt className="text-slate-500">Contact Phone</dt>
                <dd className="mt-1 font-mono font-semibold text-[#000000]">{inspectSchool.phone}</dd>
              </div>
              <div className="rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] p-3">
                <dt className="text-slate-500">Hierarchy Parent</dt>
                <dd className="mt-1 font-semibold text-[#000000]">
                  {inspectSchool.parentSchoolId === null
                    ? 'Level 1 Main School (Root)'
                    : getParentSchool(schools, inspectSchool)?.name ?? inspectSchool.parentSchoolId}
                </dd>
              </div>
              <div className="rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] p-3">
                <dt className="text-slate-500">Subscription Plan</dt>
                {(() => {
                  const inspectResolvedPlan = resolveSchoolPlan(inspectSchool, plans);
                  const isTrialLabel = /trial/i.test(inspectSchool.planName);
                  const planDisplay =
                    inspectResolvedPlan?.name ??
                    (isTrialLabel ? 'No Paid Plan Selected' : inspectSchool.planName);
                  return (
                    <>
                      <dd className="mt-1 flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-[#000000]">{planDisplay}</span>
                        {inspectSchool.subscriptionStatus === 'trial' && (
                          <span className="inline-flex items-center rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-200 whitespace-nowrap">
                            7-Day Free Trial
                          </span>
                        )}
                      </dd>
                      {canCreateBranch(inspectSchool) && (
                        <dd className="mt-1">
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
                              getSchoolBranchAllowance(inspectSchool, plans, schools).allowBranches
                                ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/80'
                                : 'bg-white text-slate-600 ring-slate-200/80'
                            }`}
                          >
                            {getSchoolBranchAllowance(inspectSchool, plans, schools).statusLabel}
                          </span>
                        </dd>
                      )}
                    </>
                  );
                })()}
                <dd className="mt-1 text-[11px] text-slate-500">
                  Trial window: {formatShortDate(inspectSchool.trialStartsAt)} →{' '}
                  {formatShortDate(inspectSchool.trialEndsAt)}
                </dd>
              </div>
            </dl>

            <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/70 px-6 py-3.5">
              <button
                type="button"
                onClick={() => setInspectSchool(null)}
                className="min-h-[40px] sm:h-9 sm:min-h-[36px] rounded-lg border border-[#D4D8E8] bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = inspectSchool;
                  setInspectSchool(null);
                  setManageTargetSchool(target);
                }}
                className="inline-flex min-h-[40px] sm:h-9 sm:min-h-[36px] items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white hover:bg-[#001B91]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Open Manage Drawer</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const targetId = inspectSchool.id;
                  setInspectSchool(null);
                  handleOpenBilling(targetId);
                }}
                className="inline-flex min-h-[40px] sm:h-9 sm:min-h-[36px] items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-semibold text-[#000000] hover:bg-slate-50"
              >
                <CreditCard className="h-3.5 w-3.5" />
                <span>Plans Catalog</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-over Manage Tenant Drawer */}
      <TenantManageDrawer
        school={manageTargetSchool}
        onClose={() => setManageTargetSchool(null)}
      />

      {/* Modals */}
      <AddBranchModal
        parentSchool={branchTargetSchool}
        onClose={() => setBranchTargetSchool(null)}
      />
      <RegisterMainSchoolModal
        open={registerModalOpen}
        onClose={() => setRegisterModalOpen(false)}
      />
    </div>
  );
}

/* ============================================================================
 * SCHOOL ADMIN BRANCH MANAGEMENT (/dashboard/schools)
 * ========================================================================== */
function SchoolAdminBranchesView() {
  const {
    schools,
    plans,
    activeSchool,
    parentSchool,
    activeBranches,
    canActiveSchoolCreateBranch,
    setActiveSchoolId,
    toggleSchoolActiveStatus,
  } = useTenant();
  const router = useRouter();

  const [addModalOpen, setAddModalOpen] = useState(false);

  // STRICT 2-LEVEL HIERARCHY GUARD: Branch campuses CANNOT add branches
  if (!canActiveSchoolCreateBranch) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-amber-200 bg-white p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-amber-700">
              2-Level Hierarchy Policy · Branch Restriction
            </p>
            <h1 className="mt-1 font-display text-xl font-bold text-[#000000]">
              Branch campuses cannot create sub-branches
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              <span className="font-semibold text-[#000000]">{activeSchool.name}</span> is a Level 2
              Branch linked to{' '}
              <span className="font-semibold text-[#000000]">
                {parentSchool?.name ?? 'its parent Main School'}
              </span>{' '}
              (<code className="font-mono text-xs text-slate-700">parentSchoolId !== null</code>).
              Under the strict 2-level hierarchy rule, only Level 1 Main Schools can
              create or manage branches.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {parentSchool && (
                <button
                  type="button"
                  onClick={() => setActiveSchoolId(parentSchool.id)}
                  className="inline-flex min-h-[40px] sm:h-9 sm:min-h-[36px] items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#001B91]"
                >
                  <Building2 className="h-3.5 w-3.5" />
                  <span>Switch to {parentSchool.name} (Main School)</span>
                </button>
              )}
              <Link
                href="/dashboard"
                className="inline-flex min-h-[40px] sm:h-9 sm:min-h-[36px] items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-white px-4 text-xs font-semibold text-[#000000] hover:bg-slate-50"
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

  const branchAllowance = getSchoolBranchAllowance(activeSchool, plans, schools);

  const networkStudents =
    activeSchool.stats.studentsCount +
    activeBranches.reduce((sum, b) => sum + b.stats.studentsCount, 0);
  const networkStaff =
    activeSchool.stats.staffCount +
    activeBranches.reduce((sum, b) => sum + b.stats.staffCount, 0);

  return (
    <div className="space-y-6">
      {/* Main School Branches Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold text-[#0023BC]">Main School Branch Management</p>
            <CampusLevelBadge isMain />
            <SubscriptionBadge status={activeSchool.subscriptionStatus} />
            <span
              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset whitespace-nowrap ${
                branchAllowance.allowBranches
                  ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/80'
                  : 'bg-amber-50 text-amber-800 ring-amber-200/80'
              }`}
            >
              {!branchAllowance.allowBranches && <Lock className="h-3 w-3 shrink-0" />}
              <span>{branchAllowance.statusLabel}</span>
            </span>
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#000000]">
            {activeSchool.name} · Branches
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create and oversee Level 2 Branch Campuses linked to your Main School.
          </p>
        </div>

        {branchAllowance.allowed ? (
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#001B91] whitespace-nowrap self-start sm:self-auto"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Branch Campus</span>
          </button>
        ) : (
          <button
            type="button"
            disabled
            title={
              branchAllowance.errorMessage ||
              '0 Branches Included · Upgrade to Premium Multi-Branch'
            }
            className="inline-flex min-h-[40px] cursor-not-allowed items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-4 text-xs font-semibold text-slate-400 whitespace-nowrap self-start sm:self-auto"
          >
            <Lock className="h-3.5 w-3.5 shrink-0" />
            <span>Add Branch Campus</span>
          </button>
        )}
      </div>

      {/* Plan Branch Limit Upgrade Prompt */}
      {!branchAllowance.allowed && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-amber-950">
                {branchAllowance.reason === 'PLAN_DISALLOWS_BRANCHES'
                  ? '0 Branches Included · Upgrade to Premium Multi-Branch'
                  : branchAllowance.statusLabel}
              </p>
              <p className="mt-0.5 text-xs text-amber-800">
                {branchAllowance.planName} includes{' '}
                {branchAllowance.maxBranches === 0
                  ? '0 branches allowed'
                  : `up to ${formatNumber(branchAllowance.maxBranches ?? 0)} branches`}
                . {branchAllowance.errorMessage}
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/subscription"
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#001B91] whitespace-nowrap"
          >
            <CreditCard className="h-3.5 w-3.5" />
            <span>Subscription Plans</span>
          </Link>
        </div>
      )}

      {/* Main School Network KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Linked Level 2 Branches</p>
          <p className="mt-2 font-display text-2xl font-bold text-[#000000] tabular-nums">
            {formatNumber(activeBranches.length)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Directly under {activeSchool.code}</p>
        </div>
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Main Campus Students</p>
          <p className="mt-2 font-display text-2xl font-bold text-[#000000] tabular-nums">
            {formatNumber(activeSchool.stats.studentsCount)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Level 1 primary campus</p>
        </div>
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Combined Network Students</p>
          <p className="mt-2 font-display text-2xl font-bold text-[#000000] tabular-nums">
            {formatNumber(networkStudents)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Main School + all branches</p>
        </div>
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Combined HR & Staff</p>
          <p className="mt-2 font-display text-2xl font-bold text-[#000000] tabular-nums">
            {formatNumber(networkStaff)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Faculty across network</p>
        </div>
      </div>

      {/* Branches List or Empty State */}
      <div className="rounded-xl border border-[#D4D8E8] bg-white overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="font-display text-sm font-semibold text-[#000000]">
              Branch Campuses ({formatNumber(activeBranches.length)})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Each branch operates as a Level 2 campus and inherits {activeSchool.planName}.
            </p>
          </div>
          <span className="hidden sm:inline font-mono text-[11px] text-slate-400">
            parentSchoolId: {activeSchool.id}
          </span>
        </div>

        {activeBranches.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#0023BC]">
              <GitBranch className="h-5 w-5" />
            </div>
            <h3 className="mt-3 font-display text-sm font-semibold text-[#000000]">
              No branch campuses added yet
            </h3>
            <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
              {branchAllowance.allowed
                ? `Add your first Level 2 Branch Campus under ${activeSchool.name}. It will appear indented in the Campus Switcher and inherit your active subscription plan.`
                : '0 Branches Included · Upgrade to Premium Multi-Branch to add Level 2 Branch Campuses under your Main School.'}
            </p>
            {branchAllowance.allowed ? (
              <button
                type="button"
                onClick={() => setAddModalOpen(true)}
                className="mt-5 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white hover:bg-[#001B91]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add First Branch</span>
              </button>
            ) : (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  disabled
                  className="inline-flex min-h-[40px] cursor-not-allowed items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-4 text-xs font-semibold text-slate-400"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Add First Branch</span>
                </button>
                <Link
                  href="/dashboard/subscription"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white hover:bg-[#001B91]"
                >
                  <CreditCard className="h-3.5 w-3.5" />
                  <span>Upgrade to Premium Multi-Branch</span>
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto overscroll-x-contain">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                  <th className="py-3 pl-6 pr-4">Branch Campus</th>
                  <th className="px-4 py-3">City & Admin</th>
                  <th className="px-4 py-3 text-right">Students</th>
                  <th className="px-4 py-3 text-right">Staff</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="py-3 pl-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeBranches.map((branch) => (
                  <tr key={branch.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="py-3.5 pl-6 pr-4">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#000000]">{branch.name}</span>
                        <CampusLevelBadge isMain={false} />
                      </div>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                        {branch.code} · Level 2 (no sub-branches)
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs font-medium text-[#000000]">{branch.city}</p>
                      <p className="text-xs text-slate-500">
                        {branch.adminName} · {branch.adminEmail}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-medium text-[#000000] tabular-nums">
                      {formatNumber(branch.stats.studentsCount)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-600 tabular-nums">
                      {formatNumber(branch.stats.staffCount)}
                    </td>
                    <td className="px-4 py-3.5">
                      {branch.isActive ? (
                        <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200/80">
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-md bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-200/80">
                          Suspended
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 pl-4 pr-6 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleSchoolActiveStatus(branch.id)}
                          className="inline-flex h-8 items-center gap-1 rounded-md border border-[#D4D8E8] bg-white px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                        >
                          <Power className="h-3 w-3" />
                          <span>{branch.isActive ? 'Suspend' : 'Activate'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveSchoolId(branch.id);
                            router.push('/dashboard');
                          }}
                          className="inline-flex h-8 items-center gap-1 rounded-md bg-[#000000] px-2.5 text-xs font-semibold text-white hover:bg-[#171717] whitespace-nowrap"
                        >
                          <span>Switch View</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Branch Modal locked to this Main School */}
      <AddBranchModal
        parentSchool={addModalOpen ? activeSchool : null}
        onClose={() => setAddModalOpen(false)}
      />
    </div>
  );
}
