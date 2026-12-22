import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  CheckCheck,
  Save,
  ShieldAlert,
  UserCheck,
  Users,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import {
  EmployeeAttendanceStatus,
  ROLE_META,
  StaffRoleTitle,
  formatIsoDateReadable,
  formatNumber,
  getTodayIsoDate,
  isAdminRole,
  isMainSchool,
  normalizeStaffRoleName,
  sortStaffRoleLabels,
} from '../lib/types';
import { CampusLevelBadge } from '../components/ui/BrandMark';

const STATUS_OPTIONS: EmployeeAttendanceStatus[] = [
  'Present',
  'Absent',
  'Half Day',
  'On Leave',
];

interface DraftRow {
  status: EmployeeAttendanceStatus;
  remarks: string;
}

export function EmployeeAttendancePage() {
  const {
    currentUser,
    currentStaffMember,
    activeSchool,
    activeRole,
    activeDisplayRoleLabel,
    activeStaffMembers,
    activeEmployeeAttendance,
    campusStaffRoles,
    saveEmployeeAttendance,
  } = useTenant();

  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayIsoDate());
  const [roleFilter, setRoleFilter] = useState<'All' | StaffRoleTitle>('All');
  const [deptFilter, setDeptFilter] = useState<string>('All');
  const [drafts, setDrafts] = useState<Record<string, DraftRow>>({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const roleFilterOptions = useMemo(
    () => [
      'All',
      ...sortStaffRoleLabels([
        ...campusStaffRoles,
        ...activeStaffMembers.map((s) => s.roleTitle),
      ]),
    ],
    [campusStaffRoles, activeStaffMembers]
  );

  useEffect(() => {
    if (
      roleFilter !== 'All' &&
      !roleFilterOptions.some(
        (r) => r.toLowerCase() === normalizeStaffRoleName(roleFilter).toLowerCase()
      )
    ) {
      setRoleFilter('All');
    }
  }, [roleFilterOptions, roleFilter]);

  const canAccess = isAdminRole(activeRole) || activeRole === 'TEACHER';

  // Rebuild drafts whenever campus, date, or stored attendance updates
  useEffect(() => {
    const mapForDate = new Map(
      activeEmployeeAttendance
        .filter((r) => r.date === selectedDate)
        .map((r) => [r.staffId, r])
    );

    const nextDrafts: Record<string, DraftRow> = {};
    for (const member of activeStaffMembers) {
      const existing = mapForDate.get(member.id);
      nextDrafts[member.id] = {
        status: existing?.status ?? (member.status === 'On Leave' ? 'On Leave' : 'Present'),
        remarks: existing?.remarks ?? '',
      };
    }
    setDrafts(nextDrafts);
    setHasUnsavedChanges(false);
  }, [activeSchool.id, selectedDate, activeStaffMembers, activeEmployeeAttendance]);

  const departments = useMemo(() => {
    const unique = Array.from(new Set(activeStaffMembers.map((s) => s.department))).sort();
    return ['All', ...unique];
  }, [activeStaffMembers]);

  const filteredStaff = useMemo(() => {
    return activeStaffMembers.filter((member) => {
      const matchesRole =
        roleFilter === 'All' ||
        normalizeStaffRoleName(member.roleTitle).toLowerCase() ===
          normalizeStaffRoleName(roleFilter).toLowerCase();
      const matchesDept = deptFilter === 'All' || member.department === deptFilter;
      return matchesRole && matchesDept;
    });
  }, [activeStaffMembers, roleFilter, deptFilter]);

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
              Employee Attendance is available to School Admins & Teachers
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              You are viewing as{' '}
              <span className="font-semibold text-[#000000]">{ROLE_META[activeRole].label}</span>.
              Only School / Branch Admins or Teachers may view employee attendance.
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

  /* ---------------- TEACHER READ-ONLY OWN SUMMARY VIEW ---------------- */
  if (activeRole === 'TEACHER') {
    const teacherProfile = currentStaffMember;

    const myRecords = teacherProfile
      ? activeEmployeeAttendance
          .filter((r) => r.staffId === teacherProfile.id)
          .sort((a, b) => b.date.localeCompare(a.date))
      : [];

    const presentDays = myRecords.filter(
      (r) => r.status === 'Present' || r.status === 'Half Day'
    ).length;
    const leaveDays = myRecords.filter((r) => r.status === 'On Leave').length;
    const absentDays = myRecords.filter((r) => r.status === 'Absent').length;
    const rate = myRecords.length > 0 ? Math.round((presentDays / myRecords.length) * 100) : 100;

    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold text-[#0023BC]">My HR Attendance Summary</p>
              <CampusLevelBadge isMain={isMainSchool(activeSchool)} />
            </div>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#000000]">
              {teacherProfile ? teacherProfile.name : currentUser?.name ?? activeDisplayRoleLabel}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {teacherProfile
                ? [teacherProfile.roleTitle, teacherProfile.department, activeSchool.name]
                    .filter(Boolean)
                    .join(' · ')
                : `${activeSchool.name} · ${activeDisplayRoleLabel} Attendance`}
            </p>
          </div>

          <Link
            to="/dashboard/leaves"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white hover:bg-[#001B91] whitespace-nowrap self-start sm:self-auto"
          >
            <span>Apply for HR Leave</span>
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Attendance Rate</p>
            <p className="mt-2 font-display text-2xl font-bold text-emerald-700 tabular-nums">
              {rate}%
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              Based on {formatNumber(myRecords.length)} logged days
            </p>
          </div>
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Present / Half Days</p>
            <p className="mt-2 font-display text-2xl font-bold text-[#000000] tabular-nums">
              {formatNumber(presentDays)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Verified HR check-ins</p>
          </div>
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Leave Days Logged</p>
            <p className="mt-2 font-display text-2xl font-bold text-amber-700 tabular-nums">
              {formatNumber(leaveDays)}
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              {formatNumber(absentDays)} unplanned absences
            </p>
          </div>
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Remaining Leave Quota</p>
            <p className="mt-2 font-display text-2xl font-bold text-[#000000] tabular-nums">
              {teacherProfile
                ? formatNumber(
                    teacherProfile.leaveBalance.casual +
                      teacherProfile.leaveBalance.sick +
                      teacherProfile.leaveBalance.annual
                  )
                : '0'}{' '}
              <span className="text-sm font-medium text-slate-400">days</span>
            </p>
            <p className="mt-1 font-mono text-[11px] text-slate-500 tabular-nums">
              {teacherProfile
                ? `${teacherProfile.leaveBalance.casual}C · ${teacherProfile.leaveBalance.sick}S · ${teacherProfile.leaveBalance.annual}A`
                : '—'}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[#D4D8E8] bg-white overflow-hidden">
          <div className="border-b border-slate-100 px-6 py-4">
            <h2 className="font-display text-sm font-semibold text-[#000000]">
              My Attendance History
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Read-only attendance log maintained by Campus HR Administration.
            </p>
          </div>

          {myRecords.length === 0 ? (
            <div className="px-6 py-10 text-center text-xs text-slate-500">
              No attendance records logged yet for {activeSchool.name}.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                    <th className="py-3 pl-6 pr-4">Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="py-3 pl-4 pr-6">HR Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myRecords.map((rec) => (
                    <tr key={rec.id}>
                      <td className="py-3.5 pl-6 pr-4 font-mono text-xs font-medium text-[#000000] tabular-nums">
                        {formatIsoDateReadable(rec.date)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
                            rec.status === 'Present'
                              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/80'
                              : rec.status === 'Half Day'
                              ? 'bg-[#EEF2FF] text-[#001B91] ring-[#C7D2FE]'
                              : rec.status === 'On Leave'
                              ? 'bg-amber-50 text-amber-700 ring-amber-200/80'
                              : 'bg-rose-50 text-rose-700 ring-rose-200/80'
                          }`}
                        >
                          {rec.status}
                        </span>
                      </td>
                      <td className="py-3.5 pl-4 pr-6 text-xs text-slate-600">
                        {rec.remarks || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ---------------- SCHOOL ADMIN MARK & EDIT ATTENDANCE SHEET ---------------- */
  const counts = filteredStaff.reduce(
    (acc, member) => {
      const status = drafts[member.id]?.status ?? 'Present';
      acc[status] += 1;
      return acc;
    },
    { Present: 0, Absent: 0, 'Half Day': 0, 'On Leave': 0 } as Record<
      EmployeeAttendanceStatus,
      number
    >
  );

  const updateRowStatus = (staffId: string, status: EmployeeAttendanceStatus) => {
    setDrafts((prev) => ({
      ...prev,
      [staffId]: { status, remarks: prev[staffId]?.remarks ?? '' },
    }));
    setHasUnsavedChanges(true);
  };

  const updateRowRemarks = (staffId: string, remarks: string) => {
    setDrafts((prev) => ({
      ...prev,
      [staffId]: { status: prev[staffId]?.status ?? 'Present', remarks },
    }));
    setHasUnsavedChanges(true);
  };

  const handleMarkAllPresent = () => {
    setDrafts((prev) => {
      const next = { ...prev };
      for (const member of filteredStaff) {
        next[member.id] = { status: 'Present', remarks: next[member.id]?.remarks ?? '' };
      }
      return next;
    });
    setHasUnsavedChanges(true);
  };

  const handleSave = () => {
    const entries = filteredStaff.map((member) => ({
      staffId: member.id,
      status: drafts[member.id]?.status ?? 'Present',
      remarks: drafts[member.id]?.remarks ?? '',
    }));
    saveEmployeeAttendance(activeSchool.id, selectedDate, entries);
    setHasUnsavedChanges(false);
  };

  const getStatusButtonStyle = (
    status: EmployeeAttendanceStatus,
    isSelected: boolean
  ): string => {
    if (!isSelected) {
      return 'border-[#D4D8E8] bg-white text-slate-600 hover:bg-slate-50';
    }
    if (status === 'Present') {
      return 'border-emerald-600 bg-emerald-600 text-white';
    }
    if (status === 'Half Day') {
      return 'border-[#0023BC] bg-[#0023BC] text-white';
    }
    if (status === 'On Leave') {
      return 'border-amber-500 bg-amber-500 text-white';
    }
    return 'border-rose-600 bg-rose-600 text-white';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold text-[#0023BC]">HR Operations</p>
            <CampusLevelBadge isMain={isMainSchool(activeSchool)} />
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#000000]">
            Employee Attendance Sheet
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Daily staff roll call for <span className="font-semibold text-[#000000]">{activeSchool.name}</span> ·{' '}
            {formatIsoDateReadable(selectedDate)} · Principal / School Owner excluded
          </p>
        </div>

        {activeStaffMembers.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleMarkAllPresent}
              disabled={filteredStaff.length === 0}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-white px-3.5 text-xs font-semibold text-[#000000] transition-colors hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
            >
              <CheckCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>Mark All Present</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={filteredStaff.length === 0}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#001B91] disabled:opacity-50 whitespace-nowrap"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{hasUnsavedChanges ? 'Save Attendance *' : 'Save Attendance'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Live Summary Counters */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Present</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-emerald-700 tabular-nums">
            {formatNumber(counts.Present)}
          </p>
        </div>
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Absent</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-rose-700 tabular-nums">
            {formatNumber(counts.Absent)}
          </p>
        </div>
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Half Day</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-[#0023BC] tabular-nums">
            {formatNumber(counts['Half Day'])}
          </p>
        </div>
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">On Leave</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-amber-700 tabular-nums">
            {formatNumber(counts['On Leave'])}
          </p>
        </div>
      </div>

      {/* Controls + Sheet */}
      <div className="rounded-xl border border-[#D4D8E8] bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
              <CalendarDays className="h-4 w-4 text-slate-400" />
              <span>Date</span>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="h-9 rounded-lg border border-[#D4D8E8] bg-white px-2.5 font-mono text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
              />
            </label>

            <select
              aria-label="Filter by role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as 'All' | StaffRoleTitle)}
              className="h-9 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none"
            >
              {roleFilterOptions.map((r) => (
                <option key={r} value={r}>
                  {r === 'All' ? 'All Roles' : r}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by department"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none"
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d === 'All' ? 'All Departments' : d}
                </option>
              ))}
            </select>
          </div>

          <span className="font-mono text-xs text-slate-500 tabular-nums">
            Showing {formatNumber(filteredStaff.length)} of {formatNumber(activeStaffMembers.length)}{' '}
            staff
          </span>
        </div>

        {activeStaffMembers.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#0023BC]">
              <UserCheck className="h-5 w-5" />
            </div>
            <h2 className="mt-3 font-display text-sm font-semibold text-[#000000]">
              No employees added yet
            </h2>
            <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
              No employees added yet. Add teachers or staff in HR &amp; Staff Directory to mark
              employee attendance.
            </p>
            <Link
              to="/dashboard/hr"
              className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-4 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09]"
            >
              <Users className="h-3.5 w-3.5" />
              <span>Open HR &amp; Staff Directory</span>
            </Link>
          </div>
        ) : filteredStaff.length === 0 ? (
          <div className="px-6 py-10 text-center text-xs text-slate-500">
            No staff members match the selected role or department filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                  <th className="py-3 pl-5 pr-4">Employee</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Attendance Status</th>
                  <th className="py-3 pl-4 pr-5">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStaff.map((member) => {
                  const row = drafts[member.id] ?? { status: 'Present', remarks: '' };
                  return (
                    <tr key={member.id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 pl-5 pr-4">
                        <p className="font-semibold text-[#000000]">{member.name}</p>
                        <p className="text-xs text-slate-500">{member.roleTitle}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">{member.department}</td>
                      <td className="px-4 py-3.5">
                        <div className="inline-flex flex-wrap items-center gap-1.5">
                          {STATUS_OPTIONS.map((status) => {
                            const isSelected = row.status === status;
                            return (
                              <button
                                key={status}
                                type="button"
                                onClick={() => updateRowStatus(member.id, status)}
                                aria-pressed={isSelected}
                                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${getStatusButtonStyle(
                                  status,
                                  isSelected
                                )}`}
                              >
                                {status}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                      <td className="py-3.5 pl-4 pr-5">
                        <input
                          type="text"
                          value={row.remarks}
                          onChange={(e) => updateRowRemarks(member.id, e.target.value)}
                          placeholder="Optional note..."
                          className="h-8 w-full min-w-[160px] rounded-md border border-[#D4D8E8] bg-white px-2.5 text-xs text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
