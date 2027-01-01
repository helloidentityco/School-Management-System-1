import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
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
import { EdutorentLogo } from '../components/brand/EdutorentLogo';
import { ThemeToggleButton } from '../components/ui/ThemeToggleButton';

const ROLE_DEMO_EMAILS: Record<UserRole, string> = {
  SUPER_ADMIN: 'superadmin@identity.pk',
  ASSOCIATE_ADMIN: 'superadmin@identity.pk',
  SCHOOL_ADMIN: 'admin@alhuda.edu.pk',
  SCHOOL_ASSOCIATE_ADMIN: 'noman.siddiqui@alhuda.edu.pk',
  TEACHER: 'teacher@alhuda.edu.pk',
  STUDENT_PARENT: 'zainab@alhuda.edu.pk',
};

const HERO_METRICS = [
  { value: '2-LEVEL', label: 'MAIN & BRANCH HIERARCHY' },
  { value: '6 ROLES', label: 'ISOLATED WORKSPACES' },
  { value: '7-DAY', label: 'FREE FULL TRIAL' },
  { value: '100% PKR', label: 'TRANSPARENT BILLING' },
];

const CAPABILITY_CARDS = [
  {
    index: '01',
    title: 'School & Branch Admin',
    role: 'SCHOOL_ADMIN' as UserRole,
    kicker: 'CAMPUS GOVERNANCE',
    summary:
      'Oversee admissions, HR rosters, daily attendance, leave approvals, and Level 2 branch campuses from a unified administrative console.',
    icon: Building2,
    bullets: [
      'Level 1 Main Schools can create and manage Level 2 Branch campuses',
      'Enroll students with auto-generated IDs & plan capacity enforcement',
      'Approve employee & student leave requests with automatic balance tracking',
      'Monitor 7-day free trial countdown and PKR subscription plans',
    ],
    ctaLabel: 'Explore Admin Portal',
  },
  {
    index: '02',
    title: 'Teachers & HR',
    role: 'TEACHER' as UserRole,
    kicker: 'FACULTY & WORKFORCE',
    summary:
      'Equip faculty with fast class roll calls, exam gradebooks, homework publishing, lesson pacing plans, and transparent HR leave balances.',
    icon: Users,
    bullets: [
      'Section-wise daily student attendance with live search & one-click save',
      'Draft and publish exam marks with automatic grade calculation',
      'Assign class homework and submit weekly lesson plans for admin review',
      'Dedicated employee attendance sheets and self-service leave applications',
    ],
    ctaLabel: 'Explore Faculty Portal',
  },
  {
    index: '03',
    title: 'Individual Student Login',
    role: 'STUDENT_PARENT' as UserRole,
    kicker: 'PERSONAL PORTAL',
    summary:
      'Every enrolled student receives an isolated, admin-created login ID and password to inspect their own academic progress securely.',
    icon: GraduationCap,
    bullets: [
      'Private student portal scoped strictly to the signed-in student record',
      'Live daily attendance log, attendance rate, and late/leave history',
      'Published exam report cards with subject-wise grades and percentages',
      'Homework completion tracker, yearly calendar, and leave submissions',
    ],
    ctaLabel: 'Explore Student Portal',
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
  const navigate = useNavigate();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');

  const displayPlans = activePlans.length > 0 ? activePlans : SUBSCRIPTION_PLANS;

  const openRoleLogin = (role: UserRole) => {
    navigate('/login', { state: { prefillEmail: ROLE_DEMO_EMAILS[role] } });
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F4F7FC] text-[#060B23] dark:bg-transparent dark:text-[#F8FAFC] flex flex-col">
      {/* ==================== FLOATING GLASSMORPHIC PILL NAVBAR ==================== */}
      <header className="sticky top-0 z-30 w-full px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="identity-pill-nav mx-auto flex h-14 sm:h-16 max-w-[1200px] items-center justify-between gap-2 sm:gap-4 px-2.5 sm:px-5">
          <Link to="/" className="shrink-0 flex items-center pl-0.5 sm:pl-1">
            <span className="sm:hidden">
              <EdutorentLogo size="mark" />
            </span>
            <span className="hidden sm:inline-flex">
              <EdutorentLogo size="sm" />
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#A3B3D3]"
          >
            <a
              href="#features"
              className="hover:text-[#0B1E5B] dark:hover:text-[#B4F73E] transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#architecture"
              className="hover:text-[#0B1E5B] dark:hover:text-[#B4F73E] transition-colors whitespace-nowrap shrink-0"
            >
              Architecture
            </a>
            <a
              href="#pricing"
              className="hover:text-[#0B1E5B] dark:hover:text-[#B4F73E] transition-colors whitespace-nowrap shrink-0"
            >
              Plans &amp; Pricing
            </a>
          </nav>

          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2 shrink-0">
            <ThemeToggleButton />
            <Link
              to={currentUser ? '/dashboard' : '/login'}
              className="identity-btn-secondary min-h-[40px] px-3 sm:px-4 text-xs whitespace-nowrap shrink-0"
            >
              <LogIn className="h-3.5 w-3.5 shrink-0" />
              <span className="min-[420px]:hidden">{currentUser ? 'Portal' : 'Sign In'}</span>
              <span className="hidden min-[420px]:inline">
                {currentUser ? 'Open Dashboard' : 'Sign In'}
              </span>
            </Link>
            <Link
              to="/register-school"
              className="identity-btn-primary min-h-[40px] px-3 sm:px-5 text-xs whitespace-nowrap shrink-0"
            >
              <span className="min-[440px]:hidden">Free Trial</span>
              <span className="hidden min-[440px]:inline">Start Free Trial</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ==================== HERO SECTION ==================== */}
        <section className="identity-grid-bg relative">
          <div className="mx-auto max-w-[1200px] px-4 pt-10 pb-14 sm:px-6 sm:pt-14 sm:pb-18 lg:px-8 lg:pt-16 lg:pb-20">
            <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
              {/* Left Column: Heavy Geometric Headline & CTAs */}
              <div className="flex flex-col justify-center lg:col-span-6">
                <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#DCE4F2] bg-white px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-widest text-[#0B1E5B] dark:border-[#4F75FF]/35 dark:bg-[#0C153A] dark:text-[#A3B3D3]">
                  <span
                    className="h-2 w-2 rounded-full bg-[#3F6212] dark:bg-[#B4F73E]"
                    aria-hidden="true"
                  />
                  <span>Multi-Tenant Campus Operating System</span>
                </span>

                <h1 className="mt-5 font-display text-4xl font-black uppercase tracking-[-0.03em] text-[#060B23] dark:text-[#F8FAFC] sm:text-5xl xl:text-[3.4rem] leading-[1.03] [text-wrap:balance]">
                  ONE PLATFORM.{' '}
                  <span className="identity-gradient-text">EVERY CAMPUS.</span>{' '}
                  ZERO CHAOS.
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#475569] dark:text-[#A3B3D3]">
                  Built for growing educational networks across Pakistan. Unify multi-campus
                  school operations, faculty HR &amp; attendance workflows, payroll, fee vouchers,
                  and individual student portals under strict 2-level governance.
                </p>

                {/* Primary + Secondary Pill CTAs */}
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    to="/register-school"
                    className="identity-btn-primary h-12 min-h-[44px] px-7 text-sm whitespace-nowrap"
                  >
                    <span>Start 7-Day Free Trial</span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </Link>
                  <Link
                    to={currentUser ? '/dashboard' : '/login'}
                    className="identity-btn-secondary h-12 min-h-[44px] px-7 text-sm whitespace-nowrap"
                  >
                    <LogIn className="h-4 w-4 shrink-0 text-[#2F5BFF] dark:text-[#B4F73E]" />
                    <span>{currentUser ? 'Open Active Dashboard' : 'Sign In to Workspace'}</span>
                  </Link>
                </div>

                {/* Verification Highlights */}
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-[#DCE4F2] pt-5 text-xs font-medium text-[#475569] dark:border-[#4F75FF]/20 dark:text-[#A3B3D3]">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-[#2F5BFF] dark:text-[#B4F73E]" />
                    <span>7-day full-feature trial in PKR</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-[#2F5BFF] dark:text-[#B4F73E]" />
                    <span>No credit card required</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-[#2F5BFF] dark:text-[#B4F73E]" />
                    <span>Strict tenant privacy isolation</span>
                  </span>
                </div>
              </div>

              {/* Right Column: Executive PKR Tiers & Pillars Preview Card */}
              <div className="lg:col-span-6 flex flex-col">
                <div className="identity-card flex flex-1 flex-col overflow-hidden rounded-3xl">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE4F2] bg-[#0B1E5B] px-6 py-4 text-white dark:border-[#4F75FF]/25 dark:bg-[#0B1642]">
                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#B4F73E]">
                        Transparent Monthly Billing
                      </p>
                      <h2 className="mt-0.5 font-display text-base font-bold tracking-tight text-white">
                        PKR Subscription Tiers
                      </h2>
                    </div>
                    <span className="inline-flex items-center rounded-full bg-[#B4F73E] px-3 py-1 text-[11px] font-bold text-[#04071A] whitespace-nowrap">
                      7-Day Free Trial
                    </span>
                  </div>

                  {/* Live PKR Subscription Tiers List */}
                  <div className="divide-y divide-[#E6EAF5] px-6 dark:divide-[#4F75FF]/15">
                    {displayPlans.slice(0, 3).map((plan, idx) => (
                      <div
                        key={plan.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-4"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[11px] font-bold text-[#2F5BFF] dark:text-[#B4F73E] tabular-nums">
                              0{idx + 1}
                            </span>
                            <span className="font-display text-sm font-bold text-[#060B23] dark:text-[#F8FAFC]">
                              {plan.name}
                            </span>
                            {plan.recommended && (
                              <span className="inline-flex items-center rounded-full bg-[#ECFCCB] px-2 py-0.5 text-[10px] font-bold text-[#3F6212] dark:bg-[#B4F73E] dark:text-[#04071A] whitespace-nowrap">
                                Popular
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 pl-6 text-xs text-[#64748B] dark:text-[#889BC2]">
                            {plan.maxStudentsLabel} students · {plan.branchAllowanceLabel}
                          </p>
                        </div>

                        <div className="text-right tabular-nums shrink-0">
                          <span className="font-mono text-base font-bold text-[#0B1E5B] dark:text-[#B4F73E]">
                            {formatPKR(plan.monthlyPrice)}
                          </span>
                          <span className="text-xs text-[#64748B] dark:text-[#889BC2]">/mo</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Platform Pillars Block */}
                  <div className="mt-auto border-t border-[#DCE4F2] bg-[#F8FAFD] px-6 py-5 dark:border-[#4F75FF]/20 dark:bg-[#0C153A]">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#2F5BFF] dark:text-[#B4F73E]">
                      Core Platform Pillars
                    </p>
                    <div className="mt-3.5 space-y-3">
                      {PLATFORM_PILLARS.map(({ code, title, detail, icon: Icon }) => (
                        <div key={code} className="flex items-start gap-3">
                          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#DCE4F2] bg-white text-[#2F5BFF] dark:border-[#4F75FF]/35 dark:bg-[#080F2C] dark:text-[#B4F73E]">
                            <Icon className="h-3.5 w-3.5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#060B23] dark:text-[#F8FAFC]">
                              {title}
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-[#475569] dark:text-[#A3B3D3]">
                              {detail}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom KPI / Metrics Strip */}
            <div className="identity-card mt-10 grid grid-cols-2 divide-y divide-[#E6EAF5] overflow-hidden rounded-2xl sm:grid-cols-4 sm:divide-x sm:divide-y-0 dark:divide-[#4F75FF]/15">
              {HERO_METRICS.map((metric) => (
                <div key={metric.label} className="px-5 py-4 text-center sm:py-5">
                  <p className="font-mono text-xl font-bold tracking-tight text-[#0B1E5B] dark:text-[#B4F73E] sm:text-2xl tabular-nums">
                    {metric.value}
                  </p>
                  <p className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#64748B] dark:text-[#889BC2]">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== CORE CAPABILITIES SECTION ==================== */}
        <section
          id="features"
          className="border-t border-[#DCE4F2] py-18 dark:border-[#4F75FF]/18"
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#2F5BFF] dark:text-[#B4F73E]">
                  Role-Specific Workspaces
                </p>
                <h2 className="mt-2 font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#060B23] dark:text-[#F8FAFC] sm:text-3xl [text-wrap:balance]">
                  Purpose-built modules for admins, faculty &amp; students.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#475569] dark:text-[#A3B3D3]">
                Each stakeholder signs into an isolated workspace scoped strictly to their campus
                permissions and assigned academic records.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {CAPABILITY_CARDS.map(
                ({ index, title, role, kicker, summary, icon: Icon, bullets, ctaLabel }) => (
                  <div
                    key={title}
                    className="identity-card group flex flex-col justify-between rounded-3xl p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2F5BFF]/60 dark:hover:border-[#B4F73E]/45"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#2F5BFF] dark:text-[#B4F73E] tabular-nums">
                          {index} · {kicker}
                        </span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCE4F2] bg-[#EEF2FF] text-[#0B1E5B] dark:border-[#4F75FF]/35 dark:bg-[#0C153A] dark:text-[#B4F73E]">
                          <Icon className="h-[18px] w-[18px]" />
                        </div>
                      </div>

                      <h3 className="mt-5 font-display text-lg font-bold tracking-tight text-[#060B23] dark:text-[#F8FAFC]">
                        {title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-[#A3B3D3]">
                        {summary}
                      </p>

                      <ul className="mt-5 space-y-2.5 border-t border-[#E6EAF5] pt-5 text-xs text-[#475569] dark:border-[#4F75FF]/15 dark:text-[#CBD5E1]">
                        {bullets.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2F5BFF] dark:text-[#B4F73E]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 pt-3 border-t border-[#E6EAF5] dark:border-[#4F75FF]/15">
                      <button
                        type="button"
                        onClick={() => openRoleLogin(role)}
                        className="inline-flex min-h-[40px] w-full items-center justify-between rounded-full px-3 text-xs font-bold uppercase tracking-wider text-[#0B1E5B] transition-colors hover:bg-[#EEF2FF] dark:text-[#B4F73E] dark:hover:bg-[#0C153A] whitespace-nowrap"
                      >
                        <span>{ctaLabel}</span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                          EXPLORE
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </section>

        {/* ==================== ARCHITECTURE & ISOLATION BAND ==================== */}
        <section
          id="architecture"
          className="border-t border-[#DCE4F2] py-16 dark:border-[#4F75FF]/18"
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#2F5BFF] dark:text-[#B4F73E]">
                  Enterprise Multi-Tenant Design
                </p>
                <h2 className="mt-2 font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#060B23] dark:text-[#F8FAFC] sm:text-3xl [text-wrap:balance]">
                  Governance &amp; privacy engineered into every layer.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#475569] dark:text-[#A3B3D3]">
                  Identity separates platform billing from institutional data so every Main School,
                  Branch Campus, Teacher, and Student operates inside strict boundaries.
                </p>
                <button
                  type="button"
                  onClick={() => openRoleLogin('SUPER_ADMIN')}
                  className="identity-btn-secondary mt-6 min-h-[42px] px-5 text-xs whitespace-nowrap"
                >
                  <ShieldCheck className="h-4 w-4 text-[#2F5BFF] dark:text-[#B4F73E]" />
                  <span>Explore Super Admin Console</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
                {[
                  {
                    idx: '01',
                    tag: 'Level 1 -> Level 2',
                    title: 'Strict 2-Level Hierarchy',
                    text: 'Main Schools own Branch Campuses directly. Branches cannot create sub-branches, keeping reporting flat and auditable.',
                  },
                  {
                    idx: '02',
                    tag: 'Zero Data Leakage',
                    title: 'Super Admin Isolation',
                    text: 'Super Admins govern tenants, plans, and payments only — never viewing private student rosters, marks, or attendance.',
                  },
                  {
                    idx: '03',
                    tag: 'Role-Locked Auth',
                    title: 'Admin-Provisioned IDs',
                    text: 'Campus Admins issue individual login IDs and passwords for teachers and students with instant class-scoped access.',
                  },
                ].map((item) => (
                  <div
                    key={item.idx}
                    className="identity-card rounded-2xl p-5 transition-colors hover:border-[#2F5BFF]/50 dark:hover:border-[#B4F73E]/40"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#2F5BFF] dark:text-[#B4F73E] tabular-nums">
                        {item.idx}
                      </span>
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wide text-[#64748B] dark:text-[#889BC2]">
                        {item.tag}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-sm font-bold text-[#060B23] dark:text-[#F8FAFC]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-[#A3B3D3]">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ==================== PKR SUBSCRIPTION PLANS SECTION ==================== */}
        <section
          id="pricing"
          className="border-t border-[#DCE4F2] py-18 dark:border-[#4F75FF]/18"
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#2F5BFF] dark:text-[#B4F73E]">
                  PKR Subscription Plans
                </p>
                <h2 className="mt-2 font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#060B23] dark:text-[#F8FAFC] sm:text-3xl [text-wrap:balance]">
                  Predictable PKR pricing built for growing school networks.
                </h2>
              </div>

              {/* Monthly / Yearly Segmented Control */}
              <div
                role="group"
                aria-label="Billing cycle selector"
                className="identity-card inline-flex w-fit items-center gap-1 rounded-full p-1 shrink-0"
              >
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  aria-pressed={billingCycle === 'monthly'}
                  className={`min-h-[38px] rounded-full px-4 text-xs font-bold transition-colors whitespace-nowrap ${
                    billingCycle === 'monthly'
                      ? 'bg-[#0B1E5B] text-white dark:bg-[#3366FF]'
                      : 'text-[#475569] hover:text-[#060B23] dark:text-[#A3B3D3] dark:hover:text-[#F8FAFC]'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('yearly')}
                  aria-pressed={billingCycle === 'yearly'}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 text-xs font-bold transition-colors whitespace-nowrap ${
                    billingCycle === 'yearly'
                      ? 'bg-[#0B1E5B] text-white dark:bg-[#3366FF]'
                      : 'text-[#475569] hover:text-[#060B23] dark:text-[#A3B3D3] dark:hover:text-[#F8FAFC]'
                  }`}
                >
                  <span>Yearly</span>
                  <span className="rounded-full bg-[#B4F73E] px-2 py-0.5 text-[10px] font-bold text-[#04071A]">
                    -20%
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
                    className={`flex flex-col justify-between rounded-3xl border p-6 transition-all duration-200 ${
                      isRecommended
                        ? 'border-[#2F5BFF] bg-[#0B1E5B] text-white shadow-[0_18px_48px_-14px_rgba(47,91,255,0.45)] dark:border-[#B4F73E]/50 dark:bg-[#0D1A4C]'
                        : 'identity-card text-[#060B23] dark:text-[#F8FAFC]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${
                            isRecommended
                              ? 'text-[#C7D2FE]'
                              : 'text-[#64748B] dark:text-[#889BC2]'
                          }`}
                        >
                          {plan.audience}
                        </span>
                        {isRecommended && (
                          <span className="inline-flex items-center rounded-full bg-[#B4F73E] px-2.5 py-0.5 text-[10px] font-bold text-[#04071A] whitespace-nowrap">
                            Most Popular
                          </span>
                        )}
                      </div>

                      <h3
                        className={`mt-2 font-display text-xl font-bold ${
                          isRecommended ? 'text-white' : 'text-[#060B23] dark:text-[#F8FAFC]'
                        }`}
                      >
                        {plan.name}
                      </h3>

                      <div className="mt-4 flex items-baseline gap-1.5 tabular-nums">
                        <span
                          className={`font-mono text-3xl font-bold tracking-tight ${
                            isRecommended
                              ? 'text-[#B4F73E]'
                              : 'text-[#0B1E5B] dark:text-[#F8FAFC]'
                          }`}
                        >
                          {formatPKR(price)}
                        </span>
                        <span
                          className={`text-xs font-medium ${
                            isRecommended
                              ? 'text-white/80'
                              : 'text-[#64748B] dark:text-[#889BC2]'
                          }`}
                        >
                          / mo {billingCycle === 'yearly' ? '(yearly)' : ''}
                        </span>
                      </div>

                      <p
                        className={`mt-2.5 text-xs leading-relaxed ${
                          isRecommended
                            ? 'text-white/85'
                            : 'text-[#475569] dark:text-[#A3B3D3]'
                        }`}
                      >
                        {plan.description}
                      </p>

                      {/* Capacity Summary */}
                      <div
                        className={`mt-5 grid grid-cols-2 gap-2 rounded-2xl border p-3.5 text-xs tabular-nums ${
                          isRecommended
                            ? 'border-white/15 bg-white/10 text-white'
                            : 'border-[#DCE4F2] bg-[#F8FAFD] text-[#060B23] dark:border-[#4F75FF]/20 dark:bg-[#0C153A] dark:text-[#F8FAFC]'
                        }`}
                      >
                        <div>
                          <p
                            className={`text-[10px] font-mono uppercase tracking-wider ${
                              isRecommended
                                ? 'text-white/75'
                                : 'text-[#64748B] dark:text-[#889BC2]'
                            }`}
                          >
                            Students
                          </p>
                          <p className="mt-0.5 font-bold">{plan.maxStudentsLabel}</p>
                        </div>
                        <div>
                          <p
                            className={`text-[10px] font-mono uppercase tracking-wider ${
                              isRecommended
                                ? 'text-white/75'
                                : 'text-[#64748B] dark:text-[#889BC2]'
                            }`}
                          >
                            HR &amp; Staff
                          </p>
                          <p className="mt-0.5 font-bold">{plan.maxStaffLabel}</p>
                        </div>
                        <div className="col-span-2 border-t border-current/15 pt-2">
                          <p className="text-[11px] font-semibold">
                            {plan.branchAllowanceLabel}
                          </p>
                        </div>
                      </div>

                      <ul
                        className={`mt-5 space-y-2.5 text-xs ${
                          isRecommended
                            ? 'text-white/90'
                            : 'text-[#475569] dark:text-[#CBD5E1]'
                        }`}
                      >
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <Check
                              className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                                isRecommended
                                  ? 'text-[#B4F73E]'
                                  : 'text-[#2F5BFF] dark:text-[#B4F73E]'
                              }`}
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      to="/register-school"
                      className={`mt-7 min-h-[44px] w-full text-xs whitespace-nowrap ${
                        isRecommended ? 'identity-btn-primary' : 'identity-btn-secondary'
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
          <div className="relative overflow-hidden rounded-3xl border border-[#4F75FF]/35 bg-[#0B1E5B] px-6 py-10 text-white sm:px-10 dark:bg-[#0B1642]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#3366FF]/25 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#B4F73E]/15 blur-3xl"
            />
            <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#B4F73E]">
                  Launch Your Campus Workspace Today
                </p>
                <h2 className="mt-2 font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-white sm:text-3xl [text-wrap:balance]">
                  Start your 7-day free trial with instant provisioning.
                </h2>
                <p className="mt-2 text-sm text-white/80">
                  Enroll students, organize faculty HR &amp; attendance, and upgrade seamlessly on
                  PKR plans as your institution expands.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/register-school"
                  className="identity-btn-primary h-12 min-h-[44px] px-7 text-sm whitespace-nowrap"
                >
                  <span>Start 7-Day Free Trial</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex h-12 min-h-[44px] items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Sign In</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ==================== QUIET FOOTER ==================== */}
      <footer className="print:hidden border-t border-[#DCE4F2] bg-white py-8 dark:border-[#4F75FF]/18 dark:bg-[#060C24]">
        <div className="mx-auto flex max-w-[1200px] flex-col md:flex-row items-center justify-between gap-4 px-4 text-xs text-[#64748B] dark:text-[#889BC2] sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
            <span className="text-xs font-medium text-slate-600 dark:text-[#A3B3D3]">
              Powered by :
            </span>
            <IdentityLogo size="sm" showProductTag={false} />
            <p className="text-xs text-[#64748B] dark:text-[#889BC2]">
              © 2026 Identity. Multi-Tenant Campus Management Platform.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <a
              href="#features"
              className="hover:text-[#060B23] dark:hover:text-[#B4F73E] transition-colors"
            >
              Features
            </a>
            <a
              href="#architecture"
              className="hover:text-[#060B23] dark:hover:text-[#B4F73E] transition-colors"
            >
              Architecture
            </a>
            <a
              href="#pricing"
              className="hover:text-[#060B23] dark:hover:text-[#B4F73E] transition-colors"
            >
              Plans &amp; Pricing
            </a>
            <Link
              to="/register-school"
              className="hover:text-[#060B23] dark:hover:text-[#B4F73E] transition-colors"
            >
              7-Day Free Trial
            </Link>
            <Link
              to="/login"
              className="hover:text-[#060B23] dark:hover:text-[#B4F73E] transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
