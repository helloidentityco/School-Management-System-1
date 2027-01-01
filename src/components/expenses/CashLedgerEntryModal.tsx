import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowDownLeft, ArrowUpRight, Wallet, X } from 'lucide-react';
import {
  CashLedgerCategoryItem,
  CashLedgerEntry,
  CashLedgerEntryType,
  CreateCashLedgerEntryInput,
  LOW_CASH_THRESHOLD_PKR,
  formatPKR,
  getDefaultCashLedgerCategories,
} from '../../lib/types';
import { getKarachiTodayIsoDate } from '../../lib/payroll-utils';

interface CashLedgerEntryModalProps {
  open: boolean;
  onClose: () => void;
  mode: 'create' | 'edit';
  initialType?: CashLedgerEntryType;
  editingEntry?: CashLedgerEntry | null;
  currentBalancePkr: number;
  categories?: CashLedgerCategoryItem[];
  onOpenManageCategories?: () => void;
  suppressEscape?: boolean;
  onSubmit: (
    payload: CreateCashLedgerEntryInput,
    editingId?: string
  ) => { ok: boolean; error?: string };
}

export function CashLedgerEntryModal({
  open,
  onClose,
  mode,
  initialType = 'EXPENSE',
  editingEntry,
  currentBalancePkr,
  categories: configuredCategories,
  onOpenManageCategories,
  suppressEscape = false,
  onSubmit,
}: CashLedgerEntryModalProps) {
  const allCategories = useMemo(
    () =>
      configuredCategories && configuredCategories.length > 0
        ? configuredCategories
        : getDefaultCashLedgerCategories(),
    [configuredCategories]
  );

  const getCategoryNamesForType = (targetType: CashLedgerEntryType): string[] => {
    const matching = allCategories
      .filter((c) => c.type === targetType)
      .map((c) => c.name);
    if (matching.length > 0) return matching;
    return targetType === 'CASH_IN' ? ['Cash in Hand'] : ['Misc'];
  };

  const [type, setType] = useState<CashLedgerEntryType>(initialType);
  const [date, setDate] = useState<string>(getKarachiTodayIsoDate());
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>(
    () => getCategoryNamesForType(initialType)[0]
  );
  const [amountInput, setAmountInput] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (mode === 'edit' && editingEntry) {
      setType(editingEntry.type);
      setDate(editingEntry.date);
      setDescription(editingEntry.description);
      setCategory(editingEntry.category);
      setAmountInput(String(editingEntry.amountPkr));
      setNote(editingEntry.note ?? '');
    } else {
      setType(initialType);
      setDate(getKarachiTodayIsoDate());
      setDescription('');
      setCategory(getCategoryNamesForType(initialType)[0]);
      setAmountInput('');
      setNote('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mode, initialType, editingEntry]);

  useEffect(() => {
    if (!open || suppressEscape) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, suppressEscape, onClose]);

  const availableCategories = useMemo(() => {
    const list = allCategories.filter((c) => c.type === type).map((c) => c.name);
    const base = list.length > 0 ? [...list] : [type === 'CASH_IN' ? 'Cash in Hand' : 'Misc'];
    // Preserve historical category when editing a record whose category was removed from active options
    if (
      mode === 'edit' &&
      editingEntry &&
      editingEntry.type === type &&
      editingEntry.category &&
      !base.some((name) => name.toLowerCase() === editingEntry.category.toLowerCase())
    ) {
      base.push(editingEntry.category);
    }
    return base;
  }, [allCategories, type, mode, editingEntry]);

  // Keep selected category valid if categories are renamed/removed while this modal stays open
  useEffect(() => {
    if (!open) return;
    if (
      availableCategories.length > 0 &&
      !availableCategories.some((name) => name.toLowerCase() === category.toLowerCase())
    ) {
      setCategory(availableCategories[0]);
    }
  }, [open, availableCategories, category]);

  const handleTypeChange = (nextType: CashLedgerEntryType) => {
    setType(nextType);
    const nextCats = allCategories
      .filter((c) => c.type === nextType)
      .map((c) => c.name);
    if (
      mode === 'edit' &&
      editingEntry &&
      editingEntry.type === nextType &&
      editingEntry.category &&
      !nextCats.some((n) => n.toLowerCase() === editingEntry.category.toLowerCase())
    ) {
      nextCats.push(editingEntry.category);
    }
    const fallback = nextType === 'CASH_IN' ? 'Cash in Hand' : 'Misc';
    if (!nextCats.some((n) => n.toLowerCase() === category.toLowerCase())) {
      setCategory(nextCats[0] ?? fallback);
    }
    setError(null);
  };

  const parsedAmount = useMemo(() => {
    const n = Number(amountInput);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.round(n);
  }, [amountInput]);

  const projectedBalancePkr = useMemo(() => {
    let base = currentBalancePkr;
    if (mode === 'edit' && editingEntry) {
      const oldEffect =
        editingEntry.type === 'CASH_IN'
          ? editingEntry.amountPkr
          : -editingEntry.amountPkr;
      base -= oldEffect;
    }
    const newEffect = type === 'CASH_IN' ? parsedAmount : -parsedAmount;
    return base + newEffect;
  }, [currentBalancePkr, mode, editingEntry, type, parsedAmount]);

  if (!open) return null;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedDesc = description.trim();
    if (!trimmedDesc) {
      setError('Please enter a short description for this entry.');
      return;
    }
    const numericAmount = Math.round(Number(amountInput));
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid positive amount in PKR.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setError('Please select a valid date.');
      return;
    }

    const result = onSubmit(
      {
        date,
        type,
        description: trimmedDesc,
        category: category || availableCategories[0],
        amountPkr: numericAmount,
        note: note.trim() || undefined,
      },
      mode === 'edit' && editingEntry ? editingEntry.id : undefined
    );

    if (!result.ok) {
      setError(result.error || 'Could not save ledger entry.');
      return;
    }
    onClose();
  };

  const isLowProjected =
    projectedBalancePkr >= 0 && projectedBalancePkr <= LOW_CASH_THRESHOLD_PKR;
  const isDeficitProjected = projectedBalancePkr < 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/75 p-2 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'edit' ? 'Edit Ledger Entry' : 'Add Cash Ledger Entry'}
    >
      <div className="identity-card relative w-full max-w-[calc(100vw-1rem)] sm:max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-5">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Wallet className="h-4.5 w-4.5 shrink-0 text-[#0023BC]" />
              <span>
                {mode === 'edit'
                  ? 'Edit Petty Cash Entry'
                  : type === 'CASH_IN'
                  ? 'Add Cash in Hand'
                  : 'Record Daily Expense'}
              </span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              All amounts are recorded in PKR with exact running balance recalculation.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close entry dialog"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-4 p-4 sm:p-5">
          {/* Entry Type Toggle */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Entry Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleTypeChange('CASH_IN')}
                className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                  type === 'CASH_IN'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <ArrowDownLeft className="h-4 w-4 shrink-0" />
                <span>Cash in Hand (+)</span>
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('EXPENSE')}
                className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                  type === 'EXPENSE'
                    ? 'border-rose-500 bg-rose-50 text-rose-700 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <ArrowUpRight className="h-4 w-4 shrink-0" />
                <span>Expense (-)</span>
              </button>
            </div>
          </div>

          {/* Date + Category */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="cash-ledger-date"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Date (PKT)
              </label>
              <input
                id="cash-ledger-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 tabular-nums focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              />
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <label
                  htmlFor="cash-ledger-category"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Category
                </label>
                {onOpenManageCategories && (
                  <button
                    type="button"
                    onClick={onOpenManageCategories}
                    className="text-[11px] font-semibold text-[#0023BC] underline-offset-2 transition hover:underline cursor-pointer dark:text-[#B4F73E]"
                  >
                    Manage
                  </button>
                )}
              </div>
              <select
                id="cash-ledger-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              >
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="cash-ledger-description"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Description <span className="text-rose-500">*</span>
            </label>
            <input
              id="cash-ledger-description"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                type === 'CASH_IN'
                  ? 'e.g., Hard Cash in Hand (Monthly Petty Cash)'
                  : 'e.g., Whiteboard markers & printer paper'
              }
              required
              maxLength={120}
              className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
            />
          </div>

          {/* Amount */}
          <div>
            <label
              htmlFor="cash-ledger-amount"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Amount (PKR) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                PKR
              </span>
              <input
                id="cash-ledger-amount"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder="0"
                required
                className="no-spinner min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pl-12 pr-3 text-base font-bold text-slate-900 tabular-nums focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              />
            </div>
          </div>

          {/* Optional Note / Bill Ref */}
          <div>
            <label
              htmlFor="cash-ledger-note"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Note / Bill Ref <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="cash-ledger-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Cash memo #402 or vendor name"
              maxLength={140}
              className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
            />
          </div>

          {/* Live Projected Balance Preview */}
          <div
            className={`rounded-xl border p-3.5 ${
              isDeficitProjected
                ? 'border-rose-300 bg-rose-50'
                : isLowProjected
                ? 'border-amber-300 bg-amber-50'
                : 'border-[#C7D2FE] bg-[#EEF2FF]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-600">
                  Projected New Cash in Hand
                </p>
                <p className="text-[11px] text-slate-500">
                  Current Balance: <span className="font-semibold tabular-nums">{formatPKR(currentBalancePkr)}</span>
                </p>
              </div>
              <div className="text-right">
                <p
                  className={`text-lg font-bold tabular-nums ${
                    isDeficitProjected
                      ? 'text-rose-700'
                      : isLowProjected
                      ? 'text-amber-700'
                      : 'text-[#0023BC]'
                  }`}
                >
                  {formatPKR(projectedBalancePkr)}
                </p>
                {(isDeficitProjected || isLowProjected) && (
                  <p
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                      isDeficitProjected ? 'text-rose-700' : 'text-amber-700'
                    }`}
                  >
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>{isDeficitProjected ? 'Deficit Warning' : 'Low Cash Warning'}</span>
                  </p>
                )}
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {/* Footer Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="identity-btn-secondary inline-flex min-h-[42px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="identity-btn-primary inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#B4F73E] px-5 py-2 text-xs font-bold text-[#04071A] transition hover:brightness-95 cursor-pointer"
            >
              <span>
                {mode === 'edit'
                  ? 'Save Changes'
                  : type === 'CASH_IN'
                  ? 'Add Cash in Hand'
                  : 'Save Expense'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
