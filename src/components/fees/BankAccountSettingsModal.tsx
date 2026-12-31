import React, { useEffect, useState } from 'react';
import { Building2, CheckCircle2, Landmark, ShieldCheck, X } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  BankAccountActiveMode,
  BankAccountSettings,
  canViewFinancials,
  isBankAccountConfigured,
  resolveActiveBankAccounts,
} from '../../lib/types';

interface BankAccountSettingsModalProps {
  open: boolean;
  onClose: () => void;
}

const MODE_OPTIONS: {
  value: BankAccountActiveMode;
  title: string;
  desc: string;
}[] = [
  {
    value: 'PRIMARY',
    title: 'Primary IBAN Only',
    desc: 'Use the primary bank account on all 3 voucher copies.',
  },
  {
    value: 'SECONDARY',
    title: 'Secondary / Backup IBAN',
    desc: 'Instant failover if the primary bank account has an issue.',
  },
  {
    value: 'BOTH',
    title: 'Show Both Accounts',
    desc: 'Print both Primary and Backup IBANs on every voucher copy.',
  },
];

export function BankAccountSettingsModal({
  open,
  onClose,
}: BankAccountSettingsModalProps) {
  const {
    activeRole,
    activeSchool,
    activeBankSettings,
    updateBankAccountSettings,
    hasCampusPermission,
  } = useTenant();

  const [draft, setDraft] = useState<BankAccountSettings>(activeBankSettings);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setDraft(activeBankSettings);
    setError('');
  }, [open, activeBankSettings]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open || (!canViewFinancials(activeRole) && !hasCampusPermission('fees'))) return null;

  const previewAccounts = resolveActiveBankAccounts(draft);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const hasPrimary = isBankAccountConfigured(draft.primary);
    const hasSecondary = isBankAccountConfigured(draft.secondary);

    if (draft.activeMode === 'PRIMARY' && !hasPrimary) {
      setError('Enter Primary Bank Name / Account Number or IBAN before saving.');
      return;
    }
    if (draft.activeMode === 'SECONDARY' && !hasSecondary) {
      setError('Enter Secondary / Backup Bank details before activating backup mode.');
      return;
    }
    if (draft.activeMode === 'BOTH' && !hasPrimary && !hasSecondary) {
      setError('Configure at least one bank account to display on vouchers.');
      return;
    }

    const ok = updateBankAccountSettings(draft);
    if (ok) onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bank-iban-settings-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-[#000000]/55 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-[#0023BC] px-6 py-4 text-white">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#B8F00F] text-[#000000]">
              <Landmark className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="bank-iban-settings-title"
                className="font-display text-base font-bold text-white"
              >
                Bank Account &amp; IBAN Failover Settings
              </h2>
              <p className="mt-0.5 text-xs text-blue-100">
                Configure 2 bank accounts for{' '}
                <span className="font-semibold text-white">{activeSchool.name}</span>.
                Changes apply immediately to all 3-copy fee vouchers.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bank settings"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-blue-100 hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-5 p-6">
          {/* Active IBAN Failover Toggle */}
          <div>
            <p className="text-xs font-bold text-[#000000]">Active IBAN Mode on Vouchers</p>
            <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {MODE_OPTIONS.map((opt) => {
                const selected = draft.activeMode === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setDraft((prev) => ({ ...prev, activeMode: opt.value }));
                      setError('');
                    }}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      selected
                        ? 'border-[#0023BC] bg-[#EEF2FF] ring-1 ring-[#0023BC]'
                        : 'border-[#D4D8E8] bg-white hover:bg-[#F4F6FC]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-bold ${
                          selected ? 'text-[#0023BC]' : 'text-[#000000]'
                        }`}
                      >
                        {opt.title}
                      </span>
                      {selected && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0023BC]" />
                      )}
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-slate-600">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Bank Account */}
          <div
            className={`rounded-xl border p-4 space-y-3 ${
              draft.activeMode === 'PRIMARY' || draft.activeMode === 'BOTH'
                ? 'border-[#0023BC]/50 bg-[#F4F6FC]/70'
                : 'border-[#D4D8E8] bg-white'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#000000]">
                <Building2 className="h-4 w-4 text-[#0023BC]" />
                <span>Primary Bank Account</span>
              </div>
              {(draft.activeMode === 'PRIMARY' || draft.activeMode === 'BOTH') && (
                <span className="inline-flex items-center rounded-md bg-[#B8F00F] px-2 py-0.5 text-[10px] font-bold text-[#000000]">
                  Active on Vouchers
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Bank Name
                </label>
                <input
                  type="text"
                  value={draft.primary.bankName}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      primary: { ...prev.primary, bankName: e.target.value },
                    }))
                  }
                  placeholder="e.g., HBL (Habib Bank Limited)"
                  className="mt-1 h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Account Title
                </label>
                <input
                  type="text"
                  value={draft.primary.accountTitle}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      primary: { ...prev.primary, accountTitle: e.target.value },
                    }))
                  }
                  placeholder="e.g., Al-Huda Grammar Fee Account"
                  className="mt-1 h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Account Number
                </label>
                <input
                  type="text"
                  value={draft.primary.accountNumber}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      primary: { ...prev.primary, accountNumber: e.target.value },
                    }))
                  }
                  placeholder="e.g., 0142-79014825-03"
                  className="mt-1 h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Primary IBAN
                </label>
                <input
                  type="text"
                  value={draft.primary.iban}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      primary: {
                        ...prev.primary,
                        iban: e.target.value.toUpperCase().replace(/\s+/g, ''),
                      },
                    }))
                  }
                  placeholder="PK36HABB0001427901482503"
                  className="mt-1 h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs font-bold text-[#0023BC] focus:border-[#0023BC] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Secondary / Backup Bank Account */}
          <div
            className={`rounded-xl border p-4 space-y-3 ${
              draft.activeMode === 'SECONDARY' || draft.activeMode === 'BOTH'
                ? 'border-[#0023BC]/50 bg-[#F4F6FC]/70'
                : 'border-[#D4D8E8] bg-white'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#000000]">
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                <span>Secondary / Backup Bank Account</span>
              </div>
              {(draft.activeMode === 'SECONDARY' || draft.activeMode === 'BOTH') && (
                <span className="inline-flex items-center rounded-md bg-[#B8F00F] px-2 py-0.5 text-[10px] font-bold text-[#000000]">
                  Active on Vouchers
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Bank Name
                </label>
                <input
                  type="text"
                  value={draft.secondary.bankName}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      secondary: { ...prev.secondary, bankName: e.target.value },
                    }))
                  }
                  placeholder="e.g., Meezan Bank Limited"
                  className="mt-1 h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Account Title
                </label>
                <input
                  type="text"
                  value={draft.secondary.accountTitle}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      secondary: { ...prev.secondary, accountTitle: e.target.value },
                    }))
                  }
                  placeholder="e.g., Al-Huda Backup Fee Account"
                  className="mt-1 h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Account Number
                </label>
                <input
                  type="text"
                  value={draft.secondary.accountNumber}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      secondary: { ...prev.secondary, accountNumber: e.target.value },
                    }))
                  }
                  placeholder="e.g., 0214-01059283-01"
                  className="mt-1 h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700">
                  Secondary IBAN
                </label>
                <input
                  type="text"
                  value={draft.secondary.iban}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      secondary: {
                        ...prev.secondary,
                        iban: e.target.value.toUpperCase().replace(/\s+/g, ''),
                      },
                    }))
                  }
                  placeholder="PK82MEZN0002140105928301"
                  className="mt-1 h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs font-bold text-[#0023BC] focus:border-[#0023BC] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Live Preview Strip */}
          {previewAccounts.length > 0 && (
            <div className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] p-3.5 text-xs">
              <p className="text-[10px] font-bold tracking-wide text-[#0023BC]">
                WILL PRINT ON ALL 3 VOUCHER COPIES
              </p>
              <div className="mt-1.5 space-y-1">
                {previewAccounts.map((entry) => (
                  <p key={entry.role} className="text-[#000000]">
                    <span className="font-bold">{entry.label}:</span> {entry.account.bankName}{' '}
                    · <span className="font-mono font-bold text-[#0023BC]">{entry.account.iban || entry.account.accountNumber}</span>
                  </p>
                ))}
              </div>
            </div>
          )}

          {error && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {error}
            </p>
          )}

          {/* Footer */}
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
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-4 text-xs font-bold text-[#000000] hover:bg-[#A6DB09]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Save Bank &amp; IBAN Settings</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
