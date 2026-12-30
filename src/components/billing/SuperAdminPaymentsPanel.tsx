'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Banknote,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileText,
  History,
  Paperclip,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  TenantPaymentRecord,
  TenantPaymentStatus,
  formatIsoDateReadable,
  formatNumber,
  formatPKR,
} from '../../lib/types';

interface SuperAdminPaymentsPanelProps {
  /** 'full' shows KPIs, Pending Approval Queue (Super Admin only), and Audit History. 'history' shows compact read-only Audit History scoped to the user's role. */
  mode?: 'full' | 'history';
}

type StatusFilter = 'ALL' | TenantPaymentStatus;

const PAYMENT_METHOD_FILTERS = [
  'ALL',
  'Bank Transfer',
  'JazzCash',
  'EasyPaisa',
  'Card / Online',
  'Cash',
  'Cheque',
] as const;

function getPaymentSortTime(pay: TenantPaymentRecord): number {
  const candidates = [pay.submittedAt, pay.reviewedAt, pay.paymentDate, pay.paidDate];
  for (const raw of candidates) {
    if (!raw) continue;
    const ms = Date.parse(raw);
    if (Number.isFinite(ms)) return ms;
  }
  return 0;
}

function formatTimestamp(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getBillingCycleLabel(cycle?: TenantPaymentRecord['billingCycle']): string {
  if (cycle === 'yearly') return 'Yearly';
  if (cycle === 'monthly') return 'Monthly';
  return 'Standard';
}

export function SuperAdminPaymentsPanel({
  mode = 'full',
}: SuperAdminPaymentsPanelProps) {
  const {
    activeRole,
    hasPermission,
    activeSchool,
    schools,
    tenantPayments,
    approveSubscriptionPayment,
    rejectSubscriptionPayment,
  } = useTenant();

  const isSuperAdmin = activeRole === 'SUPER_ADMIN' || hasPermission('payment_approvals');
  const isSchoolAdmin = activeRole === 'SCHOOL_ADMIN';
  const canModerate = isSuperAdmin && mode === 'full';
  const isHistoryOnly = mode === 'history';

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [methodFilter, setMethodFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Proof Preview Modal State
  const [previewPayment, setPreviewPayment] = useState<TenantPaymentRecord | null>(null);

  // Approve Confirmation Modal State
  const [approveTarget, setApproveTarget] = useState<TenantPaymentRecord | null>(null);
  const [approveNote, setApproveNote] = useState('');
  const [approveError, setApproveError] = useState<string | null>(null);

  // Reject Reason Modal State
  const [rejectTarget, setRejectTarget] = useState<TenantPaymentRecord | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState<string | null>(null);

  useEffect(() => {
    if (!previewPayment && !approveTarget && !rejectTarget) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key !== 'Escape') return;
      if (previewPayment) {
        setPreviewPayment(null);
      } else if (approveTarget) {
        setApproveTarget(null);
        setApproveNote('');
        setApproveError(null);
      } else if (rejectTarget) {
        setRejectTarget(null);
        setRejectReason('');
        setRejectError(null);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [previewPayment, approveTarget, rejectTarget]);

  const schoolNameById = useMemo(() => {
    const map = new Map<string, string>();
    schools.forEach((s) => map.set(s.id, s.name));
    return map;
  }, [schools]);

  // Role-scoped records sorted newest-first
  const scopedPayments = useMemo(() => {
    const base = isSuperAdmin
      ? tenantPayments
      : tenantPayments.filter((p) => p.schoolId === activeSchool.id);
    return [...base].sort((a, b) => getPaymentSortTime(b) - getPaymentSortTime(a));
  }, [isSuperAdmin, tenantPayments, activeSchool.id]);

  const kpis = useMemo(() => {
    const pending = scopedPayments.filter((p) => p.status === 'Pending');
    const paid = scopedPayments.filter((p) => p.status === 'Paid');
    const rejected = scopedPayments.filter((p) => p.status === 'Rejected');
    const approvedTotal = paid.reduce((sum, p) => sum + p.amount, 0);

    return {
      pendingCount: pending.length,
      paidCount: paid.length,
      approvedTotal,
      rejectedCount: rejected.length,
      totalCount: scopedPayments.length,
      pendingList: pending,
    };
  }, [scopedPayments]);

  const methodOptions = useMemo(() => {
    const set = new Set<string>(PAYMENT_METHOD_FILTERS.filter((m) => m !== 'ALL'));
    scopedPayments.forEach((p) => {
      if (p.method) set.add(p.method);
    });
    return ['ALL', ...Array.from(set)];
  }, [scopedPayments]);

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedPayments.filter((p) => {
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (methodFilter !== 'ALL' && p.method !== methodFilter) return false;
      if (!q) return true;
      const campusName = (schoolNameById.get(p.schoolId) ?? '').toLowerCase();
      const refCode = (p.referenceCode || p.referenceNo || '').toLowerCase();
      const txRef = (p.transactionRef || '').toLowerCase();
      const planName = (p.planName || p.periodLabel || '').toLowerCase();
      return (
        refCode.includes(q) ||
        campusName.includes(q) ||
        txRef.includes(q) ||
        planName.includes(q) ||
        p.method.toLowerCase().includes(q)
      );
    });
  }, [scopedPayments, statusFilter, methodFilter, searchQuery, schoolNameById]);

  if (!isSuperAdmin && !isSchoolAdmin) {
    return null;
  }

  const openApproveModal = (pay: TenantPaymentRecord) => {
    setApproveTarget(pay);
    setApproveNote('');
    setApproveError(null);
  };

  const handleConfirmApprove = () => {
    if (!approveTarget) return;
    const result = approveSubscriptionPayment(approveTarget.id, approveNote);
    if (!result.ok) {
      setApproveError(result.error || 'Could not approve payment request.');
      return;
    }
    setApproveTarget(null);
    setApproveNote('');
    setApproveError(null);
  };

  const openRejectModal = (pay: TenantPaymentRecord) => {
    setRejectTarget(pay);
    setRejectReason('');
    setRejectError(null);
  };

  const handleConfirmReject = () => {
    if (!rejectTarget) return;
    const trimmed = rejectReason.trim();
    if (!trimmed) {
      setRejectError('Please provide a clear rejection reason so the campus can fix and resubmit.');
      return;
    }
    const result = rejectSubscriptionPayment(rejectTarget.id, trimmed);
    if (!result.ok) {
      setRejectError(result.error || 'Could not reject payment request.');
      return;
    }
    setRejectTarget(null);
    setRejectReason('');
    setRejectError(null);
  };

  const isPreviewImage = Boolean(
    previewPayment?.proofDataUrl && previewPayment.proofDataUrl.startsWith('data:image/')
  );
  const isPreviewPdf = Boolean(
    previewPayment?.proofDataUrl && previewPayment.proofDataUrl.startsWith('data:application/pdf')
  );

  return (
    <div className="space-y-6">
      {/* KPI Summary Strip (Full Mode) */}
      {!isHistoryOnly && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div
            className={`rounded-2xl border p-5 transition ${
              kpis.pendingCount > 0
                ? 'border-amber-300 bg-amber-50/50'
                : 'border-[#D4D8E8] bg-white'
            }`}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Pending Requests
              </p>
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                  kpis.pendingCount > 0
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-[#F4F6FC] text-[#64748B]'
                }`}
              >
                <Clock className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 flex items-center gap-2.5">
              <p className="text-3xl font-extrabold tabular-nums text-[#000000]">
                {formatNumber(kpis.pendingCount)}
              </p>
              {kpis.pendingCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-200/80 px-2.5 py-0.5 text-[11px] font-bold text-amber-950">
                  Action Needed
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              Awaiting Super Admin verification
            </p>
          </div>

          <div className="rounded-2xl border border-[#D4D8E8] bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Approved Settlements
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Banknote className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-extrabold tabular-nums text-[#000000]">
              {formatPKR(kpis.approvedTotal)}
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              {formatNumber(kpis.paidCount)} paid{' '}
              {kpis.paidCount === 1 ? 'settlement' : 'settlements'} only
            </p>
          </div>

          <div className="rounded-2xl border border-[#D4D8E8] bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Rejected Requests
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                <XCircle className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-extrabold tabular-nums text-[#000000]">
              {formatNumber(kpis.rejectedCount)}
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              Returned with feedback for resubmission
            </p>
          </div>

          <div className="rounded-2xl border border-[#D4D8E8] bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Total Records
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#0023BC]">
                <History className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-extrabold tabular-nums text-[#000000]">
              {formatNumber(kpis.totalCount)}
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              {isSuperAdmin ? 'Across all tenant campuses' : `Scoped to ${activeSchool.name}`}
            </p>
          </div>
        </div>
      )}

      {/* Pending Approval Queue (SUPER_ADMIN Only) */}
      {canModerate && (
        <section className="overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4D8E8] bg-[#F4F6FC] px-5 py-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0023BC] text-white">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#000000]">
                  Pending Subscription Payment Approvals
                </h2>
                <p className="text-xs text-[#64748B]">
                  Review transfer details and proof receipts before activating campus access.
                </p>
              </div>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                kpis.pendingCount > 0
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {kpis.pendingCount > 0 ? (
                <>
                  <Clock className="h-3.5 w-3.5" />
                  {formatNumber(kpis.pendingCount)} Pending Review
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Queue Clear
                </>
              )}
            </span>
          </div>

          {kpis.pendingList.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-semibold text-[#000000]">
                No pending payment requests right now
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                When a campus submits a Bank Transfer, JazzCash, or EasyPaisa receipt, it
                will appear here for verification.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#D4D8E8]">
              {kpis.pendingList.map((pay) => {
                const campusName =
                  schoolNameById.get(pay.schoolId) ?? 'Unknown Campus';
                const refLabel = pay.referenceCode || pay.referenceNo;
                return (
                  <div
                    key={pay.id}
                    className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="min-w-0 flex-1 space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-[#EEF2FF] px-2.5 py-1 font-mono text-xs font-bold text-[#0023BC]">
                          {refLabel}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                          <Clock className="h-3 w-3" />
                          Pending
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#000000]">
                          <Building2 className="h-3.5 w-3.5 text-[#64748B]" />
                          {campusName}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs sm:grid-cols-3 xl:grid-cols-5">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                            Plan &amp; Cycle
                          </p>
                          <p className="mt-0.5 font-semibold text-[#000000]">
                            {pay.planName || pay.periodLabel}
                          </p>
                          <p className="text-[11px] text-[#64748B]">
                            {getBillingCycleLabel(pay.billingCycle)}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                            Amount
                          </p>
                          <p className="mt-0.5 text-sm font-extrabold tabular-nums text-[#000000]">
                            {formatPKR(pay.amount)}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                            Method &amp; TID
                          </p>
                          <p className="mt-0.5 font-semibold text-[#000000]">
                            {pay.method}
                          </p>
                          <p className="font-mono text-[11px] text-[#64748B] truncate">
                            {pay.transactionRef || pay.referenceNo || '—'}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                            Payment Date
                          </p>
                          <p className="mt-0.5 font-medium text-[#000000]">
                            {formatIsoDateReadable(pay.paymentDate || pay.paidDate)}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                            Submitted At
                          </p>
                          <p className="mt-0.5 font-medium text-[#64748B]">
                            {formatTimestamp(pay.submittedAt)}
                          </p>
                        </div>
                      </div>

                      {pay.proofNote && (
                        <div className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] px-3.5 py-2 text-xs text-[#000000]">
                          <span className="font-semibold text-[#64748B]">Proof Note: </span>
                          {pay.proofNote}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0 lg:flex-col lg:items-stretch lg:w-48">
                      {pay.proofDataUrl && (
                        <button
                          type="button"
                          onClick={() => setPreviewPayment(pay)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] px-3.5 py-2 text-xs font-semibold text-[#0023BC] transition hover:border-[#0023BC] hover:bg-[#EEF2FF]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Proof
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => openApproveModal(pay)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve &amp; Activate
                      </button>

                      <button
                        type="button"
                        onClick={() => openRejectModal(pay)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Filterable Read-Only Audit History Table */}
      <section className="overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#D4D8E8] bg-[#F4F6FC] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2.5">
            <FileText className="h-4 w-4 text-[#0023BC]" />
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#000000]">
                {isHistoryOnly
                  ? `Subscription Payment History (${filteredHistory.length})`
                  : `Audit History (${filteredHistory.length})`}
              </h3>
              <p className="text-[11px] text-[#64748B]">
                {isSuperAdmin
                  ? 'Read-only ledger across all campuses (newest first).'
                  : `Read-only submissions scoped exclusively to ${activeSchool.name}.`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isSuperAdmin
                    ? 'Search ref, campus, TID...'
                    : 'Search ref, plan, TID...'
                }
                className="h-8 w-52 rounded-lg border border-[#D4D8E8] bg-white pl-8 pr-3 text-xs text-[#000000] placeholder:text-[#64748B] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
              />
            </div>

            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              aria-label="Filter by payment method"
              className="h-8 rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
            >
              {methodOptions.map((method) => (
                <option key={method} value={method}>
                  {method === 'ALL' ? 'All Methods' : method}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[#D4D8E8] bg-white px-5 py-2.5">
          {(
            [
              { key: 'ALL', label: 'All', count: kpis.totalCount },
              { key: 'Pending', label: 'Pending', count: kpis.pendingCount },
              { key: 'Paid', label: 'Paid', count: kpis.paidCount },
              { key: 'Rejected', label: 'Rejected', count: kpis.rejectedCount },
            ] as const
          ).map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                  active
                    ? 'bg-[#0023BC] text-white'
                    : 'bg-[#F4F6FC] text-[#64748B] hover:bg-[#EEF2FF] hover:text-[#0023BC]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-white text-[#64748B]'
                  }`}
                >
                  {formatNumber(tab.count)}
                </span>
              </button>
            );
          })}
        </div>

        {filteredHistory.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm font-semibold text-[#000000]">
              No matching payment records
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              {scopedPayments.length === 0
                ? 'Submitted subscription payments and receipts will appear here.'
                : 'Try adjusting your status pill, method filter, or search query.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#D4D8E8] bg-[#F4F6FC]/50 text-[#64748B]">
                  <th className="px-5 py-2.5 font-semibold">Reference</th>
                  {isSuperAdmin && (
                    <th className="px-4 py-2.5 font-semibold">Campus</th>
                  )}
                  <th className="px-4 py-2.5 font-semibold">Plan &amp; Cycle</th>
                  <th className="px-4 py-2.5 font-semibold">Amount</th>
                  <th className="px-4 py-2.5 font-semibold">Method &amp; TID</th>
                  <th className="px-4 py-2.5 font-semibold">Proof</th>
                  <th className="px-4 py-2.5 font-semibold">Submitted / Reviewed</th>
                  <th className="px-5 py-2.5 font-semibold">Status &amp; Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D4D8E8] text-[#000000]">
                {filteredHistory.map((pay) => {
                  const campusName =
                    schoolNameById.get(pay.schoolId) ?? 'Unknown Campus';
                  return (
                    <tr key={pay.id} className="align-top hover:bg-[#F4F6FC]/60">
                      <td className="px-5 py-3 whitespace-nowrap">
                        <p className="font-mono font-bold text-[#0023BC]">
                          {pay.referenceCode || pay.referenceNo}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#64748B]">
                          {formatIsoDateReadable(pay.paymentDate || pay.paidDate)}
                        </p>
                      </td>

                      {isSuperAdmin && (
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#000000]">{campusName}</p>
                        </td>
                      )}

                      <td className="px-4 py-3">
                        <p className="font-semibold">{pay.planName || pay.periodLabel}</p>
                        <p className="text-[11px] text-[#64748B]">
                          {getBillingCycleLabel(pay.billingCycle)} · {pay.periodLabel}
                        </p>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap font-bold tabular-nums">
                        {formatPKR(pay.amount)}
                      </td>

                      <td className="px-4 py-3">
                        <p className="font-medium">{pay.method}</p>
                        <p className="font-mono text-[11px] text-[#64748B]">
                          {pay.transactionRef || pay.referenceNo || '—'}
                        </p>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        {pay.proofDataUrl ? (
                          <button
                            type="button"
                            onClick={() => setPreviewPayment(pay)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] px-2.5 py-1 text-[11px] font-semibold text-[#0023BC] transition hover:border-[#0023BC] hover:bg-[#EEF2FF]"
                          >
                            <Paperclip className="h-3 w-3" />
                            View Proof
                          </button>
                        ) : (
                          <span className="text-[11px] text-[#64748B]">—</span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-[11px] text-[#64748B]">
                        <p>
                          <span className="font-semibold text-[#000000]">In:</span>{' '}
                          {pay.submittedAt
                            ? formatTimestamp(pay.submittedAt)
                            : formatIsoDateReadable(pay.paidDate)}
                        </p>
                        {pay.reviewedAt && (
                          <p className="mt-0.5">
                            <span className="font-semibold text-[#000000]">Rev:</span>{' '}
                            {formatTimestamp(pay.reviewedAt)}
                          </p>
                        )}
                        {pay.reviewedBy && (
                          <p className="mt-0.5 text-[10px]">
                            By: {pay.reviewedBy}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            pay.status === 'Paid'
                              ? 'bg-emerald-50 text-emerald-700'
                              : pay.status === 'Pending'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {pay.status === 'Paid' ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : pay.status === 'Pending' ? (
                            <Clock className="h-3 w-3" />
                          ) : (
                            <XCircle className="h-3 w-3" />
                          )}
                          {pay.status}
                        </span>

                        {pay.status === 'Rejected' && pay.rejectionReason && (
                          <p className="mt-1.5 max-w-[260px] rounded-lg bg-rose-50 px-2 py-1 text-[11px] font-medium text-rose-800">
                            Reason: {pay.rejectionReason}
                          </p>
                        )}

                        {pay.status === 'Paid' && pay.notes && (
                          <p className="mt-1 max-w-[240px] text-[11px] text-[#64748B]">
                            {pay.notes}
                          </p>
                        )}

                        {pay.status === 'Pending' && pay.proofNote && (
                          <p className="mt-1 max-w-[240px] text-[11px] text-[#64748B]">
                            Note: {pay.proofNote}
                          </p>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Proof / Receipt Preview Modal */}
      {previewPayment && previewPayment.proofDataUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="proof-preview-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          <div
            className="fixed inset-0 bg-[#000000]/55 backdrop-blur-[1px]"
            onClick={() => setPreviewPayment(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#D4D8E8] bg-[#F4F6FC] px-6 py-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3
                    id="proof-preview-title"
                    className="text-base font-bold text-[#000000]"
                  >
                    Payment Proof Preview
                  </h3>
                  <span className="rounded-md bg-[#EEF2FF] px-2 py-0.5 font-mono text-[11px] font-bold text-[#0023BC]">
                    {previewPayment.referenceCode || previewPayment.referenceNo}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-[#64748B]">
                  {previewPayment.proofFileName || 'Attached receipt'} ·{' '}
                  {schoolNameById.get(previewPayment.schoolId) ?? 'Campus'} ·{' '}
                  {formatPKR(previewPayment.amount)} ({previewPayment.method})
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={previewPayment.proofDataUrl}
                  download={
                    previewPayment.proofFileName ||
                    `${previewPayment.referenceCode || 'receipt'}`
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-white px-3 py-1.5 text-xs font-semibold text-[#0023BC] transition hover:border-[#0023BC] hover:bg-[#EEF2FF]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewPayment(null)}
                  aria-label="Close proof preview"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] transition hover:bg-slate-200/70 hover:text-[#000000]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-slate-100 p-4">
              {isPreviewImage ? (
                <div className="flex items-center justify-center rounded-xl border border-[#D4D8E8] bg-white p-2">
                  <img
                    src={previewPayment.proofDataUrl}
                    alt={previewPayment.proofFileName || 'Uploaded payment proof'}
                    className="max-h-[65vh] w-auto rounded-lg object-contain"
                  />
                </div>
              ) : isPreviewPdf ? (
                <div className="space-y-3">
                  <object
                    data={previewPayment.proofDataUrl}
                    type="application/pdf"
                    className="h-[65vh] w-full rounded-xl border border-[#D4D8E8] bg-white"
                  >
                    <iframe
                      src={previewPayment.proofDataUrl}
                      title={previewPayment.proofFileName || 'Payment proof PDF'}
                      className="h-[65vh] w-full rounded-xl border border-[#D4D8E8] bg-white"
                    />
                  </object>
                  <p className="text-center text-xs text-[#64748B]">
                    If the PDF preview does not display in your browser, use the{' '}
                    <a
                      href={previewPayment.proofDataUrl}
                      download={previewPayment.proofFileName || 'receipt.pdf'}
                      className="font-semibold text-[#0023BC] underline"
                    >
                      Download
                    </a>{' '}
                    button above.
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-[#D4D8E8] bg-white p-8 text-center">
                  <FileText className="mx-auto h-8 w-8 text-[#64748B]" />
                  <p className="mt-2 text-sm font-semibold text-[#000000]">
                    Preview unavailable for this file format
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Download {previewPayment.proofFileName || 'the receipt file'} to
                    inspect it locally.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Approve & Activate Confirmation Modal (SUPER_ADMIN only) */}
      {canModerate && approveTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="approve-payment-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 bg-[#000000]/50 backdrop-blur-[1px]"
            onClick={() => {
              setApproveTarget(null);
              setApproveNote('');
              setApproveError(null);
            }}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#D4D8E8] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <CheckCircle2 className="h-5 w-5" />
                </span>
                <div>
                  <h3
                    id="approve-payment-title"
                    className="text-base font-bold text-[#000000]"
                  >
                    Approve &amp; Activate Plan
                  </h3>
                  <p className="font-mono text-[11px] font-semibold text-[#0023BC]">
                    {approveTarget.referenceCode || approveTarget.referenceNo}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setApproveTarget(null);
                  setApproveNote('');
                  setApproveError(null);
                }}
                aria-label="Close approve confirmation"
                className="rounded-lg p-1 text-[#64748B] hover:bg-slate-100 hover:text-[#000000]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-1.5 rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-3.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-[#64748B]">Campus</span>
                <span className="font-semibold text-[#000000]">
                  {schoolNameById.get(approveTarget.schoolId) ?? 'Campus'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64748B]">Plan &amp; Extension</span>
                <span className="font-semibold text-[#000000]">
                  {approveTarget.planName || approveTarget.periodLabel} (
                  {approveTarget.billingCycle === 'yearly' ? '+1 Year' : '+1 Month'})
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#64748B]">Settlement Amount</span>
                <span className="font-extrabold tabular-nums text-emerald-700">
                  {formatPKR(approveTarget.amount)}
                </span>
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="approve-review-note"
                className="mb-1.5 block text-xs font-semibold text-[#000000]"
              >
                Review Note <span className="font-normal text-[#64748B]">(Optional)</span>
              </label>
              <textarea
                id="approve-review-note"
                rows={3}
                value={approveNote}
                onChange={(e) => setApproveNote(e.target.value)}
                placeholder="e.g., Verified against Meezan Bank statement."
                className="w-full rounded-xl border border-[#D4D8E8] bg-white px-3 py-2 text-xs text-[#000000] placeholder:text-[#64748B] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
              />
            </div>

            {approveError && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {approveError}
              </div>
            )}

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setApproveTarget(null);
                  setApproveNote('');
                  setApproveError(null);
                }}
                className="rounded-xl border border-[#D4D8E8] bg-white px-4 py-2 text-xs font-semibold text-[#64748B] transition hover:bg-[#F4F6FC]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmApprove}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Confirm &amp; Activate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Reason Modal (SUPER_ADMIN only) */}
      {canModerate && rejectTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reject-payment-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 bg-[#000000]/50 backdrop-blur-[1px]"
            onClick={() => {
              setRejectTarget(null);
              setRejectReason('');
              setRejectError(null);
            }}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#D4D8E8] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                  <XCircle className="h-5 w-5" />
                </span>
                <div>
                  <h3
                    id="reject-payment-title"
                    className="text-base font-bold text-[#000000]"
                  >
                    Reject Payment Request
                  </h3>
                  <p className="font-mono text-[11px] font-semibold text-rose-700">
                    {rejectTarget.referenceCode || rejectTarget.referenceNo}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRejectTarget(null);
                  setRejectReason('');
                  setRejectError(null);
                }}
                aria-label="Close reject modal"
                className="rounded-lg p-1 text-[#64748B] hover:bg-slate-100 hover:text-[#000000]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#64748B]">
              This will mark the request for{' '}
              <span className="font-semibold text-[#000000]">
                {schoolNameById.get(rejectTarget.schoolId) ?? 'this campus'}
              </span>{' '}
              as <span className="font-semibold text-rose-700">Rejected</span> without
              activating the subscription. Your reason will be displayed directly to the
              School Admin so they can correct and resubmit.
            </p>

            <div className="mt-4">
              <label
                htmlFor="reject-reason-input"
                className="mb-1.5 block text-xs font-semibold text-[#000000]"
              >
                Rejection Reason <span className="text-rose-600">*</span>
              </label>
              <textarea
                id="reject-reason-input"
                rows={3}
                value={rejectReason}
                onChange={(e) => {
                  setRejectReason(e.target.value);
                  if (rejectError) setRejectError(null);
                }}
                placeholder="e.g., Transaction ID not found in statement, or receipt image is illegible."
                className="w-full rounded-xl border border-[#D4D8E8] bg-white px-3 py-2 text-xs text-[#000000] placeholder:text-[#64748B] focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/15"
              />
            </div>

            {rejectError && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {rejectError}
              </div>
            )}

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setRejectTarget(null);
                  setRejectReason('');
                  setRejectError(null);
                }}
                className="rounded-xl border border-[#D4D8E8] bg-white px-4 py-2 text-xs font-semibold text-[#64748B] transition hover:bg-[#F4F6FC]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-rose-700"
              >
                <XCircle className="h-3.5 w-3.5" />
                Reject Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
