import React, { useEffect, useState } from 'react';
import { CalendarClock, CheckCircle2, RotateCcw, ShieldCheck, X } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  LateFeePolicy,
  canViewFinancials,
  createDefaultLateFeePolicy,
  formatPKR,
  normalizeLateFeePolicy,
} from '../../lib/types';

interface LateFeePolicyModalProps {
  open: boolean;
  onClose: () => void;
}

export function LateFeePolicyModal({ open, onClose }: LateFeePolicyModalProps) {
  const {
    activeRole,
    activeSchool,
    activeLateFeePolicy,
    updateLateFeePolicy,
    hasCampusPermission,
  } = useTenant();

  const [graceDayInput, setGraceDayInput] = useState(String(activeLateFeePolicy.graceDay));
  const [defaultAmountInput, setDefaultAmountInput] = useState(
    String(activeLateFeePolicy.defaultLateFeeAmount)
  );
  const [autoApplyAfterGrace, setAutoApplyAfterGrace] = useState(
    activeLateFeePolicy.autoApplyAfterGrace
  );

  useEffect(() => {
    if (!open) return;
    setGraceDayInput(String(activeLateFeePolicy.graceDay));
    setDefaultAmountInput(String(activeLateFeePolicy.defaultLateFeeAmount));
    setAutoApplyAfterGrace(activeLateFeePolicy.autoApplyAfterGrace);
  }, [open, activeLateFeePolicy]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open || (!canViewFinancials(activeRole) && !hasCampusPermission('fees'))) return null;

  const previewPolicy: LateFeePolicy = normalizeLateFeePolicy({
    graceDay: Number(graceDayInput) || 10,
    defaultLateFeeAmount: Number(defaultAmountInput) || 0,
    autoApplyAfterGrace,
  });

  const handleResetDefaults = () => {
    const def = createDefaultLateFeePolicy();
    setGraceDayInput(String(def.graceDay));
    setDefaultAmountInput(String(def.defaultLateFeeAmount));
    setAutoApplyAfterGrace(def.autoApplyAfterGrace);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = updateLateFeePolicy(previewPolicy);
    if (ok) onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="late-fee-policy-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-[#000000]/55 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-[#0023BC] px-6 py-4 text-white">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#B8F00F] text-[#000000]">
              <CalendarClock className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="late-fee-policy-title"
                className="font-display text-base font-bold text-white"
              >
                Late Fee Policy &amp; Grace Period
              </h2>
              <p className="mt-0.5 text-xs text-blue-100">
                Configure automatic PKR late fee rules for{' '}
                <span className="font-semibold text-white">{activeSchool.name}</span>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close late fee policy modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-blue-100 hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-5 p-6">
          {/* Core Rule Fields */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="lfp-grace-day"
                className="block text-xs font-semibold text-[#000000]"
              >
                Grace Period Cutoff Day (1–28)
              </label>
              <input
                id="lfp-grace-day"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={graceDayInput}
                onChange={(e) => setGraceDayInput(e.target.value.replace(/\D/g, '').slice(0, 2))}
                placeholder="10"
                className="no-spinner mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs font-bold text-[#000000] tabular-nums focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Default: Day 10 (1st–10th incurs PKR 0).
              </p>
            </div>

            <div>
              <label
                htmlFor="lfp-default-amount"
                className="block text-xs font-semibold text-[#000000]"
              >
                Default Late Fee (PKR)
              </label>
              <input
                id="lfp-default-amount"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={defaultAmountInput}
                onChange={(e) =>
                  setDefaultAmountInput(e.target.value.replace(/\D/g, '').slice(0, 6))
                }
                placeholder="500"
                className="no-spinner mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs font-bold text-[#000000] tabular-nums focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Applied automatically after day {previewPolicy.graceDay}.
              </p>
            </div>
          </div>

          {/* Auto-Apply Toggle */}
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-3.5 select-none">
            <input
              type="checkbox"
              checked={autoApplyAfterGrace}
              onChange={(e) => setAutoApplyAfterGrace(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#0023BC]"
            />
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#000000]">
                Auto-apply late fee after day {previewPolicy.graceDay}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-600">
                When enabled, new single and bulk vouchers with a due date after day{' '}
                {previewPolicy.graceDay} automatically include{' '}
                <strong className="font-mono text-[#0023BC]">
                  {formatPKR(previewPolicy.defaultLateFeeAmount)}
                </strong>
                . Admins can still override or waive per voucher.
              </p>
            </div>
          </label>

          {/* Live Rule Preview */}
          <div className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#0023BC]">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Live Grace Window Preview</span>
              </p>
              <button
                type="button"
                onClick={handleResetDefaults}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0023BC] hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset Defaults</span>
              </button>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="rounded-lg border border-emerald-200 bg-white p-3">
                <p className="text-[11px] font-bold text-emerald-700">
                  Days 1st – {previewPolicy.graceDay}th (Grace Period)
                </p>
                <p className="mt-1 font-mono text-base font-extrabold text-[#000000] tabular-nums">
                  {formatPKR(0)}
                </p>
                <p className="mt-0.5 text-[10.5px] text-slate-500">No late fee charged</p>
              </div>

              <div
                className={`rounded-lg border bg-white p-3 ${
                  previewPolicy.autoApplyAfterGrace
                    ? 'border-amber-300'
                    : 'border-slate-200'
                }`}
              >
                <p
                  className={`text-[11px] font-bold ${
                    previewPolicy.autoApplyAfterGrace
                      ? 'text-amber-800'
                      : 'text-slate-600'
                  }`}
                >
                  After Day {previewPolicy.graceDay} ({previewPolicy.graceDay + 1}th+)
                </p>
                <p className="mt-1 font-mono text-base font-extrabold text-[#000000] tabular-nums">
                  {previewPolicy.autoApplyAfterGrace
                    ? formatPKR(previewPolicy.defaultLateFeeAmount)
                    : `${formatPKR(0)} (Auto Off)`}
                </p>
                <p className="mt-0.5 text-[10.5px] text-slate-500">
                  {previewPolicy.autoApplyAfterGrace
                    ? 'Auto-added (editable / waivable)'
                    : 'Manual entry only per voucher'}
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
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
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Save Late Fee Policy</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
