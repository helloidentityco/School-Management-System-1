import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Banknote,
  Bus,
  CalendarDays,
  CalendarX2,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Lock,
  Search,
  ShieldAlert,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import {
  DEFAULT_PAYROLL_MONTH,
  DriverRecord,
  PAYROLL_MONTH_NAMES,
  PAYROLL_YEAR_OPTIONS,
  PayslipPaymentStatus,
  StaffMember,
  buildPayMonthLabel,
  canViewFinancials,
  formatNumber,
  formatPKR,
  isEligibleForDriverPayslip,
  isMainSchool,
  normalizeStaffRoleName,
  parsePayMonthParts,
  sortStaffRoleLabels,
} from '../lib/types';
import {
  EmployeeMonthlyLeaveBreakdown,
  calculateEmployeeUnpaidLeaveDeduction,
  formatCommaNumberInput,
  formatLeaveDateRange,
  getDaysInCalendarMonth,
  getEmployeeMonthlyLeaveBreakdown,
  parseMonthNameToIndex,
  parseNumericAmount,
  toMonthKey,
} from '../lib/payroll-utils';
import { CampusLevelBadge } from '../components/ui/BrandMark';
import { DriverPayslipModal } from '../components/transport/DriverPayslipModal';
import { StaffPayslipModal } from '../components/hr/StaffPayslipModal';
import { EmployeeLeaveBreakdownModal } from '../components/hr/EmployeeLeaveBreakdownModal';

type PayrollCategoryFilter = 'ALL' | 'STAFF' | 'SCHOOL_VAN_DRIVERS';
type PayrollStatusFilter = 'ALL' | PayslipPaymentStatus;

interface PayrollRow {
  rowKey: string;
  kind: 'STAFF' | 'DRIVER';
  name: string;
  badgeLabel: string;
  subtitle: string;
  baseSalary: number;
  bonus: number;
  deductions: number;
  unpaidLeaveDays: number;
  suggestedLeaveDeduction: number;
  appliedLeaveDeduction: number;
  unpaidLeaveDeduction: number;
  perDayRate: number;
  daysInMonth: number;
  unpaidLeaveNote: string;
  matchedLeaveReasons: string[];
  breakdown: EmployeeMonthlyLeaveBreakdown;
  netPayable: number;
  status: PayslipPaymentStatus;
  staff?: StaffMember;
  driver?: DriverRecord;
}

export function PayrollPage() {
  const { activeRole } = useTenant();

  // Strict RBAC guard: ONLY SUPER_ADMIN & SCHOOL_ADMIN (Principal) can view payroll & payslips
  if (!canViewFinancials(activeRole)) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-[#D4D8E8] bg-white p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] text-[#0023BC]">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="font-display text-lg font-bold text-[#000000]">
          Payroll &amp; Salaries is Restricted to Principal &amp; Super Admin
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Only School Principals and Super Admins can view salaries, enter bonuses or deductions,
          or issue payslips for staff and School Van drivers.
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

  return <PayrollAdminContent />;
}

function PayrollAdminContent() {
  const {
    activeSchool,
    activeStaffMembers,
    activeDrivers,
    activeStaffPayslips,
    activeDriverPayslips,
    activeLeaveRequests,
    activeEmployeeAttendance,
    campusStaffRoles,
    upsertStaffPayslip,
    upsertDriverPayslip,
    getEmployeeLeaveDeduction,
    setEmployeeLeaveDeduction,
  } = useTenant();

  const initialParts = parsePayMonthParts(DEFAULT_PAYROLL_MONTH);
  const [selectedMonth, setSelectedMonth] = useState<string>(initialParts.month);
  const [selectedYear, setSelectedYear] = useState<string>(initialParts.year);
  const [categoryFilter, setCategoryFilter] = useState<PayrollCategoryFilter>('ALL');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<PayrollStatusFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Draft numeric text overrides keyed by `${rowKey}::${payMonth}` for responsive typing without spinner arrows
  const [bonusDrafts, setBonusDrafts] = useState<Record<string, string>>({});
  const [deductionDrafts, setDeductionDrafts] = useState<Record<string, string>>({});
  const [leaveDeductionDrafts, setLeaveDeductionDrafts] = useState<Record<string, string>>({});

  // Active payslip & leave breakdown modals
  const [selectedPayslipDriverId, setSelectedPayslipDriverId] = useState<string | null>(null);
  const [selectedPayslipStaffId, setSelectedPayslipStaffId] = useState<string | null>(null);
  const [selectedBreakdownRowKey, setSelectedBreakdownRowKey] = useState<string | null>(null);

  const payMonth = buildPayMonthLabel(selectedMonth, selectedYear);
  const monthKey = toMonthKey(selectedMonth, selectedYear);
  const calendarDaysInSelectedMonth = useMemo(() => {
    const monthIndex = parseMonthNameToIndex(selectedMonth);
    const parsedYear = Number(selectedYear);
    if (!Number.isFinite(parsedYear)) return 30;
    return getDaysInCalendarMonth(monthIndex, parsedYear);
  }, [selectedMonth, selectedYear]);

  // Active School Van drivers ONLY (Outsourced drivers have zero school salary and are excluded)
  const eligibleSchoolVanDrivers = useMemo(
    () =>
      activeDrivers
        .filter((d) => isEligibleForDriverPayslip(d) && d.status === 'ACTIVE')
        .sort((a, b) => a.driverName.localeCompare(b.driverName)),
    [activeDrivers]
  );

  const staffSlipById = useMemo(() => {
    const map = new Map<string, (typeof activeStaffPayslips)[number]>();
    for (const p of activeStaffPayslips) {
      if (p.payMonth.toLowerCase() === payMonth.toLowerCase()) {
        map.set(p.staffId, p);
      }
    }
    return map;
  }, [activeStaffPayslips, payMonth]);

  const driverSlipById = useMemo(() => {
    const map = new Map<string, (typeof activeDriverPayslips)[number]>();
    for (const p of activeDriverPayslips) {
      if (p.payMonth.toLowerCase() === payMonth.toLowerCase()) {
        map.set(p.driverId, p);
      }
    }
    return map;
  }, [activeDriverPayslips, payMonth]);

  const allRows: PayrollRow[] = useMemo(() => {
    const staffRows: PayrollRow[] = [...activeStaffMembers]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((member) => {
        const rowKey = `staff:${member.id}`;
        const draftKey = `${rowKey}::${payMonth}`;
        const saved = staffSlipById.get(member.id);
        const baseSalary = Math.max(0, Math.round(Number(member.monthlySalary) || 0));
        const bonus =
          bonusDrafts[draftKey] !== undefined
            ? Math.max(0, Math.round(Number(bonusDrafts[draftKey]) || 0))
            : saved?.bonus ?? 0;
        const deductions =
          deductionDrafts[draftKey] !== undefined
            ? Math.max(0, Math.round(Number(deductionDrafts[draftKey]) || 0))
            : saved?.deductions ?? 0;

        const savedLeaveDeduction = getEmployeeLeaveDeduction(member.id, monthKey);
        const appliedLeaveDeduction =
          leaveDeductionDrafts[draftKey] !== undefined
            ? parseNumericAmount(leaveDeductionDrafts[draftKey])
            : savedLeaveDeduction;

        const leaveCalc = calculateEmployeeUnpaidLeaveDeduction({
          schoolId: activeSchool.id,
          employeeId: member.id,
          employeeName: member.name,
          payMonth,
          baseSalary,
          bonus,
          otherDeductions: deductions,
          appliedLeaveDeduction,
          leaveRequests: activeLeaveRequests,
        });

        const breakdown = getEmployeeMonthlyLeaveBreakdown(
          member.id,
          monthKey,
          activeLeaveRequests,
          activeEmployeeAttendance,
          baseSalary,
          { schoolId: activeSchool.id, employeeName: member.name }
        );

        return {
          rowKey,
          kind: 'STAFF',
          name: member.name,
          badgeLabel: member.roleTitle,
          subtitle: member.department,
          baseSalary,
          bonus,
          deductions,
          unpaidLeaveDays: leaveCalc.unpaidLeaveDays,
          suggestedLeaveDeduction: breakdown.suggestedLeaveDeduction,
          appliedLeaveDeduction,
          unpaidLeaveDeduction: appliedLeaveDeduction,
          perDayRate: leaveCalc.perDayRate,
          daysInMonth: leaveCalc.daysInMonth,
          unpaidLeaveNote: leaveCalc.unpaidLeaveNote,
          matchedLeaveReasons: leaveCalc.matchedLeaves.map(
            (m) =>
              `${m.daysInTargetMonth}d (${formatLeaveDateRange(
                m.overlapFrom,
                m.overlapTo
              )}): ${m.reason}`
          ),
          breakdown,
          netPayable: leaveCalc.netPayableSalary,
          status: saved?.status ?? 'PENDING',
          staff: member,
        };
      });

    const driverRows: PayrollRow[] = eligibleSchoolVanDrivers.map((drv) => {
      const rowKey = `driver:${drv.id}`;
      const draftKey = `${rowKey}::${payMonth}`;
      const saved = driverSlipById.get(drv.id);
      const baseSalary = Math.max(0, Math.round(Number(drv.monthlySalary) || 0));
      const bonus =
        bonusDrafts[draftKey] !== undefined
          ? Math.max(0, Math.round(Number(bonusDrafts[draftKey]) || 0))
          : saved?.bonus ?? 0;
      const deductions =
        deductionDrafts[draftKey] !== undefined
          ? Math.max(0, Math.round(Number(deductionDrafts[draftKey]) || 0))
          : saved?.deductions ?? 0;

      const savedLeaveDeduction = getEmployeeLeaveDeduction(drv.id, monthKey);
      const appliedLeaveDeduction =
        leaveDeductionDrafts[draftKey] !== undefined
          ? parseNumericAmount(leaveDeductionDrafts[draftKey])
          : savedLeaveDeduction;

      const leaveCalc = calculateEmployeeUnpaidLeaveDeduction({
        schoolId: activeSchool.id,
        employeeId: drv.id,
        employeeName: drv.driverName,
        payMonth,
        baseSalary,
        bonus,
        otherDeductions: deductions,
        appliedLeaveDeduction,
        leaveRequests: activeLeaveRequests,
      });

      const breakdown = getEmployeeMonthlyLeaveBreakdown(
        drv.id,
        monthKey,
        activeLeaveRequests,
        activeEmployeeAttendance,
        baseSalary,
        { schoolId: activeSchool.id, employeeName: drv.driverName }
      );

      return {
        rowKey,
        kind: 'DRIVER',
        name: drv.driverName,
        badgeLabel: 'School Van Driver',
        subtitle: `${drv.vehicleNumber} · ${drv.vanName}${drv.routeArea ? ` · ${drv.routeArea}` : ''}`,
        baseSalary,
        bonus,
        deductions,
        unpaidLeaveDays: leaveCalc.unpaidLeaveDays,
        suggestedLeaveDeduction: breakdown.suggestedLeaveDeduction,
        appliedLeaveDeduction,
        unpaidLeaveDeduction: appliedLeaveDeduction,
        perDayRate: leaveCalc.perDayRate,
        daysInMonth: leaveCalc.daysInMonth,
        unpaidLeaveNote: leaveCalc.unpaidLeaveNote,
        matchedLeaveReasons: leaveCalc.matchedLeaves.map(
          (m) =>
            `${m.daysInTargetMonth}d (${formatLeaveDateRange(
              m.overlapFrom,
              m.overlapTo
            )}): ${m.reason}`
        ),
        breakdown,
        netPayable: leaveCalc.netPayableSalary,
        status: saved?.status ?? 'PENDING',
        driver: drv,
      };
    });

    return [...staffRows, ...driverRows];
  }, [
    activeSchool.id,
    activeStaffMembers,
    eligibleSchoolVanDrivers,
    staffSlipById,
    driverSlipById,
    activeLeaveRequests,
    activeEmployeeAttendance,
    payMonth,
    monthKey,
    bonusDrafts,
    deductionDrafts,
    leaveDeductionDrafts,
    getEmployeeLeaveDeduction,
  ]);

  const kpis = useMemo(() => {
    let staffTotal = 0;
    let driverTotal = 0;
    let paidCount = 0;
    let pendingCount = 0;
    let staffCount = 0;
    let driverCount = 0;
    let totalUnpaidLeaveDeduction = 0;
    let employeesWithUnpaidLeave = 0;

    for (const row of allRows) {
      if (row.kind === 'STAFF') {
        staffCount += 1;
        staffTotal += row.netPayable;
      } else {
        driverCount += 1;
        driverTotal += row.netPayable;
      }
      if (row.unpaidLeaveDeduction > 0) {
        totalUnpaidLeaveDeduction += row.unpaidLeaveDeduction;
        employeesWithUnpaidLeave += 1;
      }
      if (row.status === 'PAID') paidCount += 1;
      else pendingCount += 1;
    }

    return {
      totalPayroll: staffTotal + driverTotal,
      staffTotal,
      driverTotal,
      staffCount,
      driverCount,
      paidCount,
      pendingCount,
      totalUnpaidLeaveDeduction,
      employeesWithUnpaidLeave,
    };
  }, [allRows]);

  const payrollRoleOptions = useMemo(
    () =>
      sortStaffRoleLabels([
        ...campusStaffRoles,
        ...activeStaffMembers.map((s) => s.roleTitle),
      ]),
    [campusStaffRoles, activeStaffMembers]
  );

  useEffect(() => {
    if (
      roleFilter !== 'ALL' &&
      roleFilter !== 'SCHOOL_VAN_DRIVER' &&
      !payrollRoleOptions.some(
        (r) => r.toLowerCase() === normalizeStaffRoleName(roleFilter).toLowerCase()
      )
    ) {
      setRoleFilter('ALL');
    }
  }, [payrollRoleOptions, roleFilter]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allRows.filter((row) => {
      if (categoryFilter === 'STAFF' && row.kind !== 'STAFF') return false;
      if (categoryFilter === 'SCHOOL_VAN_DRIVERS' && row.kind !== 'DRIVER') return false;
      if (roleFilter === 'SCHOOL_VAN_DRIVER') {
        if (row.kind !== 'DRIVER') return false;
      } else if (roleFilter !== 'ALL') {
        if (
          row.kind !== 'STAFF' ||
          normalizeStaffRoleName(row.badgeLabel).toLowerCase() !==
            normalizeStaffRoleName(roleFilter).toLowerCase()
        ) {
          return false;
        }
      }
      if (statusFilter !== 'ALL' && row.status !== statusFilter) return false;
      if (!q) return true;
      return (
        row.name.toLowerCase().includes(q) ||
        row.badgeLabel.toLowerCase().includes(q) ||
        row.subtitle.toLowerCase().includes(q)
      );
    });
  }, [allRows, categoryFilter, roleFilter, statusFilter, searchQuery]);

  const selectedPayslipDriver = useMemo(() => {
    if (!selectedPayslipDriverId) return null;
    const match = eligibleSchoolVanDrivers.find((d) => d.id === selectedPayslipDriverId) ?? null;
    return match && isEligibleForDriverPayslip(match) ? match : null;
  }, [selectedPayslipDriverId, eligibleSchoolVanDrivers]);

  const selectedPayslipStaff = useMemo(
    () =>
      selectedPayslipStaffId
        ? activeStaffMembers.find((s) => s.id === selectedPayslipStaffId) ?? null
        : null,
    [selectedPayslipStaffId, activeStaffMembers]
  );

  const selectedBreakdownRow = useMemo(
    () =>
      selectedBreakdownRowKey
        ? allRows.find((r) => r.rowKey === selectedBreakdownRowKey) ?? null
        : null,
    [selectedBreakdownRowKey, allRows]
  );

  const commitRowChanges = (
    row: PayrollRow,
    overrideStatus?: PayslipPaymentStatus,
    silentToast = true
  ) => {
    const draftKey = `${row.rowKey}::${payMonth}`;
    const bonusVal =
      bonusDrafts[draftKey] !== undefined
        ? Math.max(0, Math.round(Number(bonusDrafts[draftKey]) || 0))
        : row.bonus;
    const deductionVal =
      deductionDrafts[draftKey] !== undefined
        ? Math.max(0, Math.round(Number(deductionDrafts[draftKey]) || 0))
        : row.deductions;
    const leaveDeductionVal =
      leaveDeductionDrafts[draftKey] !== undefined
        ? parseNumericAmount(leaveDeductionDrafts[draftKey])
        : row.appliedLeaveDeduction;

    if (row.kind === 'DRIVER' && row.driver) {
      upsertDriverPayslip({
        driverId: row.driver.id,
        payMonth,
        bonus: bonusVal,
        deductions: deductionVal,
        unpaidLeaveDeduction: leaveDeductionVal,
        status: overrideStatus ?? row.status,
        silentToast,
      });
    } else if (row.kind === 'STAFF' && row.staff) {
      upsertStaffPayslip({
        staffId: row.staff.id,
        payMonth,
        bonus: bonusVal,
        deductions: deductionVal,
        unpaidLeaveDeduction: leaveDeductionVal,
        status: overrideStatus ?? row.status,
        silentToast,
      });
    }
  };

  const handleSaveRowLeaveDeduction = (
    row: PayrollRow,
    amount: number,
    silentToast = false
  ) => {
    const employeeId = row.kind === 'STAFF' ? row.staff?.id : row.driver?.id;
    if (!employeeId) return;
    const safeAmount = Math.max(0, Math.round(amount));
    const draftKey = `${row.rowKey}::${payMonth}`;
    setEmployeeLeaveDeduction({
      staffId: employeeId,
      monthKey,
      amount: safeAmount,
      label: row.name,
      silentToast,
    });
    setLeaveDeductionDrafts((prev) => {
      if (prev[draftKey] === undefined) return prev;
      const next = { ...prev };
      delete next[draftKey];
      return next;
    });
  };

  const handleOpenRowPayslip = (row: PayrollRow) => {
    commitRowChanges(row, undefined, true);
    if (row.kind === 'DRIVER' && row.driver) {
      setSelectedPayslipDriverId(row.driver.id);
    } else if (row.kind === 'STAFF' && row.staff) {
      setSelectedPayslipStaffId(row.staff.id);
    }
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    categoryFilter !== 'ALL' ||
    roleFilter !== 'ALL' ||
    statusFilter !== 'ALL';

  const outsourcedCount = activeDrivers.filter(
    (d) => !isEligibleForDriverPayslip(d)
  ).length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-bold text-[#0023BC]">Principal-Only Finance &amp; Payroll</p>
            <CampusLevelBadge isMain={isMainSchool(activeSchool)} />
            <span className="inline-flex items-center gap-1 rounded bg-[#000000] px-2 py-0.5 text-[10px] font-bold text-white">
              <Lock className="h-2.5 w-2.5 text-[#B8F00F]" />
              <span>Principal &amp; Super Admin Only</span>
            </span>
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#000000]">
            Payroll &amp; Salaries
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage monthly salaries, bonuses, deductions, and printable PKR payslips for{' '}
            <span className="font-semibold text-[#000000]">{activeSchool.name}</span> faculty,
            staff, and active School Van drivers.
          </p>
        </div>

        {/* Pay Month & Year Selectors */}
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#D4D8E8] bg-white px-3.5 py-2.5 shrink-0">
          <div>
            <label
              htmlFor="payroll-month-select"
              className="mb-0.5 block text-[10px] font-bold uppercase tracking-wide text-slate-500"
            >
              Pay Month
            </label>
            <select
              id="payroll-month-select"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="h-8 rounded-md border border-[#D4D8E8] bg-[#F4F6FC] px-2.5 text-xs font-bold text-[#000000] focus:border-[#0023BC] focus:bg-white focus:outline-none"
            >
              {PAYROLL_MONTH_NAMES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="payroll-year-select"
              className="mb-0.5 block text-[10px] font-bold uppercase tracking-wide text-slate-500"
            >
              Year
            </label>
            <select
              id="payroll-year-select"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="h-8 rounded-md border border-[#D4D8E8] bg-[#F4F6FC] px-2.5 font-mono text-xs font-bold text-[#000000] tabular-nums focus:border-[#0023BC] focus:bg-white focus:outline-none"
            >
              {PAYROLL_YEAR_OPTIONS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Monthly Payroll</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0023BC] text-[#B8F00F]">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-2xl font-bold tracking-tight text-[#000000] tabular-nums">
            {formatPKR(kpis.totalPayroll)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {payMonth} · {formatNumber(allRows.length)} payees
          </p>
          {kpis.totalUnpaidLeaveDeduction > 0 && (
            <p className="mt-1 inline-flex items-center gap-1 rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-inset ring-rose-200 tabular-nums">
              <CalendarX2 className="h-3 w-3" />
              <span>
                - {formatPKR(kpis.totalUnpaidLeaveDeduction)} unpaid leave (
                {kpis.employeesWithUnpaidLeave})
              </span>
            </p>
          )}
        </div>

        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Teachers &amp; Staff</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#0023BC]">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-2xl font-bold tracking-tight text-[#0023BC] tabular-nums">
            {formatPKR(kpis.staffTotal)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {formatNumber(kpis.staffCount)} hired staff members
          </p>
        </div>

        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">School Van Drivers</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#000000] text-[#B8F00F]">
              <Bus className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-2xl font-bold tracking-tight text-[#000000] tabular-nums">
            {formatPKR(kpis.driverTotal)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {formatNumber(kpis.driverCount)} active School Van
            {outsourcedCount > 0 ? ` · ${outsourcedCount} Outsourced excluded` : ''}
          </p>
        </div>

        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Disbursement Status</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D9F285] bg-[#F7FDE6] text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-2xl font-bold tracking-tight text-emerald-700 tabular-nums">
            {formatNumber(kpis.paidCount)}{' '}
            <span className="text-sm font-semibold text-slate-500">
              / {formatNumber(allRows.length)} Paid
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {formatNumber(kpis.pendingCount)} pending for {payMonth}
          </p>
        </div>
      </div>

      {/* Main Payroll Table Card */}
      <div className="overflow-hidden rounded-xl border border-[#D4D8E8] bg-white">
        {/* Filter Bar */}
        <div className="flex flex-col gap-3 border-b border-[#D4D8E8] p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search staff, teacher, School Van driver, or vehicle plate..."
                aria-label="Search payroll"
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

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Category Filter */}
              <div
                role="group"
                aria-label="Filter payroll category"
                className="inline-flex items-center rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] p-1"
              >
                {(
                  [
                    { value: 'ALL', label: `All (${allRows.length})` },
                    { value: 'STAFF', label: `Teachers & Staff (${kpis.staffCount})` },
                    {
                      value: 'SCHOOL_VAN_DRIVERS',
                      label: `School Van Drivers (${kpis.driverCount})`,
                    },
                  ] as { value: PayrollCategoryFilter; label: string }[]
                ).map((tab) => {
                  const selected = categoryFilter === tab.value;
                  return (
                    <button
                      key={tab.value}
                      type="button"
                      onClick={() => setCategoryFilter(tab.value)}
                      aria-pressed={selected}
                      className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap tabular-nums ${
                        selected
                          ? 'bg-[#0023BC] text-white'
                          : 'text-slate-600 hover:text-[#000000]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Role Filter */}
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                aria-label="Filter by staff role"
                className="h-9 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-semibold text-[#000000] focus:border-[#0023BC] focus:outline-none"
              >
                <option value="ALL">All Roles</option>
                {payrollRoleOptions.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
                {eligibleSchoolVanDrivers.length > 0 && (
                  <option value="SCHOOL_VAN_DRIVER">School Van Driver</option>
                )}
              </select>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as PayrollStatusFilter)}
                aria-label="Filter payment status"
                className="h-9 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-semibold text-[#000000] focus:border-[#0023BC] focus:outline-none"
              >
                <option value="ALL">All Statuses</option>
                <option value="PAID">Paid Only</option>
                <option value="PENDING">Pending Only</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>
              Calendar Days in {payMonth}:{' '}
              <strong className="font-mono text-[#000000]">{calendarDaysInSelectedMonth}</strong> ·
              Per-Day Rate: Base &divide; {calendarDaysInSelectedMonth} · Unpaid Leaves show a
              suggested reference only (default deduction is {formatPKR(0)} until applied).
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {kpis.totalUnpaidLeaveDeduction > 0 && (
                <span className="inline-flex items-center gap-1 rounded bg-rose-50 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-700 ring-1 ring-inset ring-rose-200 tabular-nums">
                  <CalendarX2 className="h-3 w-3" />
                  <span>
                    Applied Leave Cuts: - {formatPKR(kpis.totalUnpaidLeaveDeduction)} (
                    {kpis.employeesWithUnpaidLeave} staff)
                  </span>
                </span>
              )}
              <span>Outsourced van drivers are excluded from school payroll.</span>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {filteredRows.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] text-[#0023BC]">
              <Banknote className="h-5 w-5" />
            </div>
            <h2 className="font-display text-sm font-bold text-[#000000]">
              {allRows.length === 0
                ? `No salaried staff or active School Van drivers in ${activeSchool.name}`
                : 'No matching payroll records'}
            </h2>
            <p className="mt-1 max-w-md text-xs text-slate-500">
              {allRows.length === 0
                ? 'Hire staff in HR & Staff or add a School Van driver on Transport & Drivers to manage monthly payroll.'
                : 'Try adjusting your search query, category tab, or payment status filter.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('ALL');
                  setRoleFilter('ALL');
                  setStatusFilter('ALL');
                }}
                className="mt-3 rounded-lg border border-[#0023BC] bg-[#EEF2FF] px-3.5 py-1.5 text-xs font-bold text-[#0023BC] hover:bg-[#0023BC] hover:text-white"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1120px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#D4D8E8] bg-[#F4F6FC] text-[11px] font-bold tracking-wide text-slate-600">
                  <th className="px-5 py-3">Payee &amp; Role / Vehicle</th>
                  <th className="px-4 py-3">Base Salary (PKR)</th>
                  <th className="px-4 py-3">Bonus (PKR)</th>
                  <th className="px-4 py-3">Leaves &amp; Off Days</th>
                  <th className="px-4 py-3">Other Ded. (PKR)</th>
                  <th className="px-4 py-3">Net Payable (PKR)</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Payslip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6EAF5] text-sm">
                {filteredRows.map((row) => {
                  const draftKey = `${row.rowKey}::${payMonth}`;
                  const bonusDisplay =
                    bonusDrafts[draftKey] !== undefined
                      ? bonusDrafts[draftKey]
                      : row.bonus > 0
                      ? String(row.bonus)
                      : '';
                  const deductionDisplay =
                    deductionDrafts[draftKey] !== undefined
                      ? deductionDrafts[draftKey]
                      : row.deductions > 0
                      ? String(row.deductions)
                      : '';

                  return (
                    <tr key={row.rowKey} className="transition-colors hover:bg-[#F4F6FC]/70">
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-[#000000]">{row.name}</span>
                          {row.kind === 'DRIVER' ? (
                            <span className="inline-flex items-center gap-1 rounded bg-[#0023BC] px-2 py-0.5 text-[10px] font-bold text-white whitespace-nowrap">
                              <Bus className="h-2.5 w-2.5 text-[#B8F00F]" />
                              <span>School Van Driver</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded bg-[#EEF2FF] px-2 py-0.5 text-[10px] font-bold text-[#0023BC] whitespace-nowrap">
                              {row.badgeLabel}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums">
                          {row.subtitle}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="font-mono text-xs font-bold text-[#000000] tabular-nums">
                          {formatPKR(row.baseSalary)}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="relative w-28">
                          <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 font-mono text-[10px] font-bold text-slate-400">
                            +
                          </span>
                          <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            autoComplete="off"
                            aria-label={`Bonus in PKR for ${row.name}`}
                            value={bonusDisplay}
                            onWheel={(e) => e.currentTarget.blur()}
                            onChange={(e) =>
                              setBonusDrafts((prev) => ({
                                ...prev,
                                [draftKey]: e.target.value.replace(/\D/g, ''),
                              }))
                            }
                            onBlur={() => commitRowChanges(row, undefined, true)}
                            placeholder="0"
                            className="no-spinner h-8 w-full rounded-md border border-[#D4D8E8] bg-white pl-5 pr-2 font-mono text-xs font-semibold text-emerald-700 tabular-nums placeholder:font-normal placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none"
                          />
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex flex-col items-start gap-1.5">
                          <div className="flex flex-wrap items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setSelectedBreakdownRowKey(row.rowKey)}
                              title={`Inspect monthly leave & off-day breakdown for ${row.name}`}
                              className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums transition-colors ${
                                row.breakdown.totalOffDays > 0
                                  ? 'bg-[#0023BC] text-white hover:bg-[#001B91]'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              <CalendarDays className="h-2.5 w-2.5" />
                              <span>{row.breakdown.totalOffDays}d off</span>
                            </button>

                            <span className="inline-flex items-center rounded bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-200 tabular-nums">
                              P: {row.breakdown.paidLeaveDays}
                            </span>

                            <span className="inline-flex items-center rounded bg-rose-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-700 ring-1 ring-inset ring-rose-200 tabular-nums">
                              U: {row.breakdown.unpaidLeaveDays}
                            </span>

                            <span className="inline-flex items-center rounded bg-amber-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-800 ring-1 ring-inset ring-amber-200 tabular-nums">
                              A: {row.breakdown.absentOffDays}
                            </span>

                            {row.breakdown.pendingLeaveDays > 0 && (
                              <span className="inline-flex items-center rounded bg-[#EEF2FF] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0023BC] ring-1 ring-inset ring-[#C7D2FE] tabular-nums">
                                Pending: {row.breakdown.pendingLeaveDays}
                              </span>
                            )}
                          </div>

                          {row.suggestedLeaveDeduction > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                              <span className="font-medium text-slate-500 tabular-nums">
                                Suggested:{' '}
                                <span className="font-mono font-semibold text-slate-700">
                                  {formatPKR(row.suggestedLeaveDeduction)}
                                </span>
                              </span>
                              {row.appliedLeaveDeduction !== row.suggestedLeaveDeduction && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSaveRowLeaveDeduction(
                                      row,
                                      row.suggestedLeaveDeduction,
                                      false
                                    )
                                  }
                                  className="rounded bg-[#EEF2FF] px-1.5 py-0.5 font-bold text-[#0023BC] transition-colors hover:bg-[#0023BC] hover:text-white whitespace-nowrap"
                                >
                                  Apply Suggested
                                </button>
                              )}
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-2">
                            <div className="relative w-28">
                              <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 font-mono text-[9px] font-bold text-slate-400">
                                PKR
                              </span>
                              <input
                                type="text"
                                inputMode="numeric"
                                autoComplete="off"
                                aria-label={`Applied leave deduction in PKR for ${row.name}`}
                                value={
                                  leaveDeductionDrafts[draftKey] !== undefined
                                    ? leaveDeductionDrafts[draftKey]
                                    : row.appliedLeaveDeduction > 0
                                    ? formatCommaNumberInput(row.appliedLeaveDeduction)
                                    : ''
                                }
                                onWheel={(e) => e.currentTarget.blur()}
                                onChange={(e) => {
                                  const digits = e.target.value.replace(/\D/g, '');
                                  setLeaveDeductionDrafts((prev) => ({
                                    ...prev,
                                    [draftKey]: digits ? formatCommaNumberInput(digits) : '',
                                  }));
                                }}
                                onBlur={() => {
                                  if (leaveDeductionDrafts[draftKey] === undefined) return;
                                  handleSaveRowLeaveDeduction(
                                    row,
                                    parseNumericAmount(leaveDeductionDrafts[draftKey]),
                                    true
                                  );
                                }}
                                placeholder="0"
                                className="no-spinner h-7 w-full rounded-md border border-[#D4D8E8] bg-white pl-9 pr-2 font-mono text-[11px] font-bold text-rose-700 tabular-nums placeholder:font-normal placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none"
                              />
                            </div>

                            <button
                              type="button"
                              onClick={() => setSelectedBreakdownRowKey(row.rowKey)}
                              className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0023BC] hover:underline whitespace-nowrap"
                            >
                              <Eye className="h-2.5 w-2.5" />
                              <span>View Breakdown</span>
                            </button>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="relative w-28">
                          <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 font-mono text-[10px] font-bold text-slate-400">
                            -
                          </span>
                          <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            autoComplete="off"
                            aria-label={`Other deductions in PKR for ${row.name}`}
                            value={deductionDisplay}
                            onWheel={(e) => e.currentTarget.blur()}
                            onChange={(e) =>
                              setDeductionDrafts((prev) => ({
                                ...prev,
                                [draftKey]: e.target.value.replace(/\D/g, ''),
                              }))
                            }
                            onBlur={() => commitRowChanges(row, undefined, true)}
                            placeholder="0"
                            className="no-spinner h-8 w-full rounded-md border border-[#D4D8E8] bg-white pl-5 pr-2 font-mono text-xs font-semibold text-rose-700 tabular-nums placeholder:font-normal placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none"
                          />
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="font-mono text-xs font-extrabold text-[#0023BC] tabular-nums">
                          {formatPKR(row.netPayable)}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            commitRowChanges(
                              row,
                              row.status === 'PAID' ? 'PENDING' : 'PAID',
                              false
                            )
                          }
                          title="Toggle Paid / Pending status"
                          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-bold transition-colors whitespace-nowrap ${
                            row.status === 'PAID'
                              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200 hover:bg-emerald-100'
                              : 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200 hover:bg-amber-100'
                          }`}
                        >
                          {row.status === 'PAID' ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Paid</span>
                            </>
                          ) : (
                            <>
                              <Clock className="h-3.5 w-3.5" />
                              <span>Pending</span>
                            </>
                          )}
                        </button>
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleOpenRowPayslip(row)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-3 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          <span>View / Print Payslip</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* School Van Driver Payslip Modal (with Print & Download PDF) */}
      <DriverPayslipModal
        driver={selectedPayslipDriver}
        initialPayMonth={payMonth}
        onClose={() => setSelectedPayslipDriverId(null)}
      />

      {/* Staff / Teacher Payslip Modal */}
      <StaffPayslipModal
        staff={selectedPayslipStaff}
        initialPayMonth={payMonth}
        onClose={() => setSelectedPayslipStaffId(null)}
      />

      {/* Employee Monthly Leave & Off-Day Breakdown Modal */}
      <EmployeeLeaveBreakdownModal
        open={Boolean(selectedBreakdownRow)}
        employeeName={selectedBreakdownRow?.name ?? ''}
        roleLabel={selectedBreakdownRow?.badgeLabel ?? ''}
        subtitle={selectedBreakdownRow?.subtitle}
        baseSalary={selectedBreakdownRow?.baseSalary ?? 0}
        bonus={selectedBreakdownRow?.bonus ?? 0}
        otherDeductions={selectedBreakdownRow?.deductions ?? 0}
        appliedLeaveDeduction={selectedBreakdownRow?.appliedLeaveDeduction ?? 0}
        netSalary={selectedBreakdownRow?.netPayable ?? 0}
        breakdown={selectedBreakdownRow?.breakdown ?? null}
        onSaveLeaveDeduction={(amount) => {
          if (selectedBreakdownRow) {
            handleSaveRowLeaveDeduction(selectedBreakdownRow, amount, false);
          }
        }}
        onClose={() => setSelectedBreakdownRowKey(null)}
      />
    </div>
  );
}
