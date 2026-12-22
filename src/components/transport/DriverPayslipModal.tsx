import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Banknote,
  Bus,
  CalendarX2,
  CheckCircle2,
  Clock,
  Download,
  Lock,
  Printer,
  Save,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  DEFAULT_PAYROLL_MONTH,
  DriverRecord,
  PAYROLL_MONTH_NAMES,
  PAYROLL_YEAR_OPTIONS,
  PayslipPaymentStatus,
  buildPayMonthLabel,
  canViewFinancials,
  formatIsoDateReadable,
  formatPKR,
  getTodayIsoDate,
  isEligibleForDriverPayslip,
  isMainSchool,
  parsePayMonthParts,
} from '../../lib/types';
import {
  calculateEmployeeUnpaidLeaveDeduction,
  formatLeaveDateRange,
} from '../../lib/payroll-utils';
import { downloadDriverPayslipPdf } from '../../lib/driver-payslip-pdf';

interface DriverPayslipModalProps {
  driver: DriverRecord | null;
  initialPayMonth?: string;
  autoPrint?: boolean;
  onAutoPrintHandled?: () => void;
  onClose: () => void;
}

export function DriverPayslipModal({
  driver,
  initialPayMonth = DEFAULT_PAYROLL_MONTH,
  autoPrint = false,
  onAutoPrintHandled,
  onClose,
}: DriverPayslipModalProps) {
  const {
    activeRole,
    activeSchool,
    parentSchool,
    activeDriverPayslips,
    activeLeaveRequests,
    upsertDriverPayslip,
    showToast,
  } = useTenant();

  const showFinancials = canViewFinancials(activeRole);
  const eligible = Boolean(driver && isEligibleForDriverPayslip(driver));

  const initialParts = parsePayMonthParts(initialPayMonth);
  const [selectedMonth, setSelectedMonth] = useState<string>(initialParts.month);
  const [selectedYear, setSelectedYear] = useState<string>(initialParts.year);

  const payMonth = buildPayMonthLabel(selectedMonth, selectedYear);

  const savedRecord = useMemo(() => {
    if (!driver) return null;
    return (
      activeDriverPayslips.find(
        (p) => p.driverId === driver.id && p.payMonth.toLowerCase() === payMonth.toLowerCase()
      ) ?? null
    );
  }, [driver, activeDriverPayslips, payMonth]);

  const [bonusInput, setBonusInput] = useState('');
  const [deductionsInput, setDeductionsInput] = useState('');
  const [remarksInput, setRemarksInput] = useState('');

  useEffect(() => {
    const parts = parsePayMonthParts(initialPayMonth);
    setSelectedMonth(parts.month);
    setSelectedYear(parts.year);
  }, [driver?.id, initialPayMonth]);

  useEffect(() => {
    if (!driver) return;
    setBonusInput(savedRecord && savedRecord.bonus > 0 ? String(savedRecord.bonus) : '');
    setDeductionsInput(
      savedRecord && savedRecord.deductions > 0 ? String(savedRecord.deductions) : ''
    );
    setRemarksInput(savedRecord?.remarks ?? '');
  }, [driver?.id, payMonth, savedRecord]);

  useEffect(() => {
    if (!driver) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [driver, onClose]);

  const triggerPrint = useCallback(() => {
    if (typeof window === 'undefined') return;
    document.body.classList.add('printing-driver-payslip');

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      document.body.classList.remove('printing-driver-payslip');
      window.removeEventListener('afterprint', cleanup);
    };

    window.addEventListener('afterprint', cleanup);
    window.setTimeout(() => {
      window.print();
      window.setTimeout(cleanup, 1200);
    }, 80);
  }, []);

  useEffect(() => {
    if (!driver || !eligible || !showFinancials || !autoPrint) return;
    const timer = window.setTimeout(() => {
      triggerPrint();
      onAutoPrintHandled?.();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [driver, eligible, showFinancials, autoPrint, triggerPrint, onAutoPrintHandled]);

  useEffect(() => {
    return () => {
      document.body.classList.remove('printing-driver-payslip');
    };
  }, []);

  if (!driver || !showFinancials || !eligible) return null;

  const activeIsMain = isMainSchool(activeSchool);
  const baseSalary = Math.max(0, Math.round(Number(driver.monthlySalary) || 0));
  const bonus = Math.max(0, Math.round(Number(bonusInput) || 0));
  const deductions = Math.max(0, Math.round(Number(deductionsInput) || 0));
  const leaveCalc = calculateEmployeeUnpaidLeaveDeduction({
    schoolId: activeSchool.id,
    employeeId: driver.id,
    employeeName: driver.driverName,
    payMonth,
    baseSalary,
    bonus,
    otherDeductions: deductions,
    leaveRequests: activeLeaveRequests,
  });
  const unpaidLeaveReasonLines = leaveCalc.matchedLeaves.map(
    (m) =>
      `${m.daysInTargetMonth} day${m.daysInTargetMonth === 1 ? '' : 's'} (${formatLeaveDateRange(
        m.overlapFrom,
        m.overlapTo
      )}) - Reason: ${m.reason}`
  );
  const netPayable = leaveCalc.netPayableSalary;
  const status: PayslipPaymentStatus = savedRecord?.status ?? 'PENDING';
  const issueOrPaidDate = savedRecord?.paidAt || getTodayIsoDate();

  const handleSaveAdjustments = () => {
    upsertDriverPayslip({
      driverId: driver.id,
      payMonth,
      bonus,
      deductions,
      status,
      remarks: remarksInput,
    });
  };

  const handleTogglePaid = (nextStatus: PayslipPaymentStatus) => {
    upsertDriverPayslip({
      driverId: driver.id,
      payMonth,
      bonus,
      deductions,
      status: nextStatus,
      remarks: remarksInput,
    });
  };

  const handleDownloadPdf = () => {
    const result = downloadDriverPayslipPdf({
      driver,
      campusName: activeSchool.name,
      isMain: activeIsMain,
      city: activeSchool.city,
      phone: activeSchool.phone,
      parentSchoolName: parentSchool?.name ?? null,
      payMonth,
      baseSalary,
      bonus,
      deductions,
      unpaidLeaveDays: leaveCalc.unpaidLeaveDays,
      unpaidLeaveDeduction: leaveCalc.unpaidLeaveDeduction,
      unpaidLeaveNote: leaveCalc.unpaidLeaveNote || undefined,
      unpaidLeaveReasonLines,
      perDayRate: leaveCalc.perDayRate,
      daysInMonth: leaveCalc.daysInMonth,
      status,
      paidAt: issueOrPaidDate,
      remarks: remarksInput.trim() || undefined,
    });
    showToast({
      title: `Downloaded ${result.fileName}`,
      description: `Official PKR payslip for ${driver.driverName} (${payMonth}) saved to your device.`,
      variant: 'success',
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="driver-payslip-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
    >
      <div
        className="no-print fixed inset-0 bg-[#000000]/55 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#D4D8E8] bg-[#F4F6FC] shadow-2xl">
        {/* Top Modal Action Bar (hidden when printing) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#D4D8E8] bg-white px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0023BC] text-[#B8F00F]">
              <Bus className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="driver-payslip-modal-title"
                  className="font-display text-sm font-bold text-[#000000] truncate"
                >
                  Driver Monthly Payslip · {driver.driverName}
                </h2>
                <span className="inline-flex items-center gap-1 rounded bg-[#000000] px-1.5 py-0.5 text-[10px] font-bold text-white">
                  <Lock className="h-2.5 w-2.5 text-[#B8F00F]" />
                  <span>Principal-Only</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-500 truncate">
                {driver.vehicleNumber} ({driver.vanName}) · {payMonth}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={triggerPrint}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#001B91] whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Payslip</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-3.5 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close driver payslip preview"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4D8E8] bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#000000]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Principal Payroll Controls: Pay Month/Year, Bonus, Deductions & Paid Toggle */}
        <div className="no-print border-b border-[#D4D8E8] bg-[#EEF2FF]/70 px-5 py-3 space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div>
                <label
                  htmlFor="driver-payslip-month"
                  className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-600"
                >
                  Pay Month
                </label>
                <select
                  id="driver-payslip-month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="h-8 rounded-md border border-[#C7D2FE] bg-white px-2.5 text-xs font-semibold text-[#000000] focus:border-[#0023BC] focus:outline-none"
                >
                  {PAYROLL_MONTH_NAMES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="driver-payslip-year"
                  className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-600"
                >
                  Year
                </label>
                <select
                  id="driver-payslip-year"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="h-8 rounded-md border border-[#C7D2FE] bg-white px-2.5 font-mono text-xs font-semibold text-[#000000] tabular-nums focus:border-[#0023BC] focus:outline-none"
                >
                  {PAYROLL_YEAR_OPTIONS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {status === 'PAID' ? (
                <button
                  type="button"
                  onClick={() => handleTogglePaid('PENDING')}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-3 text-[11px] font-bold text-amber-900 transition-colors hover:bg-amber-100 whitespace-nowrap"
                >
                  <Clock className="h-3.5 w-3.5" />
                  <span>Mark as Pending</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleTogglePaid('PAID')}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-emerald-600 px-3 text-[11px] font-bold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Mark as Paid</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleSaveAdjustments}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#0023BC] bg-white px-3 text-[11px] font-bold text-[#0023BC] transition-colors hover:bg-[#0023BC] hover:text-white whitespace-nowrap"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save Adjustments</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="driver-payslip-bonus"
                className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-600"
              >
                Bonus / Allowance (PKR)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-[10px] font-bold text-slate-500">
                  PKR
                </span>
                <input
                  id="driver-payslip-bonus"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="off"
                  value={bonusInput}
                  onWheel={(e) => e.currentTarget.blur()}
                  onChange={(e) => setBonusInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="0"
                  className="no-spinner h-8 w-full rounded-md border border-[#C7D2FE] bg-white pl-10 pr-2.5 font-mono text-xs font-bold text-[#000000] tabular-nums placeholder:font-normal placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="driver-payslip-deductions"
                className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-600"
              >
                Other Deductions (PKR)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-[10px] font-bold text-slate-500">
                  PKR
                </span>
                <input
                  id="driver-payslip-deductions"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="off"
                  value={deductionsInput}
                  onWheel={(e) => e.currentTarget.blur()}
                  onChange={(e) => setDeductionsInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="0"
                  className="no-spinner h-8 w-full rounded-md border border-[#C7D2FE] bg-white pl-10 pr-2.5 font-mono text-xs font-bold text-[#000000] tabular-nums placeholder:font-normal placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none"
                />
              </div>
              <p className="mt-1 text-[10px] text-slate-500">
                Unpaid leave is auto-deducted separately below.
              </p>
            </div>

            <div>
              <label
                htmlFor="driver-payslip-remarks"
                className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-600"
              >
                Remarks <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="driver-payslip-remarks"
                type="text"
                value={remarksInput}
                onChange={(e) => setRemarksInput(e.target.value)}
                placeholder="e.g., Full month attendance bonus"
                className="h-8 w-full rounded-md border border-[#C7D2FE] bg-white px-2.5 text-xs text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none"
              />
            </div>
          </div>

          {leaveCalc.unpaidLeaveDays > 0 && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-900">
              <CalendarX2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
              <div className="min-w-0">
                <p className="font-bold">
                  Auto-Applied Unpaid Leave Cut: - {formatPKR(leaveCalc.unpaidLeaveDeduction)}
                </p>
                <p className="mt-0.5 text-rose-800">{leaveCalc.unpaidLeaveNote}</p>
              </div>
            </div>
          )}

          {baseSalary <= 0 && (
            <div className="flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-900">
              <Banknote className="h-3.5 w-3.5 shrink-0 text-amber-700" />
              <span>
                Monthly Base Salary is currently PKR 0 for this driver. Edit the driver record on
                Transport &amp; Drivers to set their base monthly salary.
              </span>
            </div>
          )}
        </div>

        {/* Scrollable Official Printable Salary Slip Sheet */}
        <div className="overflow-y-auto p-4 sm:p-6">
          <article
            id="driver-payslip-printable-sheet"
            className="mx-auto overflow-hidden rounded-xl border border-[#D4D8E8] bg-white shadow-xs"
          >
            {/* Royal Blue Official Header */}
            <div className="bg-[#0023BC] px-6 py-5 text-white">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold tracking-wider text-[#B8F00F]">
                    EDUCORE OFFICIAL DRIVER SALARY SLIP
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold tracking-tight text-white">
                    {activeSchool.name}
                  </h3>
                  <p className="mt-1 text-xs text-blue-100">
                    {activeIsMain
                      ? 'Main School'
                      : `Branch Campus${parentSchool ? ` · ${parentSchool.name}` : ''}`}
                    {activeSchool.city ? ` · ${activeSchool.city}` : ''}
                    {activeSchool.phone ? ` · ${activeSchool.phone}` : ''}
                  </p>
                </div>

                <div className="flex flex-col items-start gap-2 sm:items-end shrink-0">
                  <div className="text-left sm:text-right">
                    <p className="text-[10px] font-semibold tracking-wider text-blue-200">
                      PAY PERIOD
                    </p>
                    <p className="font-display text-base font-bold text-white">{payMonth}</p>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-extrabold tracking-wide ${
                      status === 'PAID'
                        ? 'bg-[#B8F00F] text-[#000000]'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {status === 'PAID' ? 'STATUS: PAID' : 'STATUS: PENDING'}
                  </span>
                </div>
              </div>
            </div>

            {/* Lime Accent Bar */}
            <div className="h-1.5 w-full bg-[#B8F00F]" />

            {/* Pay Period Metadata Band */}
            <div className="grid grid-cols-2 gap-4 border-b border-[#D4D8E8] bg-[#F4F6FC] px-6 py-3.5 sm:grid-cols-4">
              <div>
                <p className="text-[10px] font-bold tracking-wide text-slate-500">DESIGNATION</p>
                <p className="mt-0.5 text-xs font-bold text-[#0023BC]">School Van Driver</p>
              </div>
              <div>
                <p className="text-[10px] font-bold tracking-wide text-slate-500">
                  PAY MONTH / YEAR
                </p>
                <p className="mt-0.5 text-xs font-bold text-[#000000]">{payMonth}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold tracking-wide text-slate-500">
                  VEHICLE / VAN NO
                </p>
                <p className="mt-0.5 font-mono text-xs font-bold text-[#000000] tabular-nums">
                  {driver.vehicleNumber}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold tracking-wide text-slate-500">
                  {status === 'PAID' ? 'PAID DATE' : 'ISSUE DATE'}
                </p>
                <p className="mt-0.5 font-mono text-xs font-semibold text-[#000000] tabular-nums">
                  {formatIsoDateReadable(issueOrPaidDate)}
                </p>
              </div>
            </div>

            {/* Body Content */}
            <div className="space-y-5 px-6 py-5">
              {/* Driver & Vehicle Details */}
              <div className="overflow-hidden rounded-lg border border-[#D4D8E8]">
                <div className="border-b border-[#D4D8E8] bg-[#EEF2FF] px-4 py-2">
                  <h4 className="text-[11px] font-bold tracking-wide text-[#0023BC]">
                    DRIVER &amp; VEHICLE DETAILS
                  </h4>
                </div>
                <div className="grid grid-cols-1 gap-x-6 gap-y-3 p-4 text-xs sm:grid-cols-2">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 sm:border-b-0 sm:pb-0">
                    <span className="text-slate-500">Driver Full Name</span>
                    <span className="text-right font-bold text-[#000000]">{driver.driverName}</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 sm:border-b-0 sm:pb-0">
                    <span className="text-slate-500">Designation</span>
                    <span className="text-right font-bold text-[#0023BC]">School Van Driver</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 sm:border-b-0 sm:pb-0">
                    <span className="text-slate-500">Vehicle / Van No</span>
                    <span className="text-right font-mono font-bold text-[#000000] tabular-nums">
                      {driver.vehicleNumber} ({driver.vanName})
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 sm:border-b-0 sm:pb-0">
                    <span className="text-slate-500">Route Name</span>
                    <span className="text-right font-semibold text-[#000000]">
                      {driver.routeArea || 'Campus Pick & Drop'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Contact Phone</span>
                    <span className="text-right font-mono font-semibold text-[#000000] tabular-nums">
                      {driver.contactNo}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Campus</span>
                    <span className="text-right font-semibold text-[#000000]">
                      {activeSchool.name}
                    </span>
                  </div>
                </div>
              </div>

              {/* Earnings & Deductions Breakdown */}
              <div className="overflow-hidden rounded-lg border border-[#D4D8E8]">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="bg-[#000000] text-white">
                      <th className="px-4 py-2.5 text-[11px] font-bold tracking-wide">
                        EARNINGS &amp; DEDUCTIONS BREAKDOWN
                      </th>
                      <th className="px-4 py-2.5 text-right text-[11px] font-bold tracking-wide">
                        AMOUNT (PKR)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6EAF5]">
                    <tr>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#000000]">Base Monthly Salary</p>
                        <p className="text-[11px] text-slate-500">
                          School Van fleet monthly payroll ({payMonth})
                        </p>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-sm font-bold text-[#000000] tabular-nums">
                        {formatPKR(baseSalary)}
                      </td>
                    </tr>

                    {bonus > 0 && (
                      <tr className="bg-emerald-50/40">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-emerald-800">Bonus / Allowance</p>
                          <p className="text-[11px] text-emerald-700">
                            Additional allowance or overtime bonus
                          </p>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-sm font-bold text-emerald-700 tabular-nums">
                          + {formatPKR(bonus)}
                        </td>
                      </tr>
                    )}

                    {(leaveCalc.unpaidLeaveDays > 0 || leaveCalc.unpaidLeaveDeduction > 0) && (
                      <tr className="bg-rose-50/70">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-rose-900">
                            Unpaid Leave Deduction ({leaveCalc.unpaidLeaveDays} day
                            {leaveCalc.unpaidLeaveDays === 1 ? '' : 's'})
                          </p>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-sm font-bold text-rose-700 tabular-nums">
                          - {formatPKR(leaveCalc.unpaidLeaveDeduction)}
                        </td>
                      </tr>
                    )}

                    {deductions > 0 && (
                      <tr className="bg-rose-50/40">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-rose-800">Other Deductions</p>
                          <p className="text-[11px] text-rose-700">
                            Advance salary recovery or manual adjustment
                          </p>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-sm font-bold text-rose-700 tabular-nums">
                          - {formatPKR(deductions)}
                        </td>
                      </tr>
                    )}

                    {/* Net Payable Salary */}
                    <tr
                      className={
                        status === 'PAID'
                          ? 'bg-[#B8F00F] text-[#000000]'
                          : 'bg-[#EEF2FF] text-[#0023BC]'
                      }
                    >
                      <td className="px-4 py-3.5 font-extrabold">NET PAYABLE SALARY</td>
                      <td className="px-4 py-3.5 text-right font-mono text-base font-extrabold tabular-nums">
                        {formatPKR(netPayable)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Principal Remarks */}
              {remarksInput.trim() && (
                <div className="rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] px-4 py-3">
                  <p className="text-[10px] font-bold tracking-wide text-[#0023BC]">
                    PRINCIPAL PAYROLL REMARKS
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {remarksInput.trim()}
                  </p>
                </div>
              )}

              {/* Signatures */}
              <div className="grid grid-cols-1 gap-6 pt-6 sm:grid-cols-2">
                <div>
                  <div className="h-8 border-b border-dashed border-slate-400" />
                  <p className="mt-1.5 text-xs font-bold text-[#000000]">Driver Signature</p>
                  <p className="text-[11px] text-slate-500">
                    {driver.driverName} · {driver.vehicleNumber}
                  </p>
                </div>
                <div className="sm:text-right">
                  <div className="h-8 border-b border-dashed border-slate-400" />
                  <p className="mt-1.5 text-xs font-bold text-[#000000]">
                    Authorized Principal Signature &amp; Stamp
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {activeSchool.name} · Principal Office
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EAF5] pt-3 text-[11px] text-slate-500">
                <span>
                  Principal-only confidential salary slip · {activeSchool.name}
                </span>
                <span className="font-mono tabular-nums">
                  {payMonth} · Currency: PKR
                </span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
