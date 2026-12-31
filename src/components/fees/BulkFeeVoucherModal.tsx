import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  Layers,
  Printer,
  RotateCcw,
  Users,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  DEFAULT_CLASS_OPTION,
  FEE_SLIP_PAYMENT_METHODS,
  FeeChargeItem,
  FeeSlip,
  FeeSlipPaymentMethod,
  PAYROLL_MONTH_NAMES,
  PAYROLL_YEAR_OPTIONS,
  buildPayMonthLabel,
  calculateFeeSlipTotals,
  canViewFinancials,
  formatIsoDateReadable,
  formatOrdinalDay,
  formatPKR,
  getExtraChargesTotal,
  normalizeClassLabel,
  normalizeExtraCharges,
  resolveActiveBankAccounts,
  resolveFeeSlipPaymentState,
} from '../../lib/types';
import {
  buildBulkClassVoucherPreview,
  getBillingMonthDefaultDates,
  getDefaultBulkBillingMonth,
  mergeVoucherExtraCharges,
} from '../../lib/fee-voucher-utils';
import { ClassSelectOptions } from '../ui/ClassSelectOptions';
import { ExtraChargesEditor } from './ExtraChargesEditor';

export interface BulkPrintMeta {
  billingMonth: string;
  skippedPaidCount: number;
  totalActiveStudents: number;
}

interface BulkFeeVoucherModalProps {
  open: boolean;
  initialBillingMonth?: string;
  onClose: () => void;
  onOpenBulkPrint: (vouchers: FeeSlip[], metaLabel: string, meta?: BulkPrintMeta) => void;
}

export function BulkFeeVoucherModal({
  open,
  initialBillingMonth,
  onClose,
  onOpenBulkPrint,
}: BulkFeeVoucherModalProps) {
  const {
    activeRole,
    activeSchool,
    activeStudents,
    activeFeeSlips,
    activeBankSettings,
    activeLateFeePolicy,
    getSectionsForClass,
    bulkCreateFeeVouchers,
    hasCampusPermission,
  } = useTenant();

  const defaultPeriod = getDefaultBulkBillingMonth(initialBillingMonth);
  const initialDates = getBillingMonthDefaultDates(
    defaultPeriod.canonicalLabel,
    activeLateFeePolicy.graceDay
  );
  const [className, setClassName] = useState<string>(DEFAULT_CLASS_OPTION);
  const [section, setSection] = useState<string>('ALL');
  const [month, setMonth] = useState<string>(defaultPeriod.month);
  const [year, setYear] = useState<string>(defaultPeriod.year);
  const [issueDate, setIssueDate] = useState<string>(initialDates.issueDate);
  const [dueDate, setDueDate] = useState<string>(initialDates.dueDate);
  const [paymentMethod, setPaymentMethod] =
    useState<FeeSlipPaymentMethod>('Bank Transfer');
  const [remarks, setRemarks] = useState<string>('');
  const [extraCharges, setExtraCharges] = useState<FeeChargeItem[]>([]);
  const [isLateFeeManualOverride, setIsLateFeeManualOverride] = useState<boolean>(false);
  const [lateFeeInput, setLateFeeInput] = useState<string>(
    String(activeLateFeePolicy.defaultLateFeeAmount)
  );
  const [includePaidForMonth, setIncludePaidForMonth] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    const period = getDefaultBulkBillingMonth(initialBillingMonth);
    const dates = getBillingMonthDefaultDates(
      period.canonicalLabel,
      activeLateFeePolicy.graceDay
    );
    setError('');
    setMonth(period.month);
    setYear(period.year);
    setIssueDate(dates.issueDate);
    setDueDate(dates.dueDate);
    setExtraCharges([]);
    setIsLateFeeManualOverride(false);
    setLateFeeInput(String(activeLateFeePolicy.defaultLateFeeAmount));
    setRemarks('');
    setIncludePaidForMonth(false);
    // Pick first active class that has enrolled students if available
    const firstActive = activeStudents.find((s) => !s.status || s.status === 'Active');
    if (firstActive) {
      setClassName(normalizeClassLabel(firstActive.className));
    } else {
      setClassName(DEFAULT_CLASS_OPTION);
    }
    setSection('ALL');
  }, [
    open,
    initialBillingMonth,
    activeStudents,
    activeLateFeePolicy.graceDay,
    activeLateFeePolicy.defaultLateFeeAmount,
  ]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  const classSections = useMemo(
    () => getSectionsForClass(className),
    [getSectionsForClass, className]
  );

  const billingMonth = buildPayMonthLabel(month, year);
  const ordinalGrace = formatOrdinalDay(activeLateFeePolicy.graceDay);

  const scheduledLateFee = isLateFeeManualOverride
    ? Math.max(0, Math.round(Number(lateFeeInput) || 0))
    : activeLateFeePolicy.defaultLateFeeAmount;

  const preview = useMemo(
    () =>
      buildBulkClassVoucherPreview({
        schoolId: activeSchool.id,
        className,
        section,
        billingMonth,
        students: activeStudents,
        feeSlips: activeFeeSlips,
        extraCharges,
        includePaidForMonth,
      }),
    [
      activeSchool.id,
      className,
      section,
      billingMonth,
      activeStudents,
      activeFeeSlips,
      extraCharges,
      includePaidForMonth,
    ]
  );

  const activeBanks = resolveActiveBankAccounts(activeBankSettings);

  if (!open || (!canViewFinancials(activeRole) && !hasCampusPermission('fees'))) return null;

  const batchLabel = `${preview.className} · ${
    preview.section === 'ALL' ? 'All Sections' : preview.section
  } · ${preview.billingMonth}`;

  const handleGenerateAndPrint = (e: React.FormEvent) => {
    e.preventDefault();
    if (dueDate < issueDate) {
      setError('Due date cannot be earlier than the issue date.');
      return;
    }

    const cleanedExtras = normalizeExtraCharges(extraCharges);
    const result = bulkCreateFeeVouchers({
      className: preview.className,
      section: preview.section,
      billingMonth: preview.billingMonth,
      issueDate,
      dueDate,
      extraCharges: cleanedExtras,
      lateFeeAmount: 0, // Never pre-add late fee into the base payable total
      lateFeeAfterDueDate: scheduledLateFee,
      isLateFeeManualOverride: isLateFeeManualOverride ? true : undefined,
      paymentMethod,
      remarks: remarks.trim() || undefined,
      includePaidForMonth,
    });

    if (!result.ok) {
      setError(result.error || 'Could not generate class vouchers.');
      return;
    }

    if (result.vouchers.length === 0) {
      setError(
        `All ${preview.paidThisMonthCount} active student(s) are already paid for ${preview.billingMonth}. Enable "Include already paid vouchers for this month" to reprint.`
      );
      return;
    }

    onClose();
    onOpenBulkPrint(result.vouchers, batchLabel, {
      billingMonth: preview.billingMonth,
      skippedPaidCount: result.skippedPaidCount ?? preview.skippedPaidCount,
      totalActiveStudents: result.totalActiveStudents ?? preview.totalActiveStudents,
    });
  };

  const handlePrintExistingOnly = () => {
    if (preview.toPrintExistingVouchers.length === 0) return;
    const cleanedExtras = normalizeExtraCharges(extraCharges);
    const nowStamp = Date.now();
    const synced = preview.toPrintExistingVouchers.map((slip) => {
      if (slip.status === 'PAID') return slip;
      const { merged: mergedExtras } = mergeVoucherExtraCharges(
        slip.extraCharges,
        cleanedExtras,
        `chg-${nowStamp}-${slip.id}`
      );
      const nextExtras = mergedExtras.length > 0 ? mergedExtras : undefined;
      const nextTotals = calculateFeeSlipTotals({
        ...slip,
        extraCharges: nextExtras,
      });
      const resolvedPayment = resolveFeeSlipPaymentState(
        nextTotals.netPayable,
        slip.paidAmount,
        slip.status === 'PARTIAL' ? 'PARTIAL' : undefined
      );
      return {
        ...slip,
        issueDate,
        dueDate,
        extraCharges: nextExtras,
        discount: nextTotals.discountAmount,
        paidAmount: resolvedPayment.paidAmount,
        status: resolvedPayment.status,
        lateFeeAfterDueDate: scheduledLateFee,
        isLateFeeManualOverride: isLateFeeManualOverride ? true : slip.isLateFeeManualOverride,
      };
    });
    onClose();
    onOpenBulkPrint(synced, batchLabel, {
      billingMonth: preview.billingMonth,
      skippedPaidCount: preview.skippedPaidCount,
      totalActiveStudents: preview.totalActiveStudents,
    });
  };

  const handleMonthYearChange = (nextMonth: string, nextYear: string) => {
    setMonth(nextMonth);
    setYear(nextYear);
    const nextBillingMonth = buildPayMonthLabel(nextMonth, nextYear);
    const dates = getBillingMonthDefaultDates(nextBillingMonth, activeLateFeePolicy.graceDay);
    setIssueDate(dates.issueDate);
    setDueDate(dates.dueDate);
    // Strict month-only extra charges: clear any draft charges when switching month/year
    setExtraCharges([]);
    setError('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-voucher-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-[#000000]/55 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 max-h-[90dvh] w-[95vw] sm:w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-[#0023BC] px-6 py-4 text-white">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#B8F00F] text-[#000000]">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="bulk-voucher-modal-title"
                className="font-display text-base font-bold text-white"
              >
                Bulk Class Print · 3-Copy Monthly Vouchers
              </h2>
              <p className="mt-0.5 text-xs text-blue-100">
                Strictly scoped to <span className="font-bold text-[#B8F00F]">{billingMonth}</span>{' '}
                only — never mixes in previous months&apos; Paid/Unpaid history.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bulk voucher modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-blue-100 hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleGenerateAndPrint} className="space-y-4 p-6">
          {/* Class, Section, Month, Year */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-[#000000]">
                Class <span className="text-rose-600">*</span>
              </label>
              <select
                value={className}
                onChange={(e) => {
                  setClassName(e.target.value);
                  setSection('ALL');
                  setError('');
                }}
                className="mt-1 h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-semibold text-[#000000] focus:border-[#0023BC] focus:outline-none"
              >
                <ClassSelectOptions />
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#000000]">
                Section
              </label>
              <select
                value={section}
                onChange={(e) => {
                  setSection(e.target.value);
                  setError('');
                }}
                className="mt-1 h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-semibold text-[#000000] focus:border-[#0023BC] focus:outline-none"
              >
                <option value="ALL">All Sections</option>
                {classSections.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#000000]">
                Billing Month <span className="text-rose-600">*</span>
              </label>
              <select
                value={month}
                onChange={(e) => handleMonthYearChange(e.target.value, year)}
                className="mt-1 h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-semibold text-[#000000] focus:border-[#0023BC] focus:outline-none"
              >
                {PAYROLL_MONTH_NAMES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#000000]">
                Billing Year <span className="text-rose-600">*</span>
              </label>
              <select
                value={year}
                onChange={(e) => handleMonthYearChange(month, e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-semibold text-[#000000] focus:border-[#0023BC] focus:outline-none"
              >
                {PAYROLL_YEAR_OPTIONS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Issue Date, Due Date, Payment Method */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#000000]">
                Issue Date
              </label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => {
                  setIssueDate(e.target.value);
                  setError('');
                }}
                className="mt-1 h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
              />
              <p className="mt-1 text-[10.5px] font-medium text-slate-500">
                Prints as:{' '}
                <strong className="text-[#0023BC]">{formatIsoDateReadable(issueDate)}</strong>
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#000000]">
                Due Date ({ordinalGrace} of Month)
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  setError('');
                }}
                className="mt-1 h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
              />
              <p className="mt-1 text-[10.5px] font-medium text-slate-500">
                Prints as:{' '}
                <strong className="text-rose-700">{formatIsoDateReadable(dueDate)}</strong>
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#000000]">
                Default Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as FeeSlipPaymentMethod)}
                className="mt-1 h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none"
              >
                {FEE_SLIP_PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Toggleable Month-Only Extra Charges */}
          <ExtraChargesEditor
            key={billingMonth}
            charges={extraCharges}
            onChange={setExtraCharges}
            title={`Extra Fee Heads for ${billingMonth} Only (Optional)`}
          />

          {/* Late Fee After Due Date (Shown Separately — Never Pre-Added) */}
          <div className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC]/70 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#000000]">
                  <CalendarClock className="h-3.5 w-3.5 text-[#0023BC]" />
                  <span>Late Fee After {ordinalGrace} (Shown Separately)</span>
                </span>
                {isLateFeeManualOverride ? (
                  <span className="inline-flex items-center rounded bg-[#EEF2FF] px-2 py-0.5 text-[10px] font-bold text-[#0023BC] ring-1 ring-inset ring-[#C7D2FE]">
                    {scheduledLateFee === 0 ? 'Waived (PKR 0)' : 'Custom Amount'}
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 ring-1 ring-inset ring-emerald-300">
                    Not pre-added to base fee
                  </span>
                )}
              </div>
              <span className="text-[11px] font-semibold text-slate-500">
                Policy: {formatPKR(activeLateFeePolicy.defaultLateFeeAmount)} after {ordinalGrace}
              </span>
            </div>

            <div className="flex flex-wrap items-end gap-2.5">
              <div className="w-40 min-w-0">
                <label
                  htmlFor="bulk-late-fee"
                  className="block text-[11px] font-semibold text-slate-600"
                >
                  After {ordinalGrace} Fee (PKR)
                </label>
                <input
                  id="bulk-late-fee"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="off"
                  value={isLateFeeManualOverride ? lateFeeInput : String(scheduledLateFee)}
                  onWheel={(e) => e.currentTarget.blur()}
                  onChange={(e) => {
                    const cleaned = e.target.value.replace(/\D/g, '').slice(0, 6);
                    setIsLateFeeManualOverride(true);
                    setLateFeeInput(cleaned);
                  }}
                  placeholder={String(activeLateFeePolicy.defaultLateFeeAmount)}
                  className="no-spinner mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs font-bold text-[#000000] tabular-nums focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsLateFeeManualOverride(true);
                  setLateFeeInput('0');
                }}
                className="inline-flex h-9 items-center rounded-lg border border-emerald-300 bg-emerald-50 px-3 text-[11px] font-bold text-emerald-800 transition-colors hover:bg-emerald-100 whitespace-nowrap"
              >
                Waive (PKR 0)
              </button>

              {isLateFeeManualOverride && (
                <button
                  type="button"
                  onClick={() => {
                    setIsLateFeeManualOverride(false);
                    setLateFeeInput(String(activeLateFeePolicy.defaultLateFeeAmount));
                  }}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#C7D2FE] bg-white px-3 text-[11px] font-bold text-[#0023BC] transition-colors hover:bg-[#EEF2FF] whitespace-nowrap"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset to Policy</span>
                </button>
              )}

              <p className="text-[11px] text-slate-600 pb-2">
                {scheduledLateFee > 0
                  ? `Shown as "Late fee of ${formatPKR(scheduledLateFee)} applies only if paid after the ${ordinalGrace}."`
                  : `Waived — PKR 0 even after the ${ordinalGrace}.`}
              </p>
            </div>
          </div>

          {/* Remarks & Paid Voucher Filter */}
          <div className="space-y-2.5">
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Optional voucher note (e.g., Pay at any HBL branch before due date)"
              className="h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none"
            />

            <label className="flex items-start gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includePaidForMonth}
                onChange={(e) => {
                  setIncludePaidForMonth(e.target.checked);
                  setError('');
                }}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#0023BC]"
              />
              <span>
                Include already paid vouchers for{' '}
                <strong className="text-[#000000]">{preview.billingMonth}</strong>
                {preview.paidThisMonthCount > 0 && (
                  <span className="ml-1 text-slate-500">
                    ({preview.paidThisMonthCount} paid this month — skipped by default)
                  </span>
                )}
              </span>
            </label>
          </div>

          {/* Clear Pre-Print Summary Banner */}
          <div className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0023BC]">
                <Users className="h-4 w-4" />
                <span>Pre-Print Summary · {batchLabel}</span>
              </div>
              {activeBanks.length > 0 && (
                <span className="rounded bg-white px-2 py-0.5 text-[10px] font-bold text-[#0023BC]">
                  IBAN: {activeBanks.map((b) => b.label).join(' + ')}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-xs">
              <div className="rounded-lg bg-white p-2.5">
                <p className="text-[10px] font-semibold text-slate-500">Total Active Students</p>
                <p className="mt-0.5 font-display text-lg font-bold text-[#000000] tabular-nums">
                  {preview.totalActiveStudents}
                </p>
              </div>
              <div className="rounded-lg bg-white p-2.5">
                <p className="text-[10px] font-semibold text-slate-500">New Vouchers Prepared</p>
                <p className="mt-0.5 font-display text-lg font-bold text-[#0023BC] tabular-nums">
                  {preview.newCount}
                </p>
                <p className="text-[10px] text-slate-400">Auto-created Unpaid</p>
              </div>
              <div className="rounded-lg bg-white p-2.5">
                <p className="text-[10px] font-semibold text-slate-500">Existing Unpaid</p>
                <p className="mt-0.5 font-display text-lg font-bold text-amber-700 tabular-nums">
                  {preview.existingUnpaidCount}
                </p>
                <p className="text-[10px] text-slate-400">{preview.billingMonth} only</p>
              </div>
              <div className="rounded-lg bg-white p-2.5">
                <p className="text-[10px] font-semibold text-slate-500">Already Paid This Month</p>
                <p className="mt-0.5 font-display text-lg font-bold text-emerald-700 tabular-nums">
                  {preview.paidThisMonthCount}
                </p>
                <p className="text-[10px] text-slate-400">
                  {includePaidForMonth ? 'Included for reprint' : 'Skipped by default'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#C7D2FE]/80 bg-white px-3 py-2 text-xs">
              <span className="font-bold text-[#000000] tabular-nums">
                {preview.totalToPrint} to print
                {preview.skippedPaidCount > 0 && (
                  <span className="font-semibold text-slate-500">
                    {' '}
                    | {preview.skippedPaidCount} already paid this month (skipped)
                  </span>
                )}
              </span>
              <span className="font-mono font-extrabold text-emerald-700 tabular-nums">
                Est. Batch (By {ordinalGrace}): {formatPKR(preview.estimatedPrintTotal)}
              </span>
            </div>

            <p className="text-[10.5px] text-slate-600">
              Issue: <strong>{formatIsoDateReadable(issueDate)}</strong> · Due:{' '}
              <strong>{formatIsoDateReadable(dueDate)}</strong>
              {getExtraChargesTotal(extraCharges) > 0 && (
                <>
                  {' '}
                  · Extra heads applied:{' '}
                  <strong className="text-[#0023BC]">
                    +{formatPKR(getExtraChargesTotal(extraCharges))}/student
                  </strong>{' '}
                  (new &amp; unpaid {preview.billingMonth})
                </>
              )}{' '}
              · Late fee after {ordinalGrace}: <strong>{formatPKR(scheduledLateFee)}</strong> (not
              added to base total). Previous months&apos; history is excluded and duplicates are
              never created.
            </p>
          </div>

          {preview.hasOnlyPaidRemaining && (
            <p className="flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" />
              <span>
                All {preview.paidThisMonthCount} active student(s) in this class are already Paid
                for {preview.billingMonth}. Toggle &ldquo;Include already paid vouchers for this
                month&rdquo; above if you need reprints.
              </span>
            </p>
          )}

          {error && (
            <p className="flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </p>
          )}

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 items-center rounded-lg border border-[#D4D8E8] bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>

            {preview.toPrintExistingVouchers.length > 0 && preview.newCount > 0 && (
              <button
                type="button"
                onClick={handlePrintExistingOnly}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#0023BC] bg-[#EEF2FF] px-3.5 text-xs font-bold text-[#0023BC] hover:bg-[#0023BC] hover:text-white"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print Existing Only ({preview.toPrintExistingVouchers.length})</span>
              </button>
            )}

            <button
              type="submit"
              disabled={preview.totalToPrint === 0}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-4 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>
                {preview.totalActiveStudents === 0
                  ? 'No Active Students'
                  : preview.totalToPrint === 0
                  ? 'All Already Paid'
                  : preview.newCount > 0
                  ? `Prepare & Print (${preview.totalToPrint})`
                  : `Print Batch (${preview.totalToPrint})`}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
