import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  Mail,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import { INITIAL_AUTH_ACCOUNTS } from '../lib/mock-data';
import { AuthAccount, ROLE_META, UserRole } from '../lib/types';
import { EducationIllustration } from '../components/auth/EducationIllustration';
import { IdentityLogo } from '../components/brand/IdentityLogo';
import { EdutorentLogo } from '../components/brand/EdutorentLogo';
import { ThemeToggleButton } from '../components/ui/ThemeToggleButton';

interface LocationState {
  from?: string;
  prefillEmail?: string;
}

type RoleFilterValue = 'ALL' | UserRole;

const ROLE_SELECT_OPTIONS: { value: RoleFilterValue; label: string }[] = [
  { value: 'ALL', label: 'All Roles (Auto-Detect by Email)' },
  { value: 'SUPER_ADMIN', label: 'Super Admin' },
  { value: 'ASSOCIATE_ADMIN', label: 'Platform Associate Admin' },
  { value: 'SCHOOL_ADMIN', label: 'Principal / School Admin' },
  { value: 'SCHOOL_ASSOCIATE_ADMIN', label: 'School Associate Admin' },
  { value: 'TEACHER', label: 'Teacher' },
  { value: 'STUDENT_PARENT', label: 'Student' },
];

function formatAccountOptionLabel(
  acc: AuthAccount,
  resolveRoleLabel: (user: AuthAccount) => string
): string {
  if (acc.demoLabel) {
    return `${acc.demoLabel} — ${acc.email}`;
  }
  return `${acc.name} (${resolveRoleLabel(acc)}) — ${acc.email}`;
}

export function LoginPage() {
  const {
    currentUser,
    activeDisplayRoleLabel,
    getUserDisplayRoleLabel,
    authAccounts,
    schools,
    loginWithCredentials,
    logout,
  } = useTenant();

  const navigate = useNavigate();
  const location = useLocation();
  const locState = (location.state as LocationState | null) ?? null;

  const initialMatchedAccount = useMemo(() => {
    if (!locState?.prefillEmail) return null;
    const normalized = locState.prefillEmail.trim().toLowerCase();
    return authAccounts.find((a) => a.email.toLowerCase() === normalized) ?? null;
  }, [authAccounts, locState?.prefillEmail]);

  const [selectedRole, setSelectedRole] = useState<RoleFilterValue>('ALL');
  const [selectedDemoId, setSelectedDemoId] = useState<string>(initialMatchedAccount?.id ?? '');
  const [email, setEmail] = useState<string>(locState?.prefillEmail ?? '');
  const [password, setPassword] = useState<string>(
    initialMatchedAccount?.password ?? (locState?.prefillEmail ? 'demo123' : '')
  );
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  // Filter available accounts by Dropdown 1 (Select Role)
  const filteredAccounts = useMemo(() => {
    if (selectedRole === 'ALL') return authAccounts;
    return authAccounts.filter((acc) => acc.role === selectedRole);
  }, [authAccounts, selectedRole]);

  const initialAccountIds = useMemo(
    () => new Set(INITIAL_AUTH_ACCOUNTS.map((a) => a.id)),
    []
  );

  const preSeededOptions = useMemo(
    () =>
      filteredAccounts.filter(
        (acc) => acc.featuredOnLogin || acc.id === 'usr-alhuda-gulshan-admin'
      ),
    [filteredAccounts]
  );

  const morePreSeededStudentOptions = useMemo(
    () =>
      filteredAccounts.filter(
        (acc) =>
          !acc.featuredOnLogin &&
          acc.id !== 'usr-alhuda-gulshan-admin' &&
          initialAccountIds.has(acc.id)
      ),
    [filteredAccounts, initialAccountIds]
  );

  const customRegisteredOptions = useMemo(
    () =>
      filteredAccounts.filter(
        (acc) =>
          !acc.featuredOnLogin &&
          acc.id !== 'usr-alhuda-gulshan-admin' &&
          !initialAccountIds.has(acc.id)
      ),
    [filteredAccounts, initialAccountIds]
  );

  const selectedAccountObj = useMemo(
    () => authAccounts.find((acc) => acc.id === selectedDemoId) ?? null,
    [authAccounts, selectedDemoId]
  );

  const selectedAccountCampus = useMemo(() => {
    if (!selectedAccountObj?.schoolId) return null;
    return schools.find((s) => s.id === selectedAccountObj.schoolId) ?? null;
  }, [selectedAccountObj, schools]);

  const redirectTarget =
    locState?.from && locState.from.startsWith('/dashboard') ? locState.from : '/dashboard';

  const handleRoleChange = (nextRole: RoleFilterValue) => {
    setSelectedRole(nextRole);
    setError('');

    // If a previously selected demo account no longer matches the chosen role, reset dropdown 2
    if (nextRole !== 'ALL' && selectedAccountObj && selectedAccountObj.role !== nextRole) {
      setSelectedDemoId('');
    }
  };

  const handleDemoAccountChange = (accountId: string) => {
    setSelectedDemoId(accountId);
    setError('');
    if (!accountId) return;

    const acc = authAccounts.find((a) => a.id === accountId);
    if (!acc) return;
    setEmail(acc.email);
    setPassword(acc.password);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setError('Enter your registered email address or choose a Quick Demo account above.');
      return;
    }
    if (!password) {
      setError('Enter your account password.');
      return;
    }

    // Respect Dropdown 1 role filter if user explicitly narrowed to a specific role
    if (selectedRole !== 'ALL') {
      const resolvedEmail =
        normalizedEmail === 'parent@alhuda.edu.pk' || normalizedEmail === 'student@alhuda.edu.pk'
          ? 'zainab@alhuda.edu.pk'
          : normalizedEmail;
      const matched = authAccounts.find((a) => a.email.toLowerCase() === resolvedEmail);
      if (matched && matched.role !== selectedRole) {
        setError(
          `This Login ID belongs to a ${ROLE_META[matched.role].label} account. Switch "Select Role" to ${ROLE_META[matched.role].label} or "All Roles".`
        );
        return;
      }
    }

    const res = loginWithCredentials(normalizedEmail, password);
    if (!res.ok) {
      setError(res.error ?? 'Unable to sign in. Please verify your credentials.');
      return;
    }

    navigate(redirectTarget, { replace: true });
  };

  const handleQuickSignInSelected = () => {
    if (!selectedAccountObj) return;
    setError('');
    const res = loginWithCredentials(selectedAccountObj.email, selectedAccountObj.password);
    if (!res.ok) {
      setError(res.error ?? 'Unable to sign in.');
      return;
    }
    navigate(redirectTarget, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#0B1E5B] text-[#060B23] dark:bg-[#04071A] dark:text-[#F8FAFC] flex flex-col lg:grid lg:grid-cols-12">
      {/* ==================== LEFT PANEL (5 COLS, BRAND CANVAS) ==================== */}
      <aside className="identity-grid-bg relative flex flex-col items-center justify-between overflow-hidden bg-[#0B1E5B] px-6 py-10 text-white sm:px-10 lg:col-span-5 lg:min-h-screen lg:px-12 lg:py-12 dark:bg-[#050B24]">
        {/* Ambient Midnight Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full border border-[#B4F73E]/25 bg-[#3366FF]/20 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -right-24 h-80 w-80 rounded-full border border-[#26C6DA]/20 bg-[#B4F73E]/10 blur-2xl"
        />

        {/* Top-Center Brand Emblem & Title */}
        <div className="relative z-10 flex flex-col items-center text-center">
          <Link
            to="/"
            className="group inline-flex flex-col items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B4F73E]/70"
          >
            <div className="transition-transform duration-200 group-hover:scale-[1.03]">
              <EdutorentLogo size="lg" surface="blue" />
            </div>
          </Link>

          {/* Centered Welcome Headline */}
          <h1 className="mt-6 max-w-md font-display text-xl font-bold leading-snug tracking-tight text-white sm:text-2xl [text-wrap:balance]">
            Complete Campus Automation Platform Designed for Modern Educational Institutions.
          </h1>
        </div>

        {/* Center-Bottom 3D-Style Educational Illustration */}
        <div className="relative z-10 mt-8 w-full flex-1 flex items-center justify-center lg:mt-6">
          <EducationIllustration />
        </div>

        {/* Quiet bottom caption */}
        <p className="relative z-10 mt-6 hidden text-center font-mono text-[11px] uppercase tracking-wider text-white/70 lg:block">
          2-Level Hierarchy · Attendance · HR · Payroll · Student Portal
        </p>
      </aside>

      {/* ==================== RIGHT PANEL (7 COLS, GLASSMORPHIC AUTH SHEET) ==================== */}
      <main className="relative flex flex-1 flex-col justify-between bg-white px-6 py-8 shadow-[-18px_0_48px_rgba(0,0,0,0.22)] rounded-t-[36px] sm:px-10 lg:col-span-7 lg:min-h-screen lg:rounded-t-none lg:rounded-l-[44px] lg:border-l lg:border-[#DCE4F2] lg:px-16 lg:py-10 dark:bg-[#080F2C] dark:lg:border-[#4F75FF]/25">
        {/* Top Navigation Row */}
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-[#000000] whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </Link>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <Link
              to="/register-school"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0023BC] transition-colors hover:text-[#001B91] hover:underline whitespace-nowrap"
            >
              <span>Start 7-Day Free Trial</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <ThemeToggleButton />
          </div>
        </div>

        {/* Centered Form Container */}
        <div className="mx-auto my-8 w-full max-w-md">
          {/* Active Session Notice (if already logged in) */}
          {currentUser && (
            <div className="mb-6 rounded-2xl border border-[#C7D2FE] bg-[#EEF2FF] p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 text-xs">
                  <p className="font-semibold text-[#000000]">
                    Signed in as {currentUser.name}
                  </p>
                  <p className="mt-0.5 text-slate-600">
                    {activeDisplayRoleLabel} · {currentUser.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex h-7 items-center gap-1 rounded-lg border border-[#C7D2FE] bg-white px-2.5 text-[11px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#000000] shrink-0"
                >
                  <LogOut className="h-3 w-3" />
                  <span>Log Out</span>
                </button>
              </div>
              <Link
                to="/dashboard"
                className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-[#000000] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#171717]"
              >
                <span>Continue to Active Dashboard</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          {/* Heading */}
          <div className="text-center">
            <h2 className="font-display text-3xl font-black uppercase tracking-[-0.02em] text-[#060B23] dark:text-[#F8FAFC]">
              SIGN <span className="identity-gradient-text">IN</span>
            </h2>
            <p className="mt-2 text-sm text-[#64748B] dark:text-[#A3B3D3]">
              Select your role or pick a pre-seeded campus account to sign in.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
            {/* Dropdown 1 — Select Role */}
            <div>
              <label
                htmlFor="login-role-select"
                className="mb-1.5 block text-xs font-semibold text-[#000000]"
              >
                Select Role
              </label>
              <div className="relative">
                <ShieldCheck className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0023BC]" />
                <select
                  id="login-role-select"
                  value={selectedRole}
                  onChange={(e) => handleRoleChange(e.target.value as RoleFilterValue)}
                  className="h-12 w-full appearance-none rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] pl-10 pr-10 text-sm font-semibold text-[#0023BC] transition-colors hover:border-[#A5B4FC] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
                >
                  {ROLE_SELECT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value} className="bg-white text-[#000000]">
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0023BC]" />
              </div>
            </div>

            {/* Dropdown 2 — Quick Demo Access */}
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="login-demo-select"
                  className="block text-xs font-semibold text-[#000000]"
                >
                  Quick Demo Access
                </label>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500">
                  <KeyRound className="h-3 w-3 text-[#0023BC]" />
                  <span>demo123</span>
                </span>
              </div>
              <div className="relative">
                <UserCheck className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0023BC]" />
                <select
                  id="login-demo-select"
                  value={selectedDemoId}
                  onChange={(e) => handleDemoAccountChange(e.target.value)}
                  className="h-12 w-full appearance-none rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] pl-10 pr-10 text-sm font-semibold text-[#0023BC] transition-colors hover:border-[#A5B4FC] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
                >
                  <option value="" className="bg-white text-slate-500">
                    Choose a demo account to auto-fill credentials...
                  </option>
                  {preSeededOptions.length > 0 && (
                    <optgroup label="Pre-Seeded Demo Accounts" className="bg-white text-[#000000]">
                      {preSeededOptions.map((acc) => (
                        <option key={acc.id} value={acc.id} className="bg-white text-[#000000]">
                          {formatAccountOptionLabel(acc, getUserDisplayRoleLabel)}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {customRegisteredOptions.length > 0 && (
                    <optgroup
                      label="Created Students, Staff & Schools"
                      className="bg-white text-[#000000]"
                    >
                      {customRegisteredOptions.map((acc) => (
                        <option key={acc.id} value={acc.id} className="bg-white text-[#000000]">
                          {formatAccountOptionLabel(acc, getUserDisplayRoleLabel)}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {morePreSeededStudentOptions.length > 0 && (
                    <optgroup
                      label="More Pre-Seeded Students"
                      className="bg-white text-[#000000]"
                    >
                      {morePreSeededStudentOptions.map((acc) => (
                        <option key={acc.id} value={acc.id} className="bg-white text-[#000000]">
                          {formatAccountOptionLabel(acc, getUserDisplayRoleLabel)}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0023BC]" />
              </div>

              {/* Helper confirmation strip when a demo account is selected */}
              {selectedAccountObj && (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] px-3.5 py-2 text-xs">
                  <div className="flex items-center gap-1.5 min-w-0 text-slate-600">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span className="truncate">
                      Credentials filled ·{' '}
                      <strong className="font-semibold text-[#000000]">
                        {selectedAccountCampus
                          ? selectedAccountCampus.name
                          : 'Platform-Wide Super Admin'}
                      </strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleQuickSignInSelected}
                    className="inline-flex items-center gap-1 font-semibold text-[#0023BC] hover:text-[#001B91] hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>Sign in now</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>

            {/* Subtle Divider */}
            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-[#DCE4F2] dark:border-[#4F75FF]/22" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-white px-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#64748B] dark:bg-[#080F2C] dark:text-[#889BC2]">
                  Account Credentials
                </span>
              </div>
            </div>

            {/* Login ID / Email Address */}
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-semibold text-[#000000]"
              >
                Login ID / Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-email"
                  type="text"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSelectedDemoId('');
                    setError('');
                  }}
                  placeholder="admin@alhuda.edu.pk or zainab@alhuda.edu.pk"
                  className="block h-12 w-full rounded-none border-0 border-b-2 border-[#D4D8E8] bg-transparent pl-10 pr-4 text-sm text-[#000000] placeholder:text-slate-400 transition-colors focus:border-[#0023BC] focus:outline-none focus:ring-0"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-semibold text-[#000000]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  placeholder="Enter your password"
                  className="block h-12 w-full rounded-none border-0 border-b-2 border-[#D4D8E8] bg-transparent pl-10 pr-11 text-sm text-[#000000] placeholder:text-slate-400 transition-colors focus:border-[#0023BC] focus:outline-none focus:ring-0"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-[#EEF2FF] hover:text-[#0023BC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/30"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Error Alert */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            {/* Primary Sign In CTA */}
            <button
              type="submit"
              className="identity-btn-primary mt-3 h-12 min-h-[48px] w-full text-sm uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B4F73E]/60"
            >
              <LogIn className="h-4 w-4" />
              <span>Sign In</span>
            </button>
          </form>

          {/* Self-Registration Footer Prompt */}
          <div className="mt-7 border-t border-[#DCE4F2] pt-5 text-center dark:border-[#4F75FF]/20">
            <p className="text-xs text-[#475569] dark:text-[#A3B3D3]">
              New School?{' '}
              <Link
                to="/register-school"
                className="font-semibold text-[#0B1E5B] transition-colors hover:underline dark:text-[#B4F73E]"
              >
                Register Your School (7-Day Free Trial) →
              </Link>
            </p>
          </div>
        </div>

        {/* Quiet Branded Footer */}
        <footer className="print:hidden flex flex-wrap items-center justify-center gap-2.5 text-center text-xs text-[#64748B] dark:text-[#889BC2]">
          <span className="text-xs font-medium text-slate-600 dark:text-[#A3B3D3]">
            Powered by :
          </span>
          <IdentityLogo size="sm" showProductTag={false} />
          <span>© 2026 Identity. Multi-Tenant Campus Management Platform.</span>
        </footer>
      </main>
    </div>
  );
}
