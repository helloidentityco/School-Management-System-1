'use client';

import Link from 'next/link';
import { ArrowLeft, Building2, ShieldAlert } from 'lucide-react';

export const SUPER_ADMIN_RESTRICTED_PREFIXES: string[] = [];

export function isSuperAdminRestrictedRoute(_pathname: string): boolean {
  return false;
}

export function PlatformPrivacyGuard() {
  return (
    <div className="mx-auto max-w-2xl rounded-xl border border-[#C7D2FE] bg-white p-6 shadow-xs sm:p-8">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <span className="inline-flex items-center rounded-md bg-[#EEF2FF] px-2 py-0.5 text-[11px] font-semibold text-[#0023BC] ring-1 ring-inset ring-[#C7D2FE]">
            Strict Multi-Tenant Data Isolation
          </span>
          <h1 className="mt-2 font-display text-lg font-bold tracking-tight text-[#000000] sm:text-xl">
            Platform Privacy Guard: Super Admin accounts do not have access to school-level Student, Staff, Fee Voucher, or Transport records
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Super Admin is strictly a platform operator managing Main Schools, Level 2 Branch
            Campuses, 7-day trials, and Subscription Plans. Campus-level Student profiles, Fee
            Vouchers, HR &amp; Staff records, transport drivers, attendance sheets, marks, homework,
            and calendars remain isolated to each school&apos;s own portal users.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard/schools"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#001B91]"
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>Back to Schools &amp; Branches</span>
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-white px-4 text-xs font-semibold text-[#000000] transition-colors hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Platform Overview</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
