import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
import { EdutorentLogo } from '../components/brand/EdutorentLogo';
import { ThemeToggleButton } from '../components/ui/ThemeToggleButton';
import { markGuidedTourPending } from '../context/GuidedTourContext';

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
  const navigate = useNavigate();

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

  const trialDates = useMemo(() => {
    const start = new Date();
    const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
    return {
      startLabel: formatShortDate(start.toISOString()),
      endLabel: formatShortDate(end.toISOString()),
    };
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

    const createdSchool = registerMainSchool({
      name: form.name.trim(),
      code: slugifySchoolCode(form.code),
      city: form.city.trim(),
      adminName: form.adminName.trim(),
      adminEmail: form.adminEmail.trim(),
      phone: form.phone.trim(),
      password: form.password.trim(),
    });

    markGuidedTourPending(createdSchool.id);
    navigate('/dashboard');
  };

  return (
    <div className="identity-grid-bg min-h-screen bg-[#F4F7FC] text-[#060B23] dark:bg-transparent dark:text-[#F8FAFC] flex flex-col">
      {/* Top Floating Pill Bar */}
      <header className="sticky top-0 z-20 px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="identity-pill-nav mx-auto flex h-14 sm:h-16 max-w-[1120px] items-center justify-between gap-4 px-3 sm:px-5">
          <Link to="/" className="shrink-0">
            <EdutorentLogo size="sm" />
          </Link>

          <div className="flex items-center gap-2 sm:gap-2.5 text-sm shrink-0">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#0B1E5B] dark:text-[#A3B3D3] dark:hover:text-[#B4F73E] transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Home</span>
            </Link>
            <ThemeToggleButton />
            <Link
              to="/login"
              className="identity-btn-secondary min-h-[40px] px-4 text-xs whitespace-nowrap"
            >
              Sign In
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Registration Form */}
          <div className="identity-card lg:col-span-7 rounded-3xl p-6 sm:p-8">
            <div className="border-b border-[#DCE4F2] pb-5 dark:border-[#4F75FF]/20">
              <div className="mb-3">
                <EdutorentLogo size="md" />
              </div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#2F5BFF] dark:text-[#B4F73E]">
                Self-Service Onboarding
              </p>
              <h1 className="mt-1.5 font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#060B23] dark:text-[#F8FAFC] sm:text-3xl">
                Register Your <span className="identity-gradient-text">School</span>
              </h1>
              <p className="mt-1.5 text-sm text-[#475569] dark:text-[#A3B3D3]">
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
                  className="identity-btn-primary h-12 min-h-[46px] w-full text-sm uppercase tracking-wide focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B4F73E]/60"
                >
                  <span>Start 7-Day Free Trial &amp; Sign In</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>

          {/* Right Provisioning Summary Panel */}
          <div className="lg:col-span-5 space-y-5">
            <div className="identity-card rounded-3xl p-6">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#060B23] dark:text-[#F8FAFC]">
                What gets provisioned instantly
              </h2>
              <p className="mt-1 text-xs text-[#64748B] dark:text-[#889BC2]">
                Your new school is stored in local state and activated immediately.
              </p>

              <dl className="mt-5 divide-y divide-[#E6EAF5] text-xs dark:divide-[#4F75FF]/15">
                <div className="flex items-center justify-between py-3">
                  <dt className="flex items-center gap-2 text-[#64748B] dark:text-[#889BC2]">
                    <Building2 className="h-4 w-4 text-[#2F5BFF] dark:text-[#B4F73E]" />
                    <span>Tenant Hierarchy Level</span>
                  </dt>
                  <dd className="font-semibold text-[#060B23] dark:text-[#F8FAFC]">
                    Level 1 · Main School
                  </dd>
                </div>

                <div className="flex items-center justify-between py-3">
                  <dt className="flex items-center gap-2 text-[#64748B] dark:text-[#889BC2]">
                    <GitBranch className="h-4 w-4 text-[#2F5BFF] dark:text-[#B4F73E]" />
                    <span>Branch Creation Policy</span>
                  </dt>
                  <dd className="font-semibold text-emerald-700">Allowed (parentSchoolId: null)</dd>
                </div>

                <div className="flex items-center justify-between py-3">
                  <dt className="flex items-center gap-2 text-[#64748B] dark:text-[#889BC2]">
                    <CalendarClock className="h-4 w-4 text-[#2F5BFF] dark:text-[#B4F73E]" />
                    <span>7-Day Trial Window</span>
                  </dt>
                  <dd className="font-mono text-[11px] font-medium text-[#060B23] dark:text-[#F8FAFC] tabular-nums">
                    {trialDates.startLabel} → {trialDates.endLabel}
                  </dd>
                </div>

                <div className="flex items-center justify-between py-3">
                  <dt className="flex items-center gap-2 text-[#64748B] dark:text-[#889BC2]">
                    <ShieldCheck className="h-4 w-4 text-[#2F5BFF] dark:text-[#B4F73E]" />
                    <span>Assigned Initial Role</span>
                  </dt>
                  <dd className="font-semibold text-[#0B1E5B] dark:text-[#B4F73E]">
                    School / Branch Admin
                  </dd>
                </div>
              </dl>
            </div>

            <div className="identity-card rounded-3xl p-6">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#060B23] dark:text-[#F8FAFC]">
                Included in Campus Workspace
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
