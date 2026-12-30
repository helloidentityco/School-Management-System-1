'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Landmark,
  RotateCcw,
  Save,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  DEFAULT_PLATFORM_PAYMENT_ACCOUNTS,
  validatePlatformPaymentAccounts,
} from '../../lib/subscription-utils';
import { PlatformPaymentAccounts } from '../../lib/types';

export function SuperAdminPaymentAccountsEditor() {
  const { activeRole, hasPermission, platformPaymentAccounts, updatePlatformPaymentAccounts } =
    useTenant();

  const [draft, setDraft] = useState<PlatformPaymentAccounts>(platformPaymentAccounts);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setDraft(platformPaymentAccounts);
  }, [platformPaymentAccounts]);

  const isDirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(platformPaymentAccounts),
    [draft, platformPaymentAccounts]
  );

  if (activeRole !== 'SUPER_ADMIN' && !hasPermission('payment_accounts')) {
    return null;
  }

  const enabledCount = [
    draft.bank.isEnabled,
    draft.jazzCash.isEnabled,
    draft.easyPaisa.isEnabled,
  ].filter(Boolean).length;

  const clearFeedback = () => {
    if (savedNotice) setSavedNotice(null);
  };

  const handleBankChange = (
    field: keyof PlatformPaymentAccounts['bank'],
    value: string | boolean
  ) => {
    clearFeedback();
    setDraft((prev) => ({
      ...prev,
      bank: { ...prev.bank, [field]: value },
    }));
    if (typeof field === 'string') {
      setFieldErrors((prev) => {
        if (!prev[`bank.${field}`]) return prev;
        const next = { ...prev };
        delete next[`bank.${field}`];
        return next;
      });
    }
    if (generalError) setGeneralError(null);
  };

  const handleWalletChange = (
    wallet: 'jazzCash' | 'easyPaisa',
    field: keyof PlatformPaymentAccounts['jazzCash'],
    value: string | boolean
  ) => {
    clearFeedback();
    setDraft((prev) => ({
      ...prev,
      [wallet]: { ...prev[wallet], [field]: value },
    }));
    setFieldErrors((prev) => {
      if (!prev[`${wallet}.${field}`]) return prev;
      const next = { ...prev };
      delete next[`${wallet}.${field}`];
      return next;
    });
    if (generalError) setGeneralError(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(null);
    const validation = validatePlatformPaymentAccounts(draft);
    if (!validation.ok) {
      setFieldErrors(validation.fieldErrors);
      setGeneralError(
        validation.errors.general ||
          validation.errors.bank ||
          validation.errors.jazzCash ||
          validation.errors.easyPaisa ||
          'Please fix the highlighted fields before saving.'
      );
      return;
    }

    setFieldErrors({});
    setGeneralError(null);
    const result = updatePlatformPaymentAccounts(validation.normalized);
    if (result.ok) {
      setDraft(validation.normalized);
      setSavedNotice('All receiving payment account settings saved and persisted.');
    } else if (result.error) {
      setGeneralError(result.error);
    }
  };

  const handleResetDefaults = () => {
    setFieldErrors({});
    setGeneralError(null);
    const result = updatePlatformPaymentAccounts(DEFAULT_PLATFORM_PAYMENT_ACCOUNTS);
    if (result.ok) {
      setDraft(DEFAULT_PLATFORM_PAYMENT_ACCOUNTS);
      setSavedNotice(
        'Default Meezan Bank, JazzCash, and EasyPaisa receiving accounts restored.'
      );
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header / Summary Strip */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#D4D8E8] bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EEF2FF] px-3 py-1 text-xs font-semibold text-[#0023BC]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Platform Receiving Accounts · PKR Billing
          </div>
          <h2 className="mt-2 text-xl font-bold tracking-tight text-[#000000]">
            Receiving Payment Accounts
          </h2>
          <p className="mt-1 text-xs text-[#64748B]">
            Configure the Bank Transfer / IBAN, JazzCash, and EasyPaisa accounts shown to
            School Principals during subscription checkout.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <span className="rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] px-3 py-1.5 text-xs font-semibold tabular-nums text-[#000000]">
            {enabledCount} / 3 Methods Enabled
          </span>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4D8E8] bg-white px-3.5 py-2 text-xs font-semibold text-[#000000] transition hover:bg-[#F4F6FC]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#64748B]" />
            Reset to Defaults
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#B8F00F] px-4 py-2 text-xs font-bold text-[#000000] shadow-sm transition hover:bg-[#A6DB09]"
          >
            <Save className="h-3.5 w-3.5" />
            Save Payment Accounts
          </button>
        </div>
      </div>

      {/* Feedback Banners */}
      {generalError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{generalError}</span>
        </div>
      )}

      {savedNotice && !isDirty && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Bank Transfer / IBAN Card */}
      <section
        className={`rounded-2xl border bg-white p-6 transition ${
          draft.bank.isEnabled ? 'border-[#D4D8E8]' : 'border-[#D4D8E8] bg-slate-50/70 opacity-85'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4D8E8] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#0023BC]">
              <Landmark className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#000000]">
                Bank Transfer / IBAN
              </h3>
              <p className="text-xs text-[#64748B]">
                Direct PKR bank deposit or Raast / IBFT transfer details.
              </p>
            </div>
          </div>

          <VisibilityToggle
            enabled={draft.bank.isEnabled}
            label="Bank Transfer"
            onToggle={() => handleBankChange('isEnabled', !draft.bank.isEnabled)}
          />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FieldInput
            label="Bank Name *"
            value={draft.bank.bankName}
            disabled={!draft.bank.isEnabled}
            error={fieldErrors['bank.bankName']}
            placeholder="e.g. Meezan Bank Limited"
            onChange={(val) => handleBankChange('bankName', val)}
          />
          <FieldInput
            label="Account Title *"
            value={draft.bank.accountTitle}
            disabled={!draft.bank.isEnabled}
            error={fieldErrors['bank.accountTitle']}
            placeholder="e.g. Identity Technologies"
            onChange={(val) => handleBankChange('accountTitle', val)}
          />
          <FieldInput
            label="Account Number *"
            value={draft.bank.accountNumber}
            disabled={!draft.bank.isEnabled}
            error={fieldErrors['bank.accountNumber']}
            mono
            placeholder="e.g. 0109-0104827391"
            onChange={(val) => handleBankChange('accountNumber', val)}
          />
          <FieldInput
            label="IBAN *"
            value={draft.bank.iban}
            disabled={!draft.bank.isEnabled}
            error={fieldErrors['bank.iban']}
            mono
            uppercase
            placeholder="e.g. PK36MEZN0001090104827391"
            onChange={(val) => handleBankChange('iban', val)}
          />
          <div className="sm:col-span-2 lg:col-span-2">
            <FieldInput
              label="Branch Name / City *"
              value={draft.bank.branch}
              disabled={!draft.bank.isEnabled}
              error={fieldErrors['bank.branch']}
              placeholder="e.g. Clifton Block 4 Branch, Karachi"
              onChange={(val) => handleBankChange('branch', val)}
            />
          </div>
        </div>
      </section>

      {/* Mobile Wallets Row: JazzCash & EasyPaisa */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* JazzCash Card */}
        <section
          className={`rounded-2xl border bg-white p-6 transition ${
            draft.jazzCash.isEnabled
              ? 'border-[#D4D8E8]'
              : 'border-[#D4D8E8] bg-slate-50/70 opacity-85'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4D8E8] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                <Smartphone className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#000000]">JazzCash</h3>
                <p className="text-xs text-[#64748B]">
                  Mobile wallet account for PKR transfers.
                </p>
              </div>
            </div>

            <VisibilityToggle
              enabled={draft.jazzCash.isEnabled}
              label="JazzCash"
              onToggle={() =>
                handleWalletChange('jazzCash', 'isEnabled', !draft.jazzCash.isEnabled)
              }
            />
          </div>

          <div className="mt-5 space-y-4">
            <FieldInput
              label="Account Title *"
              value={draft.jazzCash.accountTitle}
              disabled={!draft.jazzCash.isEnabled}
              error={fieldErrors['jazzCash.accountTitle']}
              placeholder="e.g. Identity Platform Billing"
              onChange={(val) => handleWalletChange('jazzCash', 'accountTitle', val)}
            />
            <FieldInput
              label="Mobile Number *"
              value={draft.jazzCash.mobileNumber}
              disabled={!draft.jazzCash.isEnabled}
              error={fieldErrors['jazzCash.mobileNumber']}
              mono
              placeholder="e.g. 0301-8249102"
              onChange={(val) => handleWalletChange('jazzCash', 'mobileNumber', val)}
            />
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#000000]">
                Instructions (Optional)
              </label>
              <textarea
                rows={2}
                disabled={!draft.jazzCash.isEnabled}
                value={draft.jazzCash.instructions ?? ''}
                onChange={(e) =>
                  handleWalletChange('jazzCash', 'instructions', e.target.value)
                }
                placeholder="Instructions shown to Principals selecting JazzCash..."
                className="w-full rounded-xl border border-[#D4D8E8] bg-white px-3.5 py-2 text-xs leading-relaxed text-[#000000] outline-none transition focus:border-[#0023BC] focus:ring-2 focus:ring-[#0023BC]/15 disabled:bg-slate-100 disabled:text-slate-400"
              />
            </div>
          </div>
        </section>

        {/* EasyPaisa Card */}
        <section
          className={`rounded-2xl border bg-white p-6 transition ${
            draft.easyPaisa.isEnabled
              ? 'border-[#D4D8E8]'
              : 'border-[#D4D8E8] bg-slate-50/70 opacity-85'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4D8E8] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Wallet className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#000000]">EasyPaisa</h3>
                <p className="text-xs text-[#64748B]">
                  Mobile wallet account for PKR transfers.
                </p>
              </div>
            </div>

            <VisibilityToggle
              enabled={draft.easyPaisa.isEnabled}
              label="EasyPaisa"
              onToggle={() =>
                handleWalletChange('easyPaisa', 'isEnabled', !draft.easyPaisa.isEnabled)
              }
            />
          </div>

          <div className="mt-5 space-y-4">
            <FieldInput
              label="Account Title *"
              value={draft.easyPaisa.accountTitle}
              disabled={!draft.easyPaisa.isEnabled}
              error={fieldErrors['easyPaisa.accountTitle']}
              placeholder="e.g. Identity Platform Billing"
              onChange={(val) => handleWalletChange('easyPaisa', 'accountTitle', val)}
            />
            <FieldInput
              label="Mobile Number *"
              value={draft.easyPaisa.mobileNumber}
              disabled={!draft.easyPaisa.isEnabled}
              error={fieldErrors['easyPaisa.mobileNumber']}
              mono
              placeholder="e.g. 0345-8249102"
              onChange={(val) => handleWalletChange('easyPaisa', 'mobileNumber', val)}
            />
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#000000]">
                Instructions (Optional)
              </label>
              <textarea
                rows={2}
                disabled={!draft.easyPaisa.isEnabled}
                value={draft.easyPaisa.instructions ?? ''}
                onChange={(e) =>
                  handleWalletChange('easyPaisa', 'instructions', e.target.value)
                }
                placeholder="Instructions shown to Principals selecting EasyPaisa..."
                className="w-full rounded-xl border border-[#D4D8E8] bg-white px-3.5 py-2 text-xs leading-relaxed text-[#000000] outline-none transition focus:border-[#0023BC] focus:ring-2 focus:ring-[#0023BC]/15 disabled:bg-slate-100 disabled:text-slate-400"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Footer Save Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4D8E8] bg-[#F4F6FC] px-5 py-3.5">
        <p className="text-xs text-[#64748B]">
          {isDirty
            ? 'Unsaved changes detected. Click Save Payment Accounts to apply.'
            : 'Saved receiving details persist under platform billing storage.'}
        </p>
        <div className="flex items-center gap-2.5">
          {isDirty && (
            <button
              type="button"
              onClick={() => {
                setDraft(platformPaymentAccounts);
                setFieldErrors({});
                setGeneralError(null);
              }}
              className="rounded-xl border border-[#D4D8E8] bg-white px-3.5 py-2 text-xs font-semibold text-[#000000] transition hover:bg-slate-50"
            >
              Discard Changes
            </button>
          )}
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0023BC] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#001B91]"
          >
            <Save className="h-3.5 w-3.5" />
            Save Payment Accounts
          </button>
        </div>
      </div>
    </form>
  );
}

interface VisibilityToggleProps {
  enabled: boolean;
  label: string;
  onToggle: () => void;
}

function VisibilityToggle({ enabled, label, onToggle }: VisibilityToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={enabled}
      aria-label={`${enabled ? 'Hide' : 'Enable'} ${label}`}
      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
        enabled
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
          : 'border-[#D4D8E8] bg-white text-[#64748B] hover:bg-slate-100 hover:text-[#000000]'
      }`}
    >
      {enabled ? (
        <>
          <Eye className="h-3.5 w-3.5" />
          Enabled
        </>
      ) : (
        <>
          <EyeOff className="h-3.5 w-3.5" />
          Hidden
        </>
      )}
    </button>
  );
}

interface FieldInputProps {
  label: string;
  value: string;
  disabled?: boolean;
  error?: string;
  placeholder?: string;
  mono?: boolean;
  uppercase?: boolean;
  onChange: (value: string) => void;
}

function FieldInput({
  label,
  value,
  disabled = false,
  error,
  placeholder,
  mono = false,
  uppercase = false,
  onChange,
}: FieldInputProps) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-[#000000]">{label}</label>
      <input
        type="text"
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full rounded-xl border bg-white px-3.5 py-2 text-sm text-[#000000] outline-none transition focus:ring-2 disabled:bg-slate-100 disabled:text-slate-400 ${
          mono ? 'font-mono' : ''
        } ${uppercase ? 'uppercase' : ''} ${
          error
            ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15'
            : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/15'
        }`}
      />
      {error && <p className="mt-1 text-[11px] font-medium text-rose-600">{error}</p>}
    </div>
  );
}
