import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Download,
  Eye,
  Landmark,
  Layers,
  Plus,
  Printer,
  FileText,
  Search,
  ShieldAlert,
  Wallet,
  X,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import {
  BankAccountActiveMode,
  FeeSlip,
  FeeSlipStatus,
  calculateFeeSlipTotals,
  canViewFinancials,
  formatIsoDateReadable,
  formatNumber,
  formatPKR,
  isMainSchool,
  normalizeExtraCharges,
  resolveActiveBankAccounts,
} from '../lib/types';
import { downloadFeeSlipPdf } from '../lib/fee-slip-pdf';
import { CampusLevelBadge } from '../components/ui/BrandMark';
import { ClassSelectOptions } from '../components/ui/ClassSelectOptions';
import { GenerateFeeSlipModal } from '../components/fees/GenerateFeeSlipModal';
import { FeeSlipPreviewModal } from '../components/fees/FeeSlipPreviewModal';
import { BankAccountSettingsModal } from '../components/fees/BankAccountSettingsModal';
import { BulkFeeVoucherModal } from '../components/fees/BulkFeeVoucherModal';
import { BulkVoucherPrintModal } from '../components/fees/BulkVoucherPrintModal';
import { LateFeePolicyModal } from '../components/fees/LateFeePolicyModal';

type StatusFilter = 'ALL' | FeeSlipStatus;

export function FeeSlipsPage() {
  const { activeRole, hasPermission, hasCampusPermission } = useTenant();

  // Strict Principal / Super Admin / permitted Associate Admin financial RBAC guard
  if (!canViewFinancials(activeRole) && !hasPermission('fee_slips') && !hasCampusPermission('fees')) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-[#D4D8E8] bg-white p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] text-[#0023BC]">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="font-display text-lg font-bold text-[#000000]">
          Fee Vouchers are Restricted to Principal &amp; Super Admin
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Only Super Admins and School Principals can view, generate, print, or manage campus
          3-copy fee vouchers and bank IBAN settings.
        </p>
        <div className="mt-5 flex justify-center">
          <Link
            to="/dashboard"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white hover:bg-[#001B91]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Overview</span>
          </Link>
        </div>
      </div>
    );
  }

  return <FeeVouchersAdminContent />;
}

function FeeVouchersAdminContent() {
  const {
    activeSchool,
    parentSchool,
    activeFeeSlips,
    activeBankSettings,
    activeLateFeePolicy,
    setActiveBankIbanMode,
    showToast,
  } = useTenant();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [classFilter, setClassFilter] = useState<string>('ALL');
  const [monthFilter, setMonthFilter] = useState<string>('ALL');
  const [generateOpen, setGenerateOpen] = useState(false);
  const [bankSettingsOpen, setBankSettingsOpen] = useState(false);
  const [lateFeePolicyOpen, setLateFeePolicyOpen] = useState(false);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkPrintBatch, setBulkPrintBatch] = useState<{
    vouchers: FeeSlip[];
    label: string;
    skippedPaidCount: number;
  } | null>(null);
  const [previewSlipId, setPreviewSlipId] = useState<string | null>(null);
  const [autoPrintOnOpen, setAutoPrintOnOpen] = useState(false);

  const scopedSlips = activeFeeSlips;
  const activeBanks = useMemo(
    () => resolveActiveBankAccounts(activeBankSettings),
    [activeBankSettings]
  );

  const billingMonths = useMemo(() => {
    const set = new Set<string>();
    for (const s of scopedSlips) {
      if (s.billingMonth) set.add(s.billingMonth);
    }
    return Array.from(set);
  }, [scopedSlips]);

  const kpis = useMemo(() => {
    let totalBilled = 0;
    let totalCollected = 0;
    let totalBalance = 0;
    let paidCount = 0;
    let partialCount = 0;
    let unpaidCount = 0;

    for (const slip of scopedSlips) {
      const t = calculateFeeSlipTotals(slip);
      totalBilled += t.netPayable;
      totalCollected += t.paidAmount;
      totalBalance += t.balanceDue;
      if (slip.status === 'PAID') paidCount += 1;
      else if (slip.status === 'PARTIAL') partialCount += 1;
      else unpaidCount += 1;
    }

    return {
      totalBilled,
      totalCollected,
      totalBalance,
      paidCount,
      partialCount,
      unpaidCount,
    };
  }, [scopedSlips]);

  const filteredSlips = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedSlips.filter((slip) => {
      if (statusFilter !== 'ALL' && slip.status !== statusFilter) return false;
      if (classFilter !== 'ALL' && slip.className !== classFilter) return false;
      if (monthFilter !== 'ALL' && slip.billingMonth !== monthFilter) return false;
      if (!q) return true;
      return (
        slip.slipNumber.toLowerCase().includes(q) ||
        slip.studentName.toLowerCase().includes(q) ||
        (slip.rollNumber ?? '').toLowerCase().includes(q) ||
        slip.className.toLowerCase().includes(q) ||
        (slip.section ?? '').toLowerCase().includes(q) ||
        slip.billingMonth.toLowerCase().includes(q)
      );
    });
  }, [scopedSlips, searchQuery, statusFilter, classFilter, monthFilter]);

  const previewSlip = useMemo(
    () => scopedSlips.find((s) => s.id === previewSlipId) ?? null,
    [scopedSlips, previewSlipId]
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    statusFilter !== 'ALL' ||
    classFilter !== 'ALL' ||
    monthFilter !== 'ALL';

  const handleOpenPreview = (slip: FeeSlip, autoPrint = false) => {
    setPreviewSlipId(slip.id);
    setAutoPrintOnOpen(autoPrint);
  };

  const handleDownloadSlipPdf = useCallback(
    (slip: FeeSlip) => {
      const totals = calculateFeeSlipTotals(slip);
      const res = downloadFeeSlipPdf(slip, {
        isMain: isMainSchool(activeSchool),
        city: activeSchool.city,
        phone: activeSchool.phone,
        parentSchoolName: parentSchool?.name ?? null,
        bankSettings: activeBankSettings,
        graceDay: activeLateFeePolicy.graceDay,
        defaultLateFeeAmount: activeLateFeePolicy.defaultLateFeeAmount,
      });
      showToast({
        title: `Downloaded ${res.fileName}`,
        description: `3-Copy A4 Landscape PKR voucher for ${slip.studentName} (${formatPKR(
          totals.netPayable
        )}) saved to your device.`,
        variant: 'success',
      });
    },
    [
      activeSchool,
      parentSchool,
      activeBankSettings,
      activeLateFeePolicy.graceDay,
      activeLateFeePolicy.defaultLateFeeAmount,
      showToast,
    ]
  );

  const renderStatusBadge = (status: FeeSlipStatus) => {
    if (status === 'PAID') {
      return (
        <span className="inline-flex items-center rounded-md bg-[#B8F00F] px-2.5 py-1 text-[11px] font-bold text-[#000000] whitespace-nowrap">
          Paid
        </span>
      );
    }
    if (status === 'PARTIAL') {
      return (
        <span className="inline-flex items-center rounded-md bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 ring-1 ring-inset ring-amber-200 whitespace-nowrap">
          Partial
        </span>
      );
    }
    return (
      <span className="inline-flex items-center rounded-md bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 ring-1 ring-inset ring-rose-200 whitespace-nowrap">
        Unpaid
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-bold text-[#0023BC]">Campus Accounts &amp; Fee Billing</p>
            <CampusLevelBadge isMain={isMainSchool(activeSchool)} />
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#000000]">
            Fee Vouchers (3-Copy System)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Issue, bulk-print, and export 3-copy PKR vouchers (Bank, Student &amp; School Copy)
            for <span className="font-semibold text-[#000000]">{activeSchool.name}</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setLateFeePolicyOpen(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-white px-3.5 text-xs font-bold text-[#000000] transition-colors hover:border-[#0023BC] hover:bg-[#EEF2FF] hover:text-[#0023BC] whitespace-nowrap"
          >
            <CalendarClock className="h-4 w-4 text-[#0023BC]" />
            <span>Late Fee Policy</span>
          </button>

          <button
            type="button"
            onClick={() => setBankSettingsOpen(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-white px-3.5 text-xs font-bold text-[#000000] transition-colors hover:border-[#0023BC] hover:bg-[#EEF2FF] hover:text-[#0023BC] whitespace-nowrap"
          >
            <Landmark className="h-4 w-4 text-[#0023BC]" />
            <span>Bank &amp; IBAN Settings</span>
          </button>

          <button
            type="button"
            onClick={() => setBulkModalOpen(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#0023BC] px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#001B91] whitespace-nowrap"
          >
            <Layers className="h-4 w-4 text-[#B8F00F]" />
            <span>Bulk Class Print</span>
          </button>

          <button
            type="button"
            data-tour-target="tour-fees-generate"
            onClick={() => setGenerateOpen(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-4 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Generate Voucher</span>
          </button>
        </div>
      </div>

      {/* Dual Bank Account / IBAN Failover Quick Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0023BC] text-[#B8F00F]">
            <Landmark className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-wide text-[#0023BC]">
              ACTIVE VOUCHER BANK / IBAN FAILOVER
            </p>
            <p className="mt-0.5 text-xs font-medium text-[#000000] truncate">
              {activeBanks.length > 0
                ? activeBanks
                    .map(
                      (b) =>
                        `${b.label}: ${b.account.bankName} (${
                          b.account.iban || b.account.accountNumber
                        })`
                    )
                    .join('  ·  ')
                : 'No bank account configured yet.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <div
            role="group"
            aria-label="Active IBAN failover selector"
            className="inline-flex items-center rounded-lg border border-[#C7D2FE] bg-white p-0.5"
          >
            {(
              [
                { value: 'PRIMARY', label: 'Primary' },
                { value: 'SECONDARY', label: 'Backup' },
                { value: 'BOTH', label: 'Show Both' },
              ] as { value: BankAccountActiveMode; label: string }[]
            ).map((opt) => {
              const selected = activeBankSettings.activeMode === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setActiveBankIbanMode(opt.value)}
                  aria-pressed={selected}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors whitespace-nowrap ${
                    selected
                      ? 'bg-[#0023BC] text-white'
                      : 'text-slate-600 hover:text-[#000000]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Compact Late Fee Policy Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D4D8E8] bg-white px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800 ring-1 ring-inset ring-emerald-200">
            <CalendarClock className="h-3.5 w-3.5" />
            <span>
              1st–{activeLateFeePolicy.graceDay}th Grace: {formatPKR(0)}
            </span>
          </span>
          <span className="text-slate-600">
            After Day {activeLateFeePolicy.graceDay}:{' '}
            <strong className="font-mono font-bold text-[#000000] tabular-nums">
              {activeLateFeePolicy.autoApplyAfterGrace
                ? formatPKR(activeLateFeePolicy.defaultLateFeeAmount)
                : `${formatPKR(0)} (Auto Off)`}
            </strong>{' '}
            <span className="text-slate-500">
              {activeLateFeePolicy.autoApplyAfterGrace
                ? '· Auto-applied (editable / waivable)'
                : '· Manual entry per voucher'}
            </span>
          </span>
        </div>
        <button
          type="button"
          onClick={() => setLateFeePolicyOpen(true)}
          className="text-xs font-bold text-[#0023BC] hover:underline whitespace-nowrap"
        >
          Configure Rule
        </button>
      </div>

      {/* 4 PKR KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Billed</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#0023BC]">
              <FileText className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-2xl font-bold tracking-tight text-[#000000] tabular-nums">
            {formatPKR(kpis.totalBilled)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            Across {formatNumber(scopedSlips.length)} fee{' '}
            {scopedSlips.length === 1 ? 'voucher' : 'vouchers'}
          </p>
        </div>

        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Collected</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D9F285] bg-[#F7FDE6] text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-2xl font-bold tracking-tight text-emerald-700 tabular-nums">
            {formatPKR(kpis.totalCollected)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {formatNumber(kpis.paidCount)} paid · {formatNumber(kpis.partialCount)} partial
          </p>
        </div>

        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Balance Receivable</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
              <AlertCircle className="h-4 w-4" />
            </div>
          </div>
          <p
            className={`mt-3 font-display text-2xl font-bold tracking-tight tabular-nums ${
              kpis.totalBalance > 0 ? 'text-rose-700' : 'text-[#000000]'
            }`}
          >
            {formatPKR(kpis.totalBalance)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {formatNumber(kpis.unpaidCount + kpis.partialCount)} voucher
            {kpis.unpaidCount + kpis.partialCount === 1 ? '' : 's'} with open balance
          </p>
        </div>

        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Collection Status</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0023BC] text-[#B8F00F]">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-2xl font-bold tracking-tight text-[#0023BC] tabular-nums">
            {kpis.totalBilled > 0
              ? `${Math.round((kpis.totalCollected / kpis.totalBilled) * 100)}%`
              : '0%'}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {kpis.paidCount} Paid · {kpis.partialCount} Partial · {kpis.unpaidCount} Unpaid
          </p>
        </div>
      </div>

      {/* Search, Filter Controls & Fee Vouchers Table */}
      <div className="overflow-hidden rounded-xl border border-[#D4D8E8] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#D4D8E8] p-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search voucher no, student name, roll no, class, or month..."
              aria-label="Search fee vouchers"
              className="h-10 w-full rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] pl-9 pr-9 text-sm text-[#000000] placeholder:text-slate-400 transition-colors focus:border-[#0023BC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-[#000000]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by class"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="h-10 rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] px-3 text-xs font-semibold text-[#000000] focus:border-[#0023BC] focus:bg-white focus:outline-none"
            >
              <ClassSelectOptions includeAll allValue="ALL" allLabel="All Classes" />
            </select>

            {billingMonths.length > 1 && (
              <select
                aria-label="Filter by billing month"
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                className="h-10 rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] px-3 text-xs font-semibold text-[#000000] focus:border-[#0023BC] focus:bg-white focus:outline-none"
              >
                <option value="ALL">All Months</option>
                {billingMonths.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            )}

            <div
              role="group"
              aria-label="Filter by payment status"
              className="inline-flex items-center rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] p-1"
            >
              {(
                [
                  { value: 'ALL', label: `All (${scopedSlips.length})` },
                  { value: 'PAID', label: `Paid (${kpis.paidCount})` },
                  { value: 'PARTIAL', label: `Partial (${kpis.partialCount})` },
                  { value: 'UNPAID', label: `Unpaid (${kpis.unpaidCount})` },
                ] as { value: StatusFilter; label: string }[]
              ).map((tab) => {
                const isSelected = statusFilter === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => setStatusFilter(tab.value)}
                    aria-pressed={isSelected}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap tabular-nums ${
                      isSelected
                        ? 'bg-[#0023BC] text-white'
                        : 'text-slate-600 hover:text-[#000000]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Empty States */}
        {scopedSlips.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#0023BC]">
              <FileText className="h-6 w-6" />
            </div>
            <h2 className="font-display text-base font-bold text-[#000000]">
              No fee vouchers generated for {activeSchool.name} yet
            </h2>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              Generate an individual voucher or use Bulk Class Print to create 3-copy PKR fee
              vouchers for an entire class/section.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setBulkModalOpen(true)}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-bold text-white hover:bg-[#001B91]"
              >
                <Layers className="h-4 w-4 text-[#B8F00F]" />
                <span>Bulk Class Print</span>
              </button>
              <button
                type="button"
                onClick={() => setGenerateOpen(true)}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-4 text-xs font-bold text-[#000000] hover:bg-[#A6DB09]"
              >
                <Plus className="h-4 w-4" />
                <span>Generate First Voucher</span>
              </button>
            </div>
          </div>
        ) : filteredSlips.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] text-slate-400">
              <Search className="h-5 w-5" />
            </div>
            <h2 className="font-display text-sm font-bold text-[#000000]">
              No matching fee vouchers found
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Try a different student name, voucher number, class, billing month, or status filter.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('ALL');
                  setClassFilter('ALL');
                  setMonthFilter('ALL');
                }}
                className="mt-3 rounded-lg border border-[#0023BC] bg-[#EEF2FF] px-3.5 py-1.5 text-xs font-bold text-[#0023BC] transition-colors hover:bg-[#0023BC] hover:text-white"
              >
                Clear Search &amp; Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Data Table */}
            <div className="hidden lg:block overflow-x-auto overscroll-x-contain">
              <table className="w-full min-w-[980px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#D4D8E8] bg-[#F4F6FC] text-[11px] font-bold tracking-wide text-slate-600">
                    <th className="px-5 py-3">Voucher No &amp; Month</th>
                    <th className="px-5 py-3">Student &amp; Class</th>
                    <th className="px-5 py-3">Issue / Due Date</th>
                    <th className="px-5 py-3 text-right">Net Payable</th>
                    <th className="px-5 py-3 text-right">Paid / Balance</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6EAF5] text-sm">
                  {filteredSlips.map((slip) => {
                    const totals = calculateFeeSlipTotals(slip);
                    const extras = normalizeExtraCharges(slip.extraCharges);
                    return (
                      <tr
                        key={slip.id}
                        className="transition-colors hover:bg-[#F4F6FC]/70"
                      >
                        <td className="px-5 py-3.5">
                          <p className="font-mono text-xs font-bold text-[#0023BC] tabular-nums">
                            {slip.slipNumber}
                          </p>
                          <p className="mt-0.5 text-xs font-medium text-slate-600">
                            {slip.billingMonth}
                          </p>
                        </td>

                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[#000000]">{slip.studentName}</p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {slip.rollNumber ? `${slip.rollNumber} · ` : ''}
                            {slip.className}
                            {slip.section ? ` · ${slip.section}` : ''}
                          </p>
                        </td>

                        <td className="px-5 py-3.5">
                          <p className="font-mono text-xs text-slate-600 tabular-nums">
                            Issued: {formatIsoDateReadable(slip.issueDate)}
                          </p>
                          <p className="mt-0.5 font-mono text-xs font-semibold text-[#000000] tabular-nums">
                            Due: {formatIsoDateReadable(slip.dueDate)}
                          </p>
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <p className="font-mono text-xs font-extrabold text-[#000000] tabular-nums">
                            {formatPKR(totals.netPayable)}
                          </p>
                          {extras.length > 0 && (
                            <p className="mt-0.5 text-[11px] font-semibold text-[#0023BC] tabular-nums">
                              +{extras.length} extra ({formatPKR(totals.extraChargesTotal)})
                            </p>
                          )}
                          {totals.lateFeeAmount > 0 ? (
                            <p className="mt-0.5 font-mono text-[11px] font-semibold text-amber-800 tabular-nums">
                              +Late: {formatPKR(totals.lateFeeAmount)}
                              {slip.isLateFeeManualOverride ? ' (Manual)' : ''}
                            </p>
                          ) : slip.isLateFeeManualOverride ? (
                            <p className="mt-0.5 text-[10.5px] font-semibold text-emerald-700">
                              Late Fee Waived
                            </p>
                          ) : null}
                          {totals.discountAmount > 0 && (
                            <p className="mt-0.5 font-mono text-[11px] text-emerald-700 tabular-nums">
                              Disc: -{formatPKR(totals.discountAmount)}
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <p className="font-mono text-xs font-bold text-emerald-700 tabular-nums">
                            Paid: {formatPKR(totals.paidAmount)}
                          </p>
                          <p
                            className={`mt-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                              totals.balanceDue > 0 ? 'text-rose-700' : 'text-slate-500'
                            }`}
                          >
                            Bal: {formatPKR(totals.balanceDue)}
                          </p>
                        </td>

                        <td className="px-5 py-3.5">
                          <div>{renderStatusBadge(slip.status)}</div>
                          <p className="mt-1 text-[11px] font-medium text-slate-500 whitespace-nowrap">
                            {slip.paymentMethod ?? 'Cash'}
                          </p>
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenPreview(slip, false)}
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-semibold text-[#000000] transition-colors hover:border-[#0023BC] hover:bg-[#EEF2FF] hover:text-[#0023BC] whitespace-nowrap"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>3-Copy View</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOpenPreview(slip, true)}
                              className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#0023BC] px-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#001B91] whitespace-nowrap"
                            >
                              <Printer className="h-3.5 w-3.5" />
                              <span>Print</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDownloadSlipPdf(slip)}
                              className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#B8F00F] px-2.5 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap"
                            >
                              <Download className="h-3.5 w-3.5" />
                              <span>PDF</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile & Tablet Card List */}
            <div className="divide-y divide-[#E6EAF5] lg:hidden">
              {filteredSlips.map((slip) => {
                const totals = calculateFeeSlipTotals(slip);
                const extras = normalizeExtraCharges(slip.extraCharges);
                return (
                  <div key={slip.id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-bold text-[#0023BC] tabular-nums">
                          {slip.slipNumber} · {slip.billingMonth}
                        </p>
                        <p className="mt-0.5 font-display text-sm font-bold text-[#000000]">
                          {slip.studentName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {slip.rollNumber ? `${slip.rollNumber} · ` : ''}
                          {slip.className}
                          {slip.section ? ` · ${slip.section}` : ''}
                        </p>
                        {extras.length > 0 && (
                          <p className="mt-0.5 text-[11px] font-semibold text-[#0023BC]">
                            +{extras.length} extra fee head{extras.length === 1 ? '' : 's'} (
                            {formatPKR(totals.extraChargesTotal)})
                          </p>
                        )}
                        {totals.lateFeeAmount > 0 ? (
                          <p className="mt-0.5 text-[11px] font-semibold text-amber-800 tabular-nums">
                            Late Fee: {formatPKR(totals.lateFeeAmount)}
                            {slip.isLateFeeManualOverride ? ' (Manual)' : ''}
                          </p>
                        ) : slip.isLateFeeManualOverride ? (
                          <p className="mt-0.5 text-[11px] font-semibold text-emerald-700">
                            Late Fee Waived ({formatPKR(0)})
                          </p>
                        ) : null}
                      </div>
                      <div className="text-right shrink-0">
                        {renderStatusBadge(slip.status)}
                        <p className="mt-1 text-[11px] font-medium text-slate-500 whitespace-nowrap">
                          {slip.paymentMethod ?? 'Cash'}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] p-3 text-xs">
                      <div>
                        <p className="text-[11px] text-slate-500">Net Payable</p>
                        <p className="font-mono font-bold text-[#000000] tabular-nums">
                          {formatPKR(totals.netPayable)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-500">Paid</p>
                        <p className="font-mono font-bold text-emerald-700 tabular-nums">
                          {formatPKR(totals.paidAmount)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[11px] text-slate-500">Balance</p>
                        <p
                          className={`font-mono font-bold tabular-nums ${
                            totals.balanceDue > 0 ? 'text-rose-700' : 'text-[#000000]'
                          }`}
                        >
                          {formatPKR(totals.balanceDue)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenPreview(slip, false)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-semibold text-[#000000]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>3-Copy View</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenPreview(slip, true)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#0023BC] px-3 text-xs font-semibold text-white"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        <span>Print</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadSlipPdf(slip)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#B8F00F] px-3 text-xs font-bold text-[#000000]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download PDF</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Generate Individual 3-Copy Fee Voucher Modal */}
      <GenerateFeeSlipModal
        open={generateOpen}
        onClose={() => setGenerateOpen(false)}
        onCreated={(created) => {
          setPreviewSlipId(created.id);
          setAutoPrintOnOpen(false);
        }}
      />

      {/* Bank Account & Dual IBAN Failover Settings Modal */}
      <BankAccountSettingsModal
        open={bankSettingsOpen}
        onClose={() => setBankSettingsOpen(false)}
      />

      {/* Campus Late Fee Policy & Grace Period Modal */}
      <LateFeePolicyModal
        open={lateFeePolicyOpen}
        onClose={() => setLateFeePolicyOpen(false)}
      />

      {/* Class & Section Wise Bulk Monthly Voucher Print Modal */}
      <BulkFeeVoucherModal
        open={bulkModalOpen}
        initialBillingMonth={monthFilter !== 'ALL' ? monthFilter : undefined}
        onClose={() => setBulkModalOpen(false)}
        onOpenBulkPrint={(vouchers, label, meta) => {
          setBulkPrintBatch({
            vouchers,
            label,
            skippedPaidCount: meta?.skippedPaidCount ?? 0,
          });
        }}
      />

      {/* Bulk 3-Copy A4 Landscape Print Preview Modal */}
      <BulkVoucherPrintModal
        vouchers={bulkPrintBatch?.vouchers ?? null}
        batchLabel={bulkPrintBatch?.label ?? ''}
        skippedPaidCount={bulkPrintBatch?.skippedPaidCount ?? 0}
        onClose={() => setBulkPrintBatch(null)}
      />

      {/* Official Formatted 3-Copy Fee Voucher Preview & Print Modal */}
      <FeeSlipPreviewModal
        slip={previewSlip}
        autoPrint={autoPrintOnOpen}
        onAutoPrintHandled={() => setAutoPrintOnOpen(false)}
        onClose={() => {
          setPreviewSlipId(null);
          setAutoPrintOnOpen(false);
        }}
      />
    </div>
  );
}
