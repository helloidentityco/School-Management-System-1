import { useCallback, useEffect } from 'react';
import { Download, Layers, Printer, X } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  FeeSlip,
  calculateFeeSlipTotals,
  canViewFinancials,
  formatPKR,
  isMainSchool,
} from '../../lib/types';
import { downloadBulkFeeVouchersPdf } from '../../lib/fee-slip-pdf';
import { ThreeCopyVoucherSheet } from './ThreeCopyVoucherSheet';

interface BulkVoucherPrintModalProps {
  vouchers: FeeSlip[] | null;
  batchLabel: string;
  skippedPaidCount?: number;
  onClose: () => void;
}

export function BulkVoucherPrintModal({
  vouchers,
  batchLabel,
  skippedPaidCount = 0,
  onClose,
}: BulkVoucherPrintModalProps) {
  const {
    activeRole,
    activeSchool,
    parentSchool,
    activeBankSettings,
    activeLateFeePolicy,
    showToast,
    hasCampusPermission,
  } = useTenant();

  const canManage = canViewFinancials(activeRole) || hasCampusPermission('fees');
  const activeIsMain = isMainSchool(activeSchool);

  useEffect(() => {
    if (!vouchers) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [vouchers, onClose]);

  useEffect(() => {
    return () => {
      document.body.classList.remove('printing-bulk-vouchers');
    };
  }, []);

  const triggerBulkPrint = useCallback(() => {
    if (typeof window === 'undefined') return;
    document.body.classList.add('printing-bulk-vouchers');

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      document.body.classList.remove('printing-bulk-vouchers');
      window.removeEventListener('afterprint', cleanup);
    };

    window.addEventListener('afterprint', cleanup);
    window.setTimeout(() => {
      window.print();
      window.setTimeout(cleanup, 1500);
    }, 80);
  }, []);

  if (!vouchers || vouchers.length === 0 || !canManage) return null;

  const totalBatchAmount = vouchers.reduce(
    (sum, s) => sum + calculateFeeSlipTotals(s).netPayable,
    0
  );

  const handleDownloadBatchPdf = () => {
    const res = downloadBulkFeeVouchersPdf(vouchers, batchLabel, {
      isMain: activeIsMain,
      city: activeSchool.city,
      phone: activeSchool.phone,
      parentSchoolName: parentSchool?.name ?? null,
      bankSettings: activeBankSettings,
      graceDay: activeLateFeePolicy.graceDay,
      defaultLateFeeAmount: activeLateFeePolicy.defaultLateFeeAmount,
    });
    showToast({
      title: `Downloaded ${res.fileName}`,
      description: `${vouchers.length} 3-copy voucher${
        vouchers.length === 1 ? '' : 's'
      } (${formatPKR(totalBatchAmount)}) exported as A4 Landscape PDF.`,
      variant: 'success',
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-print-preview-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5"
    >
      <div
        className="no-print fixed inset-0 bg-[#000000]/60 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[94vh] w-full max-w-[1220px] flex-col overflow-hidden rounded-2xl border border-[#D4D8E8] bg-[#F4F6FC] shadow-2xl">
        {/* Top Action Bar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#D4D8E8] bg-white px-5 py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0023BC] text-[#B8F00F]">
              <Layers className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="bulk-print-preview-title"
                className="font-display text-sm font-bold text-[#000000] truncate"
              >
                Bulk 3-Copy Print Preview · {batchLabel}
              </h2>
              <p className="text-[11px] text-slate-500">
                {vouchers.length} to print (1 per A4 landscape page)
                {skippedPaidCount > 0
                  ? ` | ${skippedPaidCount} already paid this month (skipped)`
                  : ''}{' '}
                · Total {formatPKR(totalBatchAmount)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={triggerBulkPrint}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-3.5 text-xs font-bold text-white hover:bg-[#001B91]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print All ({vouchers.length})</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadBatchPdf}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-3.5 text-xs font-bold text-[#000000] hover:bg-[#A6DB09]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Batch PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close bulk print preview"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4D8E8] bg-white text-slate-600 hover:bg-slate-100 hover:text-[#000000]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Batch Area */}
        <div className="overflow-y-auto p-4 sm:p-6">
          <div id="bulk-vouchers-printable-area" className="print-paper-surface space-y-6 rounded-xl p-2">
            {vouchers.map((slip) => (
              <div key={slip.id} className="bulk-voucher-page">
                <div className="no-print mb-1.5 flex items-center justify-between text-[11px] font-semibold text-slate-500">
                  <span>
                    {slip.studentName} ({slip.rollNumber || 'N/A'}) · {slip.className}
                    {slip.section ? ` · ${slip.section}` : ''}
                  </span>
                  <span className="font-mono">{slip.slipNumber}</span>
                </div>
                <ThreeCopyVoucherSheet
                  slip={slip}
                  bankSettings={activeBankSettings}
                  isMainCampus={activeIsMain}
                  city={activeSchool.city}
                  phone={activeSchool.phone}
                  parentSchoolName={parentSchool?.name ?? null}
                  graceDay={activeLateFeePolicy.graceDay}
                  defaultLateFeeAmount={activeLateFeePolicy.defaultLateFeeAmount}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
