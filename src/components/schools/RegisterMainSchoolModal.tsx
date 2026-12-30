'use client';

import React, { useEffect, useState } from 'react';
import { AlertCircle, Building2, X } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { slugifySchoolCode } from '../../lib/types';

interface RegisterMainSchoolModalProps {
  open: boolean;
  onClose: () => void;
}

interface MainSchoolFormState {
  name: string;
  code: string;
  city: string;
  adminName: string;
  adminEmail: string;
  phone: string;
}

type MainSchoolErrors = Partial<Record<keyof MainSchoolFormState, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterMainSchoolModal({ open, onClose }: RegisterMainSchoolModalProps) {
  const { schools, registerMainSchool } = useTenant();
  const [form, setForm] = useState<MainSchoolFormState>({
    name: '',
    code: '',
    city: '',
    adminName: '',
    adminEmail: '',
    phone: '',
  });
  const [slugTouched, setSlugTouched] = useState(false);
  const [errors, setErrors] = useState<MainSchoolErrors>({});

  useEffect(() => {
    if (!open) return;
    setForm({ name: '', code: '', city: '', adminName: '', adminEmail: '', phone: '' });
    setSlugTouched(false);
    setErrors({});
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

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

  const handleFieldChange = (field: keyof MainSchoolFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = (): MainSchoolErrors => {
    const next: MainSchoolErrors = {};
    if (!form.name.trim() || form.name.trim().length < 3) {
      next.name = 'Enter a school name (at least 3 characters).';
    }
    const normalizedCode = slugifySchoolCode(form.code);
    if (!normalizedCode) {
      next.code = 'School code/slug is required.';
    } else if (schools.some((s) => s.code.toLowerCase() === normalizedCode)) {
      next.code = 'This school code is already taken.';
    }
    if (!form.city.trim()) next.city = 'City is required.';
    if (!form.adminName.trim()) next.adminName = 'Admin full name is required.';
    if (!form.adminEmail.trim() || !EMAIL_REGEX.test(form.adminEmail.trim())) {
      next.adminEmail = 'Enter a valid admin email.';
    }
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 7) {
      next.phone = 'Enter a valid contact phone number.';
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

    registerMainSchool(
      {
        name: form.name.trim(),
        code: slugifySchoolCode(form.code),
        city: form.city.trim(),
        adminName: form.adminName.trim(),
        adminEmail: form.adminEmail.trim(),
        phone: form.phone.trim(),
      },
      {
        switchToSchool: false,
        switchToSchoolAdmin: false,
      }
    );
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="register-main-modal-title"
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
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#000000] text-white">
              <Building2 className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="register-main-modal-title"
                className="font-display text-base font-bold text-[#000000]"
              >
                Register New Main School
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Creates a Level 1 Main School (parentSchoolId: null) with a 7-day free trial.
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
          <div>
            <label htmlFor="modal-school-name" className="block text-xs font-semibold text-[#000000]">
              School Name <span className="text-rose-600">*</span>
            </label>
            <input
              id="modal-school-name"
              type="text"
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Oakridge International School"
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
              <label htmlFor="modal-school-code" className="block text-xs font-semibold text-[#000000]">
                School Code / Slug <span className="text-rose-600">*</span>
              </label>
              <input
                id="modal-school-code"
                type="text"
                value={form.code}
                onChange={(e) => handleCodeChange(e.target.value)}
                placeholder="oakridge-intl"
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
              <label htmlFor="modal-school-city" className="block text-xs font-semibold text-[#000000]">
                City <span className="text-rose-600">*</span>
              </label>
              <input
                id="modal-school-city"
                type="text"
                value={form.city}
                onChange={(e) => handleFieldChange('city', e.target.value)}
                placeholder="e.g. Islamabad"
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
            <label htmlFor="modal-admin-name" className="block text-xs font-semibold text-[#000000]">
              Admin Full Name <span className="text-rose-600">*</span>
            </label>
            <input
              id="modal-admin-name"
              type="text"
              value={form.adminName}
              onChange={(e) => handleFieldChange('adminName', e.target.value)}
              placeholder="e.g. Farhan Siddiqui"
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
              <label htmlFor="modal-admin-email" className="block text-xs font-semibold text-[#000000]">
                Admin Email <span className="text-rose-600">*</span>
              </label>
              <input
                id="modal-admin-email"
                type="email"
                value={form.adminEmail}
                onChange={(e) => handleFieldChange('adminEmail', e.target.value)}
                placeholder="admin@oakridge.edu.pk"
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
              <label htmlFor="modal-school-phone" className="block text-xs font-semibold text-[#000000]">
                Phone Number <span className="text-rose-600">*</span>
              </label>
              <input
                id="modal-school-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => handleFieldChange('phone', e.target.value)}
                placeholder="+92 51 229 4410"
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
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#000000] px-4 text-xs font-semibold text-white hover:bg-[#171717]"
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>Provision Main School</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
