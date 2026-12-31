import { Scissors } from 'lucide-react';
import {
  BankAccountSettings,
  FeeSlip,
  FeeSlipPaymentMethod,
  VOUCHER_COPY_LABELS,
  VoucherCopyLabel,
  calculateFeeSlipTotals,
  formatIsoDateReadable,
  formatOrdinalDay,
  formatPKR,
  normalizeExtraCharges,
  resolveActiveBankAccounts,
  resolveVoucherAfterDueDateLateFee,
} from '../../lib/types';
import { IDENTITY_LOGO_SRC } from '../brand/IdentityLogo';

interface ThreeCopyVoucherSheetProps {
  slip: FeeSlip;
  bankSettings?: BankAccountSettings | null;
  isMainCampus?: boolean;
  city?: string;
  phone?: string;
  parentSchoolName?: string | null;
  activePaymentMethod?: FeeSlipPaymentMethod;
  graceDay?: number;
  defaultLateFeeAmount?: number;
  id?: string;
  className?: string;
}

const COPY_ACCENT: Record<
  VoucherCopyLabel,
  { badgeBg: string; badgeText: string; sub: string }
> = {
  'Bank Copy': {
    badgeBg: 'bg-[#B8F00F]',
    badgeText: 'text-[#000000]',
    sub: 'To be retained by bank branch',
  },
  'Student Copy': {
    badgeBg: 'bg-white',
    badgeText: 'text-[#0023BC]',
    sub: 'Parent / student receipt',
  },
  'School Copy': {
    badgeBg: 'bg-[#000000]',
    badgeText: 'text-white',
    sub: 'Submit to accounts office',
  },
};

export function ThreeCopyVoucherSheet({
  slip,
  bankSettings,
  isMainCampus = true,
  city,
  phone,
  parentSchoolName,
  activePaymentMethod,
  graceDay = 10,
  defaultLateFeeAmount,
  id,
  className = '',
}: ThreeCopyVoucherSheetProps) {
  const totals = calculateFeeSlipTotals(slip);
  const extraCharges = normalizeExtraCharges(slip.extraCharges);
  const activeBanks = resolveActiveBankAccounts(bankSettings);
  const paymentMode = activePaymentMethod ?? slip.paymentMethod ?? 'Cash';
  const ordinalGrace = formatOrdinalDay(graceDay);
  const scheduledLateFee = resolveVoucherAfterDueDateLateFee(slip, defaultLateFeeAmount);
  const hasChargedLateFee = totals.lateFeeAmount > 0;
  const effectiveAfterDueLateFee = hasChargedLateFee ? totals.lateFeeAmount : scheduledLateFee;
  const payableAfterDueDate = totals.payableWithinDueDate + effectiveAfterDueLateFee;

  const isPaid = slip.status === 'PAID';

  const campusSub = [
    isMainCampus ? 'Main School' : parentSchoolName ? `Branch · ${parentSchoolName}` : 'Branch Campus',
    city,
    phone,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <article
      id={id}
      className={`overflow-hidden rounded-xl border border-[#D4D8E8] bg-white shadow-xs print:rounded-none print:border-slate-300 print:shadow-none ${className}`}
    >
      <div className="voucher-3copy-grid grid grid-cols-1 lg:grid-cols-3">
        {VOUCHER_COPY_LABELS.map((copyLabel, idx) => {
          const accent = COPY_ACCENT[copyLabel];
          return (
            <section
              key={copyLabel}
              className={`relative flex flex-col bg-white p-3.5 print:p-2.5 ${
                idx > 0
                  ? 'voucher-cut-divider border-t border-dashed border-slate-400 lg:border-t-0 lg:border-l lg:border-dashed lg:border-slate-400'
                  : ''
              }`}
            >
              {/* Scissor cut indicator on divider */}
              {idx > 0 && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-white px-1 text-slate-400 lg:top-1/2 lg:-left-2.5 lg:left-auto lg:translate-x-0 lg:-translate-y-1/2"
                >
                  <Scissors className="h-3 w-3 lg:-rotate-90" />
                </span>
              )}

              {/* Header */}
              <div className="overflow-hidden rounded-lg border border-[#0023BC]/20">
                <div className="bg-[#0023BC] px-2.5 py-2 text-white">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <img
                        src={IDENTITY_LOGO_SRC}
                        alt="Identity"
                        data-on-dark="true"
                        className="h-5 w-auto max-w-[76px] object-contain shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-display text-[11px] font-bold leading-tight text-white">
                          {slip.campusName}
                        </p>
                        <p className="truncate text-[8.5px] leading-tight text-blue-100">
                          {campusSub || 'School Campus'}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded px-1.5 py-0.5 text-[8.5px] font-extrabold uppercase tracking-wide whitespace-nowrap ${accent.badgeBg} ${accent.badgeText}`}
                    >
                      {copyLabel}
                    </span>
                  </div>
                </div>
                <div className="h-1 w-full bg-[#B8F00F]" />
              </div>

              {/* Voucher Number, Month & Status */}
              <div className="mt-2 flex items-center justify-between gap-2 rounded-md border border-[#D4D8E8] bg-[#F4F6FC] px-2 py-1.5">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-extrabold text-[#0023BC] tabular-nums">
                    {slip.slipNumber}
                  </p>
                  <p className="text-[9px] font-semibold text-slate-600 truncate">
                    {slip.billingMonth}
                  </p>
                </div>
                {isPaid && (
                  <span className="shrink-0 rounded bg-[#B8F00F] px-1.5 py-0.5 text-[8.5px] font-extrabold uppercase tracking-wide text-[#000000] ring-1 ring-inset ring-[#9ED109]">
                    PAID
                  </span>
                )}
              </div>

              {/* Student Details Grid */}
              <div className="mt-2 rounded-md border border-[#D4D8E8] p-2 text-[9.5px] space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 shrink-0">Student</span>
                  <span className="font-bold text-[#000000] text-right truncate">
                    {slip.studentName}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 shrink-0">Roll / Adm No.</span>
                  <span className="font-mono font-bold text-[#000000] tabular-nums text-right">
                    {slip.rollNumber || 'N/A'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 shrink-0">Class / Sec</span>
                  <span className="font-semibold text-[#000000] text-right truncate">
                    {slip.className}
                    {slip.section ? ` · ${slip.section}` : ''}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 border-t border-slate-100 pt-1 text-[9px]">
                  <div>
                    <span className="text-slate-400">Issued: </span>
                    <span className="font-mono font-semibold text-slate-700 tabular-nums">
                      {formatIsoDateReadable(slip.issueDate)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400">Due: </span>
                    <span className="font-mono font-bold text-rose-700 tabular-nums">
                      {formatIsoDateReadable(slip.dueDate)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Active Bank Account / IBAN Failover Box */}
              {activeBanks.length > 0 && (
                <div className="mt-2 rounded-md border border-[#C7D2FE] bg-[#EEF2FF]/80 px-2 py-1.5 text-[9px]">
                  <p className="text-[8px] font-bold uppercase tracking-wider text-[#0023BC]">
                    Bank Deposit / Transfer Details
                  </p>
                  <div className="mt-0.5 space-y-1">
                    {activeBanks.map((entry, bankIdx) => (
                      <div
                        key={entry.role}
                        className={bankIdx > 0 ? 'border-t border-[#C7D2FE] pt-1' : ''}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-[#000000] truncate">
                            {entry.account.bankName || entry.label}
                          </span>
                          {activeBanks.length > 1 && (
                            <span className="shrink-0 rounded bg-white px-1 text-[7.5px] font-bold text-[#0023BC]">
                              {entry.label}
                            </span>
                          )}
                        </div>
                        {entry.account.accountTitle && (
                          <p className="truncate text-[8.5px] text-slate-700">
                            {entry.account.accountTitle}
                          </p>
                        )}
                        {entry.account.accountNumber && (
                          <p className="font-mono text-[8.5px] text-slate-700 tabular-nums">
                            A/C: {entry.account.accountNumber}
                          </p>
                        )}
                        {entry.account.iban && (
                          <p className="font-mono text-[8.5px] font-extrabold text-[#0023BC] break-all">
                            IBAN: {entry.account.iban}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Itemized Fee Breakdown Table */}
              <div className="mt-2 flex-1 overflow-hidden rounded-md border border-[#D4D8E8]">
                <table className="w-full border-collapse text-left text-[9.5px]">
                  <thead>
                    <tr className="bg-[#000000] text-white">
                      <th className="px-2 py-1 text-[8.5px] font-bold tracking-wide">
                        PARTICULARS
                      </th>
                      <th className="px-2 py-1 text-right text-[8.5px] font-bold tracking-wide">
                        PKR
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6EAF5]">
                    <tr>
                      <td className="px-2 py-1 font-medium text-[#000000]">
                        Tuition Fee
                      </td>
                      <td className="px-2 py-1 text-right font-mono font-bold text-[#000000] tabular-nums">
                        {formatPKR(slip.tuitionFee)}
                      </td>
                    </tr>

                    {(slip.transportFee ?? 0) > 0 && (
                      <tr className="bg-[#F4F6FC]/60">
                        <td className="px-2 py-1 font-medium text-[#000000]">
                          Transport Fee
                        </td>
                        <td className="px-2 py-1 text-right font-mono font-bold text-[#000000] tabular-nums">
                          {formatPKR(slip.transportFee ?? 0)}
                        </td>
                      </tr>
                    )}

                    {(slip.otherCharges ?? 0) > 0 && (
                      <tr>
                        <td className="px-2 py-1 font-medium text-[#000000]">
                          Other Charges
                        </td>
                        <td className="px-2 py-1 text-right font-mono font-bold text-[#000000] tabular-nums">
                          {formatPKR(slip.otherCharges ?? 0)}
                        </td>
                      </tr>
                    )}

                    {extraCharges.map((chg, cIdx) => (
                      <tr
                        key={chg.id}
                        className={cIdx % 2 === 1 ? 'bg-[#F4F6FC]/50' : ''}
                      >
                        <td className="px-2 py-1 font-medium text-[#000000] truncate max-w-[140px]">
                          {chg.label}
                        </td>
                        <td className="px-2 py-1 text-right font-mono font-bold text-[#000000] tabular-nums">
                          {formatPKR(chg.amount)}
                        </td>
                      </tr>
                    ))}

                    {totals.discountAmount > 0 && (
                      <tr className="bg-emerald-50/70">
                        <td className="px-2 py-1 font-medium text-emerald-800">
                          Discount / Waiver
                        </td>
                        <td className="px-2 py-1 text-right font-mono font-bold text-emerald-700 tabular-nums">
                          - {formatPKR(totals.discountAmount)}
                        </td>
                      </tr>
                    )}

                    <tr className="bg-[#EEF2FF]">
                      <td className="px-2 py-1.5 font-extrabold text-[#0023BC] leading-tight">
                        Payable Within Due Date
                        <span className="block text-[7.5px] font-semibold text-[#0023BC]/80">
                          (Up to {ordinalGrace})
                        </span>
                      </td>
                      <td className="px-2 py-1.5 text-right font-mono text-[10.5px] font-extrabold text-[#0023BC] tabular-nums">
                        {formatPKR(totals.payableWithinDueDate)}
                      </td>
                    </tr>

                    <tr className={effectiveAfterDueLateFee > 0 ? 'bg-amber-50/80' : 'bg-emerald-50/50'}>
                      <td
                        className={`px-2 py-1 font-medium leading-tight ${
                          effectiveAfterDueLateFee > 0 ? 'text-amber-900' : 'text-emerald-800'
                        }`}
                      >
                        Late Fee (After {ordinalGrace})
                        {hasChargedLateFee && (
                          <span className="ml-1 text-[7.5px] font-bold">(Applied)</span>
                        )}
                        {!hasChargedLateFee && effectiveAfterDueLateFee === 0 && (
                          <span className="ml-1 text-[7.5px] font-bold">(Waived)</span>
                        )}
                      </td>
                      <td
                        className={`px-2 py-1 text-right font-mono font-bold tabular-nums ${
                          effectiveAfterDueLateFee > 0 ? 'text-amber-900' : 'text-emerald-700'
                        }`}
                      >
                        {formatPKR(effectiveAfterDueLateFee)}
                      </td>
                    </tr>

                    <tr className="bg-amber-100/70">
                      <td className="px-2 py-1.5 font-extrabold text-amber-950 leading-tight">
                        Payable After Due Date
                        <span className="block text-[7.5px] font-semibold text-amber-900/80">
                          (After {ordinalGrace})
                        </span>
                      </td>
                      <td className="px-2 py-1.5 text-right font-mono text-[10px] font-extrabold text-amber-950 tabular-nums">
                        {formatPKR(payableAfterDueDate)}
                      </td>
                    </tr>

                    <tr>
                      <td className="px-2 py-1 font-medium text-slate-600">
                        Amount Paid
                      </td>
                      <td className="px-2 py-1 text-right font-mono font-bold text-emerald-700 tabular-nums">
                        {formatPKR(totals.paidAmount)}
                      </td>
                    </tr>

                    <tr
                      className={
                        totals.balanceDue === 0
                          ? 'bg-[#B8F00F] text-[#000000]'
                          : 'bg-rose-50 text-[#000000]'
                      }
                    >
                      <td className="px-2 py-1.5 font-extrabold">
                        {totals.balanceDue === 0 ? 'BALANCE (SETTLED)' : 'BALANCE DUE'}
                      </td>
                      <td
                        className={`px-2 py-1.5 text-right font-mono text-[10.5px] font-extrabold tabular-nums ${
                          totals.balanceDue === 0 ? 'text-[#000000]' : 'text-rose-700'
                        }`}
                      >
                        {formatPKR(totals.balanceDue)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Dynamic Late Fee Grace Note */}
              <p
                className={`mt-1.5 rounded border px-2 py-1 text-[8px] font-medium leading-snug ${
                  effectiveAfterDueLateFee > 0
                    ? 'border-amber-200 bg-amber-50/90 text-amber-950'
                    : 'border-emerald-200 bg-emerald-50/80 text-emerald-900'
                }`}
              >
                {hasChargedLateFee
                  ? `Includes late fee of ${formatPKR(totals.lateFeeAmount)} charged after the ${ordinalGrace} of the month.`
                  : effectiveAfterDueLateFee > 0
                  ? `Late fee of ${formatPKR(effectiveAfterDueLateFee)} applies only if paid after the ${ordinalGrace} of the month.`
                  : `Late fee waived for this voucher (PKR 0 after the ${ordinalGrace}).`}
              </p>

              {/* Payment Mode & Remarks */}
              <div className="mt-1.5 flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[9px]">
                <span className="font-semibold text-slate-500">Payment Mode:</span>
                <span className="font-bold text-[#0023BC]">{paymentMode}</span>
              </div>

              {slip.remarks && (
                <p className="mt-1.5 line-clamp-2 rounded bg-[#F4F6FC] px-2 py-1 text-[8.5px] leading-snug text-slate-600">
                  <span className="font-bold text-[#0023BC]">Note:</span> {slip.remarks}
                </p>
              )}

              {/* Signatures & Copy Footer */}
              <div className="mt-4 grid grid-cols-2 gap-3 text-[8px]">
                <div>
                  <div className="h-5 border-b border-dashed border-slate-400" />
                  <p className="mt-1 font-bold text-[#000000]">
                    {copyLabel === 'Bank Copy' ? 'Bank Officer / Stamp' : 'Accounts / Stamp'}
                  </p>
                </div>
                <div className="text-right">
                  <div className="h-5 border-b border-dashed border-slate-400" />
                  <p className="mt-1 font-bold text-[#000000]">
                    Parent / Student Sign
                  </p>
                </div>
              </div>

              <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-1 text-[8px] text-slate-500">
                <span>{accent.sub}</span>
                <span className="font-mono">PKR · Identity</span>
              </div>
            </section>
          );
        })}
      </div>
    </article>
  );
}
