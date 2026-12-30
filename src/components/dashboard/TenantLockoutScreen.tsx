'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  Clock,
  CreditCard,
  Lock,
  LogOut,
  ShieldAlert,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  SchoolAccessBlockStatus,
  TenantPaymentRecord,
  formatPKR,
  formatShortDate,
} from '../../lib/types';

interface TenantLockoutScreenProps {
  lockStatus: SchoolAccessBlockStatus;
  pendingPayment?: TenantPaymentRecord;
}

/**
 * Full-screen hard lockout (paywall) rendered for all operational routes whenever
 * a non-SUPER_ADMIN tenant school's 7-Day Free Trial has ended or its subscription
 * is Expired or Suspended. Keeps all campus data safely intact while restricting
 * access strictly to the Subscription & Manual Payment flow for SCHOOL_ADMIN.
 */
export function TenantLockoutScreen({
  lockStatus,
  pendingPayment,
}: TenantLockoutScreenProps) {
  const { activeSchool, activeRole, logout } = useTenant();
  const router = useRouter();

  const isPrincipal = activeRole === 'SCHOOL_ADMIN';
  const isSuspended = lockStatus.reason === 'SUSPENDED';

  const handleSignOut = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center py-6 sm:py-10">
      <div className="w-full overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white shadow-sm">
        {/* Top Accent Strip */}
        <div
          className={`h-1.5 w-full ${
            pendingPayment
              ? 'bg-[#0023BC]'
              : isSuspended
              ? 'bg-rose-600'
              : 'bg-amber-500'
          }`}
        />

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                pendingPayment
                  ? 'bg-[#EEF2FF] text-[#0023BC]'
                  : isSuspended
                  ? 'bg-rose-50 text-rose-600'
                  : 'bg-amber-50 text-amber-600'
              }`}
            >
              {pendingPayment ? (
                <Clock className="h-6 w-6" />
              ) : isSuspended ? (
                <ShieldAlert className="h-6 w-6" />
              ) : (
                <Lock className="h-6 w-6" />
              )}
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset whitespace-nowrap ${
                pendingPayment
                  ? 'bg-[#EEF2FF] text-[#0023BC] ring-[#C7D2FE]'
                  : isSuspended
                  ? 'bg-rose-50 text-rose-700 ring-rose-200'
                  : 'bg-amber-50 text-amber-800 ring-amber-200'
              }`}
            >
              {pendingPayment ? (
                <>
                  <Clock className="h-3.5 w-3.5 shrink-0" />
                  <span>Payment Pending Approval</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>{lockStatus.statusLabel}</span>
                </>
              )}
            </span>
          </div>

          <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#000000]">
            {pendingPayment
              ? 'Payment Pending Approval'
              : isSuspended
              ? 'Campus Access Suspended'
              : 'Free Trial Ended — Subscription Required'}
          </h1>

          <p className="mt-1.5 text-sm font-semibold text-[#0023BC]">
            {activeSchool.name}
          </p>

          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            {pendingPayment
              ? 'Your manual subscription payment request and receipt have been submitted and are waiting for Super Admin verification. All operational modules remain locked until your payment is approved.'
              : lockStatus.detailMessage}{' '}
            All school records, students, staff, and attendance history remain safely preserved.
          </p>

          {pendingPayment && (
            <div className="mt-5 rounded-xl border border-[#C7D2FE] bg-[#F4F6FC] p-4 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Reference Code
                  </p>
                  <p className="mt-0.5 font-mono font-bold text-[#000000]">
                    {pendingPayment.referenceCode || pendingPayment.referenceNo}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Amount Submitted
                  </p>
                  <p className="mt-0.5 font-bold text-[#000000] tabular-nums">
                    {formatPKR(pendingPayment.amount)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Selected Plan
                  </p>
                  <p className="mt-0.5 font-semibold text-[#000000]">
                    {pendingPayment.planName || activeSchool.planName}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Method &amp; Date
                  </p>
                  <p className="mt-0.5 font-medium text-slate-700">
                    {pendingPayment.method} ·{' '}
                    {formatShortDate(
                      pendingPayment.submittedAt ||
                        pendingPayment.paymentDate ||
                        pendingPayment.paidDate
                    )}
                  </p>
                </div>
              </div>
            </div>
          )}

          {!isPrincipal && (
            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
              <p className="font-semibold text-[#000000]">
                Contact your School Principal to restore access
              </p>
              <p className="mt-1 leading-relaxed text-slate-600">
                Only the School Principal (<span className="font-semibold">SCHOOL_ADMIN</span>)
                can access the Subscription &amp; Payment page to select a plan and upload
                payment proof. Once approved, your workspace will unlock automatically.
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            {isPrincipal ? (
              <Link
                href="/dashboard/subscription"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0023BC] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#001B91] whitespace-nowrap"
              >
                <CreditCard className="h-4 w-4 shrink-0" />
                <span>
                  {pendingPayment
                    ? 'View Payment Status'
                    : 'Select Plan & Submit Payment'}
                </span>
              </Link>
            ) : (
              <div className="text-xs font-medium text-slate-500">
                Operational modules are locked until renewal approval.
              </div>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D4D8E8] bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
