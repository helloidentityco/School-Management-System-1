'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, CreditCard, GitBranch, Lock, X } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  DEFAULT_DEMO_PASSWORD,
  School,
  canCreateBranch,
  getSchoolBranchAllowance,
  slugifySchoolCode,
} from '../../lib/types';

interface AddBranchModalProps {
  parentSchool: School | null;
  onClose: () => void;
}

interface BranchFormState {
  name: string;
  code: string;
  city: string;
  adminName: string;
  adminEmail: string;
  phone: string;
  adminPassword: string;
}

type BranchFormErrors = Partial<Record<keyof BranchFormState, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AddBranchModal({ parentSchool, onClose }: AddBranchModalProps) {
  const { schools, plans, addBranchSchool } = useTenant();

  const [form, setForm] = useState<BranchFormState>({
    name: '',
    code: '',
    city: parentSchool?.city ?? '',
    adminName: '',
    adminEmail: '',
    phone: '',
    adminPassword: DEFAULT_DEMO_PASSWORD,
  });
  const [slugTouched, setSlugTouched] = useState(false);
  const [errors, setErrors] = useState<BranchFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!parentSchool) return;
    setForm({
      name: '',
      code: '',
      city: parentSchool.city,
      adminName: '',
      adminEmail: '',
      phone: '',
      adminPassword: DEFAULT_DEMO_PASSWORD,
    });
    setSlugTouched(false);
    setErrors({});
    setSubmitError(null);
  }, [parentSchool]);

  useEffect(() => {
    if (!parentSchool) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [parentSchool, onClose]);

  // Strict 2-level guard: never render modal if target is not a Level 1 Main School
  if (!parentSchool || !canCreateBranch(parentSchool)) return null;

  const branchAllowance = getSchoolBranchAllowance(parentSchool, plans, schools);

  if (!branchAllowance.allowed) {
    const isPlanBlocked = branchAllowance.reason === 'PLAN_DISALLOWS_BRANCHES';
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-branch-locked-title"
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div
          className="fixed inset-0 bg-[#000000]/50 backdrop-blur-[1px]"
          onClick={onClose}
          aria-hidden="true"
        />
        <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                <Lock className="h-4 w-4" />
              </div>
              <div>
                <h2
                  id="add-branch-locked-title"
                  className="font-display text-base font-bold text-[#000000]"
                >
                  {isPlanBlocked
                    ? '0 Branches Included · Upgrade Required'
                    : 'Branch Limit Reached'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {parentSchool.name} · {branchAllowance.planName}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#000000]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-4 px-6 py-5">
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900">
              <p className="font-semibold">
                {isPlanBlocked
                  ? '0 Branches Included · Upgrade to Premium Multi-Branch'
                  : branchAllowance.statusLabel}
              </p>
              <p className="mt-1 leading-relaxed text-amber-800">
                {branchAllowance.errorMessage ||
                  'Branch creation requires the Premium Multi-Branch plan.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[40px] items-center rounded-lg border border-[#D4D8E8] bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <Link
                href="/dashboard/subscription"
                onClick={onClose}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white hover:bg-[#001B91]"
              >
                <CreditCard className="h-3.5 w-3.5" />
                <span>Upgrade to Premium Multi-Branch</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const prefix = parentSchool.code.split('-').slice(0, 2).join('-');

  const handleNameChange = (value: string) => {
    const autoSlug = value.trim()
      ? slugifySchoolCode(`${prefix}-${value}`)
      : '';
    setForm((prev) => ({
      ...prev,
      name: value,
      code: slugTouched ? prev.code : autoSlug,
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

  const handleFieldChange = (field: keyof BranchFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = (): BranchFormErrors => {
    const next: BranchFormErrors = {};

    if (!form.name.trim()) {
      next.name = 'Branch name is required.';
    } else if (form.name.trim().length < 2) {
      next.name = 'Enter a valid branch campus name.';
    }

    const normalizedCode = slugifySchoolCode(form.code);
    if (!normalizedCode) {
      next.code = 'Branch code/slug is required.';
    } else if (schools.some((s) => s.code.toLowerCase() === normalizedCode)) {
      next.code = 'This campus code is already in use. Choose a unique slug.';
    }

    if (!form.city.trim()) {
      next.city = 'City or area is required.';
    }

    if (!form.adminName.trim()) {
      next.adminName = 'Branch admin name is required.';
    }

    if (!form.adminEmail.trim()) {
      next.adminEmail = 'Branch admin email is required.';
    } else if (!EMAIL_REGEX.test(form.adminEmail.trim())) {
      next.adminEmail = 'Enter a valid email address.';
    }

    if (!form.phone.trim()) {
      next.phone = 'Contact phone is required.';
    } else if (form.phone.replace(/\D/g, '').length < 7) {
      next.phone = 'Enter a valid phone number.';
    }

    if (form.adminPassword.trim().length < 6) {
      next.adminPassword = 'Branch admin password must be at least 6 characters.';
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

    setSubmitError(null);
    const result = addBranchSchool({
      parentSchoolId: parentSchool.id,
      name: form.name.trim(),
      code: slugifySchoolCode(form.code),
      city: form.city.trim(),
      adminName: form.adminName.trim(),
      adminEmail: form.adminEmail.trim(),
      phone: form.phone.trim(),
      adminPassword: form.adminPassword.trim(),
    });

    if (result.ok) {
      onClose();
    } else {
      setSubmitError(result.error);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-branch-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-[#000000]/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#0023BC]">
              <GitBranch className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="add-branch-modal-title"
                className="font-display text-base font-bold text-[#000000]"
              >
                Add Level 2 Branch Campus
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Linked under Main School:{' '}
                <span className="font-semibold text-[#000000]">{parentSchool.name}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#000000]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 px-6 py-5">
          {submitError && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}
          <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 text-[11px] text-slate-600">
            This branch inherits <span className="font-semibold text-[#000000]">{parentSchool.planName}</span>{' '}
            and sets <code className="font-mono text-[#001B91]">parentSchoolId = &quot;{parentSchool.id}&quot;</code>.
            Branches cannot create sub-branches.
          </div>

          <div>
            <label htmlFor="branch-name" className="block text-xs font-semibold text-[#000000]">
              Branch Name <span className="text-rose-600">*</span>
            </label>
            <input
              id="branch-name"
              type="text"
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Clifton Campus"
              className={`mt-1 block h-9 w-full rounded-lg border px-3 text-sm focus:outline-none focus:ring-2 ${
                errors.name
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
              }`}
            />
            {errors.name && (
              <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errors.name}</span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="branch-code" className="block text-xs font-semibold text-[#000000]">
                Branch Code / Slug <span className="text-rose-600">*</span>
              </label>
              <input
                id="branch-code"
                type="text"
                value={form.code}
                onChange={(e) => handleCodeChange(e.target.value)}
                placeholder="al-huda-clifton"
                className={`mt-1 block h-9 w-full rounded-lg border px-3 font-mono text-xs focus:outline-none focus:ring-2 ${
                  errors.code
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
                }`}
              />
              {errors.code && (
                <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.code}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="branch-city" className="block text-xs font-semibold text-[#000000]">
                City / Area <span className="text-rose-600">*</span>
              </label>
              <input
                id="branch-city"
                type="text"
                value={form.city}
                onChange={(e) => handleFieldChange('city', e.target.value)}
                placeholder="e.g. Karachi (Clifton)"
                className={`mt-1 block h-9 w-full rounded-lg border px-3 text-sm focus:outline-none focus:ring-2 ${
                  errors.city
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
                }`}
              />
              {errors.city && (
                <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.city}</span>
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="branch-admin-name" className="block text-xs font-semibold text-[#000000]">
              Branch Admin Name <span className="text-rose-600">*</span>
            </label>
            <input
              id="branch-admin-name"
              type="text"
              value={form.adminName}
              onChange={(e) => handleFieldChange('adminName', e.target.value)}
              placeholder="e.g. Sadia Farhan"
              className={`mt-1 block h-9 w-full rounded-lg border px-3 text-sm focus:outline-none focus:ring-2 ${
                errors.adminName
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
              }`}
            />
            {errors.adminName && (
              <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errors.adminName}</span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="branch-admin-email" className="block text-xs font-semibold text-[#000000]">
                Branch Admin Email <span className="text-rose-600">*</span>
              </label>
              <input
                id="branch-admin-email"
                type="email"
                value={form.adminEmail}
                onChange={(e) => handleFieldChange('adminEmail', e.target.value)}
                placeholder="clifton@school.edu.pk"
                className={`mt-1 block h-9 w-full rounded-lg border px-3 text-sm focus:outline-none focus:ring-2 ${
                  errors.adminEmail
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
                }`}
              />
              {errors.adminEmail && (
                <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.adminEmail}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="branch-phone" className="block text-xs font-semibold text-[#000000]">
                Phone Number <span className="text-rose-600">*</span>
              </label>
              <input
                id="branch-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => handleFieldChange('phone', e.target.value)}
                placeholder="+92 21 3530 1122"
                className={`mt-1 block h-9 w-full rounded-lg border px-3 text-sm focus:outline-none focus:ring-2 ${
                  errors.phone
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
                }`}
              />
              {errors.phone && (
                <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.phone}</span>
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="branch-admin-password"
              className="block text-xs font-semibold text-[#000000]"
            >
              Branch Admin Initial Password <span className="text-rose-600">*</span>
            </label>
            <input
              id="branch-admin-password"
              type="text"
              value={form.adminPassword}
              onChange={(e) => handleFieldChange('adminPassword', e.target.value)}
              placeholder={DEFAULT_DEMO_PASSWORD}
              className={`mt-1 block h-9 w-full rounded-lg border px-3 font-mono text-xs focus:outline-none focus:ring-2 ${
                errors.adminPassword
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
              }`}
            />
            {errors.adminPassword ? (
              <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errors.adminPassword}</span>
              </p>
            ) : (
              <p className="mt-1 text-[11px] text-slate-500">
                Auto-registers Branch Admin login so they can sign in directly at{' '}
                <code className="font-mono text-slate-700">/login</code>.
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 items-center rounded-lg border border-[#D4D8E8] bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white hover:bg-[#001B91]"
            >
              <GitBranch className="h-3.5 w-3.5" />
              <span>Create Branch Campus</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
