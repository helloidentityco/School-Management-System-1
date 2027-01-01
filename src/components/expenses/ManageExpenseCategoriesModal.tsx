import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Pencil,
  Plus,
  Tags,
  Trash2,
  X,
} from 'lucide-react';
import {
  CashLedgerCategoryActionResult,
  CashLedgerCategoryItem,
  CashLedgerEntry,
  CashLedgerEntryType,
} from '../../lib/types';

interface ManageExpenseCategoriesModalProps {
  open: boolean;
  onClose: () => void;
  schoolName: string;
  categories: CashLedgerCategoryItem[];
  ledgerEntries: CashLedgerEntry[];
  onAddCategory: (name: string, type: CashLedgerEntryType) => CashLedgerCategoryActionResult;
  onRenameCategory: (
    oldName: string,
    newName: string,
    newType?: CashLedgerEntryType
  ) => CashLedgerCategoryActionResult;
  onDeleteCategory: (name: string) => CashLedgerCategoryActionResult;
  onCategoryRenamed?: (oldName: string, newName: string) => void;
  onCategoryDeleted?: (deletedName: string) => void;
}

export function ManageExpenseCategoriesModal({
  open,
  onClose,
  schoolName,
  categories,
  ledgerEntries,
  onAddCategory,
  onRenameCategory,
  onDeleteCategory,
  onCategoryRenamed,
  onCategoryDeleted,
}: ManageExpenseCategoriesModalProps) {
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<CashLedgerEntryType>('EXPENSE');
  const [addError, setAddError] = useState<string | null>(null);

  const [editingName, setEditingName] = useState<string | null>(null);
  const [editDraftName, setEditDraftName] = useState('');
  const [editDraftType, setEditDraftType] = useState<CashLedgerEntryType>('EXPENSE');
  const [editError, setEditError] = useState<string | null>(null);

  const [confirmDeleteName, setConfirmDeleteName] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setNewName('');
    setNewType('EXPENSE');
    setAddError(null);
    setEditingName(null);
    setEditDraftName('');
    setEditError(null);
    setConfirmDeleteName(null);
    setDeleteError(null);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  const usageCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of ledgerEntries) {
      const key = entry.category.trim().toLowerCase();
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [ledgerEntries]);

  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'EXPENSE'),
    [categories]
  );
  const cashInCategories = useMemo(
    () => categories.filter((c) => c.type === 'CASH_IN'),
    [categories]
  );

  if (!open) return null;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    const result = onAddCategory(newName, newType);
    if (!result.ok) {
      setAddError(result.error || 'Could not add category.');
      return;
    }
    setNewName('');
  };

  const beginEdit = (item: CashLedgerCategoryItem) => {
    setConfirmDeleteName(null);
    setDeleteError(null);
    setEditError(null);
    setEditingName(item.name);
    setEditDraftName(item.name);
    setEditDraftType(item.type);
  };

  const saveEdit = (oldName: string) => {
    setEditError(null);
    const result = onRenameCategory(oldName, editDraftName, editDraftType);
    if (!result.ok) {
      setEditError(result.error || 'Could not update category.');
      return;
    }
    if (result.oldName && result.category && result.oldName !== result.category.name) {
      onCategoryRenamed?.(result.oldName, result.category.name);
    }
    setEditingName(null);
    setEditDraftName('');
  };

  const confirmDelete = (name: string) => {
    setDeleteError(null);
    const result = onDeleteCategory(name);
    if (!result.ok) {
      setDeleteError(result.error || 'Could not remove category.');
      return;
    }
    onCategoryDeleted?.(name);
    setConfirmDeleteName(null);
  };

  const renderGroup = (
    title: string,
    type: CashLedgerEntryType,
    items: CashLedgerCategoryItem[]
  ) => {
    const isCashIn = type === 'CASH_IN';
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                isCashIn
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                  : 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30'
              }`}
            >
              {isCashIn ? (
                <ArrowDownLeft className="h-3 w-3 shrink-0" />
              ) : (
                <ArrowUpRight className="h-3 w-3 shrink-0" />
              )}
              <span>{title}</span>
            </span>
            <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-[#889BC2]">
              {items.length} categor{items.length === 1 ? 'y' : 'ies'}
            </span>
          </div>
          {items.length <= 1 && (
            <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300">
              Minimum 1 required
            </span>
          )}
        </div>

        <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white dark:divide-[#4F75FF]/20 dark:border-[#4F75FF]/25 dark:bg-[#0A1438]">
          {items.map((item) => {
            const isEditing = editingName === item.name;
            const isConfirmingDelete = confirmDeleteName === item.name;
            const usage = usageCounts.get(item.name.toLowerCase()) ?? 0;
            const isOnlyOfType = items.length <= 1;

            return (
              <div key={`${item.type}-${item.name}`} className="p-3">
                {isEditing ? (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_140px]">
                      <input
                        type="text"
                        value={editDraftName}
                        onChange={(e) => {
                          setEditDraftName(e.target.value);
                          setEditError(null);
                        }}
                        aria-label={`Edit category name for ${item.name}`}
                        maxLength={48}
                        className="min-h-[38px] w-full rounded-lg border border-[#0023BC] bg-white px-3 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0023BC]/25 dark:border-[#B4F73E]/60 dark:bg-[#050C24] dark:text-[#F8FAFC]"
                        autoFocus
                      />
                      <select
                        value={editDraftType}
                        onChange={(e) => {
                          setEditDraftType(e.target.value as CashLedgerEntryType);
                          setEditError(null);
                        }}
                        aria-label={`Edit category type for ${item.name}`}
                        className="min-h-[38px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-900 focus:border-[#0023BC] focus:outline-none dark:border-[#4F75FF]/35 dark:bg-[#050C24] dark:text-[#F8FAFC]"
                      >
                        <option value="EXPENSE">Expense</option>
                        <option value="CASH_IN">Cash In</option>
                      </select>
                    </div>

                    {usage > 0 && (
                      <p className="text-[11px] text-slate-500 dark:text-[#A3B3D3]">
                        Renaming updates <strong className="tabular-nums">{usage}</strong> existing
                        ledger entr{usage === 1 ? 'y' : 'ies'} automatically.
                      </p>
                    )}

                    {editError && (
                      <p className="flex items-center gap-1.5 text-[11px] font-medium text-rose-600 dark:text-rose-300">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{editError}</span>
                      </p>
                    )}

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingName(null);
                          setEditError(null);
                        }}
                        className="identity-btn-secondary inline-flex min-h-[34px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => saveEdit(item.name)}
                        className="identity-btn-primary inline-flex min-h-[34px] items-center justify-center gap-1 rounded-lg bg-[#B4F73E] px-3 text-xs font-bold text-[#04071A] hover:brightness-95 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Save</span>
                      </button>
                    </div>
                  </div>
                ) : isConfirmingDelete ? (
                  <div className="space-y-2.5 rounded-lg border border-rose-200 bg-rose-50/80 p-3 dark:border-rose-500/35 dark:bg-rose-500/10">
                    <p className="text-xs font-semibold text-rose-800 dark:text-rose-200">
                      Remove &ldquo;{item.name}&rdquo; from active categories?
                    </p>
                    <p className="text-[11px] text-rose-700/90 dark:text-rose-300/90">
                      {usage > 0 ? (
                        <>
                          Used by <strong className="tabular-nums">{usage}</strong> existing ledger
                          entr{usage === 1 ? 'y' : 'ies'}. Historical entries and PKR balances will
                          stay completely intact.
                        </>
                      ) : (
                        'This category is currently unused and can be added back anytime.'
                      )}
                    </p>
                    {deleteError && (
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold text-rose-700 dark:text-rose-200">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{deleteError}</span>
                      </p>
                    )}
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteName(null);
                          setDeleteError(null);
                        }}
                        className="min-h-[34px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer dark:border-slate-600 dark:bg-[#050C24] dark:text-slate-200"
                      >
                        Keep
                      </button>
                      <button
                        type="button"
                        onClick={() => confirmDelete(item.name)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-rose-600 px-3 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                        {item.name}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          isCashIn
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'bg-slate-100 text-slate-700 dark:bg-[#1B2B63] dark:text-[#C7D2FE]'
                        }`}
                      >
                        {isCashIn ? 'Cash In' : 'Expense'}
                      </span>
                      <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 tabular-nums dark:bg-white/10 dark:text-[#A3B3D3]">
                        {usage > 0 ? `${usage} entr${usage === 1 ? 'y' : 'ies'}` : 'Unused'}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => beginEdit(item)}
                        aria-label={`Edit ${item.name}`}
                        title={`Edit ${item.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-[#0023BC] hover:text-[#0023BC] cursor-pointer dark:border-[#4F75FF]/30 dark:bg-[#050C24] dark:text-[#A3B3D3] dark:hover:border-[#B4F73E] dark:hover:text-[#B4F73E]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingName(null);
                          setEditError(null);
                          setDeleteError(null);
                          setConfirmDeleteName(item.name);
                        }}
                        disabled={isOnlyOfType}
                        aria-label={`Remove ${item.name}`}
                        title={
                          isOnlyOfType
                            ? `At least one ${isCashIn ? 'Cash In' : 'Expense'} category is required`
                            : `Remove ${item.name}`
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-rose-600 transition hover:border-rose-300 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer dark:border-[#4F75FF]/30 dark:bg-[#050C24] dark:text-rose-400 dark:hover:border-rose-500/50 dark:hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/75 p-2 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Manage Expense Categories"
    >
      <div className="identity-card relative flex max-h-[90vh] w-full max-w-[calc(100vw-1rem)] sm:max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-[#4F75FF]/30 dark:bg-[#050C24]">
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-5 dark:border-[#4F75FF]/25">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-[#F8FAFC]">
              <Tags className="h-4.5 w-4.5 shrink-0 text-[#0023BC] dark:text-[#B4F73E]" />
              <span>Manage Categories</span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-[#A3B3D3]">
              Customize Expense &amp; Cash-In categories for{' '}
              <strong className="text-slate-700 dark:text-[#F8FAFC]">{schoolName}</strong>.
              Renames update past ledger records automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close manage categories dialog"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 cursor-pointer dark:border-[#4F75FF]/30 dark:text-[#A3B3D3] dark:hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
          {/* Add Category Form */}
          <form
            onSubmit={handleAddSubmit}
            className="space-y-3 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF]/70 p-3.5 dark:border-[#4F75FF]/30 dark:bg-[#0A1438]"
          >
            <p className="text-xs font-bold uppercase tracking-wide text-[#0B1E5B] dark:text-[#B4F73E]">
              Add New Category
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_auto]">
              <input
                type="text"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  setAddError(null);
                }}
                placeholder="e.g., Exam Printing, Internet & Fiber, Advance Refund"
                aria-label="New category name"
                maxLength={48}
                className="min-h-[40px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20 dark:border-[#4F75FF]/35 dark:bg-[#050C24] dark:text-[#F8FAFC] dark:focus:border-[#B4F73E]"
              />
              <div className="grid grid-cols-2 rounded-xl border border-slate-300 bg-white p-0.5 dark:border-[#4F75FF]/35 dark:bg-[#050C24]">
                <button
                  type="button"
                  onClick={() => setNewType('EXPENSE')}
                  className={`min-h-[36px] rounded-lg px-3 text-xs font-bold transition cursor-pointer ${
                    newType === 'EXPENSE'
                      ? 'bg-[#0B1E5B] text-white dark:bg-[#2F5BFF]'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-[#A3B3D3] dark:hover:bg-white/10'
                  }`}
                >
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => setNewType('CASH_IN')}
                  className={`min-h-[36px] rounded-lg px-3 text-xs font-bold transition cursor-pointer ${
                    newType === 'CASH_IN'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-[#A3B3D3] dark:hover:bg-white/10'
                  }`}
                >
                  Cash In
                </button>
              </div>
            </div>

            {addError && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-300">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{addError}</span>
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                className="identity-btn-primary inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-[#B4F73E] px-4 py-2 text-xs font-bold text-[#04071A] transition hover:brightness-95 cursor-pointer"
              >
                <Plus className="h-4 w-4 shrink-0" />
                <span>Add Category</span>
              </button>
            </div>
          </form>

          {/* Grouped Editable Category Lists */}
          {renderGroup('Expense Categories', 'EXPENSE', expenseCategories)}
          {renderGroup('Cash In Categories', 'CASH_IN', cashInCategories)}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-end border-t border-slate-200 px-4 py-3 sm:px-5 dark:border-[#4F75FF]/25">
          <button
            type="button"
            onClick={onClose}
            className="identity-btn-secondary inline-flex min-h-[40px] items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
