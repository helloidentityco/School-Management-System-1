import { useCallback, useEffect, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Edit3,
  FileText,
  Printer,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  FEE_SLIP_PAYMENT_METHODS,
  FeeChargeItem,
  FeeSlip,
  FeeSlipPaymentMethod,
  FeeSlipStatus,
  calculateFeeSlipTotals,
  canViewFinancials,
  formatOrdinalDay,
  formatPKR,
  getDateDayOfMonth,
  getTodayIsoDate,
  isMainSchool,
  normalizeExtraCharges,
  resolveVoucherAfterDueDateLateFee,
} from '../../lib/types';
import { downloadFeeSlipPdf } from '../../lib/fee-slip-pdf';
import { ThreeCopyVoucherSheet } from './ThreeCopyVoucherSheet';
import { ExtraChargesEditor } from './ExtraChargesEditor';

interface FeeSlipPreviewModalProps {
  slip: FeeSlip | null;
  autoPrint?: boolean;
  onAutoPrintHandled?: () => void;
  onClose: () => void;
}

export function FeeSlipPreviewModal({
  slip,
  autoPrint = false,
  onAutoPrintHandled,
  onClose,
}: FeeSlipPreviewModalProps) {
  const {
    activeRole,
    activeSchool,
    parentSchool,
    activeBankSettings,
    activeLateFeePolicy,
    updateFeeSlipStatus,
    updateFeeSlipExtraCharges,
    updateFeeSlipLateFee,
    showToast,
    hasCampusPermission,
  } = useTenant();

  const [editingPartial, setEditingPartial] = useState(false);
  const [partialAmountInput, setPartialAmountInput] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<FeeSlipPaymentMethod>('Cash');
  const [paymentDate, setPaymentDate] = useState<string>(() => getTodayIsoDate());
  const [editingCharges, setEditingCharges] = useState(false);
  const [draftCharges, setDraftCharges] = useState<FeeChargeItem[]>([]);
  const [editingLateFee, setEditingLateFee] = useState(false);
  const [draftLateFeeInput, setDraftLateFeeInput] = useState('0');
  const [draftLateFeeManual, setDraftLateFeeManual] = useState(false);

  const canManage = canViewFinancials(activeRole) || hasCampusPermission('fees');
  const activeIsMain = isMainSchool(activeSchool);

  useEffect(() => {
    if (!slip) return;
    setEditingPartial(false);
    setEditingCharges(false);
    setEditingLateFee(false);
    setPaymentDate(getTodayIsoDate());
    setDraftCharges(normalizeExtraCharges(slip.extraCharges));
    const currentScheduled = resolveVoucherAfterDueDateLateFee(
      slip,
      activeLateFeePolicy.defaultLateFeeAmount
    );
    setDraftLateFeeInput(String(currentScheduled));
    setDraftLateFeeManual(Boolean(slip.isLateFeeManualOverride));
    setSelectedMethod(slip.paymentMethod ?? 'Cash');
    const totals = calculateFeeSlipTotals(slip);
    setPartialAmountInput(
      String(
        slip.paidAmount > 0 && slip.paidAmount < totals.payableWithinDueDate
          ? slip.paidAmount
          : Math.round(totals.payableWithinDueDate / 2)
      )
    );
  }, [slip, activeLateFeePolicy.defaultLateFeeAmount]);

  useEffect(() => {
    if (!slip) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [slip, onClose]);

  const triggerPrint = useCallback(() => {
    if (typeof window === 'undefined') return;
    document.body.classList.add('printing-fee-slip');

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      document.body.classList.remove('printing-fee-slip');
      window.removeEventListener('afterprint', cleanup);
    };

    window.addEventListener('afterprint', cleanup);
    window.setTimeout(() => {
      window.print();
      window.setTimeout(cleanup, 1200);
    }, 80);
  }, []);

  useEffect(() => {
    if (!slip || !autoPrint) return;
    const timer = window.setTimeout(() => {
      triggerPrint();
      onAutoPrintHandled?.();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [slip, autoPrint, triggerPrint, onAutoPrintHandled]);

  useEffect(() => {
    return () => {
      document.body.classList.remove('printing-fee-slip');
    };
  }, []);

  if (!slip || !canManage) return null;

  // Live preview incorporates draft extra charges, live late fee edit, and live payment method dropdown
  const liveExtraCharges = editingCharges ? draftCharges : slip.extraCharges;
  const ordinalGrace = formatOrdinalDay(activeLateFeePolicy.graceDay);
  const draftLateFeeAmount = Math.max(0, Math.round(Number(draftLateFeeInput) || 0));
  const liveScheduledLateFee = editingLateFee
    ? draftLateFeeAmount
    : resolveVoucherAfterDueDateLateFee(slip, activeLateFeePolicy.defaultLateFeeAmount);
  const liveLateFeeManual = editingLateFee
    ? draftLateFeeManual
    : Boolean(slip.isLateFeeManualOverride);

  // Determine settlement late fee based on Payment Date vs Grace Day (1st-10th = PKR 0, after 10th = configured amount)
  const paymentDay = getDateDayOfMonth(paymentDate);
  const isPaymentPastGrace =
    paymentDay !== null && paymentDay > activeLateFeePolicy.graceDay;
  const settlementLateFee = isPaymentPastGrace ? liveScheduledLateFee : 0;

  const effectiveSlipForExport: FeeSlip = {
    ...slip,
    extraCharges: liveExtraCharges,
    lateFeeAmount: Math.max(0, Math.round(Number(slip.lateFeeAmount) || 0)), // Never pre-add on voucher preview
    lateFeeAfterDueDate: liveScheduledLateFee,
    isLateFeeManualOverride: liveLateFeeManual ? true : undefined,
    paymentMethod: selectedMethod,
  };
  const totals = calculateFeeSlipTotals(effectiveSlipForExport);
  const settlementPayable = totals.payableWithinDueDate + settlementLateFee;
  const isMethodChangedOnPaidSlip =
    slip.status === 'PAID' && selectedMethod !== (slip.paymentMethod ?? 'Cash');

  const handleDownloadPdf = () => {
    const result = downloadFeeSlipPdf(effectiveSlipForExport, {
      isMain: activeIsMain,
      city: activeSchool.city,
      phone: activeSchool.phone,
      parentSchoolName: parentSchool?.name ?? null,
      bankSettings: activeBankSettings,
      graceDay: activeLateFeePolicy.graceDay,
      defaultLateFeeAmount: activeLateFeePolicy.defaultLateFeeAmount,
    });
    showToast({
      title: `Downloaded ${result.fileName}`,
      description: `3-Copy A4 Landscape PKR voucher for ${slip.studentName} (By ${ordinalGrace}: ${formatPKR(
        totals.payableWithinDueDate
      )} · ${selectedMethod}) saved to your device.`,
      variant: 'success',
    });
  };

  const handleQuickStatus = (nextStatus: FeeSlipStatus) => {
    if (!canManage) return;
    if (nextStatus === 'PARTIAL') {
      setEditingPartial(true);
      return;
    }
    setEditingPartial(false);
    const nextChargedLate = nextStatus === 'PAID' ? settlementLateFee : 0;
    const nextPayable = totals.payableWithinDueDate + nextChargedLate;
    updateFeeSlipStatus(slip.id, {
      status: nextStatus,
      paidAmount: nextStatus === 'PAID' ? nextPayable : 0,
      paymentMethod: selectedMethod,
      lateFeeAmount: nextChargedLate,
      lateFeeAfterDueDate: liveScheduledLateFee,
      isLateFeeManualOverride: liveLateFeeManual ? true : undefined,
      ...(editingCharges ? { extraCharges: draftCharges } : {}),
    });
    if (editingCharges) setEditingCharges(false);
    if (editingLateFee) setEditingLateFee(false);
  };

  const handleSavePartial = () => {
    if (!canManage) return;
    const parsed = Math.max(1, Math.round(Number(partialAmountInput) || 0));
    updateFeeSlipStatus(slip.id, {
      status: parsed >= settlementPayable ? 'PAID' : 'PARTIAL',
      paidAmount: Math.min(settlementPayable, parsed),
      paymentMethod: selectedMethod,
      lateFeeAmount: settlementLateFee,
      lateFeeAfterDueDate: liveScheduledLateFee,
      isLateFeeManualOverride: liveLateFeeManual ? true : undefined,
      ...(editingCharges ? { extraCharges: draftCharges } : {}),
    });
    setEditingPartial(false);
    if (editingCharges) setEditingCharges(false);
    if (editingLateFee) setEditingLateFee(false);
  };

  const handleSaveExtraCharges = () => {
    updateFeeSlipExtraCharges(slip.id, draftCharges);
    setEditingCharges(false);
  };

  const handleSaveLateFee = () => {
    // If voucher is already paid late, keep charged amount in sync; on UNPAID vouchers never pre-add to base payable
    if (slip.status === 'UNPAID') {
      updateFeeSlipStatus(slip.id, {
        status: 'UNPAID',
        paidAmount: 0,
        lateFeeAmount: 0,
        lateFeeAfterDueDate: draftLateFeeAmount,
        isLateFeeManualOverride: draftLateFeeManual,
      });
    } else {
      updateFeeSlipLateFee(slip.id, draftLateFeeAmount, draftLateFeeManual);
    }
    setEditingLateFee(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fee-slip-preview-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5"
    >
      <div
        className="no-print fixed inset-0 bg-[#000000]/55 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[90dvh] w-[95vw] sm:w-full max-w-[1220px] flex-col overflow-hidden rounded-2xl border border-[#D4D8E8] bg-[#F4F6FC] shadow-2xl">
        {/* Top Modal Action Bar (hidden when printing) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#D4D8E8] bg-white px-5 py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#0023BC]">
              <FileText className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="fee-slip-preview-title"
                className="font-display text-sm font-bold text-[#000000] truncate"
              >
                3-Copy Fee Voucher · <span className="font-mono">{slip.slipNumber}</span>
              </h2>
              <p className="text-[11px] text-slate-500 truncate">
                {slip.studentName} · {slip.billingMonth} · Bank Copy, Student Copy &amp; School Copy
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (!editingLateFee) {
                  setDraftLateFeeInput(
                    String(
                      resolveVoucherAfterDueDateLateFee(
                        slip,
                        activeLateFeePolicy.defaultLateFeeAmount
                      )
                    )
                  );
                  setDraftLateFeeManual(Boolean(slip.isLateFeeManualOverride));
                }
                setEditingLateFee((prev) => !prev);
              }}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                editingLateFee
                  ? 'border-[#0023BC] bg-[#EEF2FF] text-[#0023BC]'
                  : 'border-[#D4D8E8] bg-white text-[#000000] hover:bg-slate-50'
              }`}
            >
              <CalendarClock className="h-3.5 w-3.5" />
              <span>{editingLateFee ? 'Hide Late Fee' : 'Edit Late Fee'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!editingCharges) {
                  setDraftCharges(normalizeExtraCharges(slip.extraCharges));
                }
                setEditingCharges((prev) => !prev);
              }}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                editingCharges
                  ? 'border-[#0023BC] bg-[#EEF2FF] text-[#0023BC]'
                  : 'border-[#D4D8E8] bg-white text-[#000000] hover:bg-slate-50'
              }`}
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>{editingCharges ? 'Hide Charges Editor' : 'Edit Extra Charges'}</span>
            </button>

            <button
              type="button"
              onClick={triggerPrint}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#001B91] whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print 3-Copy Voucher</span>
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
              aria-label="Close fee voucher preview"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4D8E8] bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#000000]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Admin Quick Payment Reconciliation Strip (hidden when printing) */}
        <div className="no-print border-b border-[#D4D8E8] bg-[#EEF2FF]/70 px-5 py-2.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#000000]">
              <CreditCard className="h-3.5 w-3.5 text-[#0023BC]" />
              <span>Payment Date:</span>
              <input
                type="date"
                aria-label="Payment date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="h-7 rounded-md border border-[#C7D2FE] bg-white px-2 font-mono text-[11px] font-semibold text-[#000000] focus:border-[#0023BC] focus:outline-none"
              />
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-bold whitespace-nowrap ${
                  isPaymentPastGrace
                    ? 'bg-amber-100 text-amber-900'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {isPaymentPastGrace
                  ? `After ${ordinalGrace}: +${formatPKR(settlementLateFee)}`
                  : `Up to ${ordinalGrace}: PKR 0 late fee`}
              </span>
              <select
                aria-label="Payment method"
                value={selectedMethod}
                onChange={(e) => setSelectedMethod(e.target.value as FeeSlipPaymentMethod)}
                className="h-7 rounded-md border border-[#C7D2FE] bg-white px-2 text-[11px] font-semibold text-[#000000] focus:border-[#0023BC] focus:outline-none"
              >
                {FEE_SLIP_PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleQuickStatus('PAID')}
                disabled={
                  slip.status === 'PAID' &&
                  !isMethodChangedOnPaidSlip &&
                  !editingCharges &&
                  !editingLateFee
                }
                className="inline-flex h-7 items-center gap-1 rounded-md bg-emerald-600 px-2.5 text-[11px] font-bold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
              >
                <CheckCircle2 className="h-3 w-3" />
                <span>{isMethodChangedOnPaidSlip ? 'Update Method' : 'Mark Paid'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickStatus('PARTIAL')}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2.5 text-[11px] font-bold text-amber-900 transition-colors hover:bg-amber-100 whitespace-nowrap"
              >
                <Clock className="h-3 w-3" />
                <span>Record Partial</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickStatus('UNPAID')}
                disabled={slip.status === 'UNPAID'}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 text-[11px] font-bold text-rose-700 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
              >
                <XCircle className="h-3 w-3" />
                <span>Mark Unpaid</span>
              </button>
            </div>
          </div>

          {editingPartial && (
            <div className="flex flex-wrap items-center gap-2 border-t border-[#C7D2FE] pt-2.5">
              <label
                htmlFor="partial-paid-input"
                className="text-[11px] font-semibold text-[#000000]"
              >
                Paid Amount (PKR, max {formatPKR(settlementPayable)}):
              </label>
              <input
                id="partial-paid-input"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="off"
                value={partialAmountInput}
                onWheel={(e) => e.currentTarget.blur()}
                onChange={(e) => setPartialAmountInput(e.target.value.replace(/\D/g, ''))}
                placeholder="e.g., 5000"
                className="no-spinner h-8 w-36 rounded-md border border-[#C7D2FE] bg-white px-2.5 font-mono text-xs font-bold text-[#000000] tabular-nums placeholder:font-normal placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSavePartial}
                className="inline-flex h-8 items-center rounded-md bg-[#0023BC] px-3 text-[11px] font-bold text-white hover:bg-[#001B91]"
              >
                Save Payment
              </button>
              <button
                type="button"
                onClick={() => setEditingPartial(false)}
                className="inline-flex h-8 items-center rounded-md border border-[#D4D8E8] bg-white px-2.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          )}

          {editingCharges && (
            <div className="border-t border-[#C7D2FE] pt-2.5 space-y-2.5">
              <ExtraChargesEditor
                charges={draftCharges}
                onChange={setDraftCharges}
                compact
                title="Add / Edit Extra Fee Heads (Live Preview on All 3 Copies)"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDraftCharges(normalizeExtraCharges(slip.extraCharges));
                    setEditingCharges(false);
                  }}
                  className="inline-flex h-8 items-center rounded-md border border-[#D4D8E8] bg-white px-3 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveExtraCharges}
                  className="inline-flex h-8 items-center gap-1 rounded-md bg-[#B8F00F] px-3 text-[11px] font-bold text-[#000000] hover:bg-[#A6DB09]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Save Extra Charges ({formatPKR(totals.netPayable)})</span>
                </button>
              </div>
            </div>
          )}
          {editingLateFee && (
            <div className="border-t border-[#C7D2FE] pt-2.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#000000]">
                    Edit Late Fee After {ordinalGrace} (Live Preview on All 3 Copies)
                  </span>
                  {draftLateFeeManual ? (
                    <span className="rounded bg-white px-2 py-0.5 text-[10px] font-bold text-[#0023BC] ring-1 ring-inset ring-[#C7D2FE]">
                      {draftLateFeeAmount === 0 ? 'Waived (PKR 0)' : 'Custom Amount'}
                    </span>
                  ) : (
                    <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      Policy Default: {formatPKR(activeLateFeePolicy.defaultLateFeeAmount)}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label
                  htmlFor="preview-late-fee-input"
                  className="text-[11px] font-semibold text-slate-700"
                >
                  After {ordinalGrace} Fee (PKR):
                </label>
                <input
                  id="preview-late-fee-input"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="off"
                  value={draftLateFeeInput}
                  onWheel={(e) => e.currentTarget.blur()}
                  onChange={(e) => {
                    setDraftLateFeeInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                    setDraftLateFeeManual(true);
                  }}
                  placeholder={String(activeLateFeePolicy.defaultLateFeeAmount)}
                  className="no-spinner h-8 w-32 rounded-md border border-[#C7D2FE] bg-white px-2.5 font-mono text-xs font-bold text-[#000000] tabular-nums focus:border-[#0023BC] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    setDraftLateFeeInput('0');
                    setDraftLateFeeManual(true);
                  }}
                  className="inline-flex h-8 items-center rounded-md border border-emerald-300 bg-emerald-50 px-2.5 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 whitespace-nowrap"
                >
                  Waive (PKR 0)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftLateFeeInput(String(activeLateFeePolicy.defaultLateFeeAmount));
                    setDraftLateFeeManual(false);
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-md border border-[#C7D2FE] bg-white px-2.5 text-[11px] font-bold text-[#0023BC] hover:bg-[#EEF2FF] whitespace-nowrap"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset to Policy</span>
                </button>

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setDraftLateFeeInput(
                        String(
                          resolveVoucherAfterDueDateLateFee(
                            slip,
                            activeLateFeePolicy.defaultLateFeeAmount
                          )
                        )
                      );
                      setDraftLateFeeManual(Boolean(slip.isLateFeeManualOverride));
                      setEditingLateFee(false);
                    }}
                    className="inline-flex h-8 items-center rounded-md border border-[#D4D8E8] bg-white px-3 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveLateFee}
                    className="inline-flex h-8 items-center gap-1 rounded-md bg-[#B8F00F] px-3 text-[11px] font-bold text-[#000000] hover:bg-[#A6DB09]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Save Late Fee ({formatPKR(draftLateFeeAmount)})</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Scrollable Official 3-Copy Voucher Sheet */}
        <div className="overflow-y-auto p-3 sm:p-5">
          <ThreeCopyVoucherSheet
            id="fee-slip-printable-sheet"
            slip={effectiveSlipForExport}
            bankSettings={activeBankSettings}
            isMainCampus={activeIsMain}
            city={activeSchool.city}
            phone={activeSchool.phone}
            parentSchoolName={parentSchool?.name ?? null}
            activePaymentMethod={selectedMethod}
            graceDay={activeLateFeePolicy.graceDay}
            defaultLateFeeAmount={activeLateFeePolicy.defaultLateFeeAmount}
          />
        </div>
      </div>
    </div>
  );
}
