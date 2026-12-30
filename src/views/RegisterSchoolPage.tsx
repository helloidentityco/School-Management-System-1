'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarClock,
  Check,
  Eye,
  EyeOff,
  GitBranch,
  ShieldCheck,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import { DEFAULT_DEMO_PASSWORD, formatShortDate, slugifySchoolCode } from '../lib/types';
import { IdentityLogo } from '../components/brand/IdentityLogo';

interface FormState {
  name: string;
  code: string;
  city: string;
  adminName: string;
  adminEmail: string;
  phone: string;
  password: string;
}

type FormErrors = Partial<Record<keyof FormState, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterSchoolPage() {
  const { schools, registerMainSchool } = useTenant();
  const router = useRouter();

  const [form, setForm] = useState<FormState>({
    name: '',
    code: '',
    city: '',
    adminName: '',
    adminEmail: '',
    phone: '',
    password: DEFAULT_DEMO_PASSWORD,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [trialDates, setTrialDates] = useState<{
    startLabel: string;
    endLabel: string;
  } | null>(null);

  useEffect(() => {
    const start = new Date();
    const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
    setTrialDates({
      startLabel: formatShortDate(start.toISOString()),
      endLabel: formatShortDate(end.toISOString()),
    });
  }, []);

  const handleNameChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      name: value,
      code: slugTouched ? prev.code : slugifySchoolCode(value),
    }));
    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
    if (!slugTouched && errors.code) setErrors((prev) => ({ ...prev, code: undefined }));
  };

  const handleCodeChange = (value: string) => {
    setSlugTouched(true);
    const cleaned = value.toLowerCase().replace(/[^a-z0-9-]/g, '');
    setForm((prev) => ({ ...prev, code: cleaned }));
    if (errors.code) setErrors((prev) => ({ ...prev, code: undefined }));
  };

  const handleFieldChange = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};

    if (!form.name.trim()) {
      next.name = 'School name is required.';
    } else if (form.name.trim().length < 3) {
      next.name = 'Enter at least 3 characters for the school name.';
    }

    const normalizedCode = slugifySchoolCode(form.code);
    if (!normalizedCode) {
      next.code = 'School code/slug is required (letters, numbers, and hyphens).';
    } else if (schools.some((s) => s.code.toLowerCase() === normalizedCode)) {
      next.code = 'This school code is already registered. Choose a unique slug.';
    }

    if (!form.city.trim()) {
      next.city = 'City is required.';
    }

    if (!form.adminName.trim()) {
      next.adminName = 'Admin full name is required.';
    }

    if (!form.adminEmail.trim()) {
      next.adminEmail = 'Admin email is required.';
    } else if (!EMAIL_REGEX.test(form.adminEmail.trim())) {
      next.adminEmail = 'Enter a valid email address (e.g. admin@school.edu).';
    }

    if (!form.phone.trim()) {
      next.phone = 'Phone number is required.';
    } else if (form.phone.replace(/\D/g, '').length < 7) {
      next.phone = 'Enter a valid contact phone number.';
    }

    if (!form.password.trim()) {
      next.password = 'Admin password is required.';
    } else if (form.password.trim().length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }

    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    registerMainSchool({
      name: form.name.trim(),
      code: slugifySchoolCode(form.code),
      city: form.city.trim(),
      adminName: form.adminName.trim(),
      adminEmail: form.adminEmail.trim(),
      phone: form.phone.trim(),
      password: form.password.trim(),
    });

    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F4F6FC] text-[#000000] flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-[#D4D8E8] bg-white">
        <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="shrink-0">
            <IdentityLogo size="sm" />
          </Link>

          <div className="flex items-center gap-4 text-sm">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#000000] transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Home</span>
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-[#D4D8E8] bg-white px-3.5 py-2 text-xs font-semibold text-[#000000] transition-colors hover:bg-slate-50 whitespace-nowrap"
            >
              Sign In
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Registration Form */}
          <div className="lg:col-span-7 rounded-xl border border-[#D4D8E8] bg-white p-6 sm:p-8">
            <div className="border-b border-slate-100 pb-5">
              <div className="mb-3">
                <IdentityLogo size="md" />
              </div>
              <p className="text-xs font-semibold text-[#0023BC]">Self-Service Onboarding</p>
              <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#000000]">
                Register Your School
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Launch a dedicated Main School tenant with a 7-day free trial and full School Admin access.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              {/* School Name */}
              <div>
                <label
                  htmlFor="school-name"
                  className="block text-xs font-semibold text-[#000000]"
                >
                  School Name <span className="text-rose-600">*</span>
                </label>
                <input
                  id="school-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Beaconhouse Horizon Academy"
                  className={`mt-1.5 block h-10 w-full rounded-lg border px-3 text-sm text-[#000000] placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.name
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
                  }`}
                />
                {errors.name && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.name}</span>
                  </p>
                )}
              </div>

              {/* School Code & City */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="school-code"
                    className="block text-xs font-semibold text-[#000000]"
                  >
                    School Code / Slug <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="school-code"
                    type="text"
                    value={form.code}
                    onChange={(e) => handleCodeChange(e.target.value)}
                    placeholder="beaconhouse-horizon"
                    className={`mt-1.5 block h-10 w-full rounded-lg border px-3 font-mono text-xs text-[#000000] placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                      errors.code
                        ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
                    }`}
                  />
                  {errors.code ? (
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-600">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{errors.code}</span>
                    </p>
                  ) : (
                    <p className="mt-1 text-[11px] text-slate-500">
                      Auto-suggested from name · Used as tenant identifier
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="school-city"
                    className="block text-xs font-semibold text-[#000000]"
                  >
                    City <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="school-city"
                    type="text"
                    value={form.city}
                    onChange={(e) => handleFieldChange('city', e.target.value)}
                    placeholder="e.g. Islamabad"
                    className={`mt-1.5 block h-10 w-full rounded-lg border px-3 text-sm text-[#000000] placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                      errors.city
                        ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
                    }`}
                  />
                  {errors.city && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-600">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{errors.city}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Admin Full Name */}
              <div>
                <label
                  htmlFor="admin-name"
                  className="block text-xs font-semibold text-[#000000]"
                >
                  Admin Full Name <span className="text-rose-600">*</span>
                </label>
                <input
                  id="admin-name"
                  type="text"
                  value={form.adminName}
                  onChange={(e) => handleFieldChange('adminName', e.target.value)}
                  placeholder="e.g. Dr. Tariq Mahmood"
                  className={`mt-1.5 block h-10 w-full rounded-lg border px-3 text-sm text-[#000000] placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.adminName
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
                  }`}
                />
                {errors.adminName && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.adminName}</span>
                  </p>
                )}
              </div>

              {/* Admin Email & Phone */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-semibold text-[#000000]"
                  >
                    Admin Email <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    value={form.adminEmail}
                    onChange={(e) => handleFieldChange('adminEmail', e.target.value)}
                    placeholder="principal@school.edu.pk"
                    className={`mt-1.5 block h-10 w-full rounded-lg border px-3 text-sm text-[#000000] placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                      errors.adminEmail
                        ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
                    }`}
                  />
                  {errors.adminEmail && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-600">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{errors.adminEmail}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="school-phone"
                    className="block text-xs font-semibold text-[#000000]"
                  >
                    Phone Number <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="school-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => handleFieldChange('phone', e.target.value)}
                    placeholder="+92 51 284 9120"
                    className={`mt-1.5 block h-10 w-full rounded-lg border px-3 text-sm text-[#000000] placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                      errors.phone
                        ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
                    }`}
                  />
                  {errors.phone && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-600">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{errors.phone}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Admin Account Password */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold text-[#000000]"
                  >
                    Admin Login Password <span className="text-rose-600">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => handleFieldChange('password', DEFAULT_DEMO_PASSWORD)}
                    className="text-[11px] font-medium text-[#0023BC] hover:underline"
                  >
                    Use suggested ({DEFAULT_DEMO_PASSWORD})
                  </button>
                </div>
                <div className="relative mt-1.5">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => handleFieldChange('password', e.target.value)}
                    placeholder="Minimum 6 characters"
                    className={`block h-10 w-full rounded-lg border pl-3 pr-10 text-sm text-[#000000] placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                      errors.password
                        ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-[#000000]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password ? (
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.password}</span>
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] text-slate-500">
                    Saved automatically so you can log out and sign back in at{' '}
                    <code className="font-mono text-slate-700">/login</code> anytime.
                  </p>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#B8F00F] px-5 text-sm font-bold text-[#000000] shadow-xs transition-colors hover:bg-[#A6DB09] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/35"
                >
                  <span>Start 7-Day Free Trial &amp; Sign In</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>

          {/* Right Provisioning Summary Panel */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-xl border border-[#D4D8E8] bg-white p-6">
              <h2 className="font-display text-sm font-semibold text-[#000000]">
                What gets provisioned instantly
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Your new school is stored in local state and activated immediately.
              </p>

              <dl className="mt-5 divide-y divide-slate-100 text-xs">
                <div className="flex items-center justify-between py-3">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <Building2 className="h-4 w-4 text-slate-400" />
                    <span>Tenant Hierarchy Level</span>
                  </dt>
                  <dd className="font-semibold text-[#000000]">Level 1 · Main School</dd>
                </div>

                <div className="flex items-center justify-between py-3">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <GitBranch className="h-4 w-4 text-slate-400" />
                    <span>Branch Creation Policy</span>
                  </dt>
                  <dd className="font-semibold text-emerald-700">Allowed (parentSchoolId: null)</dd>
                </div>

                <div className="flex items-center justify-between py-3">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <CalendarClock className="h-4 w-4 text-slate-400" />
                    <span>7-Day Trial Window</span>
                  </dt>
                  <dd className="font-mono text-[11px] font-medium text-[#000000] tabular-nums">
                    {trialDates ? `${trialDates.startLabel} → ${trialDates.endLabel}` : '7 Days'}
                  </dd>
                </div>

                <div className="flex items-center justify-between py-3">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <ShieldCheck className="h-4 w-4 text-slate-400" />
                    <span>Assigned Initial Role</span>
                  </dt>
                  <dd className="font-semibold text-[#0023BC]">School / Branch Admin</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-xl border border-[#D4D8E8] bg-white p-6">
              <h3 className="font-display text-sm font-semibold text-[#000000]">
                Included in Phase 1 Workspace
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>Instant campus switching between your new school and demo tenants</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>Live 4-role switcher to preview Admin, Teacher, and Parent portals</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>Branches navigation unlocked automatically for Main Schools</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
