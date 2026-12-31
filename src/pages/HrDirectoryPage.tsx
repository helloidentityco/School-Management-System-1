import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpenCheck,
  Briefcase,
  ChevronRight,
  Plus,
  Search,
  ShieldAlert,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import {
  ROLE_META,
  StaffMember,
  StaffRoleTitle,
  canManageStaffRoles,
  canViewFinancials,
  formatIsoDateReadable,
  formatNumber,
  formatPKR,
  getTodayIsoDate,
  isAdminRole,
  isMainSchool,
  normalizeAssignedClasses,
  normalizeAssignedSections,
  normalizeStaffRoleName,
  sortStaffRoleLabels,
} from '../lib/types';
import { CampusLevelBadge } from '../components/ui/BrandMark';
import { AddStaffModal } from '../components/hr/AddStaffModal';
import { ManageStaffRolesModal } from '../components/hr/ManageStaffRolesModal';
import { StaffProfileDrawer } from '../components/hr/StaffProfileDrawer';
import { StaffRoleSelectWithAdd } from '../components/hr/StaffRoleSelectWithAdd';
import { TeacherClassAssignModal } from '../components/hr/TeacherClassAssignModal';
import { computeEmployeeCumulativePfLedger } from '../lib/payroll-utils';
import {
  formatShiftWindowPKT,
  normalizeGraceMinutes,
} from '../lib/attendance-utils';

export function HrDirectoryPage() {
  const {
    activeSchool,
    activeRole,
    hasPermission,
    hasCampusPermission,
    activeStaffMembers,
    activeEmployeeAttendance,
    activeStaffPayslips,
    campusStaffRoles,
  } = useTenant();

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | StaffRoleTitle>('All');
  const [deptFilter, setDeptFilter] = useState<string>('All');
  const [addOpen, setAddOpen] = useState(false);
  const [manageRolesOpen, setManageRolesOpen] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);
  const [assignModalStaffId, setAssignModalStaffId] = useState<string | null>(null);

  const canAccess =
    isAdminRole(activeRole) || hasPermission('hr') || hasCampusPermission('hr');
  const canEdit = isAdminRole(activeRole) || hasCampusPermission('hr');
  const canManageRoles = canManageStaffRoles(activeRole) || hasCampusPermission('hr');
  const showFinancials = canViewFinancials(activeRole) || hasCampusPermission('payroll');

  const availableRoleFilterOptions = useMemo(
    () =>
      sortStaffRoleLabels([
        ...campusStaffRoles,
        ...activeStaffMembers.map((s) => s.roleTitle),
      ]),
    [campusStaffRoles, activeStaffMembers]
  );

  useEffect(() => {
    if (
      roleFilter !== 'All' &&
      !availableRoleFilterOptions.some(
        (r) => r.toLowerCase() === normalizeStaffRoleName(roleFilter).toLowerCase()
      )
    ) {
      setRoleFilter('All');
    }
  }, [availableRoleFilterOptions, roleFilter]);

  const departments = useMemo(() => {
    const unique = Array.from(new Set(activeStaffMembers.map((s) => s.department))).sort();
    return ['All', ...unique];
  }, [activeStaffMembers]);

  const filteredStaff = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeStaffMembers.filter((member) => {
      const matchesSearch =
        !q ||
        member.name.toLowerCase().includes(q) ||
        member.email.toLowerCase().includes(q) ||
        member.department.toLowerCase().includes(q) ||
        member.roleTitle.toLowerCase().includes(q);
      const matchesRole =
        roleFilter === 'All' ||
        normalizeStaffRoleName(member.roleTitle).toLowerCase() ===
          normalizeStaffRoleName(roleFilter).toLowerCase();
      const matchesDept = deptFilter === 'All' || member.department === deptFilter;
      return matchesSearch && matchesRole && matchesDept;
    });
  }, [activeStaffMembers, searchQuery, roleFilter, deptFilter]);

  if (!canAccess) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-rose-200 bg-white p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-rose-600">Role Access Guard</p>
            <h1 className="mt-1 font-display text-xl font-bold text-[#000000]">
              HR & Staff Directory is restricted to Campus Admins
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              You are viewing as{' '}
              <span className="font-semibold text-[#000000]">{ROLE_META[activeRole].label}</span>.
              Only School / Branch Admins may view campus staff records.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/dashboard"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#000000] px-4 text-xs font-semibold text-white hover:bg-[#171717]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Overview</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const today = getTodayIsoDate();
  const todayAttendanceMap = new Map(
    activeEmployeeAttendance.filter((r) => r.date === today).map((r) => [r.staffId, r.status])
  );

  const totalStaff = activeStaffMembers.length;
  const teachingStaff = activeStaffMembers.filter((s) => s.roleTitle === 'Teacher').length;
  const onLeaveCount = activeStaffMembers.filter(
    (s) => todayAttendanceMap.get(s.id) === 'On Leave' || s.status === 'On Leave'
  ).length;
  const activeTodayCount = activeStaffMembers.filter((s) => {
    const todayStatus = todayAttendanceMap.get(s.id);
    if (todayStatus) {
      return todayStatus === 'Present' || todayStatus === 'Late' || todayStatus === 'Half Day';
    }
    return s.status === 'Active';
  }).length;
  const totalMonthlyPayroll = activeStaffMembers.reduce(
    (sum, s) => sum + (Number.isFinite(s.monthlySalary) ? s.monthlySalary : 0),
    0
  );

  const pfByStaffId = useMemo(() => {
    const map = new Map<string, number>();
    if (!showFinancials) return map;
    for (const member of activeStaffMembers) {
      const ledger = computeEmployeeCumulativePfLedger(member.id, activeStaffPayslips, {
        schoolId: activeSchool.id,
      });
      if (ledger.totalAccumulatedPf > 0) {
        map.set(member.id, ledger.totalAccumulatedPf);
      }
    }
    return map;
  }, [showFinancials, activeStaffMembers, activeStaffPayslips, activeSchool.id]);

  const selectedStaff: StaffMember | null =
    activeStaffMembers.find((s) => s.id === selectedStaffId) ?? null;

  const assignModalStaff: StaffMember | null =
    activeStaffMembers.find((s) => s.id === assignModalStaffId) ?? null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold text-[#0023BC]">
              {canEdit ? 'HR & Staff Management' : 'Super Admin HR Summary (Read-Only)'}
            </p>
            <CampusLevelBadge isMain={isMainSchool(activeSchool)} />
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#000000]">
            {activeSchool.name} · Staff Directory
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Hired faculty and HR employee profiles, department roles, and leave quotas. The Principal /
            School Owner is managed as campus leadership and excluded from employee rosters.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {canManageRoles && (
            <button
              type="button"
              onClick={() => setManageRolesOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] px-3.5 text-xs font-bold text-[#0023BC] transition-colors hover:border-[#0023BC] hover:bg-[#E0E7FF] whitespace-nowrap"
            >
              <Briefcase className="h-3.5 w-3.5" />
              <span>Manage Roles</span>
            </button>
          )}
          {canEdit && (
            <button
              type="button"
              data-tour-target="tour-hr-add-staff"
              onClick={() => setAddOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-4 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Add Employee / Teacher</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div
        className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
          showFinancials ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
        }`}
      >
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total Staff</p>
          <p className="mt-2 font-display text-2xl font-bold text-[#000000] tabular-nums">
            {formatNumber(totalStaff)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {formatNumber(teachingStaff)} teachers · {formatNumber(totalStaff - teachingStaff)} staff
          </p>
        </div>
        {showFinancials && (
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-500">Monthly Payroll</p>
              <span className="rounded bg-[#000000] px-1.5 py-0.5 text-[10px] font-bold text-white">
                Principal-Only
              </span>
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-[#0023BC] tabular-nums">
              {formatPKR(totalMonthlyPayroll)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Combined campus salaries</p>
          </div>
        )}
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Active Today</p>
          <p className="mt-2 font-display text-2xl font-bold text-emerald-700 tabular-nums">
            {formatNumber(activeTodayCount)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Present or on duty today</p>
        </div>
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
          <p className="text-xs font-medium text-slate-500">On Leave</p>
          <p className="mt-2 font-display text-2xl font-bold text-amber-700 tabular-nums">
            {formatNumber(onLeaveCount)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Approved or marked leave</p>
        </div>
      </div>

      {/* Filter Bar + Staff Table */}
      <div className="rounded-xl border border-[#D4D8E8] bg-white overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search staff"
              placeholder="Search by name, email, role, or department..."
              className="h-10 sm:h-9 w-full rounded-lg border border-[#D4D8E8] bg-slate-50/70 pl-9 pr-8 text-xs text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear staff search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/30"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <StaffRoleSelectWithAdd
              ariaLabel="Filter by role title"
              value={roleFilter}
              onChange={(nextRole) => setRoleFilter(nextRole)}
              includeAllOption
              allOptionValue="All"
              allOptionLabel="All Roles"
              extraRoles={activeStaffMembers.map((s) => s.roleTitle)}
              size="sm"
            />

            <select
              aria-label="Filter by department"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="h-10 sm:h-9 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none"
            >
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept === 'All' ? 'All Departments' : dept}
                </option>
              ))}
            </select>
          </div>
        </div>

        {activeStaffMembers.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#0023BC]">
              <Users className="h-5 w-5" />
            </div>
            <h2 className="mt-3 font-display text-sm font-semibold text-[#000000]">
              No employees added to {activeSchool.name} yet
            </h2>
            <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
              Newly registered campuses start with 0 employees. Add your teachers, HR/admin staff,
              and support personnel to manage profiles, class assignments, and employee attendance.
            </p>
            {canEdit && (
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-4 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09]"
              >
                <UserPlus className="h-3.5 w-3.5 stroke-[2.25]" />
                <span>+ Add Employee / Teacher</span>
              </button>
            )}
          </div>
        ) : filteredStaff.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-[#000000]">No matching staff profiles</p>
            <p className="mt-1 text-xs text-slate-500">
              Try clearing your search input or role/department filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setRoleFilter('All');
                setDeptFilter('All');
              }}
              className="mt-4 inline-flex h-8 items-center rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-semibold text-[#000000] hover:bg-slate-50"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto overscroll-x-contain">
            <table className="w-full min-w-[760px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] sm:text-xs font-semibold text-slate-500">
                  <th className="py-2.5 sm:py-3 pl-4 sm:pl-5 pr-3 sm:pr-4">Employee</th>
                  <th className="px-3 sm:px-4 py-2.5 sm:py-3">Role & Department</th>
                  <th className="px-3 sm:px-4 py-2.5 sm:py-3">Assigned Classes</th>
                  {showFinancials && <th className="px-3 sm:px-4 py-2.5 sm:py-3 text-right">Monthly Salary</th>}
                  <th className="px-3 sm:px-4 py-2.5 sm:py-3">Joined</th>
                  <th className="px-3 sm:px-4 py-2.5 sm:py-3 text-right">Leave Quota (C / S / A)</th>
                  <th className="px-3 sm:px-4 py-2.5 sm:py-3">Status</th>
                  <th className="py-2.5 sm:py-3 pl-3 sm:pl-4 pr-4 sm:pr-5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStaff.map((member) => {
                  const isTeacher = member.roleTitle === 'Teacher';
                  const assignedClasses = isTeacher
                    ? normalizeAssignedClasses(member.assignedClasses)
                    : [];
                  const assignedSections = isTeacher
                    ? normalizeAssignedSections(member.assignedSections)
                    : [];
                  return (
                    <tr
                      key={member.id}
                      onClick={() => setSelectedStaffId(member.id)}
                      className="cursor-pointer transition-colors hover:bg-slate-50/80"
                    >
                      <td className="py-3.5 pl-5 pr-4">
                        <p className="font-semibold text-[#000000]">{member.name}</p>
                        <p className="text-xs text-slate-500">{member.email}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-xs font-medium text-[#000000]">{member.roleTitle}</p>
                        <p className="text-xs text-slate-500">{member.department}</p>
                        <p className="mt-0.5 font-mono text-[10px] text-slate-400 tabular-nums whitespace-nowrap">
                          {formatShiftWindowPKT(member.shiftStartTime, member.shiftEndTime)} ·{' '}
                          {normalizeGraceMinutes(member.graceMinutes)}m grace
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        {!isTeacher ? (
                          <span className="text-xs text-slate-400">—</span>
                        ) : assignedClasses.length === 0 ? (
                          <span className="inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-200">
                            Unassigned
                          </span>
                        ) : (
                          <div className="space-y-1">
                            <span className="inline-flex items-center rounded-md bg-[#B8F00F] px-2 py-0.5 text-[11px] font-bold text-[#000000] tabular-nums">
                              {assignedClasses.length === 1
                                ? '1 Class Assigned'
                                : `${assignedClasses.length} Classes Assigned`}
                            </span>
                            <p className="max-w-[230px] text-[11px] font-medium leading-snug text-slate-600">
                              {assignedClasses.join(' · ')}
                              {assignedSections.length > 0 && (
                                <span className="text-[#0023BC]">
                                  {' '}
                                  ({assignedSections.join(', ')})
                                </span>
                              )}
                            </p>
                          </div>
                        )}
                      </td>
                      {showFinancials && (
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          {member.monthlySalary > 0 ? (
                            <>
                              <p className="font-mono text-xs font-bold text-[#000000] tabular-nums">
                                {formatPKR(member.monthlySalary)}
                              </p>
                              <p className="text-[10px] font-medium text-slate-400">per month</p>
                            </>
                          ) : (
                            <span className="inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-200">
                              Not Set
                            </span>
                          )}
                          {(pfByStaffId.get(member.id) ?? 0) > 0 && (
                            <p className="mt-1 font-mono text-[10px] font-bold text-[#0023BC] tabular-nums">
                              PF: {formatPKR(pfByStaffId.get(member.id) ?? 0)}
                            </p>
                          )}
                        </td>
                      )}
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {formatIsoDateReadable(member.joiningDate)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs text-[#000000] tabular-nums whitespace-nowrap">
                        {member.leaveBalance.casual} / {member.leaveBalance.sick} /{' '}
                        {member.leaveBalance.annual}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap ${
                            member.status === 'Active'
                              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/80'
                              : 'bg-amber-50 text-amber-700 ring-amber-200/80'
                          }`}
                        >
                          {member.status}
                        </span>
                      </td>
                      <td className="py-3.5 pl-4 pr-5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {canEdit && isTeacher && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setAssignModalStaffId(member.id);
                              }}
                              className="inline-flex items-center gap-1 rounded-md border border-[#C7D2FE] bg-[#EEF2FF] px-2.5 py-1 text-xs font-semibold text-[#0023BC] transition-colors hover:bg-[#dfe7ff] whitespace-nowrap"
                            >
                              <BookOpenCheck className="h-3.5 w-3.5" />
                              <span>Assign Classes</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedStaffId(member.id);
                            }}
                            className="inline-flex items-center gap-1 rounded-md border border-[#D4D8E8] bg-white px-2.5 py-1 text-xs font-semibold text-[#000000] hover:border-[#A5B4FC] hover:text-[#0023BC] whitespace-nowrap"
                          >
                            <span>Details</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Staff Modal, Manage Roles Modal, Profile Slide-Over & Teacher Class Assignment Modal */}
      <AddStaffModal open={addOpen} onClose={() => setAddOpen(false)} />
      <ManageStaffRolesModal
        open={manageRolesOpen}
        onClose={() => setManageRolesOpen(false)}
      />
      <StaffProfileDrawer
        staff={selectedStaff}
        onClose={() => setSelectedStaffId(null)}
        onAssignClasses={(member) => setAssignModalStaffId(member.id)}
      />
      <TeacherClassAssignModal
        open={Boolean(assignModalStaff)}
        staff={assignModalStaff}
        onClose={() => setAssignModalStaffId(null)}
      />
    </div>
  );
}
