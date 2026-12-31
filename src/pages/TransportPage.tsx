import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Banknote,
  Bus,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  Eye,
  Lock,
  MapPin,
  Phone,
  Plus,
  Receipt,
  Search,
  ShieldAlert,
  Trash2,
  UserMinus,
  Users,
  X,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import {
  DriverRecord,
  DriverTransportType,
  canViewFinancials,
  formatNumber,
  formatPKR,
  isAdminRole,
  isEligibleForDriverPayslip,
  isMainSchool,
  isStudentAssignedToTeacher,
  normalizeAssignedClasses,
  normalizeAssignedSections,
  normalizeDriverTransportType,
} from '../lib/types';
import {
  TeacherScopedDriverEntry,
  formatClassSectionBreakdown,
  getDriverBreakdownForStudents,
  getTeacherScopedDriverEntries,
} from '../lib/transport-utils';
import { computeEmployeeCumulativePfLedger } from '../lib/payroll-utils';
import { CampusLevelBadge } from '../components/ui/BrandMark';
import { AddDriverModal } from '../components/transport/AddDriverModal';
import { DriverDetailsDrawer } from '../components/transport/DriverDetailsDrawer';
import { DriverPayslipModal } from '../components/transport/DriverPayslipModal';
import { EmployeePfLedgerModal } from '../components/hr/EmployeePfLedgerModal';

type VanFilter = 'ALL' | DriverTransportType;
type TransportViewMode = 'DRIVERS' | 'STUDENTS';

export function TransportPage() {
  const {
    activeRole,
    isDriverSession,
    hasPermission,
    hasCampusPermission,
    activeSchool,
    activeDrivers,
    activeStudents,
    activeDriverPayslips,
    currentStaffMember,
    updateDriver,
    deleteDriver,
    assignStudentToDriver,
    showToast,
  } = useTenant();

  const [viewMode, setViewMode] = useState<TransportViewMode>('DRIVERS');
  const [searchQuery, setSearchQuery] = useState('');
  const [vanFilter, setVanFilter] = useState<VanFilter>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<DriverRecord | null>(null);
  const [selectedDriverId, setSelectedDriverId] = useState<string | null>(null);
  const [payslipDriverId, setPayslipDriverId] = useState<string | null>(null);
  const [settlementDriverId, setSettlementDriverId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const canManage = isAdminRole(activeRole) || hasCampusPermission('transport');
  const showFinancials = canViewFinancials(activeRole) || hasCampusPermission('payroll');
  const isTeacher = activeRole === 'TEACHER' && !isDriverSession;
  const canView = canManage || isTeacher || isDriverSession || hasPermission('transport');

  const teacherAssignedClasses = useMemo(
    () => (isTeacher ? normalizeAssignedClasses(currentStaffMember?.assignedClasses) : []),
    [isTeacher, currentStaffMember]
  );

  const teacherAssignedSections = useMemo(
    () => (isTeacher ? normalizeAssignedSections(currentStaffMember?.assignedSections) : []),
    [isTeacher, currentStaffMember]
  );

  // Deduplicated driver entries with strictly role-scoped student breakdown
  const driverEntries: TeacherScopedDriverEntry[] = useMemo(() => {
    if (isTeacher) {
      return getTeacherScopedDriverEntries({
        schoolId: activeSchool.id,
        teacher: currentStaffMember,
        drivers: activeDrivers,
        students: activeStudents,
      });
    }

    const studentsByDriverId = new Map<string, typeof activeStudents>();
    for (const stu of activeStudents) {
      if (!stu.assignedDriverId) continue;
      const list = studentsByDriverId.get(stu.assignedDriverId);
      if (list) list.push(stu);
      else studentsByDriverId.set(stu.assignedDriverId, [stu]);
    }

    return [...activeDrivers]
      .sort((a, b) => a.driverName.localeCompare(b.driverName))
      .map((drv) => {
        const matched = [...(studentsByDriverId.get(drv.id) ?? [])].sort((a, b) =>
          a.name.localeCompare(b.name)
        );
        const breakdown = getDriverBreakdownForStudents(matched);
        return {
          driver: drv,
          students: matched,
          totalStudents: matched.length,
          breakdown,
          breakdownLabel: formatClassSectionBreakdown(breakdown),
        };
      });
  }, [isTeacher, activeSchool.id, currentStaffMember, activeDrivers, activeStudents]);

  // Unique visible drivers (for TEACHER: strictly drivers transporting >=1 assigned-class student)
  const visibleDrivers = useMemo(
    () => driverEntries.map((entry) => entry.driver),
    [driverEntries]
  );

  const driverEntryById = useMemo(() => {
    const map = new Map<string, TeacherScopedDriverEntry>();
    for (const entry of driverEntries) {
      map.set(entry.driver.id, entry);
    }
    return map;
  }, [driverEntries]);

  const driverById = useMemo(() => {
    const map = new Map<string, DriverRecord>();
    for (const drv of visibleDrivers) {
      map.set(drv.id, drv);
    }
    return map;
  }, [visibleDrivers]);

  // Role-scoped students who currently have an assigned driver/van
  const roleScopedAssignedRows = useMemo(() => {
    return activeStudents
      .filter((stu) => {
        if (!stu.assignedDriverId) return false;
        const drv = driverById.get(stu.assignedDriverId);
        if (!drv) return false;
        if (isTeacher) {
          return isStudentAssignedToTeacher(stu, currentStaffMember);
        }
        return true;
      })
      .map((stu) => ({
        student: stu,
        driver: driverById.get(stu.assignedDriverId!)!,
      }))
      .sort((a, b) => a.student.name.localeCompare(b.student.name));
  }, [activeStudents, driverById, isTeacher, currentStaffMember]);

  // Live per-driver student counts (teacher sees only counts of students in their assigned classes)
  const driverStudentCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const row of roleScopedAssignedRows) {
      counts.set(row.driver.id, (counts.get(row.driver.id) ?? 0) + 1);
    }
    return counts;
  }, [roleScopedAssignedRows]);

  const selectedDriver = useMemo(
    () => (selectedDriverId ? visibleDrivers.find((d) => d.id === selectedDriverId) ?? null : null),
    [selectedDriverId, visibleDrivers]
  );

  const payslipDriver = useMemo(() => {
    if (!showFinancials || !payslipDriverId) return null;
    const match = visibleDrivers.find((d) => d.id === payslipDriverId) ?? null;
    return match && isEligibleForDriverPayslip(match) ? match : null;
  }, [showFinancials, payslipDriverId, visibleDrivers]);

  const filteredDrivers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visibleDrivers.filter((drv) => {
      const tType = normalizeDriverTransportType(drv.transportType, drv.vanType);
      if (vanFilter !== 'ALL' && tType !== vanFilter) return false;
      if (!q) return true;
      const entry = driverEntryById.get(drv.id);
      return (
        drv.driverName.toLowerCase().includes(q) ||
        drv.contactNo.toLowerCase().includes(q) ||
        drv.vanName.toLowerCase().includes(q) ||
        drv.vehicleNumber.toLowerCase().includes(q) ||
        (drv.routeArea ?? '').toLowerCase().includes(q) ||
        (entry?.breakdownLabel ?? '').toLowerCase().includes(q)
      );
    });
  }, [visibleDrivers, driverEntryById, searchQuery, vanFilter]);

  const filteredAssignedRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return roleScopedAssignedRows.filter(({ student, driver }) => {
      const tType = normalizeDriverTransportType(driver.transportType, driver.vanType);
      if (vanFilter !== 'ALL' && tType !== vanFilter) return false;
      if (!q) return true;
      return (
        student.name.toLowerCase().includes(q) ||
        student.admissionNo.toLowerCase().includes(q) ||
        student.className.toLowerCase().includes(q) ||
        student.section.toLowerCase().includes(q) ||
        driver.driverName.toLowerCase().includes(q) ||
        driver.vanName.toLowerCase().includes(q) ||
        driver.vehicleNumber.toLowerCase().includes(q) ||
        (driver.routeArea ?? '').toLowerCase().includes(q)
      );
    });
  }, [roleScopedAssignedRows, searchQuery, vanFilter]);

  if (!canView) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-[#D4D8E8] bg-white p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] text-[#0023BC]">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="font-display text-lg font-bold text-[#000000]">
          Transport &amp; Drivers is Scoped to Campus Administration
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Only School Principals, permitted Associate Admins, and campus faculty can inspect the campus pick &amp;
          drop transport directory.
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

  const schoolVansCount = visibleDrivers.filter(
    (d) => normalizeDriverTransportType(d.transportType, d.vanType) === 'SCHOOL_VAN'
  ).length;
  const outsourcedVansCount = visibleDrivers.filter(
    (d) => normalizeDriverTransportType(d.transportType, d.vanType) === 'OUTSOURCED'
  ).length;
  const activeCount = visibleDrivers.filter((d) => d.status === 'ACTIVE').length;
  const totalScopedAssignedStudents = roleScopedAssignedRows.length;

  const hasActiveFilters = searchQuery.trim().length > 0 || vanFilter !== 'ALL';

  const handleOpenAdd = () => {
    setEditingDriver(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (driver: DriverRecord) => {
    setEditingDriver(driver);
    setConfirmDeleteId(null);
    setModalOpen(true);
  };

  const handleToggleStatus = (driver: DriverRecord) => {
    if (!canManage) return;
    updateDriver(driver.id, {
      status: driver.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
    });
  };

  const handleCopyPhone = (driver: DriverRecord) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(driver.contactNo).catch(() => {
        // Ignore clipboard errors in restricted iframes
      });
    }
    setCopiedId(driver.id);
    showToast({
      title: 'Contact number copied',
      description: `${driver.driverName} (${driver.contactNo}) copied to clipboard.`,
      variant: 'info',
    });
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === driver.id ? null : prev));
    }, 2000);
  };

  const renderVanBadge = (driver: Pick<DriverRecord, 'transportType' | 'vanType'>) => {
    const type = normalizeDriverTransportType(driver.transportType, driver.vanType);
    if (type === 'SCHOOL_VAN') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-md bg-[#0023BC] px-2.5 py-1 text-[11px] font-bold text-white whitespace-nowrap">
          <Bus className="h-3 w-3 text-[#B8F00F]" />
          <span>School Van</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-[#000000] px-2.5 py-1 text-[11px] font-bold text-[#B8F00F] whitespace-nowrap">
        <Users className="h-3 w-3" />
        <span>Outsourced</span>
      </span>
    );
  };

  const renderSalaryCell = (drv: DriverRecord) => {
    const type = normalizeDriverTransportType(drv.transportType, drv.vanType);
    if (type === 'OUTSOURCED') {
      return (
        <span className="inline-flex items-center rounded-md border border-[#D9F285] bg-[#F7FDE6] px-2 py-0.5 text-[11px] font-semibold text-[#000000] whitespace-nowrap">
          Outsourced · Parent Managed
        </span>
      );
    }
    if ((drv.monthlySalary ?? 0) > 0) {
      return (
        <div>
          <p className="font-mono text-xs font-bold text-[#000000] tabular-nums">
            {formatPKR(drv.monthlySalary ?? 0)}
          </p>
          <p className="text-[10px] font-medium text-slate-500">per month</p>
        </div>
      );
    }
    return <span className="text-xs font-semibold text-amber-700">Not Set</span>;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-bold text-[#0023BC]">Campus Transport Operations</p>
            <CampusLevelBadge isMain={isMainSchool(activeSchool)} />
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#000000]">
            Transport &amp; Drivers
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage School Vans, Outsourced parent-managed vans, and student pick &amp; drop
            assignments for <span className="font-semibold text-[#000000]">{activeSchool.name}</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {canManage && (
            <button
              type="button"
              data-tour-target="tour-transport-add-driver"
              onClick={handleOpenAdd}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-4 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>Add Driver</span>
            </button>
          )}
        </div>
      </div>

      {/* Role-scoped read-only banner for Teachers */}
      {!canManage && (
        <div className="flex flex-col gap-2 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-4 py-3 text-xs text-[#000000] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <Eye className="mt-0.5 h-4 w-4 shrink-0 text-[#0023BC]" />
            <span>
              <strong>Faculty Scoped Directory (Read-Only):</strong> Showing only unique van
              drivers transporting students from your assigned classes &amp; sections. Unrelated
              students and driver payroll details are hidden.
            </span>
          </div>
          {teacherAssignedClasses.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pl-6 sm:shrink-0 sm:pl-0">
              {teacherAssignedClasses.map((cls) => (
                <span
                  key={cls}
                  className="inline-flex items-center rounded bg-white px-2 py-0.5 text-[11px] font-bold text-[#0023BC] ring-1 ring-inset ring-[#C7D2FE] whitespace-nowrap"
                >
                  {cls}
                  {teacherAssignedSections.length > 0
                    ? ` · ${teacherAssignedSections
                        .map((s) => s.replace(/^section\s+/i, '').trim())
                        .join('/')}`
                    : ''}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              {isTeacher ? 'Your Class Drivers' : 'Total Drivers'}
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#0023BC]">
              <Bus className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-2xl font-bold tracking-tight text-[#000000] tabular-nums">
            {formatNumber(visibleDrivers.length)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {formatNumber(activeCount)} active{' '}
            {isTeacher ? 'transporting your students' : `in ${activeSchool.name}`}
          </p>
        </div>

        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">School Vans</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0023BC] text-[#B8F00F]">
              <Bus className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-2xl font-bold tracking-tight text-[#0023BC] tabular-nums">
            {formatNumber(schoolVansCount)}
          </p>
          <p className="mt-1 text-xs text-slate-500">School-managed fleet vehicles</p>
        </div>

        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Outsourced Vans</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#000000] text-[#B8F00F]">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 font-display text-2xl font-bold tracking-tight text-[#000000] tabular-nums">
            {formatNumber(outsourcedVansCount)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Parent-managed / 3rd-party vans</p>
        </div>

        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              {isTeacher ? 'Your Class Students on Van' : 'Assigned Students'}
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D9F285] bg-[#F7FDE6] text-[#000000]">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            </div>
          </div>
          <p className="mt-3 font-display text-2xl font-bold tracking-tight text-emerald-700 tabular-nums">
            {formatNumber(totalScopedAssignedStudents)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isTeacher
              ? 'Scoped to your assigned classes'
              : 'Students linked to campus vans'}
          </p>
        </div>
      </div>

      {/* Main Directory Card */}
      <div className="overflow-hidden rounded-xl border border-[#D4D8E8] bg-white">
        {/* View Switcher + Search + Van Type Filters */}
        <div className="flex flex-col gap-3 border-b border-[#D4D8E8] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* View Mode Tabs */}
            <div
              role="tablist"
              aria-label="Transport view mode"
              className="inline-flex items-center rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'DRIVERS'}
                onClick={() => setViewMode('DRIVERS')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap tabular-nums ${
                  viewMode === 'DRIVERS'
                    ? 'bg-[#0023BC] text-white'
                    : 'text-slate-600 hover:text-[#000000]'
                }`}
              >
                Drivers &amp; Vans ({visibleDrivers.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'STUDENTS'}
                onClick={() => setViewMode('STUDENTS')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap tabular-nums ${
                  viewMode === 'STUDENTS'
                    ? 'bg-[#0023BC] text-white'
                    : 'text-slate-600 hover:text-[#000000]'
                }`}
              >
                Assigned Students ({totalScopedAssignedStudents})
              </button>
            </div>

            {/* Principal-Only Payroll Notice Chip */}
            {showFinancials && viewMode === 'DRIVERS' && (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#000000] px-2.5 py-1 text-[11px] font-bold text-white">
                <Lock className="h-3 w-3 text-[#B8F00F]" />
                <span>Driver Salaries Visible to Principal / Super Admin Only</span>
              </span>
            )}
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search Input */}
            <div className="relative flex-1 lg:max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  viewMode === 'DRIVERS'
                    ? 'Search by driver name, contact no, van model, or plate...'
                    : 'Search by student name, roll no, class, vehicle, or driver...'
                }
                aria-label="Search transport"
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

            {/* Segmented Transport Type Filter Controls */}
            <div className="flex flex-wrap items-center gap-3">
              <div
                role="group"
                aria-label="Filter by transport type"
                className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] p-1"
              >
                {(
                  [
                    { value: 'ALL', label: `All Vans (${visibleDrivers.length})` },
                    { value: 'SCHOOL_VAN', label: `School Van (${schoolVansCount})` },
                    { value: 'OUTSOURCED', label: `Outsourced (${outsourcedVansCount})` },
                  ] as { value: VanFilter; label: string }[]
                ).map((tab) => {
                  const isSelected = vanFilter === tab.value;
                  return (
                    <button
                      key={tab.value}
                      type="button"
                      onClick={() => setVanFilter(tab.value)}
                      aria-pressed={isSelected}
                      className={`inline-flex min-h-[40px] sm:min-h-[32px] items-center rounded-md px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap tabular-nums ${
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
        </div>

        {/* VIEW 1: DRIVERS & VANS */}
        {viewMode === 'DRIVERS' ? (
          visibleDrivers.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#0023BC]">
                <Bus className="h-6 w-6" />
              </div>
              <h2 className="font-display text-base font-bold text-[#000000]">
                {isTeacher
                  ? 'No transport drivers are assigned to students in your classes yet.'
                  : `No transport drivers added for ${activeSchool.name} yet`}
              </h2>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                {isTeacher
                  ? 'When students in your assigned classes or sections are linked to a School Van or Outsourced van, their unique drivers will appear here automatically.'
                  : 'Add your School Vans or Outsourced parent-managed pick & drop drivers to keep gate contact numbers, plates, and student assignments organized.'}
              </p>
              {canManage && (
                <button
                  type="button"
                  onClick={handleOpenAdd}
                  className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-4 text-xs font-bold text-[#000000] hover:bg-[#A6DB09]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add First Driver</span>
                </button>
              )}
            </div>
          ) : filteredDrivers.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] text-slate-400">
                <Search className="h-5 w-5" />
              </div>
              <h2 className="font-display text-sm font-bold text-[#000000]">
                No matching drivers found
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Try a different driver name, phone number, vehicle plate, or transport filter.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setVanFilter('ALL');
                  }}
                  className="mt-3 rounded-lg border border-[#0023BC] bg-[#EEF2FF] px-3.5 py-1.5 text-xs font-bold text-[#0023BC] transition-colors hover:bg-[#0023BC] hover:text-white"
                >
                  Clear Search &amp; Filters
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop Responsive Data Table */}
              <div className="hidden w-full overflow-x-auto overscroll-x-contain md:block">
                <table className="w-full min-w-[820px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#D4D8E8] bg-[#F4F6FC] text-[11px] font-bold tracking-wide text-slate-600">
                      <th className="py-3 pl-4 pr-3">Driver Name &amp; Route</th>
                      <th className="px-3 py-3">Contact No</th>
                      <th className="px-3 py-3">Type</th>
                      <th className="px-3 py-3">Van &amp; Plate</th>
                      {showFinancials && (
                        <th className="px-3 py-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1">
                            <Banknote className="h-3.5 w-3.5 text-[#0023BC]" />
                            <span>Salary (PKR)</span>
                          </span>
                        </th>
                      )}
                      <th className="px-3 py-3">Students</th>
                      <th className="px-3 py-3">Status</th>
                      <th className="py-3 pl-3 pr-4 text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6EAF5] text-sm">
                    {filteredDrivers.map((drv) => {
                      const isConfirmingDelete = confirmDeleteId === drv.id;
                      const isCopied = copiedId === drv.id;
                      const tType = normalizeDriverTransportType(drv.transportType, drv.vanType);
                      const assignedCount = driverStudentCounts.get(drv.id) ?? 0;

                      return (
                        <tr key={drv.id} className="transition-colors hover:bg-[#F4F6FC]/70">
                          <td className="max-w-[200px] py-3 pl-4 pr-3">
                            <button
                              type="button"
                              onClick={() => setSelectedDriverId(drv.id)}
                              title={drv.driverName}
                              className="block max-w-full truncate text-left font-semibold text-[#000000] hover:text-[#0023BC]"
                            >
                              {drv.driverName}
                            </button>
                            <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                              <MapPin className="h-3 w-3 shrink-0 text-[#0023BC]" />
                              <span
                                title={drv.routeArea || 'Campus Pick & Drop'}
                                className="truncate"
                              >
                                {drv.routeArea || 'Campus Pick & Drop'}
                              </span>
                            </div>
                          </td>

                          <td className="px-3 py-3 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleCopyPhone(drv)}
                              title="Copy contact number"
                              className="group -ml-1.5 inline-flex items-center gap-1 rounded-md px-1.5 py-1 font-mono text-xs font-semibold text-[#000000] tabular-nums transition-colors hover:bg-[#EEF2FF] hover:text-[#0023BC]"
                            >
                              <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-[#0023BC]" />
                              <span>{drv.contactNo}</span>
                              {isCopied ? (
                                <Check className="h-3 w-3 shrink-0 text-emerald-600" />
                              ) : (
                                <Copy className="h-3 w-3 shrink-0 text-slate-300 group-hover:text-[#0023BC]" />
                              )}
                            </button>
                          </td>

                          <td className="px-3 py-3 whitespace-nowrap">{renderVanBadge(drv)}</td>

                          <td className="max-w-[165px] px-3 py-3">
                            <p
                              title={drv.vanName}
                              className="truncate text-xs font-bold text-[#000000]"
                            >
                              {drv.vanName}
                            </p>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1">
                              <span className="inline-flex items-center rounded border border-[#D4D8E8] bg-[#F4F6FC] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#000000] tabular-nums whitespace-nowrap">
                                {drv.vehicleNumber}
                              </span>
                              <span className="text-[10px] text-slate-500 whitespace-nowrap">
                                {tType === 'SCHOOL_VAN' ? 'School' : 'Parent'}
                              </span>
                            </div>
                          </td>

                          {showFinancials && (
                            <td className="px-3 py-3 whitespace-nowrap">{renderSalaryCell(drv)}</td>
                          )}

                          <td className="max-w-[155px] px-3 py-3">
                            <button
                              type="button"
                              onClick={() => setSelectedDriverId(drv.id)}
                              className="inline-flex items-center gap-1 rounded-md border border-[#C7D2FE] bg-[#EEF2FF] px-2 py-1 text-xs font-bold text-[#0023BC] tabular-nums transition-colors hover:bg-[#0023BC] hover:text-white whitespace-nowrap"
                            >
                              <Users className="h-3 w-3 shrink-0" />
                              <span>
                                {formatNumber(assignedCount)} student
                                {assignedCount === 1 ? '' : 's'}
                              </span>
                            </button>
                            {driverEntryById.get(drv.id)?.breakdownLabel && (
                              <p
                                title={driverEntryById.get(drv.id)?.breakdownLabel}
                                className="mt-1 truncate text-[10px] font-medium text-slate-600"
                              >
                                {driverEntryById.get(drv.id)?.breakdownLabel}
                              </p>
                            )}
                          </td>

                          <td className="px-3 py-3 whitespace-nowrap">
                            {canManage ? (
                              <button
                                type="button"
                                onClick={() => handleToggleStatus(drv)}
                                title="Click to toggle Active / Inactive"
                                className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                                  drv.status === 'ACTIVE'
                                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200 hover:bg-emerald-100'
                                    : 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200 hover:bg-slate-200'
                                }`}
                              >
                                {drv.status === 'ACTIVE' ? 'Active' : 'Inactive'}
                              </button>
                            ) : (
                              <span
                                className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-semibold whitespace-nowrap ${
                                  drv.status === 'ACTIVE'
                                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200'
                                    : 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200'
                                }`}
                              >
                                {drv.status === 'ACTIVE' ? 'Active' : 'Inactive'}
                              </span>
                            )}
                          </td>

                          <td className="py-3 pl-3 pr-4 text-right whitespace-nowrap">
                            {canManage ? (
                              isConfirmingDelete ? (
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      deleteDriver(drv.id);
                                      setConfirmDeleteId(null);
                                      if (selectedDriverId === drv.id) {
                                        setSelectedDriverId(null);
                                      }
                                    }}
                                    className="inline-flex h-8 items-center rounded-md bg-rose-600 px-2 text-xs font-bold text-white hover:bg-rose-700 whitespace-nowrap"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="inline-flex h-8 items-center rounded-md border border-[#D4D8E8] bg-white px-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <div className="inline-flex items-center gap-1">
                                  {showFinancials && isEligibleForDriverPayslip(drv) && (
                                    <button
                                      type="button"
                                      onClick={() => setPayslipDriverId(drv.id)}
                                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#B8F00F] px-2 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap"
                                    >
                                      <Receipt className="h-3.5 w-3.5 shrink-0" />
                                      <span>Payslip</span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEdit(drv)}
                                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#D4D8E8] bg-white px-2 text-xs font-semibold text-[#000000] transition-colors hover:border-[#0023BC] hover:bg-[#EEF2FF] hover:text-[#0023BC] whitespace-nowrap"
                                  >
                                    <Edit3 className="h-3.5 w-3.5 shrink-0" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (showFinancials && isEligibleForDriverPayslip(drv)) {
                                        setSettlementDriverId(drv.id);
                                      } else {
                                        setConfirmDeleteId(drv.id);
                                      }
                                    }}
                                    aria-label={`Delete ${drv.driverName}`}
                                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D4D8E8] bg-white text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              )
                            ) : (
                              <button
                                type="button"
                                onClick={() => setSelectedDriverId(drv.id)}
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-semibold text-[#0023BC] transition-colors hover:border-[#0023BC] hover:bg-[#EEF2FF] whitespace-nowrap"
                              >
                                <Eye className="h-3.5 w-3.5 shrink-0" />
                                <span>Details</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Responsive Card List */}
              <div className="divide-y divide-[#E6EAF5] md:hidden">
                {filteredDrivers.map((drv) => {
                  const isConfirmingDelete = confirmDeleteId === drv.id;
                  const assignedCount = driverStudentCounts.get(drv.id) ?? 0;

                  return (
                    <div key={drv.id} className="space-y-3 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setSelectedDriverId(drv.id)}
                            className="text-left font-display text-sm font-bold text-[#000000] hover:text-[#0023BC]"
                          >
                            {drv.driverName}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyPhone(drv)}
                            className="mt-0.5 inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#0023BC] tabular-nums"
                          >
                            <Phone className="h-3 w-3" />
                            <span>{drv.contactNo}</span>
                          </button>
                        </div>
                        {renderVanBadge(drv)}
                      </div>

                      <div className="grid grid-cols-2 gap-2 rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] p-3 text-xs">
                        <div>
                          <p className="text-[11px] text-slate-500">Van Name / Model</p>
                          <p className="font-bold text-[#000000]">{drv.vanName}</p>
                        </div>
                        <div>
                          <p className="text-[11px] text-slate-500">Vehicle Number</p>
                          <p className="font-mono font-bold text-[#000000] tabular-nums">
                            {drv.vehicleNumber}
                          </p>
                        </div>
                        {showFinancials && (
                          <div className="col-span-2 border-t border-[#D4D8E8] pt-2">
                            <p className="text-[11px] text-slate-500">Monthly Salary (PKR)</p>
                            <div className="mt-0.5">{renderSalaryCell(drv)}</div>
                          </div>
                        )}
                        {drv.routeArea && (
                          <div className="col-span-2 border-t border-[#D4D8E8] pt-2">
                            <p className="text-[11px] text-slate-500">Route</p>
                            <p className="font-medium text-slate-700">{drv.routeArea}</p>
                          </div>
                        )}
                        {driverEntryById.get(drv.id)?.breakdownLabel && (
                          <div className="col-span-2 border-t border-[#D4D8E8] pt-2">
                            <p className="text-[11px] text-slate-500">
                              {isTeacher ? 'Your Assigned Classes on This Van' : 'Class Breakdown'}
                            </p>
                            <p className="mt-0.5 font-semibold text-[#0023BC]">
                              {driverEntryById.get(drv.id)?.breakdownLabel}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold ${
                              drv.status === 'ACTIVE'
                                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200'
                                : 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200'
                            }`}
                          >
                            {drv.status === 'ACTIVE' ? 'Active' : 'Inactive'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedDriverId(drv.id)}
                            className="inline-flex min-h-[40px] items-center gap-1 rounded-md border border-[#C7D2FE] bg-[#EEF2FF] px-3 py-1.5 text-xs font-bold text-[#0023BC] tabular-nums"
                          >
                            <Users className="h-3 w-3" />
                            <span>
                              {formatNumber(assignedCount)} student
                              {assignedCount === 1 ? '' : 's'}
                            </span>
                          </button>
                        </div>

                        {canManage && (
                          <div className="flex flex-wrap items-center gap-2">
                            {isConfirmingDelete ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    deleteDriver(drv.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="min-h-[40px] rounded-md bg-rose-600 px-3 py-1.5 text-xs font-bold text-white"
                                >
                                  Confirm Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="min-h-[40px] rounded-md border border-[#D4D8E8] px-3 py-1.5 text-xs font-semibold text-slate-600"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                {showFinancials && isEligibleForDriverPayslip(drv) && (
                                  <button
                                    type="button"
                                    onClick={() => setPayslipDriverId(drv.id)}
                                    className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-[#B8F00F] px-3 py-1.5 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09]"
                                  >
                                    <Receipt className="h-3.5 w-3.5" />
                                    <span>Payslip</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleOpenEdit(drv)}
                                  className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-[#D4D8E8] bg-white px-3 py-1.5 text-xs font-semibold text-[#000000]"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (showFinancials && isEligibleForDriverPayslip(drv)) {
                                      setSettlementDriverId(drv.id);
                                    } else {
                                      setConfirmDeleteId(drv.id);
                                    }
                                  }}
                                  className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  <span>Delete</span>
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )
        ) : /* VIEW 2: ROLE-SCOPED ASSIGNED STUDENTS */
        filteredAssignedRows.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#0023BC]">
              <Users className="h-6 w-6" />
            </div>
            <h2 className="font-display text-base font-bold text-[#000000]">
              {roleScopedAssignedRows.length === 0
                ? isTeacher
                  ? 'No students from your assigned classes use campus transport yet'
                  : 'No students assigned to a driver or van yet'
                : 'No matching assigned students found'}
            </h2>
            <p className="mt-1 max-w-md text-xs text-slate-500">
              {roleScopedAssignedRows.length === 0
                ? canManage
                  ? 'Assign students when enrolling a student, inside Student Profile -> Edit Details, or by clicking any driver in the Drivers & Vans tab.'
                  : 'Only students in your assigned classes & sections who are linked to a driver appear here.'
                : 'Try clearing your search query or switching the School Van / Outsourced filter.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setVanFilter('ALL');
                }}
                className="mt-4 rounded-lg border border-[#0023BC] bg-[#EEF2FF] px-3.5 py-1.5 text-xs font-bold text-[#0023BC] transition-colors hover:bg-[#0023BC] hover:text-white"
              >
                Clear Search &amp; Filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto overscroll-x-contain">
            <table className="w-full min-w-[820px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#D4D8E8] bg-[#F4F6FC] text-[11px] font-bold tracking-wide text-slate-600">
                  <th className="px-5 py-3">Student Name</th>
                  <th className="px-5 py-3">Class &amp; Section</th>
                  <th className="px-5 py-3">Vehicle / Van</th>
                  <th className="px-5 py-3">Driver</th>
                  <th className="px-5 py-3">Route</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6EAF5] text-sm">
                {filteredAssignedRows.map(({ student, driver }) => (
                  <tr key={student.id} className="transition-colors hover:bg-[#F4F6FC]/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#000000]">{student.name}</p>
                      <p className="font-mono text-xs text-slate-500 tabular-nums">
                        {student.admissionNo}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-xs font-bold text-[#000000]">{student.className}</p>
                      <p className="text-[11px] text-slate-500">{student.section}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded border border-[#D4D8E8] bg-[#F4F6FC] px-2 py-0.5 font-mono text-xs font-bold text-[#0023BC] tabular-nums">
                          {driver.vehicleNumber}
                        </span>
                        {renderVanBadge(driver)}
                      </div>
                      <p className="mt-1 text-[11px] font-medium text-slate-600">{driver.vanName}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-xs font-semibold text-[#000000]">{driver.driverName}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums">
                        {driver.contactNo}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1 text-xs text-slate-600">
                        <MapPin className="h-3 w-3 shrink-0 text-[#0023BC]" />
                        <span>{driver.routeArea || 'Campus Pick & Drop'}</span>
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedDriverId(driver.id)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-semibold text-[#0023BC] transition-colors hover:border-[#0023BC] hover:bg-[#EEF2FF]"
                        >
                          <Bus className="h-3.5 w-3.5" />
                          <span>Van Roster</span>
                        </button>
                        {canManage && (
                          <button
                            type="button"
                            onClick={() => assignStudentToDriver(student.id, null)}
                            title={`Remove ${student.name} from ${driver.vehicleNumber}`}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-semibold text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                          >
                            <UserMinus className="h-3.5 w-3.5" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Driver Modal */}
      <AddDriverModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingDriver(null);
        }}
        editingDriver={editingDriver}
      />

      {/* Driver Details & Assigned Students Drawer */}
      <DriverDetailsDrawer
        driver={selectedDriver}
        onClose={() => setSelectedDriverId(null)}
        onEdit={canManage ? handleOpenEdit : undefined}
        onOpenPayslip={
          showFinancials ? (drv) => setPayslipDriverId(drv.id) : undefined
        }
      />

      {/* Principal-Only Driver Monthly Payslip Modal (School Van drivers only) */}
      {showFinancials && (
        <DriverPayslipModal
          driver={payslipDriver}
          onClose={() => setPayslipDriverId(null)}
        />
      )}

      {/* Driver Final Settlement / Exit PF Statement Modal before removal */}
      {showFinancials && (() => {
        const settlementDriver = settlementDriverId
          ? activeDrivers.find((d) => d.id === settlementDriverId) ?? null
          : null;
        if (!settlementDriver) return null;
        const ledger = computeEmployeeCumulativePfLedger(
          settlementDriver.id,
          activeDriverPayslips,
          { schoolId: activeSchool.id }
        );
        return (
          <EmployeePfLedgerModal
            open
            mode="SETTLEMENT"
            employeeName={settlementDriver.driverName}
            roleLabel="School Van Driver"
            departmentOrSubtitle={`${settlementDriver.vehicleNumber} · ${settlementDriver.vanName}${
              settlementDriver.routeArea ? ` · ${settlementDriver.routeArea}` : ''
            }`}
            phone={settlementDriver.contactNo}
            ledger={ledger}
            removalWarning="Removing this driver permanently clears their active vehicle record and linked payslips. Download or print the A4 PF Statement first for your audit trail."
            confirmActionLabel="Confirm Remove Driver"
            confirmActionVariant="danger"
            onConfirmAction={() => {
              deleteDriver(settlementDriver.id);
              if (selectedDriverId === settlementDriver.id) {
                setSelectedDriverId(null);
              }
              setSettlementDriverId(null);
            }}
            onClose={() => setSettlementDriverId(null)}
          />
        );
      })()}
    </div>
  );
}
