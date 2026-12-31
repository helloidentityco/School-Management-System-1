import { useEffect } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  Lock,
  Printer,
  ShieldAlert,
  Wallet,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  canViewFinancials,
  formatIsoDateReadable,
  formatPKR,
  isMainSchool,
} from '../../lib/types';
import { EmployeeCumulativePfLedger } from '../../lib/payroll-utils';
import {
  PfStatementPayload,
  downloadPfStatementPdf,
  printPfStatement,
} from '../../utils/pf-statement-pdf';

export interface EmployeePfLedgerModalProps {
  open: boolean;
  mode: 'LEDGER' | 'SETTLEMENT';
  employeeName: string;
  roleLabel: string;
  departmentOrSubtitle: string;
  phone?: string;
  joiningDate?: string;
  ledger: EmployeeCumulativePfLedger | null;
  /** Optional removal warning displayed inside the settlement notice & A4 statement. */
  removalWarning?: string;
  /** Optional label for the confirm/archive button in SETTLEMENT mode. */
  confirmActionLabel?: string;
  /** Visual style for the confirm button. */
  confirmActionVariant?: 'danger' | 'amber';
  /** Optional callback invoked when the admin confirms archive/removal in SETTLEMENT mode. */
  onConfirmAction?: () => void;
  /** Enables read-only self-service access strictly for an employee viewing their own PF ledger. */
  selfServiceReadOnly?: boolean;
  onClose: () => void;
}

export function EmployeePfLedgerModal({
  open,
  mode,
  employeeName,
  roleLabel,
  departmentOrSubtitle,
  phone,
  joiningDate,
  ledger,
  removalWarning,
  confirmActionLabel,
  confirmActionVariant = 'amber',
  onConfirmAction,
  selfServiceReadOnly = false,
  onClose,
}: EmployeePfLedgerModalProps) {
  const { activeRole, activeSchool, parentSchool, showToast, hasCampusPermission } = useTenant();
  const showFinancials = canViewFinancials(activeRole) || hasCampusPermission('payroll');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || !ledger || (!showFinancials && !selfServiceReadOnly)) return null;

  // Never permit Settlement / Exit / Edit / Removal controls in self-service mode.
  const isSettlement = !selfServiceReadOnly && mode === 'SETTLEMENT';
  const effectiveRemovalWarning = selfServiceReadOnly ? undefined : removalWarning;

  const buildPayload = (): PfStatementPayload => ({
    schoolName: activeSchool.name,
    isMainCampus: isMainSchool(activeSchool),
    parentSchoolName: parentSchool?.name ?? null,
    city: activeSchool.city,
    schoolPhone: activeSchool.phone,
    employeeName,
    roleLabel,
    departmentOrSubtitle,
    phone,
    joiningDate,
    mode: isSettlement ? 'SETTLEMENT' : 'LEDGER',
    ledger,
    removalWarning: effectiveRemovalWarning,
  });

  const handlePrint = () => {
    printPfStatement(buildPayload());
  };

  const handleDownloadPdf = () => {
    const result = downloadPfStatementPdf(buildPayload());
    showToast({
      title: `Downloaded ${result.fileName}`,
      description: `A4 ${isSettlement ? 'Final Settlement & PF' : 'PF Ledger'} statement (${
        result.pageCount
      } page${result.pageCount === 1 ? '' : 's'}) saved for ${employeeName}.`,
      variant: 'success',
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pf-ledger-modal-title"
      className="fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-6"
    >
      <div
        className="fixed inset-0 bg-[#000000]/60 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[90dvh] w-[95vw] sm:w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl">
        {/* Header */}
        <div
          className={`flex shrink-0 items-start justify-between gap-3 sm:gap-4 border-b border-[#D4D8E8] px-4 sm:px-6 py-3.5 sm:py-4 ${
            isSettlement ? 'bg-[#0023BC] text-white' : 'bg-[#F4F6FC]'
          }`}
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                  isSettlement
                    ? 'bg-[#B8F00F] text-[#000000]'
                    : 'bg-[#EEF2FF] text-[#0023BC] ring-1 ring-inset ring-[#C7D2FE]'
                }`}
              >
                <Wallet className="h-3 w-3" />
                {isSettlement ? 'Final Settlement / Exit Summary' : 'All-Time PF Ledger'}
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-[#000000] px-1.5 py-0.5 text-[10px] font-bold text-white">
                <Lock className="h-2.5 w-2.5 text-[#B8F00F]" />
                <span>{selfServiceReadOnly ? 'My PF · Read-Only' : 'Principal-Only'}</span>
              </span>
            </div>
            <h2
              id="pf-ledger-modal-title"
              className={`mt-2 truncate font-display text-lg font-bold ${
                isSettlement ? 'text-white' : 'text-[#000000]'
              }`}
            >
              {employeeName}
            </h2>
            <p
              className={`mt-0.5 truncate text-xs ${
                isSettlement ? 'text-blue-100' : 'text-slate-500'
              }`}
            >
              {roleLabel} · {departmentOrSubtitle}
              {joiningDate ? ` · Joined ${formatIsoDateReadable(joiningDate)}` : ''}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close PF ledger modal"
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
              isSettlement
                ? 'text-white/80 hover:bg-white/15 hover:text-white'
                : 'text-slate-500 hover:bg-slate-200/70 hover:text-[#000000]'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* KPI Summary Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border-2 border-[#0023BC] bg-[#EEF2FF] p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#0023BC]">
                Total Accumulated PF
              </p>
              <p className="mt-1.5 font-mono text-lg font-extrabold tabular-nums text-[#0023BC]">
                {formatPKR(ledger.totalAccumulatedPf)}
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-slate-600">
                {ledger.monthsCount} month{ledger.monthsCount === 1 ? '' : 's'} with PF &gt; 0
              </p>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                Paid Months PF
              </p>
              <p className="mt-1.5 font-mono text-base font-bold tabular-nums text-emerald-900">
                {formatPKR(ledger.paidMonthsPfTotal)}
              </p>
              <p className="mt-0.5 text-[10px] text-emerald-700">From Paid payrolls</p>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-900">
                Pending Months PF
              </p>
              <p className="mt-1.5 font-mono text-base font-bold tabular-nums text-amber-900">
                {formatPKR(ledger.pendingMonthsPfTotal)}
              </p>
              <p className="mt-0.5 text-[10px] text-amber-800">From Pending payrolls</p>
            </div>

            <div className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                Pending Salaries
              </p>
              <p className="mt-1.5 font-mono text-base font-bold tabular-nums text-[#000000]">
                {formatPKR(ledger.pendingSalaryTotal)}
              </p>
              <p className="mt-0.5 text-[10px] text-slate-500">
                {ledger.pendingSalaryMonths.length} unpaid month
                {ledger.pendingSalaryMonths.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          {/* Manual Payout Disclaimer */}
          <div
            className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs ${
              effectiveRemovalWarning
                ? 'border-rose-300 bg-rose-50 text-rose-900'
                : 'border-amber-300 bg-amber-50 text-amber-900'
            }`}
          >
            {effectiveRemovalWarning ? (
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            )}
            <div className="space-y-1">
              <p className="font-bold">
                Provident Fund payout is manual and admin-controlled — never auto-disbursed or wiped
                when archiving an employee.
              </p>
              {effectiveRemovalWarning && (
                <p className="text-[11px] font-medium">{effectiveRemovalWarning}</p>
              )}
            </div>
          </div>

          {/* Pending / Unpaid Salary Months Highlight (Settlement or when unpaid months exist) */}
          {(isSettlement || ledger.pendingSalaryMonths.length > 0) &&
            ledger.pendingSalaryMonths.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                    <Clock className="h-3.5 w-3.5 text-amber-700" />
                    <span>
                      Pending / Unpaid Salary Months ({ledger.pendingSalaryMonths.length})
                    </span>
                  </p>
                  <span className="font-mono text-xs font-bold text-amber-900 tabular-nums">
                    Total Due Ref: {formatPKR(ledger.pendingSalaryTotal)}
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {ledger.pendingSalaryMonths.map((entry) => (
                    <span
                      key={entry.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#000000]"
                    >
                      <span>{entry.payMonth}</span>
                      <span className="font-mono font-bold text-amber-800 tabular-nums">
                        {formatPKR(entry.netSalary)}
                      </span>
                      {entry.pfAmount > 0 && (
                        <span className="font-mono text-[10px] text-[#0023BC] tabular-nums">
                          (PF {formatPKR(entry.pfAmount)})
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            )}

          {/* Month-by-Month Ledger Table */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Month-by-Month PF Ledger ({ledger.entries.length} Saved Month
                {ledger.entries.length === 1 ? '' : 's'})
              </h3>
              <span className="text-[11px] text-slate-500">All amounts in PKR</span>
            </div>

            {ledger.entries.length === 0 ? (
              <div className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC]/60 px-4 py-8 text-center">
                <p className="text-xs font-semibold text-[#000000]">
                  No saved payroll or PF records found for {employeeName} yet.
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Save monthly payslips with Provident Fund (PF) deductions in Payroll &amp; Salaries
                  to build this employee&apos;s cumulative PF ledger.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#D4D8E8]">
                <table className="w-full min-w-[560px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#D4D8E8] bg-[#F4F6FC] text-[10px] font-bold uppercase tracking-wider text-slate-600">
                      <th className="px-3.5 py-2.5">Month</th>
                      <th className="px-3 py-2.5 text-right">PF Amount (PKR)</th>
                      <th className="px-3 py-2.5 text-right">Net Salary (PKR)</th>
                      <th className="px-3 py-2.5">Status</th>
                      <th className="px-3.5 py-2.5">Paid / Date</th>
                      <th className="px-3.5 py-2.5">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6EAF5]">
                    {ledger.entries.map((entry) => (
                      <tr key={entry.id} className="hover:bg-[#F4F6FC]/50">
                        <td className="px-3.5 py-2.5">
                          <span className="font-semibold text-[#000000]">{entry.payMonth}</span>
                          <span className="ml-1.5 font-mono text-[10px] text-slate-400">
                            {entry.monthKey}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono font-bold tabular-nums text-[#0023BC] whitespace-nowrap">
                          {formatPKR(entry.pfAmount)}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono font-medium tabular-nums text-slate-700 whitespace-nowrap">
                          {formatPKR(entry.netSalary)}
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${
                              entry.status === 'PAID'
                                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200'
                                : 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200'
                            }`}
                          >
                            {entry.status === 'PAID' ? (
                              <CheckCircle2 className="h-3 w-3" />
                            ) : (
                              <Clock className="h-3 w-3" />
                            )}
                            <span>{entry.status === 'PAID' ? 'Paid' : 'Pending'}</span>
                          </span>
                        </td>
                        <td className="px-3.5 py-2.5 font-mono text-[11px] text-slate-600 tabular-nums whitespace-nowrap">
                          {entry.paidDate ? formatIsoDateReadable(entry.paidDate) : '—'}
                        </td>
                        <td className="max-w-[160px] truncate px-3.5 py-2.5 text-[11px] text-slate-500">
                          {entry.remarks || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-[#0023BC]/30 bg-[#EEF2FF]">
                      <td className="px-3.5 py-2.5 text-[11px] font-bold uppercase text-[#0023BC]">
                        Total Accumulated PF
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs font-extrabold tabular-nums text-[#0023BC] whitespace-nowrap">
                        {formatPKR(ledger.totalAccumulatedPf)}
                      </td>
                      <td colSpan={4} className="px-3.5 py-2.5 text-[11px] text-slate-600">
                        Paid PF: <strong className="font-mono text-emerald-800">{formatPKR(ledger.paidMonthsPfTotal)}</strong>
                        {' · '}
                        Pending PF: <strong className="font-mono text-amber-900">{formatPKR(ledger.pendingMonthsPfTotal)}</strong>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#D4D8E8] bg-[#F4F6FC] px-6 py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#C7D2FE] bg-white px-3 text-xs font-bold text-[#0023BC] transition-colors hover:bg-[#EEF2FF] whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print PF Statement (A4)</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-3 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download PF Statement (PDF)</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isSettlement && onConfirmAction && confirmActionLabel && (
              <button
                type="button"
                onClick={onConfirmAction}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold text-white transition-colors whitespace-nowrap ${
                  confirmActionVariant === 'danger'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-amber-600 hover:bg-amber-700'
                }`}
              >
                <span>{confirmActionLabel}</span>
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
