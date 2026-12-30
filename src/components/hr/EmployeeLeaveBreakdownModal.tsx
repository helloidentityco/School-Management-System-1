'use client';

import { useEffect, useState } from 'react';
import {
  CalendarDays,
  CalendarCheck2,
  CalendarX2,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Printer,
  RotateCcw,
  Save,
  UserCheck,
  AlertTriangle,
  X,
} from 'lucide-react';
import { computePayslipNetPayable, formatPKR } from '../../lib/types';
import {
  DailySalaryReference,
  EmployeeMonthlyLeaveBreakdown,
  formatCommaNumberInput,
  formatLeaveDateRange,
  formatShortDateFromIso,
  parseNumericAmount,
} from '../../lib/payroll-utils';
import {
  LATES_PER_ABSENT,
  computeLateCutoffHHMM,
  formatShiftTimePKT,
} from '../../lib/attendance-utils';

export interface EmployeeLeaveBreakdownModalProps {
  open: boolean;
  employeeName: string;
  roleLabel: string;
  subtitle?: string;
  baseSalary: number;
  medicalAllowance?: number;
  bonus?: number;
  pfDeduction?: number;
  otherDeductions?: number;
  appliedLeaveDeduction?: number;
  netSalary: number;
  breakdown: EmployeeMonthlyLeaveBreakdown | null;
  dailySalaryRef?: DailySalaryReference;
  onSaveLeaveDeduction?: (amount: number) => void;
  onPrintMonthlyReport?: () => void;
  onDownloadMonthlyReport?: () => void;
  onClose: () => void;
}

export function EmployeeLeaveBreakdownModal({
  open,
  employeeName,
  roleLabel,
  subtitle,
  baseSalary,
  medicalAllowance = 0,
  bonus = 0,
  pfDeduction = 0,
  otherDeductions = 0,
  appliedLeaveDeduction = 0,
  netSalary,
  breakdown,
  dailySalaryRef,
  onSaveLeaveDeduction,
  onPrintMonthlyReport,
  onDownloadMonthlyReport,
  onClose,
}: EmployeeLeaveBreakdownModalProps) {
  const [deductionDraft, setDeductionDraft] = useState<string>('');
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (!open || !breakdown) return;
    setDeductionDraft(
      appliedLeaveDeduction > 0 ? formatCommaNumberInput(appliedLeaveDeduction) : '0'
    );
    setJustSaved(false);
  }, [open, breakdown?.staffId, breakdown?.monthKey, appliedLeaveDeduction]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open || !breakdown) return null;

  const parsedDraft = parseNumericAmount(deductionDraft);
  const liveNetSalary = onSaveLeaveDeduction
    ? computePayslipNetPayable(
        baseSalary,
        bonus,
        otherDeductions,
        parsedDraft,
        medicalAllowance,
        pfDeduction
      )
    : netSalary;
  const isDirty = parsedDraft !== appliedLeaveDeduction;

  const handleSave = () => {
    if (!onSaveLeaveDeduction) return;
    onSaveLeaveDeduction(parsedDraft);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="leave-breakdown-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6"
    >
      <div
        className="fixed inset-0 bg-[#000000]/55 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[90dvh] w-[95vw] sm:w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 sm:gap-4 border-b border-[#D4D8E8] bg-[#F4F6FC] px-4 sm:px-6 py-3.5 sm:py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-[#EEF2FF] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0023BC]">
                <CalendarDays className="h-3 w-3" />
                {breakdown.monthKey} · {breakdown.payMonth}
              </span>
              <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600 ring-1 ring-inset ring-[#D4D8E8]">
                {roleLabel}
              </span>
            </div>
            <h2
              id="leave-breakdown-modal-title"
              className="mt-2 truncate font-display text-lg font-bold text-[#000000]"
            >
              {employeeName}
            </h2>
            {subtitle && (
              <p className="mt-0.5 truncate text-xs text-slate-500">{subtitle}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close leave breakdown modal"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-[#000000]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Salary Summary Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D4D8E8] bg-[#F4F6FC]/70 px-4 py-3 text-xs">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Base Monthly Salary
              </p>
              <p className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#000000]">
                {formatPKR(baseSalary)}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Per-Day Rate ({breakdown.daysInCalendarMonth}d)
              </p>
              <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-700">
                {formatPKR(breakdown.perDayRate)} / day
              </p>
              {dailySalaryRef && (
                <p
                  title={`Non-automatic accrued reference as of ${dailySalaryRef.asOfDateIso} PKT`}
                  className="mt-0.5 font-mono text-[10px] font-semibold tabular-nums text-[#0023BC]"
                >
                  {dailySalaryRef.isFutureMonth
                    ? 'Earned ref: Upcoming'
                    : `Earned ref: ${formatPKR(dailySalaryRef.dailyEarnedReference)} (${dailySalaryRef.elapsedDays}/${dailySalaryRef.daysInMonth}d)`}
                </p>
              )}
            </div>
            <div className="sm:text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#0023BC]">
                Net Payable Salary
              </p>
              <p className="mt-0.5 font-mono text-sm font-extrabold tabular-nums text-[#0023BC]">
                {formatPKR(liveNetSalary)}
              </p>
            </div>
          </div>

          {/* 5-Card KPI Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <div className="rounded-xl border border-[#D4D8E8] bg-white p-3.5">
              <div className="flex items-center justify-between gap-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Total Off Days
                </p>
                <CalendarDays className="h-3.5 w-3.5 text-[#0023BC]" />
              </div>
              <p className="mt-2 font-display text-2xl font-extrabold tabular-nums text-[#000000]">
                {breakdown.totalOffDays}
              </p>
              <p className="mt-0.5 text-[10px] text-slate-500">
                Leaves + Abs + Conv.
              </p>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
              <div className="flex items-center justify-between gap-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  Paid Leaves
                </p>
                <CalendarCheck2 className="h-3.5 w-3.5 text-emerald-600" />
              </div>
              <p className="mt-2 font-display text-2xl font-extrabold tabular-nums text-emerald-800">
                {breakdown.paidLeaveDays}
              </p>
              <p className="mt-0.5 font-mono text-[10px] font-semibold text-emerald-700">
                {formatPKR(0)} ded.
              </p>
            </div>

            <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3.5">
              <div className="flex items-center justify-between gap-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-rose-800">
                  Unpaid Leaves
                </p>
                <CalendarX2 className="h-3.5 w-3.5 text-rose-600" />
              </div>
              <p className="mt-2 font-display text-2xl font-extrabold tabular-nums text-rose-800">
                {breakdown.unpaidLeaveDays}
              </p>
              <p className="mt-0.5 font-mono text-[10px] font-semibold text-rose-700">
                Ref: {formatPKR(breakdown.unpaidLeaveSuggestedAmount)}
              </p>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
              <div className="flex items-center justify-between gap-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                  Absent / Off
                </p>
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
              </div>
              <p className="mt-2 font-display text-2xl font-extrabold tabular-nums text-amber-900">
                {breakdown.absentOffDays}
              </p>
              <p className="mt-0.5 text-[10px] text-amber-800">
                Unexcused
              </p>
            </div>

            <div className="col-span-2 rounded-xl border border-orange-200 bg-orange-50/60 p-3.5 sm:col-span-1">
              <div className="flex items-center justify-between gap-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-orange-800">
                  Lates (3=1 Abs)
                </p>
                <Clock className="h-3.5 w-3.5 text-orange-600" />
              </div>
              <p className="mt-2 font-display text-2xl font-extrabold tabular-nums text-orange-900">
                {breakdown.lateCount}
              </p>
              <p className="mt-0.5 font-mono text-[10px] font-semibold text-orange-800 tabular-nums">
                {breakdown.lateConvertedAbsents} conv. · {breakdown.remainingLates}/{LATES_PER_ABSENT} rem.
              </p>
            </div>
          </div>

          {/* Editable Leave Deduction Control (School Policy Override) */}
          {onSaveLeaveDeduction && (
            <div className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF]/65 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#0023BC]">
                    Applied Leave Deduction (Editable)
                  </h3>
                  <p className="mt-0.5 text-[11px] text-slate-600">
                    Unpaid leaves &amp; late conversions are{' '}
                    <strong className="text-[#000000]">not auto-deducted</strong>. Default is{' '}
                    <span className="font-mono font-semibold">{formatPKR(0)}</span> — set a custom
                    amount, apply suggested, or waive to 0.
                  </p>
                  {breakdown.lateConvertedAbsents > 0 && (
                    <p className="mt-1 font-mono text-[10px] font-semibold text-orange-800 tabular-nums">
                      Ref Split: {breakdown.unpaidLeaveDays}d unpaid ({formatPKR(breakdown.unpaidLeaveSuggestedAmount)})
                      {' + '}
                      {breakdown.lateConvertedAbsents}d from {breakdown.lateCount} lates ({formatPKR(breakdown.suggestedLateDeduction)})
                    </p>
                  )}
                </div>
                <span className="rounded-md bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-slate-700 ring-1 ring-inset ring-[#D4D8E8] tabular-nums">
                  Suggested Ref: {formatPKR(breakdown.suggestedLeaveDeduction)}
                </span>
              </div>

              <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <div className="relative flex-1 sm:max-w-[200px]">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[11px] font-bold text-slate-500">
                    PKR
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    aria-label={`Applied leave deduction in PKR for ${employeeName}`}
                    value={deductionDraft}
                    onWheel={(e) => e.currentTarget.blur()}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '');
                      setDeductionDraft(digits ? formatCommaNumberInput(digits) : '0');
                      setJustSaved(false);
                    }}
                    placeholder="0"
                    className="no-spinner h-9 w-full rounded-lg border border-[#C7D2FE] bg-white pl-11 pr-3 font-mono text-sm font-bold tabular-nums text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {breakdown.suggestedLeaveDeduction > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setDeductionDraft(
                          formatCommaNumberInput(breakdown.suggestedLeaveDeduction)
                        );
                        setJustSaved(false);
                      }}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#0023BC]/30 bg-white px-3 text-xs font-bold text-[#0023BC] transition-colors hover:bg-[#EEF2FF]"
                    >
                      Use Suggested Amount ({formatPKR(breakdown.suggestedLeaveDeduction)})
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setDeductionDraft('0');
                      setJustSaved(false);
                    }}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Waive (0)
                  </button>

                  <button
                    type="button"
                    onClick={handleSave}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-3.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#001B91]"
                  >
                    {justSaved ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#B8F00F]" />
                        Saved
                      </>
                    ) : (
                      <>
                        <Save className="h-3.5 w-3.5" />
                        Save Deduction
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {breakdown.pendingLeaveDays > 0 && (
            <div className="flex items-center gap-2 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-3.5 py-2.5 text-xs text-[#0023BC]">
              <Clock className="h-4 w-4 shrink-0" />
              <span>
                <strong>
                  {breakdown.pendingLeaveDays} pending leave day
                  {breakdown.pendingLeaveDays === 1 ? '' : 's'}
                </strong>{' '}
                in {breakdown.payMonth} shown for awareness only —{' '}
                <span className="font-semibold">not deducted</span> from salary.
              </span>
            </div>
          )}

          {/* Section 1: Approved & Pending Leaves in This Month */}
          <div>
            <h3 className="mb-2.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#000000]">
              <span>Approved &amp; Pending Leaves in {breakdown.payMonth}</span>
              <span className="font-mono text-[11px] font-semibold text-slate-500">
                {breakdown.leaveDetails.length} item
                {breakdown.leaveDetails.length === 1 ? '' : 's'}
              </span>
            </h3>

            {breakdown.leaveDetails.length === 0 ? (
              <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-[#D4D8E8] bg-[#F4F6FC]/60 px-4 py-4 text-xs text-slate-500">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>No approved or pending leave records overlapping {breakdown.payMonth}.</span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {breakdown.leaveDetails.map((item) => {
                  const isCrossMonth =
                    item.originalFromDate !== item.startDate ||
                    item.originalToDate !== item.endDate;
                  return (
                    <div
                      key={item.leaveId}
                      className="rounded-xl border border-[#D4D8E8] bg-white p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              item.type === 'Paid'
                                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200'
                                : item.type === 'Unpaid'
                                ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200'
                                : 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200'
                            }`}
                          >
                            {item.type}
                          </span>
                          <span className="text-xs font-bold text-[#000000]">
                            {item.leaveType}
                          </span>
                        </div>
                        <span className="rounded-md bg-[#F4F6FC] px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-[#000000]">
                          {item.daysInMonth} day{item.daysInMonth === 1 ? '' : 's'} in month
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                        <span className="font-mono font-semibold text-[#0023BC]">
                          {formatLeaveDateRange(item.startDate, item.endDate)}
                        </span>
                        {isCrossMonth && (
                          <span className="text-[11px] text-slate-500">
                            (Full request: {formatLeaveDateRange(item.originalFromDate, item.originalToDate)})
                          </span>
                        )}
                      </div>

                      {item.reason && (
                        <p className="mt-1.5 text-xs text-slate-600">
                          <span className="font-semibold text-slate-700">Reason:</span>{' '}
                          {item.reason}
                        </p>
                      )}
                      {item.reviewNote && (
                        <p className="mt-1 text-[11px] text-slate-500">
                          <span className="font-semibold">Admin Note:</span> {item.reviewNote}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section 2: Absent / Off Dates (Without Approved Leave) */}
          <div>
            <h3 className="mb-2.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#000000]">
              <span>Absent / Off Dates (Without Approved Leave)</span>
              <span className="font-mono text-[11px] font-semibold text-slate-500">
                {breakdown.absentDates.length} date
                {breakdown.absentDates.length === 1 ? '' : 's'}
              </span>
            </h3>

            {breakdown.absentDates.length === 0 ? (
              <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-[#D4D8E8] bg-[#F4F6FC]/60 px-4 py-4 text-xs text-slate-500">
                <UserCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>No unexcused absent dates recorded</span>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2 rounded-xl border border-amber-200 bg-amber-50/40 p-3.5">
                {breakdown.absentDates.map((dateIso) => (
                  <span
                    key={dateIso}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-white px-2.5 py-1 text-xs font-semibold text-amber-900"
                  >
                    <AlertTriangle className="h-3 w-3 text-amber-600" />
                    <span>{formatShortDateFromIso(dateIso)}</span>
                    <span className="font-mono text-[10px] font-normal text-slate-500">
                      ({dateIso})
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Section 3: Late Arrivals & Cumulative 3-Lates = 1-Absent Conversion */}
          <div>
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#000000]">
                Late Arrivals &amp; Conversion ({LATES_PER_ABSENT} Lates = 1 Absent)
              </h3>
              <span className="font-mono text-[11px] font-semibold text-slate-500 tabular-nums">
                Shift {formatShiftTimePKT(breakdown.shiftStartTime)} PKT · {breakdown.graceMinutes}m
                grace (late &gt;{' '}
                {formatShiftTimePKT(
                  computeLateCutoffHHMM(breakdown.shiftStartTime, breakdown.graceMinutes)
                )}
                )
              </span>
            </div>

            {breakdown.lateCount === 0 ? (
              <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-[#D4D8E8] bg-[#F4F6FC]/60 px-4 py-4 text-xs text-slate-500">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>No late arrivals recorded in {breakdown.payMonth}.</span>
              </div>
            ) : (
              <div className="space-y-2.5 rounded-xl border border-orange-200 bg-orange-50/40 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-orange-950 tabular-nums">
                    {breakdown.lateCount} late{breakdown.lateCount === 1 ? '' : 's'} →{' '}
                    <strong className="font-mono text-orange-800">
                      {breakdown.lateConvertedAbsents} converted absent
                      {breakdown.lateConvertedAbsents === 1 ? '' : 's'}
                    </strong>{' '}
                    (remainder: {breakdown.remainingLates}/{LATES_PER_ABSENT})
                  </span>
                  <span className="font-mono text-[11px] font-bold text-orange-900 tabular-nums">
                    Ref Penalty: {formatPKR(breakdown.suggestedLateDeduction)}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {breakdown.lateDetails.map((item) => (
                    <span
                      key={item.date}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-orange-200 bg-white px-2.5 py-1 text-xs font-semibold text-orange-900"
                    >
                      <Clock className="h-3 w-3 text-orange-600" />
                      <span>{formatShortDateFromIso(item.date)}</span>
                      {item.checkInTime && (
                        <span className="font-mono text-[10px] text-slate-600">
                          {formatShiftTimePKT(item.checkInTime)}
                        </span>
                      )}
                      {item.lateMinutes > 0 && (
                        <span className="font-mono text-[10px] font-bold text-orange-700">
                          +{item.lateMinutes}m
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D4D8E8] bg-[#F4F6FC] px-6 py-3.5">
          <p className="text-[11px] text-slate-500">
            All amounts in PKR · Cross-month leaves count only days within {breakdown.monthKey}.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {onPrintMonthlyReport && (
              <button
                type="button"
                onClick={onPrintMonthlyReport}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#C7D2FE] bg-white px-3 text-xs font-bold text-[#0023BC] transition-colors hover:bg-[#EEF2FF] whitespace-nowrap"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print A4 Report</span>
              </button>
            )}
            {onDownloadMonthlyReport && (
              <button
                type="button"
                onClick={onDownloadMonthlyReport}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-3 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download A4 Report</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="h-8 rounded-lg bg-[#0023BC] px-4 text-xs font-bold text-white transition-colors hover:bg-[#001B91]"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
