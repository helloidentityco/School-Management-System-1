import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  CheckCheck,
  Clock,
  MapPin,
  Save,
  ShieldAlert,
  UserCheck,
  Users,
  X,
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
import {
  LATES_PER_ABSENT,
  computeLateCutoffHHMM,
  computeWorkedDurationLabel,
  evaluateCheckInLateness,
  formatShiftTimePKT,
  formatShiftWindowPKT,
  getCurrentKarachiHHMM,
  getEmployeeMonthlyLateSummary,
  normalizeGraceMinutes,
  normalizeShiftEndTime,
  normalizeShiftStartTime,
} from '../lib/attendance-utils';
import { CampusLevelBadge } from '../components/ui/BrandMark';
import { TimeInput12h } from '../components/ui/TimeInput12h';
import { CampusGeofenceModal } from '../components/hr/CampusGeofenceModal';
import { MobileSelfAttendanceCard } from '../components/hr/MobileSelfAttendanceCard';
import { clampGeofenceRadius, isGeofenceConfigured } from '../lib/geofence-utils';

const STATUS_OPTIONS: EmployeeAttendanceStatus[] = [
  'Present',
  'Late',
  'Absent',
  'Half Day',
  'On Leave',
];

interface DraftRow {
  status: EmployeeAttendanceStatus;
  checkInTime: string;
  checkOutTime: string;
  remarks: string;
  manualOverride: boolean;
}

export function EmployeeAttendancePage() {
  const {
    currentUser,
    currentStaffMember,
    activeSchool,
    activeRole,
    hasPermission,
    hasCampusPermission,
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
  const [geofenceModalOpen, setGeofenceModalOpen] = useState(false);

  const selectedMonthKey = (selectedDate || getTodayIsoDate()).slice(0, 7);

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

  const isSelfServiceOnly =
    activeRole === 'TEACHER' ||
    (activeRole === 'SCHOOL_ASSOCIATE_ADMIN' && !hasCampusPermission('attendance'));
  const canAccess =
    isAdminRole(activeRole) ||
    hasPermission('attendance_employees') ||
    hasCampusPermission('attendance') ||
    isSelfServiceOnly;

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
        checkInTime: existing?.checkInTime ?? '',
        checkOutTime: existing?.checkOutTime ?? '',
        remarks: existing?.remarks ?? '',
        manualOverride: Boolean(existing?.manualOverride),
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

  const savedForDateByStaff = useMemo(() => {
    const map = new Map<string, (typeof activeEmployeeAttendance)[number]>();
    for (const rec of activeEmployeeAttendance) {
      if (rec.date === selectedDate) {
        map.set(rec.staffId, rec);
      }
    }
    return map;
  }, [activeEmployeeAttendance, selectedDate]);

  // Precompute monthly late summary (with live preview for selected date draft) per staff member
  const monthlyLateByStaff = useMemo(() => {
    const map = new Map<string, ReturnType<typeof getEmployeeMonthlyLateSummary>>();
    for (const member of activeStaffMembers) {
      const draft = drafts[member.id];
      const mergedRecords = activeEmployeeAttendance.filter(
        (r) => !(r.staffId === member.id && r.date === selectedDate)
      );
      if (draft) {
        const evalRes = draft.checkInTime
          ? evaluateCheckInLateness(draft.checkInTime, member.shiftStartTime, member.graceMinutes)
          : null;
        mergedRecords.push({
          id: `draft-${member.id}-${selectedDate}`,
          schoolId: activeSchool.id,
          staffId: member.id,
          date: selectedDate,
          status: draft.status,
          remarks: draft.remarks,
          ...(draft.checkInTime ? { checkInTime: draft.checkInTime } : {}),
          ...(draft.checkOutTime ? { checkOutTime: draft.checkOutTime } : {}),
          isLate:
            draft.status === 'Late' ||
            (!draft.manualOverride &&
              draft.status === 'Present' &&
              Boolean(evalRes?.isLate)),
          lateMinutes: evalRes?.lateMinutes ?? 0,
          manualOverride: draft.manualOverride,
          appliedShiftStartTime: normalizeShiftStartTime(member.shiftStartTime),
          appliedShiftEndTime: normalizeShiftEndTime(member.shiftEndTime),
          appliedGraceMinutes: normalizeGraceMinutes(member.graceMinutes),
        });
      }
      map.set(
        member.id,
        getEmployeeMonthlyLateSummary(member.id, selectedMonthKey, mergedRecords, {
          schoolId: activeSchool.id,
          shiftStartTime: member.shiftStartTime,
          graceMinutes: member.graceMinutes,
        })
      );
    }
    return map;
  }, [activeStaffMembers, activeEmployeeAttendance, activeSchool.id, selectedDate, selectedMonthKey, drafts]);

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
              Employee Attendance is available to School Admins &amp; Teachers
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

  /* ---------------- PERSONAL SELF-ATTENDANCE VIEW (Teachers & non-admin Associate Admins) ---------------- */
  if (isSelfServiceOnly) {
    const teacherProfile = currentStaffMember;
    const myMonthKey = getTodayIsoDate().slice(0, 7);

    const myRecords = teacherProfile
      ? activeEmployeeAttendance
          .filter((r) => r.staffId === teacherProfile.id)
          .sort((a, b) => b.date.localeCompare(a.date))
      : [];

    const presentDays = myRecords.filter(
      (r) => r.status === 'Present' || r.status === 'Late' || r.status === 'Half Day'
    ).length;
    const leaveDays = myRecords.filter((r) => r.status === 'On Leave').length;
    const absentDays = myRecords.filter((r) => r.status === 'Absent').length;
    const myLateSummary = teacherProfile
      ? getEmployeeMonthlyLateSummary(teacherProfile.id, myMonthKey, myRecords, {
          schoolId: activeSchool.id,
          shiftStartTime: teacherProfile.shiftStartTime,
          graceMinutes: teacherProfile.graceMinutes,
        })
      : null;
    const rate = myRecords.length > 0 ? Math.round((presentDays / myRecords.length) * 100) : 100;
    const shiftStart = normalizeShiftStartTime(teacherProfile?.shiftStartTime);
    const shiftEnd = normalizeShiftEndTime(teacherProfile?.shiftEndTime);
    const graceMins = normalizeGraceMinutes(teacherProfile?.graceMinutes);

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
            {teacherProfile && (
              <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs text-slate-500 tabular-nums">
                <Clock className="h-3.5 w-3.5 text-[#0023BC]" />
                <span>
                  Shift {formatShiftWindowPKT(shiftStart, shiftEnd)} · {graceMins}m grace (late
                  after {formatShiftTimePKT(computeLateCutoffHHMM(shiftStart, graceMins))} PKT)
                </span>
              </p>
            )}
          </div>

          <Link
            to="/dashboard/leaves"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white hover:bg-[#001B91] whitespace-nowrap self-start sm:self-auto"
          >
            <span>Apply for HR Leave</span>
          </Link>
        </div>

        {/* Mobile GPS Self-Attendance (Teachers & Staff ONLY; Drivers exempt) */}
        <MobileSelfAttendanceCard />

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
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
            <p className="text-xs font-medium text-slate-500">Present / Late / Half</p>
            <p className="mt-2 font-display text-2xl font-bold text-[#000000] tabular-nums">
              {formatNumber(presentDays)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Verified HR check-ins</p>
          </div>
          <div className="rounded-xl border border-orange-200 bg-orange-50/50 p-5">
            <p className="text-xs font-medium text-orange-800">Lates ({myMonthKey})</p>
            <p className="mt-2 font-display text-2xl font-bold text-orange-700 tabular-nums">
              {formatNumber(myLateSummary?.lateCount ?? 0)}
            </p>
            <p className="mt-1 font-mono text-[11px] font-semibold text-orange-800 tabular-nums">
              {myLateSummary && myLateSummary.lateConvertedAbsents > 0
                ? `${myLateSummary.lateConvertedAbsents} converted absent${
                    myLateSummary.remainingLates > 0 ? ` · ${myLateSummary.remainingLates}/3 rem.` : ''
                  }`
                : `${myLateSummary?.remainingLates ?? 0}/${LATES_PER_ABSENT} toward 1 absent`}
            </p>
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
              Read-only attendance log maintained by Campus HR Administration · Rule: 3 Lates = 1
              Absent (cumulative).
            </p>
          </div>

          {myRecords.length === 0 ? (
            <div className="px-6 py-10 text-center text-xs text-slate-500">
              No attendance records logged yet for {activeSchool.name}.
            </div>
          ) : (
            <div className="overflow-x-auto overscroll-x-contain">
              <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                    <th className="py-3 pl-6 pr-4">Date</th>
                    <th className="px-4 py-3">In / Out (PKT)</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="py-3 pl-4 pr-6">HR Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myRecords.map((rec) => {
                    const durationLabel = computeWorkedDurationLabel(
                      rec.checkInTime,
                      rec.checkOutTime
                    );
                    return (
                      <tr key={rec.id}>
                        <td className="py-3.5 pl-6 pr-4 font-mono text-xs font-medium text-[#000000] tabular-nums">
                          {formatIsoDateReadable(rec.date)}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-600 tabular-nums">
                          <div>
                            <span>
                              In: {rec.checkInTime ? formatShiftTimePKT(rec.checkInTime) : '—'}
                            </span>
                            <span className="mx-1.5 text-slate-300">|</span>
                            <span>
                              Out: {rec.checkOutTime ? formatShiftTimePKT(rec.checkOutTime) : '—'}
                            </span>
                            {rec.autoCheckedOut && (
                              <span
                                title="System Auto Check-Out (05:00 PM PKT)"
                                className="ml-1.5 inline-flex items-center rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 ring-1 ring-inset ring-slate-200 whitespace-nowrap"
                              >
                                Auto {formatShiftTimePKT(rec.checkOutTime)}
                              </span>
                            )}
                            {durationLabel && (
                              <span className="ml-1.5 rounded bg-[#F4F6FC] px-1.5 py-0.5 text-[10px] font-bold text-[#0023BC]">
                                {durationLabel}
                              </span>
                            )}
                          </div>
                          {rec.isLate && rec.lateMinutes ? (
                            <span className="text-[10px] font-bold text-orange-700">
                              +{rec.lateMinutes}m late
                            </span>
                          ) : null}
                          {rec.source === 'MOBILE_GPS' && (
                            <span
                              title={
                                rec.accuracyMeters !== undefined
                                  ? `Mobile GPS verified (±${rec.accuracyMeters}m accuracy)`
                                  : 'Mobile GPS verified'
                              }
                              className="mt-1 inline-flex items-center gap-1 rounded bg-[#EEF2FF] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0023BC] tabular-nums whitespace-nowrap"
                            >
                              <MapPin className="h-2.5 w-2.5 shrink-0" />
                              <span>
                                GPS
                                {rec.distanceMeters !== undefined ? ` · ${rec.distanceMeters}m` : ''}
                              </span>
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
                              rec.status === 'Present'
                                ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/80'
                                : rec.status === 'Late'
                                ? 'bg-orange-50 text-orange-700 ring-orange-200/80'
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

  /* ---------------- SCHOOL ADMIN MARK & EDIT ATTENDANCE SHEET ---------------- */
  const counts = filteredStaff.reduce(
    (acc, member) => {
      const status = drafts[member.id]?.status ?? 'Present';
      acc[status] += 1;
      return acc;
    },
    { Present: 0, Late: 0, Absent: 0, 'Half Day': 0, 'On Leave': 0 } as Record<
      EmployeeAttendanceStatus,
      number
    >
  );

  const totalMonthlyConvertedAbsents = filteredStaff.reduce(
    (sum, member) => sum + (monthlyLateByStaff.get(member.id)?.lateConvertedAbsents ?? 0),
    0
  );

  const getEmptyDraft = (): DraftRow => ({
    status: 'Present',
    checkInTime: '',
    checkOutTime: '',
    remarks: '',
    manualOverride: false,
  });

  const updateRowStatus = (staffId: string, status: EmployeeAttendanceStatus) => {
    setDrafts((prev) => {
      const current = prev[staffId] ?? getEmptyDraft();
      return {
        ...prev,
        [staffId]: {
          ...current,
          status,
          manualOverride: true,
        },
      };
    });
    setHasUnsavedChanges(true);
  };

  const updateRowCheckIn = (
    staffId: string,
    checkInTime: string,
    shiftStartTime?: string,
    graceMinutes?: number
  ) => {
    setDrafts((prev) => {
      const current = prev[staffId] ?? getEmptyDraft();
      let nextStatus = current.status;
      let nextManualOverride = current.manualOverride;

      const isNonArrival =
        current.status === 'Absent' ||
        current.status === 'Half Day' ||
        current.status === 'On Leave';

      // Auto-evaluate Late vs Present against shiftStartTime + graceMinutes when check-in is set
      if (checkInTime && !isNonArrival) {
        const evalRes = evaluateCheckInLateness(checkInTime, shiftStartTime, graceMinutes);
        nextStatus = evalRes.isLate ? 'Late' : 'Present';
        nextManualOverride = false;
      }

      return {
        ...prev,
        [staffId]: {
          ...current,
          checkInTime,
          status: nextStatus,
          manualOverride: nextManualOverride,
        },
      };
    });
    setHasUnsavedChanges(true);
  };

  const updateRowCheckOut = (staffId: string, checkOutTime: string) => {
    setDrafts((prev) => {
      const current = prev[staffId] ?? getEmptyDraft();
      return {
        ...prev,
        [staffId]: {
          ...current,
          checkOutTime,
        },
      };
    });
    setHasUnsavedChanges(true);
  };

  const updateRowRemarks = (staffId: string, remarks: string) => {
    setDrafts((prev) => {
      const current = prev[staffId] ?? getEmptyDraft();
      return {
        ...prev,
        [staffId]: {
          ...current,
          remarks,
        },
      };
    });
    setHasUnsavedChanges(true);
  };

  const handleMarkAllPresent = () => {
    setDrafts((prev) => {
      const next = { ...prev };
      for (const member of filteredStaff) {
        const current = next[member.id] ?? getEmptyDraft();
        next[member.id] = {
          ...current,
          status: 'Present',
          manualOverride: true,
        };
      }
      return next;
    });
    setHasUnsavedChanges(true);
  };

  const handleSave = () => {
    const entries = filteredStaff.map((member) => {
      const draft = drafts[member.id] ?? getEmptyDraft();
      const appliedShiftStartTime = normalizeShiftStartTime(member.shiftStartTime);
      const appliedShiftEndTime = normalizeShiftEndTime(member.shiftEndTime);
      const appliedGraceMinutes = normalizeGraceMinutes(member.graceMinutes);
      const evalRes = draft.checkInTime
        ? evaluateCheckInLateness(draft.checkInTime, appliedShiftStartTime, appliedGraceMinutes)
        : null;
      const isLate =
        draft.status === 'Late' ||
        (!draft.manualOverride &&
          draft.status === 'Present' &&
          Boolean(evalRes?.isLate));
      const lateMinutes = isLate ? evalRes?.lateMinutes ?? 0 : 0;

      return {
        staffId: member.id,
        status: draft.status,
        remarks: draft.remarks,
        checkInTime: draft.checkInTime || undefined,
        checkOutTime: draft.checkOutTime || undefined,
        isLate,
        lateMinutes,
        manualOverride: draft.manualOverride,
        appliedShiftStartTime,
        appliedShiftEndTime,
        appliedGraceMinutes,
      };
    });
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
    if (status === 'Late') {
      return 'border-orange-500 bg-orange-500 text-white';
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
            <span className="inline-flex items-center gap-1 rounded bg-[#EEF2FF] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0023BC]">
              <Clock className="h-2.5 w-2.5" />
              <span>3 Lates = 1 Absent (PKT)</span>
            </span>
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#000000]">
            Employee Attendance Sheet
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Daily staff roll call for{' '}
            <span className="font-semibold text-[#000000]">{activeSchool.name}</span> ·{' '}
            {formatIsoDateReadable(selectedDate)} · Principal / School Owner excluded
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {(() => {
            const geofenceCfg = activeSchool.attendanceGeofence;
            const configured = isGeofenceConfigured(geofenceCfg);
            const activeGps = Boolean(configured && geofenceCfg?.enabled);
            const radius = clampGeofenceRadius(geofenceCfg?.radiusMeters);
            return (
              <button
                type="button"
                data-tour-target="tour-attendance-geofence"
                onClick={() => setGeofenceModalOpen(true)}
                className="inline-flex min-h-[40px] sm:h-9 sm:min-h-[36px] items-center gap-1.5 rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] px-3 text-xs font-bold text-[#0023BC] transition-colors hover:bg-[#0023BC] hover:text-white whitespace-nowrap"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>{configured ? 'Campus GPS Set' : 'Set Campus GPS'}</span>
                {configured && (
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                      activeGps
                        ? 'bg-[#B8F00F] text-[#000000]'
                        : 'bg-white text-slate-600'
                    }`}
                  >
                    {activeGps ? `${radius}m` : 'Off'}
                  </span>
                )}
              </button>
            );
          })()}

          {activeStaffMembers.length > 0 && (
            <>
              <button
                type="button"
                onClick={handleMarkAllPresent}
                disabled={filteredStaff.length === 0}
                className="inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-white px-3.5 text-xs font-semibold text-[#000000] transition-colors hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
              >
                <CheckCheck className="h-3.5 w-3.5 text-emerald-600" />
                <span>Mark All Present</span>
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={filteredStaff.length === 0}
                className="inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#001B91] disabled:opacity-50 whitespace-nowrap"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{hasUnsavedChanges ? 'Save Attendance *' : 'Save Attendance'}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Live Summary Counters */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Present</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-emerald-700 tabular-nums">
            {formatNumber(counts.Present)}
          </p>
        </div>
        <div className="rounded-xl border border-orange-200 bg-orange-50/40 p-4">
          <p className="text-xs font-medium text-orange-800">Late (Today)</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-orange-700 tabular-nums">
            {formatNumber(counts.Late)}
          </p>
          <p className="mt-0.5 font-mono text-[10px] font-semibold text-orange-800 tabular-nums">
            {totalMonthlyConvertedAbsents} converted absent ({selectedMonthKey})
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
          <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto sm:gap-3">
            <label className="inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold text-slate-600">
              <CalendarDays className="h-4 w-4 text-slate-400" />
              <span>Date</span>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="min-h-[40px] sm:h-9 sm:min-h-[36px] rounded-lg border border-[#D4D8E8] bg-white px-2.5 font-mono text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
              />
            </label>

            <select
              aria-label="Filter by role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as 'All' | StaffRoleTitle)}
              className="min-h-[40px] sm:h-9 sm:min-h-[36px] rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none"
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
              className="min-h-[40px] sm:h-9 sm:min-h-[36px] rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none"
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

        <div className="border-b border-[#E6EAF5] bg-[#F4F6FC]/70 px-4 py-2 text-[11px] text-slate-600">
          Entering a <strong className="text-[#000000]">Check-In (PKT)</strong> time past an
          employee&apos;s Duty Start + Grace automatically marks them{' '}
          <strong className="text-orange-700">Late</strong>.{' '}
          <strong className="text-[#000000]">Check-Out (PKT)</strong> is manual and never triggers
          automatic salary deductions. Cumulative conversion:{' '}
          <strong className="font-mono text-[#0023BC]">Math.floor(lateCount / 3)</strong> (3 Lates =
          1 Absent).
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
          <div className="overflow-x-auto overscroll-x-contain">
            <table className="w-full min-w-[920px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                  <th className="py-3 pl-5 pr-4">Employee &amp; Shift (PKT)</th>
                  <th className="px-3 py-3">In / Out (PKT)</th>
                  <th className="px-3 py-3">Attendance Status</th>
                  <th className="px-3 py-3">Monthly Lates ({selectedMonthKey})</th>
                  <th className="py-3 pl-3 pr-5">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStaff.map((member) => {
                  const row = drafts[member.id] ?? getEmptyDraft();
                  const shiftStart = normalizeShiftStartTime(member.shiftStartTime);
                  const shiftEnd = normalizeShiftEndTime(member.shiftEndTime);
                  const graceMins = normalizeGraceMinutes(member.graceMinutes);
                  const cutoffHHMM = computeLateCutoffHHMM(shiftStart, graceMins);
                  const evalRes = row.checkInTime
                    ? evaluateCheckInLateness(row.checkInTime, shiftStart, graceMins)
                    : null;
                  const durationLabel = computeWorkedDurationLabel(
                    row.checkInTime,
                    row.checkOutTime
                  );
                  const lateSummary = monthlyLateByStaff.get(member.id);
                  const savedRec = savedForDateByStaff.get(member.id);

                  return (
                    <tr key={member.id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 pl-5 pr-4">
                        <p className="font-semibold text-[#000000]">{member.name}</p>
                        <p className="text-xs text-slate-500">
                          {member.roleTitle} · {member.department}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] font-semibold text-slate-600 tabular-nums whitespace-nowrap">
                          {formatShiftWindowPKT(shiftStart, shiftEnd)}
                        </p>
                        <p className="font-mono text-[10px] text-slate-400 tabular-nums whitespace-nowrap">
                          {graceMins}m grace → late &gt;{' '}
                          <span className="font-semibold text-[#0023BC]">
                            {formatShiftTimePKT(cutoffHHMM)}
                          </span>
                        </p>
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="flex flex-col gap-1.5">
                          {/* Check-In (PKT) */}
                          <div className="flex items-center gap-1">
                            <span className="w-6 shrink-0 font-mono text-[10px] font-bold text-slate-400">
                              In
                            </span>
                            <TimeInput12h
                              ariaLabel={`Check-in time PKT (12-hour AM/PM) for ${member.name}`}
                              value={row.checkInTime}
                              onChange={(val) =>
                                updateRowCheckIn(member.id, val, shiftStart, graceMins)
                              }
                              className="h-10 sm:h-7 w-[108px]"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateRowCheckIn(
                                  member.id,
                                  getCurrentKarachiHHMM(),
                                  shiftStart,
                                  graceMins
                                )
                              }
                              title="Set Check-In to current Asia/Karachi (PKT) time"
                              className="h-10 sm:h-7 rounded-md border border-[#C7D2FE] bg-[#EEF2FF] px-1.5 text-[10px] font-bold text-[#0023BC] hover:bg-[#0023BC] hover:text-white whitespace-nowrap"
                            >
                              Now (PKT)
                            </button>
                          </div>

                          {/* Check-Out (PKT) */}
                          <div className="flex items-center gap-1">
                            <span className="w-6 shrink-0 font-mono text-[10px] font-bold text-slate-400">
                              Out
                            </span>
                            <TimeInput12h
                              ariaLabel={`Check-out time PKT (12-hour AM/PM) for ${member.name}`}
                              value={row.checkOutTime}
                              onChange={(val) => updateRowCheckOut(member.id, val)}
                              className="h-10 sm:h-7 w-[108px]"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateRowCheckOut(member.id, getCurrentKarachiHHMM())
                              }
                              title="Set Check-Out to current Asia/Karachi (PKT) time"
                              className="h-10 sm:h-7 rounded-md border border-[#D4D8E8] bg-[#F4F6FC] px-1.5 text-[10px] font-bold text-slate-700 hover:bg-[#000000] hover:text-white whitespace-nowrap"
                            >
                              Now (PKT)
                            </button>
                            {row.checkOutTime && (
                              <button
                                type="button"
                                onClick={() => updateRowCheckOut(member.id, '')}
                                aria-label={`Clear check-out time for ${member.name}`}
                                title="Clear Check-Out time"
                                className="inline-flex h-7 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-rose-600"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            )}
                          </div>

                          {/* Compact status / duration readout */}
                          <div className="flex flex-wrap items-center gap-1.5 pl-7">
                            {evalRes?.checkInTime && evalRes.isLate && (
                              <span className="font-mono text-[10px] font-bold text-orange-700 tabular-nums">
                                +{evalRes.lateMinutes}m late
                                {row.manualOverride ? ' (manual)' : ''}
                              </span>
                            )}
                            {evalRes?.checkInTime && !evalRes.isLate && (
                              <span className="font-mono text-[10px] font-semibold text-emerald-700">
                                On time
                              </span>
                            )}
                            {durationLabel && (
                              <span className="rounded bg-[#F4F6FC] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0023BC] tabular-nums">
                                {durationLabel}
                              </span>
                            )}
                            {savedRec?.autoCheckedOut &&
                              row.checkOutTime === savedRec.checkOutTime && (
                                <span
                                  title="System Auto Check-Out (05:00 PM PKT)"
                                  className="inline-flex items-center rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 ring-1 ring-inset ring-slate-200 whitespace-nowrap"
                                >
                                  Auto {formatShiftTimePKT(savedRec.checkOutTime)}
                                </span>
                              )}
                            {savedRec?.source === 'MOBILE_GPS' && (
                              <span
                                title={
                                  savedRec.accuracyMeters !== undefined
                                    ? `Verified via Mobile GPS (±${savedRec.accuracyMeters}m accuracy)`
                                    : 'Verified via Mobile GPS'
                                }
                                className="inline-flex items-center gap-0.5 rounded bg-[#EEF2FF] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0023BC] tabular-nums whitespace-nowrap"
                              >
                                <MapPin className="h-2.5 w-2.5 shrink-0" />
                                <span>
                                  GPS
                                  {savedRec.distanceMeters !== undefined
                                    ? ` · ${savedRec.distanceMeters}m`
                                    : ''}
                                </span>
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="inline-flex flex-wrap items-center gap-1.5">
                          {STATUS_OPTIONS.map((status) => {
                            const isSelected = row.status === status;
                            return (
                              <button
                                key={status}
                                type="button"
                                onClick={() => updateRowStatus(member.id, status)}
                                aria-pressed={isSelected}
                                className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${getStatusButtonStyle(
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

                      <td className="px-3 py-3.5">
                        {lateSummary && lateSummary.lateCount > 0 ? (
                          <div
                            title={`Raw lates: ${lateSummary.lateCount} | Converted absents: Math.floor(${lateSummary.lateCount} / 3) = ${lateSummary.lateConvertedAbsents} | Remainder: ${lateSummary.remainingLates}`}
                            className="flex flex-col items-start gap-1"
                          >
                            <span
                              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums whitespace-nowrap ${
                                lateSummary.lateConvertedAbsents > 0
                                  ? 'bg-orange-100 text-orange-900 ring-1 ring-inset ring-orange-200'
                                  : 'bg-[#EEF2FF] text-[#0023BC]'
                              }`}
                            >
                              <span>
                                {lateSummary.lateCount} Late{lateSummary.lateCount === 1 ? '' : 's'}
                              </span>
                              {lateSummary.lateConvertedAbsents > 0 && (
                                <span>→ {lateSummary.lateConvertedAbsents} Abs.</span>
                              )}
                            </span>
                            <span className="font-mono text-[10px] text-slate-500 tabular-nums whitespace-nowrap">
                              {lateSummary.remainingLates}/{LATES_PER_ABSENT} toward next absent
                            </span>
                          </div>
                        ) : (
                          <span className="font-mono text-[11px] text-slate-400">0 Lates</span>
                        )}
                      </td>

                      <td className="py-3.5 pl-3 pr-5">
                        <input
                          type="text"
                          value={row.remarks}
                          onChange={(e) => updateRowRemarks(member.id, e.target.value)}
                          placeholder="Optional note..."
                          className="h-8 w-full min-w-[140px] rounded-md border border-[#D4D8E8] bg-white px-2.5 text-xs text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none"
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

      <CampusGeofenceModal
        open={geofenceModalOpen}
        onClose={() => setGeofenceModalOpen(false)}
      />
    </div>
  );
}
