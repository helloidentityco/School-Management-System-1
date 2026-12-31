import React, { useEffect } from 'react';
import { Download, FileSpreadsheet, Printer, X } from 'lucide-react';
import {
  CashLedgerStatementSummary,
  formatIsoDateReadable,
  formatPKR,
} from '../../lib/types';

interface ExpenseStatementModalProps {
  open: boolean;
  onClose: () => void;
  schoolName: string;
  city?: string;
  schoolPhone?: string;
  isMainCampus?: boolean;
  parentSchoolName?: string | null;
  filterPeriodLabel: string;
  activeFilterNote?: string;
  fromDate?: string;
  generatedByName: string;
  summary: CashLedgerStatementSummary;
  onDownloadPdf: () => void;
  onDownloadCsv: () => void;
}

function formatNowPktTimestamp(): string {
  try {
    return new Intl.DateTimeFormat('en-PK', {
      timeZone: 'Asia/Karachi',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());
  } catch {
    return new Date().toLocaleString('en-US', { hour12: true });
  }
}

export function ExpenseStatementModal({
  open,
  onClose,
  schoolName,
  city,
  schoolPhone,
  isMainCampus,
  parentSchoolName,
  filterPeriodLabel,
  activeFilterNote,
  fromDate,
  generatedByName,
  summary,
  onDownloadPdf,
  onDownloadCsv,
}: ExpenseStatementModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    const cleanup = () => document.body.classList.remove('printing-daily-expenses');
    window.addEventListener('afterprint', cleanup);
    return () => {
      window.removeEventListener('afterprint', cleanup);
      cleanup();
    };
  }, []);

  if (!open) return null;

  const handlePrintA4 = () => {
    document.body.classList.add('printing-daily-expenses');
    window.setTimeout(() => {
      try {
        window.print();
      } finally {
        window.setTimeout(() => {
          document.body.classList.remove('printing-daily-expenses');
        }, 400);
      }
    }, 60);
  };

  const campusLabel = [
    isMainCampus === false
      ? `Branch Campus${parentSchoolName ? ` · ${parentSchoolName}` : ''}`
      : 'Main Campus',
    city,
    schoolPhone,
  ]
    .filter(Boolean)
    .join(' · ');

  const timestampPkt = formatNowPktTimestamp();

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/75 p-2 sm:items-center sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Daily Expenses & Cash-in-Hand Statement Preview"
    >
      <div className="relative w-full max-w-[calc(100vw-1rem)] sm:max-w-4xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
        {/* Modal Action Toolbar (non-printable) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-3 sm:px-5">
          <div className="min-w-0 flex-1 pr-2">
            <h2 className="truncate text-sm font-bold text-slate-900 sm:text-base">
              A4 Statement Preview
            </h2>
            <p className="truncate text-xs text-slate-500">
              {schoolName} · {filterPeriodLabel}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrintA4}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#B4F73E] px-3 py-2 text-xs font-bold text-[#04071A] transition hover:brightness-95 cursor-pointer"
            >
              <Printer className="h-4 w-4 shrink-0" />
              <span>Print A4</span>
            </button>
            <button
              type="button"
              onClick={onDownloadPdf}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 cursor-pointer"
            >
              <Download className="h-4 w-4 shrink-0" />
              <span>Download PDF</span>
            </button>
            <button
              type="button"
              onClick={onDownloadCsv}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 cursor-pointer"
            >
              <FileSpreadsheet className="h-4 w-4 shrink-0" />
              <span>Download CSV</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close statement preview"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable White Paper Sheet */}
        <div className="max-h-[calc(100vh-7rem)] overflow-y-auto bg-slate-200/70 p-2 sm:p-5">
          <div
            id="daily-expenses-printable-sheet"
            className="print-paper-surface mx-auto w-full rounded-lg border border-slate-300 bg-white p-4 text-slate-900 shadow-sm sm:p-7"
          >
            {/* Header with Transparent Logo B adapted for white paper (zero blue box) */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#0B1E5B] pb-4">
              <div className="min-w-0">
                <div className="mb-2 flex items-center gap-3">
                  <img
                    src="/assets/identity-logo-light.png"
                    alt="Identity Logo"
                    className="h-8 w-auto object-contain"
                  />
                  <span className="h-5 w-px bg-slate-300" aria-hidden="true" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B1E5B]">
                    Official Petty Cash Statement
                  </span>
                </div>
                <h1 className="text-lg font-bold text-slate-900 sm:text-xl">{schoolName}</h1>
                <p className="text-xs text-slate-600">{campusLabel}</p>
                <p className="mt-1 text-xs font-semibold text-[#0023BC]">
                  Daily Expenses &amp; Cash-in-Hand Statement
                </p>
              </div>
              <div className="text-left text-xs text-slate-600 sm:text-right">
                <div>
                  <span className="font-semibold text-slate-800">Period:</span>{' '}
                  {filterPeriodLabel}
                </div>
                <div className="mt-0.5 tabular-nums">
                  <span className="font-semibold text-slate-800">Generated:</span> {timestampPkt} PKT
                </div>
                <div className="mt-0.5">
                  <span className="font-semibold text-slate-800">Prepared By:</span>{' '}
                  {generatedByName}
                </div>
                {activeFilterNote && (
                  <div className="mt-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                    {activeFilterNote}
                  </div>
                )}
              </div>
            </div>

            {/* Summary Strip */}
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                  Opening Balance
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900 tabular-nums sm:text-base">
                  {formatPKR(summary.openingBalancePkr)}
                </p>
              </div>
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                  Total Cash Added
                </p>
                <p className="mt-1 text-sm font-bold text-emerald-800 tabular-nums sm:text-base">
                  {formatPKR(summary.totalCashInPkr)}
                </p>
              </div>
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wide text-rose-700">
                  Total Expenses
                </p>
                <p className="mt-1 text-sm font-bold text-rose-800 tabular-nums sm:text-base">
                  {formatPKR(summary.totalExpensesPkr)}
                </p>
              </div>
              <div
                className={`rounded-lg border p-3 ${
                  summary.closingBalancePkr < 0
                    ? 'border-rose-300 bg-rose-50'
                    : 'border-[#0023BC] bg-[#EEF2FF]'
                }`}
              >
                <p
                  className={`text-[10px] font-bold uppercase tracking-wide ${
                    summary.closingBalancePkr < 0 ? 'text-rose-700' : 'text-[#0023BC]'
                  }`}
                >
                  Closing Cash in Hand
                </p>
                <p
                  className={`mt-1 text-sm font-bold tabular-nums sm:text-base ${
                    summary.closingBalancePkr < 0 ? 'text-rose-800' : 'text-[#0B1E5B]'
                  }`}
                >
                  {formatPKR(summary.closingBalancePkr)}
                </p>
              </div>
            </div>

            {/* Chronological Ledger Table */}
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[620px] border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-[#0B1E5B] text-white">
                    <th className="px-2.5 py-2 font-semibold">Date</th>
                    <th className="px-2.5 py-2 font-semibold">Type</th>
                    <th className="px-2.5 py-2 font-semibold">Description &amp; Category</th>
                    <th className="px-2.5 py-2 text-right font-semibold">Cash In (PKR)</th>
                    <th className="px-2.5 py-2 text-right font-semibold">Expense (PKR)</th>
                    <th className="px-2.5 py-2 text-right font-semibold">Running Balance (PKR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 border border-slate-200">
                  {fromDate && (
                    <tr className="bg-slate-50 font-semibold text-slate-800">
                      <td className="px-2.5 py-2 whitespace-nowrap tabular-nums">
                        {formatIsoDateReadable(fromDate)}
                      </td>
                      <td className="px-2.5 py-2">
                        <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                          B/F
                        </span>
                      </td>
                      <td className="px-2.5 py-2">
                        Opening / Brought Forward Balance (prior to period)
                      </td>
                      <td className="px-2.5 py-2 text-right text-slate-400">—</td>
                      <td className="px-2.5 py-2 text-right text-slate-400">—</td>
                      <td className="px-2.5 py-2 text-right tabular-nums">
                        {formatPKR(summary.openingBalancePkr)}
                      </td>
                    </tr>
                  )}

                  {summary.rows.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-3 py-6 text-center text-slate-500">
                        No ledger entries recorded for the selected period and filters.
                      </td>
                    </tr>
                  ) : (
                    summary.rows.map((row) => (
                      <tr key={row.id} className="odd:bg-white even:bg-slate-50/70">
                        <td className="px-2.5 py-2 whitespace-nowrap text-slate-700 tabular-nums">
                          {formatIsoDateReadable(row.date)}
                        </td>
                        <td className="px-2.5 py-2 whitespace-nowrap">
                          {row.type === 'CASH_IN' ? (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                              Cash In
                            </span>
                          ) : (
                            <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-800">
                              Expense
                            </span>
                          )}
                        </td>
                        <td className="px-2.5 py-2">
                          <div className="font-semibold text-slate-900">{row.description}</div>
                          <div className="text-[11px] text-slate-500">
                            {row.category}
                            {row.note ? ` · Ref: ${row.note}` : ''}
                          </div>
                        </td>
                        <td className="px-2.5 py-2 text-right font-semibold text-emerald-700 whitespace-nowrap tabular-nums">
                          {row.type === 'CASH_IN' ? formatPKR(row.amountPkr) : '—'}
                        </td>
                        <td className="px-2.5 py-2 text-right font-semibold text-rose-700 whitespace-nowrap tabular-nums">
                          {row.type === 'EXPENSE' ? formatPKR(row.amountPkr) : '—'}
                        </td>
                        <td
                          className={`px-2.5 py-2 text-right font-bold whitespace-nowrap tabular-nums ${
                            row.runningBalancePkr < 0 ? 'text-rose-700' : 'text-slate-900'
                          }`}
                        >
                          {formatPKR(row.runningBalancePkr)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-[#0023BC] bg-[#EEF2FF] font-bold text-[#0B1E5B]">
                    <td colSpan={3} className="px-2.5 py-2.5">
                      Period Totals &amp; Closing Cash in Hand ({summary.rows.length} entries)
                    </td>
                    <td className="px-2.5 py-2.5 text-right text-emerald-800 whitespace-nowrap tabular-nums">
                      {formatPKR(summary.totalCashInPkr)}
                    </td>
                    <td className="px-2.5 py-2.5 text-right text-rose-800 whitespace-nowrap tabular-nums">
                      {formatPKR(summary.totalExpensesPkr)}
                    </td>
                    <td
                      className={`px-2.5 py-2.5 text-right whitespace-nowrap tabular-nums ${
                        summary.closingBalancePkr < 0 ? 'text-rose-800' : 'text-[#0B1E5B]'
                      }`}
                    >
                      {formatPKR(summary.closingBalancePkr)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Signature Footer */}
            <div className="mt-10 grid grid-cols-2 gap-8 pt-4 text-center text-xs text-slate-700">
              <div>
                <div className="mx-auto w-44 border-t border-slate-500 pt-1.5 font-semibold">
                  Prepared By
                </div>
                <p className="text-[11px] text-slate-500">Accounts / Campus Associate</p>
              </div>
              <div>
                <div className="mx-auto w-44 border-t border-slate-500 pt-1.5 font-semibold">
                  Principal Approval
                </div>
                <p className="text-[11px] text-slate-500">Authorized Signature &amp; Stamp</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-[10px] text-slate-500">
              <span>IDENTITY Official Petty Cash Statement · All amounts in PKR</span>
              <span>Asia/Karachi (PKT) · {timestampPkt}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
