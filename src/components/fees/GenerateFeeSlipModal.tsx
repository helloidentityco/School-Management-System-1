'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  FileText,
  RotateCcw,
  UserCheck,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  DEFAULT_CLASS_OPTION,
  DEFAULT_CLASS_SECTIONS,
  FEE_BILLING_MONTH_PRESETS,
  FEE_SLIP_PAYMENT_METHODS,
  FeeChargeItem,
  FeeSlip,
  FeeSlipPaymentMethod,
  FeeSlipStatus,
  calculateFeeSlipTotals,
  formatIsoDateReadable,
  formatOrdinalDay,
  formatPKR,
  normalizeClassLabel,
  normalizeExtraCharges,
  resolveActiveBankAccounts,
  resolveFeeSlipPaymentState,
} from '../../lib/types';
import {
  getBillingMonthDefaultDates,
  normalizeBillingMonthKey,
  parseBillingMonthParts,
} from '../../lib/fee-voucher-utils';
import { ClassSelectOptions } from '../ui/ClassSelectOptions';
import { SectionSelectWithAdd } from '../ui/SectionSelectWithAdd';
import { ExtraChargesEditor } from './ExtraChargesEditor';

interface GenerateFeeSlipModalProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (slip: FeeSlip) => void;
  preselectedStudentId?: string;
}

export function GenerateFeeSlipModal({
  open,
  onClose,
  onCreated,
  preselectedStudentId,
}: GenerateFeeSlipModalProps) {
  const {
    activeSchool,
    activeStudents,
    activeBankSettings,
    activeLateFeePolicy,
    getSectionsForClass,
    createFeeSlip,
  } = useTenant();

  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [studentName, setStudentName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [className, setClassName] = useState<string>(DEFAULT_CLASS_OPTION);
  const [section, setSection] = useState<string>(DEFAULT_CLASS_SECTIONS[0]);
  const [billingMonth, setBillingMonth] = useState('December 2026');
  const [issueDate, setIssueDate] = useState(
    () => getBillingMonthDefaultDates('December 2026', activeLateFeePolicy.graceDay).issueDate
  );
  const [dueDate, setDueDate] = useState(
    () => getBillingMonthDefaultDates('December 2026', activeLateFeePolicy.graceDay).dueDate
  );
  const [tuitionFee, setTuitionFee] = useState('12500');
  const [transportFee, setTransportFee] = useState('0');
  const [otherCharges, setOtherCharges] = useState('0');
  const [extraCharges, setExtraCharges] = useState<FeeChargeItem[]>([]);
  const [discount, setDiscount] = useState('0');
  const [isLateFeeManualOverride, setIsLateFeeManualOverride] = useState<boolean>(false);
  const [lateFeeInput, setLateFeeInput] = useState<string>(
    String(activeLateFeePolicy.defaultLateFeeAmount)
  );
  const [chargeLateFeeNow, setChargeLateFeeNow] = useState<boolean>(false);
  const [status, setStatus] = useState<FeeSlipStatus>('UNPAID');
  const [paidAmount, setPaidAmount] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState<FeeSlipPaymentMethod>('Bank Transfer');
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');

  const wasOpenRef = useRef(false);

  useEffect(() => {
    const justOpened = open && !wasOpenRef.current;
    wasOpenRef.current = open;
    if (!justOpened) return;

    setError('');
    const targetStu =
      (preselectedStudentId
        ? activeStudents.find((s) => s.id === preselectedStudentId)
        : undefined) ?? activeStudents[0];

    if (targetStu) {
      const stuClass = normalizeClassLabel(targetStu.className);
      setSelectedStudentId(targetStu.id);
      setStudentName(targetStu.name);
      setRollNumber(targetStu.admissionNo);
      setClassName(stuClass);
      setSection(
        targetStu.section || getSectionsForClass(stuClass)[0] || DEFAULT_CLASS_SECTIONS[0]
      );
      setTuitionFee(targetStu.monthlyFee > 0 ? String(targetStu.monthlyFee) : '');
    } else {
      setSelectedStudentId('CUSTOM');
      setStudentName('');
      setRollNumber('');
      setClassName(DEFAULT_CLASS_OPTION);
      setSection(getSectionsForClass(DEFAULT_CLASS_OPTION)[0] || DEFAULT_CLASS_SECTIONS[0]);
      setTuitionFee('');
    }
    const defaultDates = getBillingMonthDefaultDates('December 2026', activeLateFeePolicy.graceDay);
    setBillingMonth('December 2026');
    setIssueDate(defaultDates.issueDate);
    setDueDate(defaultDates.dueDate);
    setTransportFee('0');
    setOtherCharges('0');
    setExtraCharges([]);
    setDiscount('0');
    setIsLateFeeManualOverride(false);
    setLateFeeInput(String(activeLateFeePolicy.defaultLateFeeAmount));
    setChargeLateFeeNow(false);
    setStatus('UNPAID');
    setPaidAmount('0');
    setPaymentMethod('Bank Transfer');
    setRemarks('');
  }, [
    open,
    activeStudents,
    preselectedStudentId,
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

  const ordinalGrace = formatOrdinalDay(activeLateFeePolicy.graceDay);
  const scheduledLateFee = isLateFeeManualOverride
    ? Math.max(0, Math.round(Number(lateFeeInput) || 0))
    : activeLateFeePolicy.defaultLateFeeAmount;
  const activeChargedLateFee = status !== 'UNPAID' && chargeLateFeeNow ? scheduledLateFee : 0;

  const previewTotals = useMemo(() => {
    const t = Math.max(0, Math.round(Number(tuitionFee) || 0));
    const tr = Math.max(0, Math.round(Number(transportFee) || 0));
    const oth = Math.max(0, Math.round(Number(otherCharges) || 0));
    const disc = Math.max(0, Math.round(Number(discount) || 0));
    const base = calculateFeeSlipTotals({
      tuitionFee: t,
      transportFee: tr,
      otherCharges: oth,
      extraCharges,
      lateFeeAmount: activeChargedLateFee,
      discount: disc,
      paidAmount: Number(paidAmount) || 0,
    });
    const resolved = resolveFeeSlipPaymentState(
      base.netPayable,
      Number(paidAmount) || 0,
      status
    );
    return {
      ...base,
      paidAmount: resolved.paidAmount,
      balanceDue: Math.max(0, base.netPayable - resolved.paidAmount),
      resolvedStatus: resolved.status,
    };
  }, [
    tuitionFee,
    transportFee,
    otherCharges,
    extraCharges,
    activeChargedLateFee,
    discount,
    paidAmount,
    status,
  ]);

  const selectedStudent = useMemo(
    () =>
      selectedStudentId && selectedStudentId !== 'CUSTOM'
        ? activeStudents.find((s) => s.id === selectedStudentId) ?? null
        : null,
    [activeStudents, selectedStudentId]
  );

  const isAutoFetchedFee = Boolean(
    selectedStudent &&
      selectedStudent.monthlyFee > 0 &&
      tuitionFee.trim() !== '' &&
      Math.round(Number(tuitionFee)) === selectedStudent.monthlyFee
  );

  if (!open) return null;

  const handleStudentChange = (value: string) => {
    setSelectedStudentId(value);
    setError('');
    if (value === 'CUSTOM') {
      setStudentName('');
      setRollNumber('');
      setClassName(DEFAULT_CLASS_OPTION);
      setSection(getSectionsForClass(DEFAULT_CLASS_OPTION)[0] || DEFAULT_CLASS_SECTIONS[0]);
      setTuitionFee('');
      if (status === 'PARTIAL') setPaidAmount('0');
      return;
    }
    const found = activeStudents.find((s) => s.id === value);
    if (found) {
      const stuClass = normalizeClassLabel(found.className);
      setStudentName(found.name);
      setRollNumber(found.admissionNo);
      setClassName(stuClass);
      setSection(found.section || getSectionsForClass(stuClass)[0] || DEFAULT_CLASS_SECTIONS[0]);
      setTuitionFee(found.monthlyFee > 0 ? String(found.monthlyFee) : '');
      if (status === 'PARTIAL') {
        const nextTotal =
          found.monthlyFee +
          Math.max(0, Math.round(Number(transportFee) || 0)) +
          Math.max(0, Math.round(Number(otherCharges) || 0)) +
          activeChargedLateFee -
          Math.max(0, Math.round(Number(discount) || 0));
        const curPaid = Math.round(Number(paidAmount) || 0);
        if (curPaid <= 0 || curPaid >= nextTotal) {
          setPaidAmount(String(Math.max(1, Math.round(Math.max(2, nextTotal) / 2))));
        }
      }
    }
  };

  const handleStatusChange = (nextStatus: FeeSlipStatus) => {
    setStatus(nextStatus);
    if (nextStatus === 'PAID') {
      setPaidAmount(String(previewTotals.netPayable));
    } else if (nextStatus === 'UNPAID') {
      setPaidAmount('0');
    } else if (nextStatus === 'PARTIAL') {
      const half = Math.max(1, Math.round(previewTotals.netPayable / 2));
      const cur = Math.round(Number(paidAmount) || 0);
      if (cur <= 0 || cur >= previewTotals.netPayable) {
        setPaidAmount(String(half));
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (studentName.trim().length < 2) {
      setError('Enter the student name or select an enrolled student.');
      return;
    }
    if (!billingMonth.trim()) {
      setError('Specify a billing month (e.g., December 2026).');
      return;
    }
    const numericTuition = Math.round(Number(tuitionFee) || 0);
    if (numericTuition <= 0) {
      setError('Tuition fee must be greater than PKR 0.');
      return;
    }
    if (!issueDate || !dueDate) {
      setError('Select both issue date and due date.');
      return;
    }
    if (dueDate < issueDate) {
      setError('Due date cannot be earlier than the issue date.');
      return;
    }

    const numericPaid =
      status === 'PAID'
        ? previewTotals.netPayable
        : status === 'UNPAID'
        ? 0
        : Math.max(0, Math.round(Number(paidAmount) || 0));

    if (status === 'PARTIAL' && (numericPaid <= 0 || numericPaid >= previewTotals.netPayable)) {
      setError(
        `For Partial status, Paid Amount must be between PKR 1 and ${formatPKR(
          Math.max(1, previewTotals.netPayable - 1)
        )}.`
      );
      return;
    }

    const created = createFeeSlip({
      schoolId: activeSchool.id,
      campusName: activeSchool.name,
      studentId: selectedStudentId && selectedStudentId !== 'CUSTOM' ? selectedStudentId : undefined,
      studentName: studentName.trim(),
      rollNumber: rollNumber.trim() || undefined,
      className: normalizeClassLabel(className),
      section: section.trim() || 'Section A',
      billingMonth: billingMonth.trim(),
      issueDate,
      dueDate,
      tuitionFee: numericTuition,
      transportFee: Math.max(0, Math.round(Number(transportFee) || 0)),
      otherCharges: Math.max(0, Math.round(Number(otherCharges) || 0)),
      extraCharges: normalizeExtraCharges(extraCharges),
      lateFeeAmount: activeChargedLateFee,
      lateFeeAfterDueDate: scheduledLateFee,
      isLateFeeManualOverride: isLateFeeManualOverride ? true : undefined,
      discount: Math.max(0, Math.round(Number(discount) || 0)),
      paidAmount: numericPaid,
      status,
      paymentMethod,
      remarks: remarks.trim() || undefined,
    });

    if (!created) return;

    onClose();
    onCreated?.(created);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="generate-fee-slip-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-[#000000]/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 max-h-[90dvh] w-[95vw] sm:w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0023BC] text-[#B8F00F]">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="generate-fee-slip-title"
                className="font-display text-base font-bold text-[#000000]"
              >
                Generate 3-Copy Fee Voucher
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Create a printable 3-copy PKR voucher (Bank, Student, School) for{' '}
                <span className="font-semibold text-[#000000]">{activeSchool.name}</span>.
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
          {/* Enrolled Student Selector */}
          <div className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF]/60 p-3.5">
            <label
              htmlFor="fs-student-select"
              className="flex items-center gap-1.5 text-xs font-bold text-[#0023BC]"
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>Select Enrolled Student (Auto-Fills Profile &amp; Monthly Fee)</span>
            </label>
            <select
              id="fs-student-select"
              value={selectedStudentId}
              onChange={(e) => handleStudentChange(e.target.value)}
              className="mt-1.5 block h-9 w-full rounded-lg border border-[#C7D2FE] bg-white px-2.5 text-xs font-semibold text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
            >
              {activeStudents.map((stu) => (
                <option key={stu.id} value={stu.id}>
                  {stu.name} ({stu.admissionNo}) — {stu.className} · {stu.section} ·{' '}
                  {stu.monthlyFee > 0 ? `${formatPKR(stu.monthlyFee)}/mo` : 'Fee Not Set'}
                </option>
              ))}
              <option value="CUSTOM">+ Enter Student Manually (Custom / Walk-in)</option>
            </select>
            {selectedStudent && (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1 font-medium text-[#0023BC]">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    Saved Monthly Tuition Fee:{' '}
                    <strong className="font-mono font-bold text-[#000000] tabular-nums">
                      {selectedStudent.monthlyFee > 0
                        ? formatPKR(selectedStudent.monthlyFee)
                        : 'Not Set Yet'}
                    </strong>
                  </span>
                </span>
                <span className="text-slate-600">
                  {selectedStudent.monthlyFee <= 0
                    ? 'Enter tuition fee manually below or set in Student Profile'
                    : isAutoFetchedFee
                    ? 'Auto-fetched from student record'
                    : 'Custom override active for this slip'}
                </span>
              </div>
            )}
          </div>

          {/* Student Details */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="fs-name" className="block text-xs font-semibold text-[#000000]">
                Student Name <span className="text-rose-600">*</span>
              </label>
              <input
                id="fs-name"
                type="text"
                value={studentName}
                onChange={(e) => {
                  setStudentName(e.target.value);
                  setError('');
                }}
                placeholder="e.g., Zainab Tariq"
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-sm text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              />
            </div>

            <div>
              <label htmlFor="fs-roll" className="block text-xs font-semibold text-[#000000]">
                Roll / Admission Number
              </label>
              <input
                id="fs-roll"
                type="text"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                placeholder="e.g., AH-2026-0814"
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              />
            </div>
          </div>

          {/* Class, Section & Billing Month */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-12">
            <div className="min-w-0 md:col-span-3">
              <label htmlFor="fs-class" className="block whitespace-nowrap text-xs font-semibold text-[#000000]">
                Class <span className="text-rose-600">*</span>
              </label>
              <select
                id="fs-class"
                value={className}
                onChange={(e) => {
                  const nextCls = e.target.value;
                  setClassName(nextCls);
                  const nextSecs = getSectionsForClass(nextCls);
                  if (!nextSecs.some((sec) => sec.toLowerCase() === section.toLowerCase())) {
                    setSection(nextSecs[0] ?? DEFAULT_CLASS_SECTIONS[0]);
                  }
                }}
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              >
                <ClassSelectOptions />
              </select>
            </div>

            <div className="min-w-0 sm:col-span-2 md:col-span-5 md:order-none sm:order-last">
              <label htmlFor="fs-section" className="block whitespace-nowrap text-xs font-semibold text-[#000000]">
                Section
              </label>
              <SectionSelectWithAdd
                id="fs-section"
                ariaLabel="Fee Voucher Section"
                classNameValue={className}
                value={section}
                onChange={setSection}
                size="sm"
                className="mt-1 min-w-0"
                selectClassName="h-9 flex-1 min-w-[130px] rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              />
            </div>

            <div className="min-w-0 md:col-span-4">
              <label htmlFor="fs-month" className="block whitespace-nowrap text-xs font-semibold text-[#000000]">
                Billing Month <span className="text-rose-600">*</span>
              </label>
              <input
                id="fs-month"
                list="fee-billing-months"
                type="text"
                value={billingMonth}
                onChange={(e) => {
                  const val = e.target.value;
                  const prevKey = normalizeBillingMonthKey(billingMonth);
                  const nextKey = normalizeBillingMonthKey(val);
                  setBillingMonth(val);
                  if (parseBillingMonthParts(val)) {
                    const dates = getBillingMonthDefaultDates(val, activeLateFeePolicy.graceDay);
                    setIssueDate(dates.issueDate);
                    setDueDate(dates.dueDate);
                    if (nextKey !== prevKey) {
                      // Strict month-only extra charges: clear draft charges when switching month/year
                      setExtraCharges([]);
                    }
                  }
                  setError('');
                }}
                placeholder="January 2027"
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-semibold text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              />
              <datalist id="fee-billing-months">
                {FEE_BILLING_MONTH_PRESETS.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Issue Date & Due Date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="fs-issue" className="block text-xs font-semibold text-[#000000]">
                Issue Date <span className="text-rose-600">*</span>
              </label>
              <input
                id="fs-issue"
                type="date"
                value={issueDate}
                onChange={(e) => {
                  setIssueDate(e.target.value);
                  setError('');
                }}
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
              />
              <p className="mt-1 text-[10.5px] text-slate-500">
                Prints as:{' '}
                <strong className="text-[#0023BC]">{formatIsoDateReadable(issueDate)}</strong>
              </p>
            </div>

            <div>
              <label htmlFor="fs-due" className="block text-xs font-semibold text-[#000000]">
                Due Date <span className="text-rose-600">*</span>
              </label>
              <input
                id="fs-due"
                type="date"
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  setError('');
                }}
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
              />
              <p className="mt-1 text-[10.5px] text-slate-500">
                Prints as:{' '}
                <strong className="text-rose-700">{formatIsoDateReadable(dueDate)}</strong>
              </p>
            </div>
          </div>

          {/* PKR Fee Components */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="min-w-0 flex flex-col">
              <div className="mb-1 flex h-5 items-center justify-between gap-1.5">
                <label
                  htmlFor="fs-tuition"
                  className="whitespace-nowrap text-xs font-semibold text-[#000000]"
                >
                  Tuition Fee (PKR) <span className="text-rose-600">*</span>
                </label>
                {isAutoFetchedFee ? (
                  <span className="inline-flex shrink-0 items-center rounded bg-[#B8F00F] px-1.5 py-0.5 text-[10px] font-bold leading-none text-[#000000]">
                    Auto
                  </span>
                ) : selectedStudent && selectedStudent.monthlyFee > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setTuitionFee(String(selectedStudent.monthlyFee));
                      setError('');
                    }}
                    title={`Reset to saved fee (${formatPKR(selectedStudent.monthlyFee)})`}
                    className="inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap text-[10px] font-bold leading-none text-[#0023BC] hover:underline"
                  >
                    <RotateCcw className="h-2.5 w-2.5" />
                    <span>Reset</span>
                  </button>
                ) : null}
              </div>
              <input
                id="fs-tuition"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="off"
                value={tuitionFee}
                onWheel={(e) => e.currentTarget.blur()}
                onChange={(e) => {
                  setTuitionFee(e.target.value.replace(/\D/g, ''));
                  setError('');
                }}
                placeholder="e.g., 12500"
                className="no-spinner block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs font-bold text-[#000000] tabular-nums placeholder:font-normal placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              />
            </div>

            <div className="min-w-0 flex flex-col">
              <div className="mb-1 flex h-5 items-center justify-between gap-1.5">
                <label
                  htmlFor="fs-transport"
                  className="whitespace-nowrap text-xs font-semibold text-[#000000]"
                >
                  Transport (PKR)
                </label>
              </div>
              <input
                id="fs-transport"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="off"
                value={transportFee}
                onWheel={(e) => e.currentTarget.blur()}
                onChange={(e) => setTransportFee(e.target.value.replace(/\D/g, ''))}
                placeholder="0"
                className="no-spinner block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs font-bold text-[#000000] tabular-nums placeholder:font-normal placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              />
            </div>

            <div className="min-w-0 flex flex-col">
              <div className="mb-1 flex h-5 items-center justify-between gap-1.5">
                <label
                  htmlFor="fs-other"
                  className="whitespace-nowrap text-xs font-semibold text-[#000000]"
                >
                  Other / Lab (PKR)
                </label>
              </div>
              <input
                id="fs-other"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="off"
                value={otherCharges}
                onWheel={(e) => e.currentTarget.blur()}
                onChange={(e) => setOtherCharges(e.target.value.replace(/\D/g, ''))}
                placeholder="0"
                className="no-spinner block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs font-bold text-[#000000] tabular-nums placeholder:font-normal placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              />
            </div>

            <div className="min-w-0 flex flex-col">
              <div className="mb-1 flex h-5 items-center justify-between gap-1.5">
                <label
                  htmlFor="fs-discount"
                  className="whitespace-nowrap text-xs font-semibold text-[#000000]"
                >
                  Discount (PKR)
                </label>
              </div>
              <input
                id="fs-discount"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="off"
                value={discount}
                onWheel={(e) => e.currentTarget.blur()}
                onChange={(e) => setDiscount(e.target.value.replace(/\D/g, ''))}
                placeholder="0"
                className="no-spinner block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs font-bold text-emerald-700 tabular-nums placeholder:font-normal placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              />
            </div>
          </div>

          {/* Toggleable Month-Only Extra Fee Heads: Exam Fee, Picnic Fee & Custom Charges */}
          <ExtraChargesEditor
            key={normalizeBillingMonthKey(billingMonth) || 'empty-month'}
            charges={extraCharges}
            onChange={setExtraCharges}
            compact
            title={`Extra Fee Heads for ${billingMonth.trim() || 'This Month'} Only (Optional)`}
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
                    Not pre-added to base total
                  </span>
                )}
              </div>

              {status !== 'UNPAID' && (
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-amber-900 select-none">
                  <input
                    type="checkbox"
                    checked={chargeLateFeeNow}
                    onChange={(e) => setChargeLateFeeNow(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-amber-400 accent-amber-600"
                  />
                  <span>Charge now (paid after {ordinalGrace})</span>
                </label>
              )}
            </div>

            <div className="flex flex-wrap items-end gap-2.5">
              <div className="w-40 min-w-0">
                <label
                  htmlFor="fs-late-fee"
                  className="block text-[11px] font-semibold text-slate-600"
                >
                  After {ordinalGrace} Fee (PKR)
                </label>
                <input
                  id="fs-late-fee"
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
                  ? `Applies only if paid after the ${ordinalGrace} (Policy: ${formatPKR(
                      activeLateFeePolicy.defaultLateFeeAmount
                    )}).`
                  : `Waived — PKR 0 even after the ${ordinalGrace}.`}
              </p>
            </div>
          </div>

          {/* Active Bank IBAN Indicator */}
          {(() => {
            const activeBanks = resolveActiveBankAccounts(activeBankSettings);
            if (activeBanks.length === 0) return null;
            return (
              <div className="rounded-lg border border-[#C7D2FE] bg-[#EEF2FF]/70 px-3 py-2 text-[11px] text-[#0023BC]">
                <span className="font-bold">Active IBAN on Voucher:</span>{' '}
                {activeBanks
                  .map((b) => `${b.account.bankName || b.label} (${b.account.iban || b.account.accountNumber})`)
                  .join(' · ')}
              </div>
            );
          })()}

          {/* Payment Status, Paid Amount & Method */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="fs-status" className="block text-xs font-semibold text-[#000000]">
                Payment Status
              </label>
              <select
                id="fs-status"
                value={status}
                onChange={(e) => handleStatusChange(e.target.value as FeeSlipStatus)}
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-bold text-[#000000] focus:border-[#0023BC] focus:outline-none"
              >
                <option value="UNPAID">Unpaid</option>
                <option value="PARTIAL">Partial Payment</option>
                <option value="PAID">Paid in Full</option>
              </select>
            </div>

            <div>
              <label htmlFor="fs-paid" className="block text-xs font-semibold text-[#000000]">
                Amount Paid (PKR)
              </label>
              <input
                id="fs-paid"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="off"
                disabled={status !== 'PARTIAL'}
                value={
                  status === 'PAID'
                    ? String(previewTotals.netPayable)
                    : status === 'UNPAID'
                    ? '0'
                    : paidAmount
                }
                onWheel={(e) => e.currentTarget.blur()}
                onChange={(e) => {
                  setPaidAmount(e.target.value.replace(/\D/g, ''));
                  setError('');
                }}
                placeholder="0"
                className="no-spinner mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs font-bold text-[#000000] tabular-nums disabled:bg-slate-100 disabled:text-slate-500 focus:border-[#0023BC] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="fs-method" className="block text-xs font-semibold text-[#000000]">
                Payment Method
              </label>
              <select
                id="fs-method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as FeeSlipPaymentMethod)}
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none"
              >
                {FEE_SLIP_PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Remarks */}
          <div>
            <label htmlFor="fs-remarks" className="block text-xs font-semibold text-[#000000]">
              Remarks / Fee Counter Note{' '}
              <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="fs-remarks"
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g., Pay at Accounts Desk or via HBL / Meezan Bank transfer before due date"
              className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none"
            />
          </div>

          {/* Live PKR Calculation Strip */}
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-3.5 text-xs sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-semibold text-[#0023BC]">
                Payable Within Due Date ({ordinalGrace})
              </p>
              <p className="mt-0.5 font-mono text-sm font-extrabold text-[#0023BC] tabular-nums">
                {formatPKR(previewTotals.payableWithinDueDate)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-amber-900">
                Late Fee (After {ordinalGrace})
              </p>
              <p className="mt-0.5 font-mono text-sm font-extrabold text-amber-800 tabular-nums">
                {formatPKR(scheduledLateFee)}
                {scheduledLateFee === 0 ? ' (Waived)' : ''}
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-[11px] font-semibold text-slate-700">
                Payable After Due Date ({ordinalGrace})
              </p>
              <p className="mt-0.5 font-mono text-sm font-extrabold text-amber-950 tabular-nums">
                {formatPKR(previewTotals.payableWithinDueDate + scheduledLateFee)}
              </p>
            </div>
          </div>

          {error && (
            <p className="flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </p>
          )}

          {/* Footer Actions */}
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
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-4 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09]"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Generate 3-Copy Voucher</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
