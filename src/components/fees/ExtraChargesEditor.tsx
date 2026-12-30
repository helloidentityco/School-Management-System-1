'use client';

import { useState } from 'react';
import { FileText, Plus, Trash2 } from 'lucide-react';
import { FeeChargeItem, formatPKR, getExtraChargesTotal } from '../../lib/types';

interface ExtraChargesEditorProps {
  charges: FeeChargeItem[];
  onChange: (nextCharges: FeeChargeItem[]) => void;
  compact?: boolean;
  title?: string;
}

const PRESET_DEFS = [
  { key: 'exam', label: 'Exam Fee', defaultAmount: 1500 },
  { key: 'picnic', label: 'Picnic Fee', defaultAmount: 1000 },
] as const;

function matchesPreset(item: FeeChargeItem, label: string): boolean {
  return item.label.trim().toLowerCase() === label.toLowerCase();
}

export function ExtraChargesEditor({
  charges,
  onChange,
  compact = false,
  title = 'Optional Extra Fee Heads (Exam / Picnic / Custom Charges)',
}: ExtraChargesEditorProps) {
  const [customLabel, setCustomLabel] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [customError, setCustomError] = useState('');

  const customCharges = charges.filter(
    (item) => !PRESET_DEFS.some((p) => matchesPreset(item, p.label))
  );

  const totalExtra = getExtraChargesTotal(charges);

  const handleTogglePreset = (label: string, defaultAmount: number) => {
    const existing = charges.find((c) => matchesPreset(c, label));
    if (existing) {
      onChange(charges.filter((c) => !matchesPreset(c, label)));
    } else {
      onChange([
        ...charges,
        {
          id: `chg-${label.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
          label,
          amount: defaultAmount,
        },
      ]);
    }
  };

  const handlePresetAmountChange = (label: string, rawDigits: string) => {
    const amount = Math.max(0, Math.round(Number(rawDigits.replace(/\D/g, '')) || 0));
    onChange(
      charges.map((c) => (matchesPreset(c, label) ? { ...c, amount } : c))
    );
  };

  const handleAddCustom = () => {
    const label = customLabel.trim().replace(/\s+/g, ' ');
    const amount = Math.max(0, Math.round(Number(customAmount.replace(/\D/g, '')) || 0));
    if (!label) {
      setCustomError('Enter a charge name (e.g., Annual Day, Lab Fee, Uniform).');
      return;
    }
    if (amount <= 0) {
      setCustomError('Enter an amount greater than PKR 0.');
      return;
    }
    const existingPreset = PRESET_DEFS.find((p) => p.label.toLowerCase() === label.toLowerCase());
    if (existingPreset) {
      const hasIt = charges.some((c) => matchesPreset(c, existingPreset.label));
      if (hasIt) {
        onChange(
          charges.map((c) =>
            matchesPreset(c, existingPreset.label) ? { ...c, amount } : c
          )
        );
      } else {
        onChange([
          ...charges,
          { id: `chg-${existingPreset.key}-${Date.now()}`, label: existingPreset.label, amount },
        ]);
      }
    } else {
      onChange([
        ...charges,
        {
          id: `chg-custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          label,
          amount,
        },
      ]);
    }
    setCustomLabel('');
    setCustomAmount('');
    setCustomError('');
  };

  const handleCustomAmountChange = (id: string, rawDigits: string) => {
    const amount = Math.max(0, Math.round(Number(rawDigits.replace(/\D/g, '')) || 0));
    onChange(charges.map((c) => (c.id === id ? { ...c, amount } : c)));
  };

  const handleRemoveCharge = (id: string) => {
    onChange(charges.filter((c) => c.id !== id));
  };

  return (
    <div
      className={`rounded-xl border border-[#D4D8E8] bg-[#F4F6FC]/70 ${
        compact ? 'p-3 space-y-2.5' : 'p-4 space-y-3'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#000000]">
          <FileText className="h-3.5 w-3.5 text-[#0023BC]" />
          <span>{title}</span>
        </div>
        <div className="flex items-center gap-2">
          {charges.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onChange([]);
                setCustomLabel('');
                setCustomAmount('');
                setCustomError('');
              }}
              className="text-[11px] font-semibold text-rose-600 hover:underline whitespace-nowrap"
            >
              Clear All
            </button>
          )}
          <span className="inline-flex items-center rounded-md bg-[#EEF2FF] px-2 py-0.5 font-mono text-[11px] font-bold text-[#0023BC] tabular-nums">
            Extra Total: {formatPKR(totalExtra)}
          </span>
        </div>
      </div>

      {/* Quick Toggle Presets: Exam Fee & Picnic Fee */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {PRESET_DEFS.map((preset) => {
          const item = charges.find((c) => matchesPreset(c, preset.label));
          const active = Boolean(item);
          return (
            <div
              key={preset.key}
              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 transition-colors ${
                active
                  ? 'border-[#0023BC] bg-white ring-1 ring-[#0023BC]/15'
                  : 'border-[#D4D8E8] bg-white/75'
              }`}
            >
              <label className="flex items-center gap-2 text-xs font-semibold text-[#000000] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() => handleTogglePreset(preset.label, preset.defaultAmount)}
                  className="h-4 w-4 rounded border-slate-300 accent-[#0023BC]"
                />
                <span>{preset.label}</span>
              </label>

              {active && item ? (
                <div className="flex items-center gap-1">
                  <span className="text-[10px] font-bold text-slate-500">PKR</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    aria-label={`${preset.label} amount in PKR`}
                    value={item.amount > 0 ? String(item.amount) : ''}
                    onWheel={(e) => e.currentTarget.blur()}
                    onChange={(e) => handlePresetAmountChange(preset.label, e.target.value)}
                    placeholder="0"
                    className="no-spinner h-7 w-24 rounded-md border border-[#C7D2FE] bg-[#F4F6FC] px-2 text-right font-mono text-xs font-bold text-[#000000] tabular-nums focus:border-[#0023BC] focus:bg-white focus:outline-none"
                  />
                </div>
              ) : (
                <span className="text-[11px] font-medium text-slate-400">Off</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Existing Custom Charges List */}
      {customCharges.length > 0 && (
        <div className="space-y-1.5">
          {customCharges.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-[#D4D8E8] bg-white px-3 py-1.5 text-xs"
            >
              <span className="font-semibold text-[#000000] truncate">{item.label}</span>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[10px] font-bold text-slate-500">PKR</span>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  aria-label={`${item.label} amount in PKR`}
                  value={item.amount > 0 ? String(item.amount) : ''}
                  onWheel={(e) => e.currentTarget.blur()}
                  onChange={(e) => handleCustomAmountChange(item.id, e.target.value)}
                  className="no-spinner h-7 w-24 rounded-md border border-[#D4D8E8] bg-[#F4F6FC] px-2 text-right font-mono text-xs font-bold text-[#000000] tabular-nums focus:border-[#0023BC] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveCharge(item.id)}
                  aria-label={`Remove ${item.label}`}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Custom Charge Row */}
      <div className="pt-0.5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            type="text"
            value={customLabel}
            onChange={(e) => {
              setCustomLabel(e.target.value);
              setCustomError('');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddCustom();
              }
            }}
            placeholder="Custom charge (e.g., Annual Day, Lab Fee, Uniform)"
            className="h-8 flex-1 rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none"
          />
          <div className="flex items-center gap-2">
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={customAmount}
              onWheel={(e) => e.currentTarget.blur()}
              onChange={(e) => {
                setCustomAmount(e.target.value.replace(/\D/g, ''));
                setCustomError('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCustom();
                }
              }}
              placeholder="PKR"
              aria-label="Custom charge amount in PKR"
              className="no-spinner h-8 w-24 rounded-lg border border-[#D4D8E8] bg-white px-2.5 font-mono text-xs font-bold text-[#000000] tabular-nums placeholder:font-normal placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddCustom}
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#0023BC] px-3 text-[11px] font-bold text-white transition-colors hover:bg-[#001B91] whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Custom</span>
            </button>
          </div>
        </div>
        {customError && (
          <p className="mt-1 text-[11px] font-medium text-rose-600">{customError}</p>
        )}
      </div>
    </div>
  );
}
