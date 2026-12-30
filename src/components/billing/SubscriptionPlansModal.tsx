'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowUpRight, X } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { CampusSubscriptionCheckout } from './CampusSubscriptionCheckout';

export function SubscriptionPlansModal() {
  const { billingModalOpen, closeBillingModal } = useTenant();

  useEffect(() => {
    if (!billingModalOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') closeBillingModal();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [billingModalOpen, closeBillingModal]);

  if (!billingModalOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="subscription-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        className="fixed inset-0 bg-[#000000]/50 backdrop-blur-[1px]"
        onClick={closeBillingModal}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#D4D8E8] bg-[#F4F6FC] shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#D4D8E8] bg-white px-6 py-4">
          <div>
            <h2
              id="subscription-modal-title"
              className="font-display text-lg font-bold text-[#000000]"
            >
              Subscription Plans
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Compare plans, transfer in PKR, and submit payment proof for Super Admin approval.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/billing"
              onClick={closeBillingModal}
              className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-[#0023BC] hover:text-[#001B91] whitespace-nowrap"
            >
              <span>Open Full Billing Page</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={closeBillingModal}
              aria-label="Close subscription plans modal"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#000000]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Modal Body */}
        <div className="overflow-y-auto p-6">
          <CampusSubscriptionCheckout compact onSubmitted={closeBillingModal} />
        </div>
      </div>
    </div>
  );
}
