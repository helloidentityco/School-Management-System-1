'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Building2,
  Check,
  GitBranch,
  GraduationCap,
  KeyRound,
  Lock,
  LogIn,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import {
  BillingCycle,
  SUBSCRIPTION_PLANS,
  UserRole,
  formatPKR,
} from '../lib/types';
import { IdentityLogo } from '../components/brand/IdentityLogo';

const ROLE_DEMO_EMAILS: Record<UserRole, string> = {
  SUPER_ADMIN: 'superadmin@identity.pk',
  ASSOCIATE_ADMIN: 'superadmin@identity.pk',
  SCHOOL_ADMIN: 'admin@alhuda.edu.pk',
  STAFF_ADMIN: 'noman.siddiqui@alhuda.edu.pk',
  TEACHER: 'teacher@alhuda.edu.pk',
  STUDENT_PARENT: 'zainab@alhuda.edu.pk',
};

const CAPABILITY_CARDS = [
  {
    index: '01',
    title: 'School & Branch Admin',
    role: 'SCHOOL_ADMIN' as UserRole,
    kicker: 'Campus Operations & Governance',
    summary:
      'Oversee admissions, HR rosters, daily attendance, leave approvals, and Level 2 branch campuses from a unified administrative console.',
    icon: Building2,
    bullets: [
      'Level 1 Main Schools can create and manage Level 2 Branch campuses',
      'Enroll students with auto-generated IDs & plan capacity enforcement',
      'Approve employee & student leave requests with automatic balance tracking',
      'Monitor 7-day free trial countdown and PKR subscription plans',
    ],
    ctaLabel: 'Sign in as School Admin',
  },
  {
    index: '02',
    title: 'Teachers & HR',
    role: 'TEACHER' as UserRole,
    kicker: 'Faculty Academics & Workforce',
    summary:
      'Equip faculty with fast class roll calls, exam gradebooks, homework publishing, lesson pacing plans, and transparent HR leave balances.',
    icon: Users,
    bullets: [
      'Section-wise daily student attendance with live search & one-click save',
      'Draft and publish exam marks with automatic grade calculation',
      'Assign class homework and submit weekly lesson plans for admin review',
      'Dedicated employee attendance sheets and self-service leave applications',
    ],
    ctaLabel: 'Sign in as Teacher',
  },
  {
    index: '03',
    title: 'Individual Student Login',
    role: 'STUDENT_PARENT' as UserRole,
    kicker: 'Admin-Issued Personal Credentials',
    summary:
      'Every enrolled student receives an isolated, admin-created login ID and password to inspect their own academic progress securely.',
    icon: GraduationCap,
    bullets: [
      'Private student portal scoped strictly to the signed-in student record',
      'Live daily attendance log, attendance rate, and late/leave history',
      'Published exam report cards with subject-wise grades and percentages',
      'Homework completion tracker, yearly calendar, and leave submissions',
    ],
    ctaLabel: 'Sign in as Student',
  },
];

const PLATFORM_PILLARS = [
  {
    code: '01',
    title: '2-Level Hierarchy: Main School -> Branch',
    detail:
      'Level 1 Main Schools can provision Level 2 Branches. Sub-branches under branches are blocked by architecture.',
    icon: GitBranch,
  },
  {
    code: '02',
    title: 'Strict Super Admin Privacy Isolation',
    detail:
      'Platform Super Admins oversee subscriptions, plans, and tenant billing with zero access to private teacher or student records.',
    icon: Lock,
  },
  {
    code: '03',
    title: 'Individual Admin-Created Student IDs & Passwords',
    detail:
      'School Admins provision unique admission credentials so every student signs in directly to their personal academic record.',
    icon: KeyRound,
  },
];

export function LandingPage() {
  const { currentUser, activePlans } = useTenant();
  const router = useRouter();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');

  const displayPlans = activePlans.length > 0 ? activePlans : SUBSCRIPTION_PLANS;

  const openRoleLogin = (role: UserRole) => {
    router.push(`/login?email=${encodeURIComponent(ROLE_DEMO_EMAILS[role])}`);
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F4F6FC] text-[#000000] flex flex-col">
      {/* ==================== TOP NAVIGATION BAR ==================== */}
      <header className="sticky top-0 z-20 overflow-x-clip border-b border-[#D4D8E8] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-14 sm:h-16 max-w-[1200px] items-center justify-between gap-2 sm:gap-4 lg:gap-8 px-3 sm:px-6 lg:px-8">
          <Link href="/" className="shrink-0 flex items-center">
            <span className="sm:hidden">
              <IdentityLogo size="mark" showProductTag={false} />
            </span>
            <span className="hidden sm:inline-flex">
              <IdentityLogo size="sm" showProductTag={false} />
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <a
              href="#features"
              className="hover:text-[#0023BC] transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#pricing"
              className="hover:text-[#0023BC] transition-colors whitespace-nowrap shrink-0"
            >
              Plans &amp; Pricing
            </a>
            <a
              href="#architecture"
              className="hover:text-[#0023BC] transition-colors whitespace-nowrap shrink-0"
            >
              Architecture
            </a>
          </nav>

          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5 shrink-0">
            <Link
              href={currentUser ? '/dashboard' : '/login'}
              className="inline-flex h-9 sm:h-10 items-center gap-1.5 rounded-lg border border-[#000000] bg-white px-2.5 sm:px-4 text-xs font-semibold text-[#000000] transition-colors hover:bg-[#0023BC] hover:border-[#0023BC] hover:text-white whitespace-nowrap shrink-0"
            >
              <LogIn className="h-3.5 w-3.5 shrink-0" />
              <span className="min-[420px]:hidden">{currentUser ? 'Dashboard' : 'Sign In'}</span>
              <span className="hidden min-[420px]:inline">
                {currentUser ? 'Open Dashboard' : 'Sign In'}
              </span>
            </Link>
            <Link
              href="/register-school"
              className="inline-flex h-9 sm:h-10 items-center gap-1 sm:gap-1.5 rounded-lg bg-[#B8F00F] px-2.5 sm:px-4 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap shrink-0"
            >
              <span className="min-[420px]:hidden">Free Trial</span>
              <span className="hidden min-[420px]:inline">Start 7-Day Free Trial</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ==================== HERO SECTION ==================== */}
        <section className="mx-auto max-w-[1200px] px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-18 lg:pb-22">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            {/* Left Column: Value Proposition & CTAs */}
            <div className="flex flex-col justify-center lg:col-span-6">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#0023BC] px-3.5 py-1.5 text-xs font-semibold text-white">
                <span className="h-2 w-2 rounded-full bg-[#B8F00F]" aria-hidden="true" />
                <span>Multi-Tenant School &amp; HR Operating System</span>
              </span>

              <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-[#000000] sm:text-5xl [text-wrap:balance] leading-[1.09]">
                Operate multi-campus schools, HR, and student portals from one workspace.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
                Built for growing educational networks across Pakistan. Unify multi-campus school
                operations, faculty HR &amp; attendance workflows, and individual student portals
                under a strict 2-level governance model.
              </p>

              {/* Primary + Secondary CTAs */}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/register-school"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#B8F00F] px-6 text-sm font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap"
                >
                  <span>Start 7-Day Free Trial</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
                <Link
                  href={currentUser ? '/dashboard' : '/login'}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#000000] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#0023BC] whitespace-nowrap"
                >
                  <LogIn className="h-4 w-4 shrink-0 text-[#B8F00F]" />
                  <span>{currentUser ? 'Open Active Dashboard' : 'Sign In to Workspace'}</span>
                </Link>
              </div>

              {/* Concise Unboxed Verification Highlights */}
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-[#D4D8E8] pt-5 text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-[#0023BC]" />
                  <span>7-day full-feature trial in PKR</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-[#0023BC]" />
                  <span>No credit card required</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-[#0023BC]" />
                  <span>Zero public tenant data exposure</span>
                </span>
              </div>
            </div>

            {/* Right Column: Executive SaaS Preview Card */}
            <div className="lg:col-span-6 flex flex-col">
              <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white">
                {/* Royal Blue Executive Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0023BC] px-6 py-4 text-white">
                  <div>
                    <p className="text-xs font-medium text-white/80">Transparent Monthly Billing</p>
                    <h2 className="font-display text-base font-bold tracking-tight text-white">
                      PKR Subscription Tiers
                    </h2>
                  </div>
                  <span className="inline-flex items-center rounded-md bg-[#B8F00F] px-2.5 py-1 text-xs font-bold text-[#000000] whitespace-nowrap">
                    7-Day Free Trial Included
                  </span>
                </div>

                {/* Live PKR Subscription Tiers List */}
                <div className="divide-y divide-[#E6EAF5] px-6">
                  {displayPlans.slice(0, 3).map((plan) => (
                    <div
                      key={plan.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-4"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-sm font-bold text-[#000000]">
                            {plan.name}
                          </span>
                          {plan.recommended && (
                            <span className="inline-flex items-center rounded bg-[#B8F00F] px-2 py-0.5 text-[11px] font-bold text-[#000000] whitespace-nowrap">
                              Most Popular
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {plan.maxStudentsLabel} students · {plan.branchAllowanceLabel}
                        </p>
                      </div>

                      <div className="text-right tabular-nums shrink-0">
                        <span className="font-display text-base font-bold text-[#0023BC]">
                          {formatPKR(plan.monthlyPrice)}
                        </span>
                        <span className="text-xs text-slate-500">/mo</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Platform Pillars Block */}
                <div className="mt-auto border-t border-[#D4D8E8] bg-[#F4F6FC] px-6 py-5">
                  <p className="font-display text-xs font-bold tracking-tight text-[#000000]">
                    Core Platform Pillars
                  </p>
                  <div className="mt-3.5 space-y-3">
                    {PLATFORM_PILLARS.map(({ code, title, detail, icon: Icon }) => (
                      <div key={code} className="flex items-start gap-3">
                        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0023BC] text-[#B8F00F]">
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#000000]">{title}</p>
                          <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== CORE CAPABILITIES SECTION ==================== */}
        <section id="features" className="border-t border-[#D4D8E8] bg-white py-18">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-bold text-[#0023BC]">Role-Specific Workspaces</p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#000000] sm:text-3xl [text-wrap:balance]">
                  Purpose-built modules for administrators, faculty, and students.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-slate-600">
                Each stakeholder signs into an isolated workspace scoped strictly to their campus
                permissions and assigned academic records.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {CAPABILITY_CARDS.map(
                ({ index, title, role, kicker, summary, icon: Icon, bullets, ctaLabel }) => (
                  <div
                    key={title}
                    className="flex flex-col justify-between rounded-2xl border border-[#D4D8E8] bg-[#F4F6FC]/60 p-6 transition-colors hover:border-[#0023BC] hover:bg-white"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#0023BC] tabular-nums">
                          {index}. {kicker}
                        </span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0023BC] text-white">
                          <Icon className="h-4 w-4" />
                        </div>
                      </div>

                      <h3 className="mt-4 font-display text-lg font-bold text-[#000000]">
                        {title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">{summary}</p>

                      <ul className="mt-5 space-y-2.5 border-t border-[#D4D8E8] pt-5 text-xs text-slate-700">
                        {bullets.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0023BC]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 pt-2">
                      <button
                        type="button"
                        onClick={() => openRoleLogin(role)}
                        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#000000] bg-white px-4 text-xs font-bold text-[#000000] transition-colors hover:bg-[#000000] hover:text-white whitespace-nowrap"
                      >
                        <span>{ctaLabel}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </section>

        {/* ==================== ARCHITECTURE & ISOLATION BAND ==================== */}
        <section id="architecture" className="border-t border-[#D4D8E8] bg-[#F4F6FC] py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <p className="text-xs font-bold text-[#0023BC]">Enterprise Multi-Tenant Design</p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#000000] sm:text-3xl [text-wrap:balance]">
                  Governance and privacy engineered into every layer.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Identity separates platform billing from institutional data so every Main School,
                  Branch Campus, Teacher, and Student operates inside strict boundaries.
                </p>
                <button
                  type="button"
                  onClick={() => openRoleLogin('SUPER_ADMIN')}
                  className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#001B91] whitespace-nowrap"
                >
                  <ShieldCheck className="h-4 w-4 text-[#B8F00F]" />
                  <span>Explore Super Admin Console</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
                <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
                  <p className="font-mono text-xs font-bold text-[#0023BC]">Level 1 -&gt; Level 2</p>
                  <h3 className="mt-2 font-display text-sm font-bold text-[#000000]">
                    Strict 2-Level Hierarchy
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    Main Schools own Branch Campuses directly. Branches cannot create sub-branches,
                    keeping reporting and billing flat and auditable.
                  </p>
                </div>

                <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
                  <p className="font-mono text-xs font-bold text-[#0023BC]">Zero Data Leakage</p>
                  <h3 className="mt-2 font-display text-sm font-bold text-[#000000]">
                    Super Admin Isolation
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    Super Admins govern tenants, plans, and payments only — never viewing private
                    student rosters, exam marks, or staff attendance sheets.
                  </p>
                </div>

                <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
                  <p className="font-mono text-xs font-bold text-[#0023BC]">Role-Locked Auth</p>
                  <h3 className="mt-2 font-display text-sm font-bold text-[#000000]">
                    Admin-Provisioned IDs
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    Campus Admins issue individual login IDs and passwords for teachers and
                    students with instant access to their assigned classes.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== PKR SUBSCRIPTION PLANS SECTION ==================== */}
        <section id="pricing" className="border-t border-[#D4D8E8] bg-white py-18">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-bold text-[#0023BC]">PKR Subscription Plans</p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#000000] sm:text-3xl [text-wrap:balance]">
                  Predictable PKR pricing built for single campuses and growing school networks.
                </h2>
              </div>

              {/* Monthly / Yearly Segmented Control */}
              <div
                role="group"
                aria-label="Billing cycle selector"
                className="inline-flex w-fit items-center rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-1 shrink-0"
              >
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  aria-pressed={billingCycle === 'monthly'}
                  className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                    billingCycle === 'monthly'
                      ? 'bg-[#0023BC] text-white'
                      : 'text-slate-600 hover:text-[#000000]'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('yearly')}
                  aria-pressed={billingCycle === 'yearly'}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                    billingCycle === 'yearly'
                      ? 'bg-[#0023BC] text-white'
                      : 'text-slate-600 hover:text-[#000000]'
                  }`}
                >
                  <span>Yearly</span>
                  <span className="rounded bg-[#B8F00F] px-1.5 py-0.5 text-[10px] font-bold text-[#000000]">
                    Save 20%
                  </span>
                </button>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {displayPlans.map((plan) => {
                const price =
                  billingCycle === 'yearly' ? plan.yearlyMonthlyPrice : plan.monthlyPrice;
                const isRecommended = Boolean(plan.recommended);

                return (
                  <div
                    key={plan.id}
                    className={`flex flex-col justify-between rounded-2xl border p-6 transition-colors ${
                      isRecommended
                        ? 'border-[#0023BC] bg-[#0023BC] text-white'
                        : 'border-[#D4D8E8] bg-[#F4F6FC]/50 text-[#000000]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-semibold ${
                            isRecommended ? 'text-white/80' : 'text-slate-500'
                          }`}
                        >
                          {plan.audience}
                        </span>
                        {isRecommended && (
                          <span className="inline-flex items-center rounded bg-[#B8F00F] px-2.5 py-0.5 text-[11px] font-bold text-[#000000] whitespace-nowrap">
                            Most Popular
                          </span>
                        )}
                      </div>

                      <h3
                        className={`mt-2 font-display text-xl font-bold ${
                          isRecommended ? 'text-white' : 'text-[#000000]'
                        }`}
                      >
                        {plan.name}
                      </h3>

                      <div className="mt-4 flex items-baseline gap-1.5 tabular-nums">
                        <span
                          className={`font-display text-3xl font-bold tracking-tight ${
                            isRecommended ? 'text-white' : 'text-[#000000]'
                          }`}
                        >
                          {formatPKR(price)}
                        </span>
                        <span
                          className={`text-xs font-medium ${
                            isRecommended ? 'text-white/80' : 'text-slate-500'
                          }`}
                        >
                          / month {billingCycle === 'yearly' ? '(billed yearly)' : ''}
                        </span>
                      </div>

                      <p
                        className={`mt-2.5 text-xs leading-relaxed ${
                          isRecommended ? 'text-white/85' : 'text-slate-600'
                        }`}
                      >
                        {plan.description}
                      </p>

                      {/* Capacity Summary */}
                      <div
                        className={`mt-5 grid grid-cols-2 gap-2 rounded-xl border p-3 text-xs tabular-nums ${
                          isRecommended
                            ? 'border-white/15 bg-white/10 text-white'
                            : 'border-[#D4D8E8] bg-white text-[#000000]'
                        }`}
                      >
                        <div>
                          <p
                            className={`text-[11px] ${
                              isRecommended ? 'text-white/75' : 'text-slate-500'
                            }`}
                          >
                            Students
                          </p>
                          <p className="mt-0.5 font-bold">{plan.maxStudentsLabel}</p>
                        </div>
                        <div>
                          <p
                            className={`text-[11px] ${
                              isRecommended ? 'text-white/75' : 'text-slate-500'
                            }`}
                          >
                            HR &amp; Staff
                          </p>
                          <p className="mt-0.5 font-bold">{plan.maxStaffLabel}</p>
                        </div>
                        <div className="col-span-2 border-t border-current/10 pt-2">
                          <p className="text-[11px] font-semibold">
                            {plan.branchAllowanceLabel}
                          </p>
                        </div>
                      </div>

                      <ul
                        className={`mt-5 space-y-2.5 text-xs ${
                          isRecommended ? 'text-white/90' : 'text-slate-700'
                        }`}
                      >
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <Check
                              className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                                isRecommended ? 'text-[#B8F00F]' : 'text-[#0023BC]'
                              }`}
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      href="/register-school"
                      className={`mt-7 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold transition-colors whitespace-nowrap ${
                        isRecommended
                          ? 'bg-[#B8F00F] text-[#000000] hover:bg-[#A6DB09]'
                          : 'bg-[#000000] text-white hover:bg-[#0023BC]'
                      }`}
                    >
                      <span>Start {plan.trialDays}-Day Free Trial</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ==================== BOTTOM CONVERSION CTA BAND ==================== */}
        <section className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#0023BC] px-6 py-10 text-white sm:px-10 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-bold text-[#B8F00F]">
                Launch Your Campus Workspace Today
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl [text-wrap:balance]">
                Start your 7-day free trial with instant Main School provisioning.
              </h2>
              <p className="mt-2 text-sm text-white/80">
                Enroll students, organize faculty HR &amp; attendance, and upgrade seamlessly on
                PKR plans as your institution expands.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/register-school"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#B8F00F] px-6 text-sm font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap"
              >
                <span>Start 7-Day Free Trial</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#000000] whitespace-nowrap"
              >
                <LogIn className="h-4 w-4" />
                <span>Sign In</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* ==================== QUIET FOOTER ==================== */}
      <footer className="border-t border-[#D4D8E8] bg-white py-8">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <IdentityLogo size="sm" />
            <p>© 2026 Identity. Multi-Tenant School &amp; HR Management Platform.</p>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a href="#features" className="hover:text-[#000000] transition-colors">
              Features
            </a>
            <a href="#pricing" className="hover:text-[#000000] transition-colors">
              Plans &amp; Pricing
            </a>
            <Link href="/register-school" className="hover:text-[#000000] transition-colors">
              7-Day Free Trial
            </Link>
            <Link href="/login" className="hover:text-[#000000] transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
