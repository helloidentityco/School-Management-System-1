import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  Download,
  FileSpreadsheet,
  FileText,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Tags,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import {
  CashLedgerComputedRow,
  CashLedgerEntry,
  CashLedgerEntryType,
  CreateCashLedgerEntryInput,
  LOW_CASH_THRESHOLD_PKR,
  computeCashLedgerStatement,
  formatIsoDateReadable,
  formatPKR,
} from '../lib/types';
import { getKarachiTodayIsoDate } from '../lib/payroll-utils';
import { CashLedgerEntryModal } from '../components/expenses/CashLedgerEntryModal';
import { ExpenseStatementModal } from '../components/expenses/ExpenseStatementModal';
import { ManageExpenseCategoriesModal } from '../components/expenses/ManageExpenseCategoriesModal';
import { downloadDailyExpensesPdf } from '../utils/daily-expenses-pdf';
import { downloadDailyExpensesCsv } from '../utils/daily-expenses-csv';
import { AssociateAccessScreen } from '../components/dashboard/AssociateAccessScreen';

type DatePreset = 'ALL' | 'THIS_MONTH' | 'TODAY' | 'CUSTOM';

export function DailyExpensesPage() {
  const {
    activeRole,
    currentUser,
    activeSchool,
    parentSchool,
    activeCashLedgerEntries,
    activeExpenseCategories,
    canAccessExpenses,
    addCashLedgerEntry,
    updateCashLedgerEntry,
    deleteCashLedgerEntry,
    addExpenseCategory,
    renameExpenseCategory,
    deleteExpenseCategory,
    showToast,
  } = useTenant();

  const todayIso = getKarachiTodayIsoDate();
  const monthStartIso = `${todayIso.slice(0, 7)}-01`;

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | CashLedgerEntryType>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [preset, setPreset] = useState<DatePreset>('ALL');

  // Modals
  const [entryModalOpen, setEntryModalOpen] = useState(false);
  const [entryModalMode, setEntryModalMode] = useState<'create' | 'edit'>('create');
  const [entryModalType, setEntryModalType] = useState<CashLedgerEntryType>('EXPENSE');
  const [editingEntry, setEditingEntry] = useState<CashLedgerEntry | null>(null);
  const [statementOpen, setStatementOpen] = useState(false);
  const [manageCategoriesOpen, setManageCategoriesOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CashLedgerComputedRow | null>(null);

  const filterCategoryOptions = useMemo(() => {
    const seen = new Set<string>();
    const options: string[] = [];
    const addUnique = (raw: string) => {
      const trimmed = raw.trim();
      if (!trimmed) return;
      const key = trimmed.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      options.push(trimmed);
    };
    for (const cat of activeExpenseCategories) {
      addUnique(cat.name);
    }
    for (const entry of activeCashLedgerEntries) {
      addUnique(entry.category);
    }
    return options;
  }, [activeExpenseCategories, activeCashLedgerEntries]);

  const summary = useMemo(
    () =>
      computeCashLedgerStatement(activeCashLedgerEntries, {
        fromDate,
        toDate,
        type: typeFilter,
        category: categoryFilter,
        search,
      }),
    [activeCashLedgerEntries, fromDate, toDate, typeFilter, categoryFilter, search]
  );

  // Strict RBAC guard
  if (!canAccessExpenses) {
    if (activeRole === 'SCHOOL_ASSOCIATE_ADMIN') {
      return (
        <AssociateAccessScreen
          mode="ACCESS_DENIED"
          scope="CAMPUS"
          blockedPath="/dashboard/expenses"
        />
      );
    }
    return (
      <AssociateAccessScreen
        mode="ACCESS_DENIED"
        scope="PLATFORM"
        blockedPath="/dashboard/expenses"
      />
    );
  }

  const applyPreset = (next: DatePreset) => {
    setPreset(next);
    if (next === 'ALL') {
      setFromDate('');
      setToDate('');
    } else if (next === 'TODAY') {
      setFromDate(todayIso);
      setToDate(todayIso);
    } else if (next === 'THIS_MONTH') {
      setFromDate(monthStartIso);
      setToDate(todayIso);
    }
  };

  const resetAllFilters = () => {
    setSearch('');
    setTypeFilter('ALL');
    setCategoryFilter('ALL');
    setFromDate('');
    setToDate('');
    setPreset('ALL');
  };

  const hasAnyFilter =
    search.trim().length > 0 ||
    typeFilter !== 'ALL' ||
    categoryFilter !== 'ALL' ||
    fromDate.length > 0 ||
    toDate.length > 0;

  const filterPeriodLabel = (() => {
    if (!fromDate && !toDate) return 'All Time';
    if (fromDate && toDate && fromDate === toDate) return formatIsoDateReadable(fromDate);
    if (fromDate && toDate) {
      return `${formatIsoDateReadable(fromDate)} – ${formatIsoDateReadable(toDate)}`;
    }
    if (fromDate) return `From ${formatIsoDateReadable(fromDate)}`;
    return `Up to ${formatIsoDateReadable(toDate)}`;
  })();

  const activeFilterNote = (() => {
    const parts: string[] = [];
    if (typeFilter !== 'ALL') {
      parts.push(`Type: ${typeFilter === 'CASH_IN' ? 'Cash In' : 'Expenses'}`);
    }
    if (categoryFilter !== 'ALL') {
      parts.push(`Category: ${categoryFilter}`);
    }
    if (search.trim()) {
      parts.push(`Search: "${search.trim()}"`);
    }
    return parts.length > 0 ? parts.join(' · ') : undefined;
  })();

  const openCreateModal = (type: CashLedgerEntryType) => {
    setEntryModalMode('create');
    setEntryModalType(type);
    setEditingEntry(null);
    setEntryModalOpen(true);
  };

  const openEditModal = (entry: CashLedgerEntry) => {
    setEntryModalMode('edit');
    setEntryModalType(entry.type);
    setEditingEntry(entry);
    setEntryModalOpen(true);
  };

  const handleModalSubmit = (
    payload: CreateCashLedgerEntryInput,
    editingId?: string
  ) => {
    if (entryModalMode === 'edit' && editingId) {
      return updateCashLedgerEntry(editingId, payload);
    }
    return addCashLedgerEntry(payload);
  };

  const handleDownloadPdf = () => {
    const result = downloadDailyExpensesPdf({
      schoolName: activeSchool.name,
      city: activeSchool.city,
      schoolPhone: activeSchool.phone,
      isMainCampus: !activeSchool.parentSchoolId,
      parentSchoolName: parentSchool?.name ?? null,
      filterPeriodLabel,
      activeFilterNote,
      fromDate: fromDate || undefined,
      toDate: toDate || undefined,
      generatedByName: currentUser?.name || 'Campus Admin',
      summary,
    });
    showToast({
      title: 'PDF Downloaded',
      description: `${result.fileName} (${result.pageCount} page${result.pageCount === 1 ? '' : 's'})`,
      variant: 'success',
    });
  };

  const handleDownloadCsv = () => {
    const result = downloadDailyExpensesCsv(summary, {
      schoolName: activeSchool.name,
      fromDate: fromDate || undefined,
    });
    showToast({
      title: 'CSV Downloaded',
      description: `${result.fileName} (${result.rowCount} ledger row${result.rowCount === 1 ? '' : 's'})`,
      variant: 'success',
    });
  };

  const remainingBalance = summary.closingBalancePkr;
  const isDeficit = remainingBalance < 0;
  const isLowCash = remainingBalance >= 0 && remainingBalance <= LOW_CASH_THRESHOLD_PKR;

  const projectedBalanceAfterDelete = deleteTarget
    ? summary.allTimeBalancePkr -
      (deleteTarget.type === 'CASH_IN'
        ? deleteTarget.amountPkr
        : -deleteTarget.amountPkr)
    : 0;

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 rounded-md border border-[#C7D2FE] bg-[#EEF2FF] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#0023BC]">
            <Wallet className="h-3.5 w-3.5 shrink-0" />
            <span>Petty Cash Ledger · {activeSchool.name}</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px]">
            Daily Expenses &amp; Cash-in-Hand
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Record hard cash floats, daily campus expenses, exact running balances, and export official A4 statements.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openCreateModal('CASH_IN')}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 cursor-pointer"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>Add Cash in Hand</span>
          </button>
          <button
            type="button"
            data-tour-target="tour-expenses-add"
            onClick={() => openCreateModal('EXPENSE')}
            className="identity-btn-primary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#B4F73E] px-4 py-2 text-xs font-bold text-[#04071A] transition hover:brightness-95 cursor-pointer"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>Add Expense</span>
          </button>
          <button
            type="button"
            onClick={() => setStatementOpen(true)}
            className="identity-btn-secondary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
          >
            <FileText className="h-4 w-4 shrink-0" />
            <span>View Statement</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="identity-btn-secondary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span>Download PDF</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="identity-btn-secondary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4 shrink-0" />
            <span>Download CSV</span>
          </button>
        </div>
      </div>

      {/* 3 KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Total Cash Added */}
        <div className="identity-card rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Total Cash Added (Hard Cash)
              </p>
              <p className="mt-2 text-2xl font-bold text-emerald-700 tabular-nums sm:text-[26px]">
                {formatPKR(summary.totalCashInPkr)}
              </p>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <ArrowDownLeft className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {fromDate ? (
              <>
                Opening B/F:{' '}
                <span className="font-semibold text-slate-700 tabular-nums">
                  {formatPKR(summary.openingBalancePkr)}
                </span>
              </>
            ) : (
              <>
                All-time deposits:{' '}
                <span className="font-semibold text-slate-700 tabular-nums">
                  {formatPKR(summary.allTimeCashInPkr)}
                </span>
              </>
            )}
          </p>
        </div>

        {/* Total Expenses */}
        <div className="identity-card rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Total Expenses
              </p>
              <p className="mt-2 text-2xl font-bold text-rose-700 tabular-nums sm:text-[26px]">
                {formatPKR(summary.totalExpensesPkr)}
              </p>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
              <ArrowUpRight className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {summary.rows.filter((r) => r.type === 'EXPENSE').length} expense voucher
            {summary.rows.filter((r) => r.type === 'EXPENSE').length === 1 ? '' : 's'} in{' '}
            <span className="font-semibold text-slate-700">{filterPeriodLabel}</span>
          </p>
        </div>

        {/* Remaining Cash in Hand */}
        <div
          className={`identity-card rounded-2xl border p-5 ${
            isDeficit
              ? 'border-rose-300 bg-rose-50/40'
              : isLowCash
              ? 'border-amber-300 bg-amber-50/40'
              : 'border-[#C7D2FE] bg-white'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Remaining Cash in Hand
              </p>
              <p
                className={`mt-2 text-2xl font-bold tabular-nums sm:text-[26px] ${
                  isDeficit
                    ? 'text-rose-700'
                    : isLowCash
                    ? 'text-amber-700'
                    : 'text-[#0023BC]'
                }`}
              >
                {formatPKR(remainingBalance)}
              </p>
            </div>
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                isDeficit
                  ? 'bg-rose-100 text-rose-700'
                  : isLowCash
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-[#EEF2FF] text-[#0023BC]'
              }`}
            >
              <Wallet className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {isDeficit ? (
              <span className="inline-flex items-center gap-1 rounded-md border border-rose-300 bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-800">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span>Cash Deficit — Top-Up Needed</span>
              </span>
            ) : isLowCash ? (
              <span className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span>Low Cash Warning (≤ {formatPKR(LOW_CASH_THRESHOLD_PKR)})</span>
              </span>
            ) : (
              <p className="text-xs text-slate-500">
                Healthy petty cash balance · Live running ledger
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="identity-card space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Calendar className="mr-1 h-4 w-4 text-slate-400" />
            {(
              [
                { key: 'ALL', label: 'All Time' },
                { key: 'THIS_MONTH', label: 'This Month' },
                { key: 'TODAY', label: 'Today' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.key}
                type="button"
                onClick={() => applyPreset(btn.key)}
                className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                  preset === btn.key
                    ? 'bg-[#0B1E5B] text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {hasAnyFilter && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.9fr)_minmax(0,1.95fr)_minmax(0,0.9fr)_minmax(0,0.9fr)]">
          {/* Search */}
          <div className="relative sm:col-span-2 xl:col-span-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search description, ref..."
              aria-label="Search ledger entries"
              className="min-h-[40px] w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-xs text-slate-900 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
            />
          </div>

          {/* Entry Type */}
          <select
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as 'ALL' | CashLedgerEntryType)
            }
            aria-label="Filter by entry type"
            className="min-h-[40px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
          >
            <option value="ALL">All Entry Types</option>
            <option value="CASH_IN">Cash In Only</option>
            <option value="EXPENSE">Expenses Only</option>
          </select>

          {/* Category + Manage Categories Button */}
          <div className="flex min-w-0 items-center gap-2 sm:col-span-2 xl:col-span-1">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="min-h-[40px] min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
            >
              <option value="ALL">All Categories</option>
              {filterCategoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setManageCategoriesOpen(true)}
              className="identity-btn-secondary inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
            >
              <Tags className="h-3.5 w-3.5 shrink-0 text-[#0023BC] dark:text-[#B4F73E]" />
              <span>Manage Categories</span>
            </button>
          </div>

          {/* From Date */}
          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setPreset('CUSTOM');
            }}
            aria-label="From date"
            className="min-h-[40px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs text-slate-900 tabular-nums focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
          />

          {/* To Date */}
          <input
            type="date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setPreset('CUSTOM');
            }}
            aria-label="To date"
            className="min-h-[40px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs text-slate-900 tabular-nums focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
          />
        </div>
      </div>

      {/* Desktop Ledger Table */}
      <div className="identity-card hidden overflow-hidden rounded-2xl border border-slate-200 bg-white md:block">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Chronological Cash-in-Hand Ledger
            </h2>
            <p className="text-xs text-slate-500">
              Showing {summary.rows.length} entr{summary.rows.length === 1 ? 'y' : 'ies'} ·{' '}
              {filterPeriodLabel}
              {activeFilterNote ? ` · ${activeFilterNote}` : ''}
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            Live Campus Balance:{' '}
            <strong
              className={
                summary.allTimeBalancePkr < 0 ? 'text-rose-700' : 'text-[#0023BC]'
              }
            >
              {formatPKR(summary.allTimeBalancePkr)}
            </strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="bg-[#F4F6FC] text-[11px] font-bold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-3 py-3">Type</th>
                <th className="px-3 py-3">Description &amp; Category</th>
                <th className="px-3 py-3 text-right">Cash In (PKR)</th>
                <th className="px-3 py-3 text-right">Expense (PKR)</th>
                <th className="px-3 py-3 text-right">Running Balance (PKR)</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {fromDate && (
                <tr className="bg-slate-50 font-semibold text-slate-700">
                  <td className="px-4 py-3 whitespace-nowrap tabular-nums">
                    {formatIsoDateReadable(fromDate)}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className="inline-flex rounded-md bg-slate-200 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                      B/F
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    Opening / Brought Forward Balance (entries before{' '}
                    {formatIsoDateReadable(fromDate)})
                  </td>
                  <td className="px-3 py-3 text-right text-slate-400">—</td>
                  <td className="px-3 py-3 text-right text-slate-400">—</td>
                  <td
                    className={`px-3 py-3 text-right font-bold whitespace-nowrap tabular-nums ${
                      summary.openingBalancePkr < 0 ? 'text-rose-700' : 'text-slate-900'
                    }`}
                  >
                    {formatPKR(summary.openingBalancePkr)}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-400">—</td>
                </tr>
              )}

              {summary.rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center">
                    <div className="mx-auto max-w-sm space-y-2">
                      <Wallet className="mx-auto h-8 w-8 text-slate-300" />
                      <p className="text-sm font-semibold text-slate-700">
                        No ledger entries found
                      </p>
                      <p className="text-xs text-slate-500">
                        {hasAnyFilter
                          ? 'Try adjusting or clearing your filters to view other entries.'
                          : 'Start by recording Hard Cash in Hand or your first daily campus expense.'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                summary.rows.map((row) => (
                  <tr key={row.id} className="transition hover:bg-slate-50/70">
                    <td className="px-4 py-3 whitespace-nowrap text-slate-700 tabular-nums">
                      {formatIsoDateReadable(row.date)}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      {row.type === 'CASH_IN' ? (
                        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          <ArrowDownLeft className="h-3 w-3 shrink-0" />
                          <span>Cash In</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                          <ArrowUpRight className="h-3 w-3 shrink-0" />
                          <span>Expense</span>
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-semibold text-slate-900">{row.description}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-slate-500">
                        <span>{row.category}</span>
                        {row.note && <span>· Ref: {row.note}</span>}
                        <span>· By {row.recordedByName}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right font-semibold text-emerald-700 whitespace-nowrap tabular-nums">
                      {row.type === 'CASH_IN' ? formatPKR(row.amountPkr) : '—'}
                    </td>
                    <td className="px-3 py-3 text-right font-semibold text-rose-700 whitespace-nowrap tabular-nums">
                      {row.type === 'EXPENSE' ? formatPKR(row.amountPkr) : '—'}
                    </td>
                    <td
                      className={`px-3 py-3 text-right font-bold whitespace-nowrap tabular-nums ${
                        row.runningBalancePkr < 0 ? 'text-rose-700' : 'text-slate-900'
                      }`}
                    >
                      {formatPKR(row.runningBalancePkr)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(row)}
                          aria-label={`Edit ${row.description}`}
                          title="Edit entry"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-[#0023BC] cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(row)}
                          aria-label={`Delete ${row.description}`}
                          title="Delete entry"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards (<768px) */}
      <div className="space-y-3 md:hidden">
        {fromDate && (
          <div className="identity-card flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-500">
                Opening Balance (B/F)
              </p>
              <p className="text-xs text-slate-600">
                Before {formatIsoDateReadable(fromDate)}
              </p>
            </div>
            <p
              className={`text-sm font-bold tabular-nums ${
                summary.openingBalancePkr < 0 ? 'text-rose-700' : 'text-slate-900'
              }`}
            >
              {formatPKR(summary.openingBalancePkr)}
            </p>
          </div>
        )}

        {summary.rows.length === 0 ? (
          <div className="identity-card rounded-2xl border border-slate-200 bg-white px-4 py-10 text-center">
            <Wallet className="mx-auto h-7 w-7 text-slate-300" />
            <p className="mt-2 text-sm font-semibold text-slate-700">
              No ledger entries found
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {hasAnyFilter
                ? 'Clear filters to view other entries.'
                : 'Tap + Add Cash in Hand or + Add Expense above.'}
            </p>
          </div>
        ) : (
          summary.rows.map((row) => (
            <div
              key={row.id}
              className="identity-card rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {row.type === 'CASH_IN' ? (
                      <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        <ArrowDownLeft className="h-3 w-3" />
                        <span>Cash In</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                        <ArrowUpRight className="h-3 w-3" />
                        <span>Expense</span>
                      </span>
                    )}
                    <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                      {formatIsoDateReadable(row.date)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-bold text-slate-900">
                    {row.description}
                  </p>
                  <p className="text-xs text-slate-500">
                    {row.category}
                    {row.note ? ` · ${row.note}` : ''}
                  </p>
                </div>
                <p
                  className={`shrink-0 text-sm font-bold tabular-nums ${
                    row.type === 'CASH_IN' ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {row.type === 'CASH_IN' ? '+' : '-'}
                  {formatPKR(row.amountPkr)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-slate-200 pt-2.5">
                <div className="text-xs text-slate-500">
                  Running Balance:{' '}
                  <span
                    className={`font-bold tabular-nums ${
                      row.runningBalancePkr < 0 ? 'text-rose-700' : 'text-slate-900'
                    }`}
                  >
                    {formatPKR(row.runningBalancePkr)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditModal(row)}
                    aria-label={`Edit ${row.description}`}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-slate-200 text-slate-600 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(row)}
                    aria-label={`Delete ${row.description}`}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-rose-200 text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Entry Modal */}
      <CashLedgerEntryModal
        open={entryModalOpen}
        onClose={() => setEntryModalOpen(false)}
        mode={entryModalMode}
        initialType={entryModalType}
        editingEntry={editingEntry}
        currentBalancePkr={summary.allTimeBalancePkr}
        categories={activeExpenseCategories}
        onOpenManageCategories={() => setManageCategoriesOpen(true)}
        suppressEscape={manageCategoriesOpen}
        onSubmit={handleModalSubmit}
      />

      {/* A4 White-Paper Statement Preview Modal */}
      <ExpenseStatementModal
        open={statementOpen}
        onClose={() => setStatementOpen(false)}
        schoolName={activeSchool.name}
        city={activeSchool.city}
        schoolPhone={activeSchool.phone}
        isMainCampus={!activeSchool.parentSchoolId}
        parentSchoolName={parentSchool?.name ?? null}
        filterPeriodLabel={filterPeriodLabel}
        activeFilterNote={activeFilterNote}
        fromDate={fromDate || undefined}
        generatedByName={currentUser?.name || 'Campus Admin'}
        summary={summary}
        onDownloadPdf={handleDownloadPdf}
        onDownloadCsv={handleDownloadCsv}
      />

      {/* Manage Custom Categories Modal */}
      <ManageExpenseCategoriesModal
        open={manageCategoriesOpen}
        onClose={() => setManageCategoriesOpen(false)}
        schoolName={activeSchool.name}
        categories={activeExpenseCategories}
        ledgerEntries={activeCashLedgerEntries}
        onAddCategory={addExpenseCategory}
        onRenameCategory={renameExpenseCategory}
        onDeleteCategory={deleteExpenseCategory}
        onCategoryRenamed={(oldName, newName) => {
          if (categoryFilter.toLowerCase() === oldName.toLowerCase()) {
            setCategoryFilter(newName);
          }
          if (editingEntry && editingEntry.category.toLowerCase() === oldName.toLowerCase()) {
            setEditingEntry({ ...editingEntry, category: newName });
          }
        }}
        onCategoryDeleted={(deletedName) => {
          const stillUsed = activeCashLedgerEntries.some(
            (entry) => entry.category.trim().toLowerCase() === deletedName.trim().toLowerCase()
          );
          if (
            categoryFilter !== 'ALL' &&
            categoryFilter.toLowerCase() === deletedName.toLowerCase() &&
            !stillUsed
          ) {
            setCategoryFilter('ALL');
          }
        }}
      />

      {/* Inline Delete Confirmation Modal (ZERO window.confirm) */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm Delete Ledger Entry"
        >
          <div className="identity-card w-full max-w-[calc(100vw-1.5rem)] sm:max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
            <div className="flex items-start justify-between gap-2 border-b border-slate-200 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                  <Trash2 className="h-4.5 w-4.5" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Delete Ledger Entry?
                  </h2>
                  <p className="text-xs text-slate-500">
                    This permanently removes the record and recalculates all running balances.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                aria-label="Cancel delete"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 p-5 text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">
                    {deleteTarget.description}
                  </span>
                  <span
                    className={`font-bold tabular-nums ${
                      deleteTarget.type === 'CASH_IN'
                        ? 'text-emerald-700'
                        : 'text-rose-700'
                    }`}
                  >
                    {formatPKR(deleteTarget.amountPkr)}
                  </span>
                </div>
                <p className="text-slate-500">
                  {formatIsoDateReadable(deleteTarget.date)} · {deleteTarget.category} ·{' '}
                  {deleteTarget.type === 'CASH_IN' ? 'Cash In' : 'Expense'}
                </p>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-3.5 py-2.5">
                <span className="font-semibold text-slate-700">
                  Balance After Deletion
                </span>
                <span
                  className={`text-sm font-bold tabular-nums ${
                    projectedBalanceAfterDelete < 0
                      ? 'text-rose-700'
                      : 'text-[#0023BC]'
                  }`}
                >
                  {formatPKR(projectedBalanceAfterDelete)}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="identity-btn-secondary min-h-[40px] rounded-xl border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700 cursor-pointer"
                >
                  Keep Entry
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteCashLedgerEntry(deleteTarget.id);
                    setDeleteTarget(null);
                  }}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 font-bold text-white transition hover:bg-rose-700 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Entry</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
