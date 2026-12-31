import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpenCheck,
  CalendarDays,
  CheckCheck,
  ClipboardCheck,
  Lock,
  Save,
  Search,
  ShieldAlert,
  UserPlus,
  X,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import {
  StudentAttendanceStatus,
  formatIsoDateReadable,
  formatNumber,
  getTodayIsoDate,
  isAdminRole,
  isMainSchool,
  isStudentAssignedToTeacher,
  normalizeAssignedClasses,
  normalizeAssignedSections,
  normalizeSectionName,
  sortSectionLabels,
} from '../lib/types';
import { CampusLevelBadge } from '../components/ui/BrandMark';
import { AddStudentModal } from '../components/students/AddStudentModal';
import { TeacherClassAssignModal } from '../components/hr/TeacherClassAssignModal';
import { ClassSelectOptions } from '../components/ui/ClassSelectOptions';
import { SectionSelectWithAdd } from '../components/ui/SectionSelectWithAdd';

const STUDENT_STATUSES: StudentAttendanceStatus[] = ['Present', 'Absent', 'Late', 'Leave'];

interface DraftRow {
  status: StudentAttendanceStatus;
  remarks: string;
}

export function StudentAttendancePage() {
  const {
    schools,
    activeSchool,
    activeRole,
    hasPermission,
    activeDisplayRoleLabel,
    activeStudents,
    activeStudentAttendance,
    studentAttendance,
    currentStudent,
    currentStaffMember,
    getSectionsForClass,
    saveStudentAttendance,
    hasCampusPermission,
  } = useTenant();

  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayIsoDate());
  const [selectedClass, setSelectedClass] = useState<string>('All');
  const [selectedSection, setSelectedSection] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [drafts, setDrafts] = useState<Record<string, DraftRow>>({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastQuickSavedLabel, setLastQuickSavedLabel] = useState<string | null>(null);
  const [addStudentOpen, setAddStudentOpen] = useState(false);
  const [assignClassesOpen, setAssignClassesOpen] = useState(false);

  const lastScopeKeyRef = useRef<string>('');

  const canManageAttendance = isAdminRole(activeRole) || hasCampusPermission('attendance');
  const canAccess =
    canManageAttendance ||
    hasPermission('attendance_students') ||
    activeRole === 'TEACHER' ||
    activeRole === 'STUDENT_PARENT';

  const isTeacherRole = activeRole === 'TEACHER';

  const teacherAssignedClasses = useMemo(
    () => (isTeacherRole ? normalizeAssignedClasses(currentStaffMember?.assignedClasses) : []),
    [isTeacherRole, currentStaffMember]
  );

  const teacherAssignedSections = useMemo(
    () => (isTeacherRole ? normalizeAssignedSections(currentStaffMember?.assignedSections) : []),
    [isTeacherRole, currentStaffMember]
  );

  const isTeacherUnassigned = isTeacherRole && teacherAssignedClasses.length === 0;

  // Strictly scope eligible students: Teachers only see students in their assigned class(es)/section(s)
  const eligibleStudents = useMemo(() => {
    if (!isTeacherRole) return activeStudents;
    if (teacherAssignedClasses.length === 0) return [];
    return activeStudents.filter((stu) =>
      isStudentAssignedToTeacher(stu, currentStaffMember)
    );
  }, [isTeacherRole, activeStudents, teacherAssignedClasses.length, currentStaffMember]);

  const poolStudentSections = useMemo(() => {
    const pool =
      selectedClass === 'All'
        ? eligibleStudents
        : eligibleStudents.filter((s) => s.className === selectedClass);
    return sortSectionLabels(pool.map((s) => s.section));
  }, [eligibleStudents, selectedClass]);

  const sections = useMemo(() => {
    if (isTeacherRole) {
      if (teacherAssignedSections.length > 0) {
        return teacherAssignedSections.length === 1
          ? [...teacherAssignedSections]
          : ['All', ...teacherAssignedSections];
      }
      const campusSecs = getSectionsForClass(selectedClass === 'All' ? 'ALL' : selectedClass);
      const baseSections =
        poolStudentSections.length > 0
          ? sortSectionLabels([...campusSecs, ...poolStudentSections])
          : campusSecs;
      return ['All', ...baseSections];
    }

    const campusSecs = getSectionsForClass(selectedClass === 'All' ? 'ALL' : selectedClass);
    const unique = sortSectionLabels([...campusSecs, ...poolStudentSections]);
    return ['All', ...unique];
  }, [
    isTeacherRole,
    teacherAssignedSections,
    getSectionsForClass,
    selectedClass,
    poolStudentSections,
  ]);

  // Reset class/section/search filters cleanly when switching campuses or roles
  useEffect(() => {
    if (isTeacherRole && teacherAssignedClasses.length === 1) {
      setSelectedClass(teacherAssignedClasses[0]);
    } else {
      setSelectedClass('All');
    }
    if (isTeacherRole && teacherAssignedSections.length === 1) {
      setSelectedSection(teacherAssignedSections[0]);
    } else {
      setSelectedSection('All');
    }
    setSearchQuery('');
    setLastQuickSavedLabel(null);
  }, [activeSchool.id, isTeacherRole, teacherAssignedClasses, teacherAssignedSections]);

  // Keep selectedClass strictly within teacherAssignedClasses for Teachers
  useEffect(() => {
    if (!isTeacherRole) return;
    if (teacherAssignedClasses.length === 1) {
      if (selectedClass !== teacherAssignedClasses[0]) {
        setSelectedClass(teacherAssignedClasses[0]);
      }
      return;
    }
    if (
      selectedClass !== 'All' &&
      !teacherAssignedClasses.includes(selectedClass as (typeof teacherAssignedClasses)[number])
    ) {
      setSelectedClass('All');
    }
  }, [isTeacherRole, teacherAssignedClasses, selectedClass]);

  // Reset section if no longer valid for selectedClass
  useEffect(() => {
    if (sections.length === 1) {
      if (selectedSection !== sections[0]) {
        setSelectedSection(sections[0]);
      }
      return;
    }
    if (selectedSection !== 'All' && !sections.includes(selectedSection)) {
      setSelectedSection('All');
    }
  }, [sections, selectedSection]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return eligibleStudents.filter((stu) => {
      const matchesClass = selectedClass === 'All' || stu.className === selectedClass;
      const matchesSection =
        selectedSection === 'All' ||
        normalizeSectionName(stu.section).toLowerCase() ===
          normalizeSectionName(selectedSection).toLowerCase();
      const matchesSearch =
        !q ||
        stu.name.toLowerCase().includes(q) ||
        stu.admissionNo.toLowerCase().includes(q) ||
        stu.className.toLowerCase().includes(q) ||
        stu.section.toLowerCase().includes(q) ||
        `${stu.className} ${stu.section}`.toLowerCase().includes(q);
      return matchesClass && matchesSection && matchesSearch;
    });
  }, [eligibleStudents, selectedClass, selectedSection, searchQuery]);

  // Sync draft attendance state from persisted studentAttendance for selected date
  useEffect(() => {
    const scopeKey = `${activeSchool.id}|${selectedDate}|${activeRole}`;
    const scopeChanged = lastScopeKeyRef.current !== scopeKey;
    lastScopeKeyRef.current = scopeKey;

    const mapForDate = new Map(
      activeStudentAttendance
        .filter((r) => r.date === selectedDate)
        .map((r) => [r.studentId, r])
    );

    setDrafts((prev) => {
      const nextDrafts: Record<string, DraftRow> = {};
      for (const stu of eligibleStudents) {
        const existing = mapForDate.get(stu.id);
        const prevRow = !scopeChanged ? prev[stu.id] : undefined;
        nextDrafts[stu.id] = {
          status: existing?.status ?? prevRow?.status ?? 'Present',
          remarks:
            !scopeChanged && prevRow && prevRow.remarks !== (existing?.remarks ?? '')
              ? prevRow.remarks
              : existing?.remarks ?? '',
        };
      }
      return nextDrafts;
    });

    if (scopeChanged) {
      setHasUnsavedChanges(false);
      setLastQuickSavedLabel(null);
    }
  }, [activeSchool.id, selectedDate, activeRole, eligibleStudents, activeStudentAttendance]);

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
              Student Attendance is scoped to Teachers, School Admins &amp; Students
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Your current role does not have access to this attendance sheet.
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

  /* ---------------- INDIVIDUAL STUDENT READ-ONLY VIEW ---------------- */
  if (activeRole === 'STUDENT_PARENT') {
    if (!currentStudent) {
      return (
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-8 text-center">
          <h1 className="font-display text-lg font-bold text-[#000000]">
            Student Profile Not Found
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Your session is not linked to an active student record.
          </p>
        </div>
      );
    }

    const studentCampus = schools.find((s) => s.id === currentStudent.schoolId) ?? activeSchool;
    const studentLogs = studentAttendance
      .filter((r) => r.studentId === currentStudent.id)
      .sort((a, b) => b.date.localeCompare(a.date));

    const presentCount = studentLogs.filter((r) => r.status === 'Present').length;
    const lateCount = studentLogs.filter((r) => r.status === 'Late').length;
    const absentCount = studentLogs.filter((r) => r.status === 'Absent').length;
    const leaveCount = studentLogs.filter((r) => r.status === 'Leave').length;
    const attendancePct =
      studentLogs.length > 0
        ? Math.round(((presentCount + lateCount) / studentLogs.length) * 1000) / 10
        : 100;

    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold text-[#0023BC]">
                My Attendance Summary (Read-Only)
              </p>
              <CampusLevelBadge isMain={isMainSchool(studentCampus)} />
            </div>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#000000]">
              {currentStudent.name}
            </h1>
            <p className="mt-1 text-xs text-slate-600">
              {currentStudent.className} · {currentStudent.section} · Admission{' '}
              <span className="font-mono text-[#000000]">{currentStudent.admissionNo}</span> ·{' '}
              {studentCampus.name}
            </p>
          </div>
        </div>

        {/* Student Summary KPIs */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Attendance Rate</p>
            <p className="mt-2 font-display text-2xl font-bold text-emerald-700 tabular-nums">
              {attendancePct.toFixed(1)}%
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              {formatNumber(studentLogs.length)} recorded school days
            </p>
          </div>
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Present Days</p>
            <p className="mt-2 font-display text-2xl font-bold text-[#000000] tabular-nums">
              {formatNumber(presentCount)}
            </p>
            <p className="mt-1 text-xs text-slate-500">On-time attendance</p>
          </div>
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Late Arrivals</p>
            <p className="mt-2 font-display text-2xl font-bold text-amber-700 tabular-nums">
              {formatNumber(lateCount)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Logged tardies</p>
          </div>
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Absent / Leave</p>
            <p className="mt-2 font-display text-2xl font-bold text-rose-700 tabular-nums">
              {formatNumber(absentCount + leaveCount)}
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              {formatNumber(absentCount)} absent · {formatNumber(leaveCount)} approved leave
            </p>
          </div>
        </div>

        {/* Chronological Student Attendance Log */}
        <div className="rounded-xl border border-[#D4D8E8] bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <h2 className="font-display text-sm font-semibold text-[#000000]">
                Daily Attendance Register
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Updates live whenever faculty save attendance for {currentStudent.className} ·{' '}
                {currentStudent.section}.
              </p>
            </div>
            <Link
              to="/dashboard/leaves"
              className="text-xs font-semibold text-[#0023BC] hover:underline whitespace-nowrap"
            >
              Request Student Leave →
            </Link>
          </div>

          {studentLogs.length === 0 ? (
            <div className="px-6 py-10 text-center text-xs text-slate-500">
              No daily attendance entries recorded yet for {currentStudent.name}.
            </div>
          ) : (
            <div className="overflow-x-auto overscroll-x-contain">
              <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                    <th className="py-3 pl-6 pr-4">Date</th>
                    <th className="px-4 py-3">Class & Section</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="py-3 pl-4 pr-6">Teacher Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {studentLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-3.5 pl-6 pr-4 font-mono text-xs font-medium text-[#000000] tabular-nums">
                        {formatIsoDateReadable(log.date)}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {log.className} · {log.section}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
                            log.status === 'Present'
                              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/80'
                              : log.status === 'Late'
                              ? 'bg-amber-50 text-amber-700 ring-amber-200/80'
                              : log.status === 'Leave'
                              ? 'bg-[#EEF2FF] text-[#001B91] ring-[#C7D2FE]'
                              : 'bg-rose-50 text-rose-700 ring-rose-200/80'
                          }`}
                        >
                          {log.status}
                        </span>
                      </td>
                      <td className="py-3.5 pl-4 pr-6 text-xs text-slate-600">
                        {log.remarks || '—'}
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

  /* ---------------- TEACHER & SCHOOL ADMIN MARKING SHEET ---------------- */
  const counts = filteredStudents.reduce(
    (acc, stu) => {
      const status = drafts[stu.id]?.status ?? 'Present';
      acc[status] += 1;
      return acc;
    },
    { Present: 0, Absent: 0, Late: 0, Leave: 0 } as Record<StudentAttendanceStatus, number>
  );

  const totalVisible = filteredStudents.length;
  const attendancePercentage =
    totalVisible > 0
      ? Math.round(((counts.Present + counts.Late) / totalVisible) * 1000) / 10
      : 0;

  // Quick status toggle persists immediately to localStorage via saveStudentAttendance
  const updateRowStatus = (studentId: string, status: StudentAttendanceStatus) => {
    const stu = eligibleStudents.find((s) => s.id === studentId);
    if (!stu) return;

    const existingRemarks = drafts[studentId]?.remarks ?? '';
    setDrafts((prev) => ({
      ...prev,
      [studentId]: { status, remarks: prev[studentId]?.remarks ?? '' },
    }));

    const res = saveStudentAttendance(
      activeSchool.id,
      selectedDate,
      [
        {
          studentId: stu.id,
          className: stu.className,
          section: stu.section,
          status,
          remarks: existingRemarks,
        },
      ],
      { silentToast: true }
    );

    if (res.ok && res.savedCount > 0) {
      setLastQuickSavedLabel(`${stu.name} marked ${status}`);
    }
  };

  const updateRowRemarks = (studentId: string, remarks: string) => {
    setDrafts((prev) => ({
      ...prev,
      [studentId]: { status: prev[studentId]?.status ?? 'Present', remarks },
    }));
    setHasUnsavedChanges(true);
  };

  // Bulk Mark All Present persists immediately for the currently filtered (assigned) students
  const handleMarkAllPresent = () => {
    if (filteredStudents.length === 0 || isTeacherUnassigned) return;

    const entries = filteredStudents.map((stu) => ({
      studentId: stu.id,
      className: stu.className,
      section: stu.section,
      status: 'Present' as StudentAttendanceStatus,
      remarks: drafts[stu.id]?.remarks ?? '',
    }));

    setDrafts((prev) => {
      const next = { ...prev };
      for (const stu of filteredStudents) {
        next[stu.id] = { status: 'Present', remarks: next[stu.id]?.remarks ?? '' };
      }
      return next;
    });

    const res = saveStudentAttendance(activeSchool.id, selectedDate, entries);
    if (res.ok) {
      setHasUnsavedChanges(false);
      setLastQuickSavedLabel(
        `Marked ${res.savedCount} ${res.savedCount === 1 ? 'student' : 'students'} Present`
      );
    }
  };

  const handleSave = () => {
    if (filteredStudents.length === 0 || isTeacherUnassigned) return;

    const entries = filteredStudents.map((stu) => ({
      studentId: stu.id,
      className: stu.className,
      section: stu.section,
      status: drafts[stu.id]?.status ?? 'Present',
      remarks: drafts[stu.id]?.remarks ?? '',
    }));

    const res = saveStudentAttendance(activeSchool.id, selectedDate, entries);
    if (res.ok) {
      setHasUnsavedChanges(false);
      setLastQuickSavedLabel(
        `Saved ${res.savedCount} ${res.savedCount === 1 ? 'entry' : 'entries'}`
      );
    }
  };

  const getStatusButtonStyle = (status: StudentAttendanceStatus, isSelected: boolean): string => {
    if (!isSelected) {
      return 'border-[#D4D8E8] bg-white text-slate-600 hover:bg-slate-50';
    }
    if (status === 'Present') return 'border-[#B8F00F] bg-[#B8F00F] font-bold text-[#000000]';
    if (status === 'Late') return 'border-amber-500 bg-amber-500 font-semibold text-white';
    if (status === 'Leave') return 'border-[#0023BC] bg-[#0023BC] font-semibold text-white';
    return 'border-rose-600 bg-rose-600 font-semibold text-white';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold text-[#0023BC]">
              {isTeacherRole ? `${activeDisplayRoleLabel} Roll Call · Assigned Classes Only` : 'Academic Operations'}
            </p>
            <CampusLevelBadge isMain={isMainSchool(activeSchool)} />
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#000000]">
            Student Attendance Sheet
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Daily class attendance for{' '}
            <span className="font-semibold text-[#000000]">{activeSchool.name}</span> ·{' '}
            {formatIsoDateReadable(selectedDate)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {canManageAttendance && (
            <>
              <button
                type="button"
                onClick={() => setAssignClassesOpen(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-3.5 text-xs font-bold text-[#000000] transition-colors hover:bg-[#a6da0c] whitespace-nowrap"
              >
                <BookOpenCheck className="h-3.5 w-3.5" />
                <span>Manage Teacher Classes</span>
              </button>
              <button
                type="button"
                onClick={() => setAddStudentOpen(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] px-3.5 text-xs font-semibold text-[#0023BC] transition-colors hover:bg-[#dfe7ff] whitespace-nowrap"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>+ Add Student</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleMarkAllPresent}
            disabled={totalVisible === 0 || isTeacherUnassigned}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-white px-3.5 text-xs font-semibold text-[#000000] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
          >
            <CheckCheck className="h-3.5 w-3.5 text-[#0023BC]" />
            <span>Mark All Present</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={totalVisible === 0 || isTeacherUnassigned}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#001B91] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{hasUnsavedChanges ? 'Save Attendance *' : 'Save Attendance'}</span>
          </button>
        </div>
      </div>

      {/* Modals for School Admin */}
      <AddStudentModal
        open={addStudentOpen}
        onClose={() => setAddStudentOpen(false)}
        defaultClassName={selectedClass !== 'All' ? selectedClass : undefined}
        defaultSection={selectedSection !== 'All' ? selectedSection : undefined}
        onCreated={(stu) => {
          if (selectedClass !== 'All' && stu.className !== selectedClass) {
            setSelectedClass(stu.className);
          }
          if (selectedSection !== 'All' && stu.section !== selectedSection) {
            setSelectedSection(stu.section);
          }
        }}
      />

      {canManageAttendance && (
        <TeacherClassAssignModal
          open={assignClassesOpen}
          allowTeacherPicker
          onClose={() => setAssignClassesOpen(false)}
        />
      )}

      {/* Teacher Assigned Classes Scope Banner */}
      {isTeacherRole && (
        <div className="rounded-xl border border-[#0023BC]/20 bg-[#0023BC] p-4 text-white">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                  <Lock className="h-3.5 w-3.5 text-[#B8F00F]" />
                  <span>
                    {currentStaffMember?.name ?? activeDisplayRoleLabel} · Assigned Roll Call Scope
                  </span>
                </span>
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] tabular-nums ${
                    teacherAssignedClasses.length > 0
                      ? 'bg-[#B8F00F] font-bold text-[#000000]'
                      : 'bg-amber-300 font-bold text-[#000000]'
                  }`}
                >
                  {teacherAssignedClasses.length === 0
                    ? '0 Classes Assigned'
                    : teacherAssignedClasses.length === 1
                    ? '1 Class Assigned'
                    : `${teacherAssignedClasses.length} Classes Assigned`}
                </span>
                {teacherAssignedSections.length > 0 && (
                  <span className="inline-flex items-center rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-semibold text-white">
                    {teacherAssignedSections.join(', ')}
                  </span>
                )}
              </div>
              <p className="text-xs text-white/80">
                You can only view students and mark Present / Absent / Late / Leave attendance for
                your assigned class(es) at {activeSchool.name}.
              </p>
            </div>

            {teacherAssignedClasses.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {teacherAssignedClasses.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setSelectedClass('All')}
                    className={`rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                      selectedClass === 'All'
                        ? 'bg-[#B8F00F] font-bold text-[#000000]'
                        : 'bg-white/15 font-semibold text-white hover:bg-white/25'
                    }`}
                  >
                    All Assigned ({teacherAssignedClasses.length})
                  </button>
                )}
                {teacherAssignedClasses.map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => setSelectedClass(cls)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                      selectedClass === cls
                        ? 'bg-[#B8F00F] font-bold text-[#000000]'
                        : 'bg-white/15 font-semibold text-white hover:bg-white/25'
                    }`}
                  >
                    {cls}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Unassigned Teacher Empty Guard (Hides all students & controls) */}
      {isTeacherUnassigned ? (
        <div className="rounded-xl border border-[#D4D8E8] bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#0023BC]">
            <BookOpenCheck className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-[#000000]">
            No classes assigned yet. Please ask School Admin to assign your class(es).
          </h2>
          <p className="mx-auto mt-2 max-w-md text-xs text-slate-600">
            Student attendance is restricted strictly to teachers&apos; assigned classes. Once your
            School or Branch Admin assigns one or more classes in HR &amp; Staff Directory, your
            assigned class roster will appear here automatically.
          </p>
          <div className="mt-6 flex items-center justify-center">
            <Link
              to="/dashboard"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#000000] px-4 text-xs font-semibold text-white hover:bg-[#171717]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Overview</span>
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Live Counters + Percentage */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <div className="rounded-xl border border-[#D4D8E8] bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Attendance Rate</p>
              <p className="mt-1.5 font-display text-2xl font-bold text-[#000000] tabular-nums">
                {attendancePercentage.toFixed(1)}%
              </p>
            </div>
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
              <p className="text-xs font-medium text-slate-500">Late</p>
              <p className="mt-1.5 font-display text-2xl font-bold text-amber-700 tabular-nums">
                {formatNumber(counts.Late)}
              </p>
            </div>
            <div className="rounded-xl border border-[#D4D8E8] bg-white p-4 col-span-2 lg:col-span-1">
              <p className="text-xs font-medium text-slate-500">Leave</p>
              <p className="mt-1.5 font-display text-2xl font-bold text-[#0023BC] tabular-nums">
                {formatNumber(counts.Leave)}
              </p>
            </div>
          </div>

          {/* Controls & Sheet */}
          <div className="rounded-xl border border-[#D4D8E8] bg-white overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
              <div className="flex flex-1 flex-wrap items-center gap-3">
                <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label="Search student"
                    placeholder="Search student by name, ID, class..."
                    className="h-9 w-full rounded-lg border border-[#D4D8E8] bg-slate-50/70 pl-9 pr-8 text-xs text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear student search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/30"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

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
                  aria-label="Select class"
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="h-9 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none"
                >
                  {isTeacherRole ? (
                    <>
                      {teacherAssignedClasses.length > 1 && (
                        <option value="All">
                          All Assigned Classes ({teacherAssignedClasses.length})
                        </option>
                      )}
                      {teacherAssignedClasses.map((cls) => (
                        <option key={cls} value={cls}>
                          {cls}
                        </option>
                      ))}
                    </>
                  ) : (
                    <ClassSelectOptions includeAll allValue="All" allLabel="All Classes" />
                  )}
                </select>

                <SectionSelectWithAdd
                  ariaLabel="Select section"
                  classNameValue={selectedClass === 'All' ? 'ALL' : selectedClass}
                  value={selectedSection}
                  onChange={setSelectedSection}
                  includeAllOption={!(isTeacherRole && teacherAssignedSections.length === 1)}
                  allOptionValue="All"
                  allOptionLabel="All Sections"
                  extraSections={
                    isTeacherRole && teacherAssignedSections.length > 0
                      ? undefined
                      : poolStudentSections
                  }
                  allowedSectionsOverride={
                    isTeacherRole && teacherAssignedSections.length > 0
                      ? teacherAssignedSections
                      : undefined
                  }
                  size="sm"
                />
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {lastQuickSavedLabel && !hasUnsavedChanges && (
                  <span className="inline-flex items-center rounded-md bg-[#B8F00F] px-2 py-0.5 text-[11px] font-bold text-[#000000]">
                    {lastQuickSavedLabel}
                  </span>
                )}
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {formatNumber(totalVisible)} {totalVisible === 1 ? 'student' : 'students'} in
                  sheet
                </span>
              </div>
            </div>

            {eligibleStudents.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#0023BC]">
                  <ClipboardCheck className="h-5 w-5" />
                </div>
                <h2 className="mt-3 font-display text-sm font-semibold text-[#000000]">
                  {isTeacherRole
                    ? 'No students enrolled in your assigned class(es) yet'
                    : `No students enrolled in ${activeSchool.name} yet`}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {isTeacherRole
                    ? `Assigned class(es): ${teacherAssignedClasses.join(', ')}. Ask School Admin to enroll students or assign additional classes.`
                    : 'Switch to a pre-seeded campus (Al-Huda, Korangi, Gulshan, or Crescent) to test live student roll call sheets.'}
                </p>
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                  <Search className="h-5 w-5" />
                </div>
                <h2 className="mt-3 font-display text-sm font-semibold text-[#000000]">
                  No matching students found
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {searchQuery.trim()
                    ? `No student matched "${searchQuery.trim()}" in ${
                        selectedClass === 'All'
                          ? isTeacherRole
                            ? 'your assigned classes'
                            : 'all classes'
                          : selectedClass
                      }${selectedSection !== 'All' ? ` · ${selectedSection}` : ''}.`
                    : 'No students match the selected class and section filters.'}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  {searchQuery.trim() && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#000000] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#171717]"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Clear Search</span>
                    </button>
                  )}
                  {(selectedClass !== 'All' || selectedSection !== 'All') && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedClass(
                          isTeacherRole && teacherAssignedClasses.length === 1
                            ? teacherAssignedClasses[0]
                            : 'All'
                        );
                        setSelectedSection(
                          isTeacherRole && teacherAssignedSections.length === 1
                            ? teacherAssignedSections[0]
                            : 'All'
                        );
                      }}
                      className="inline-flex h-8 items-center rounded-lg border border-[#D4D8E8] bg-white px-3.5 text-xs font-semibold text-[#000000] transition-colors hover:bg-slate-50"
                    >
                      {isTeacherRole ? 'Show All Assigned Classes' : 'Show All Classes'}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto overscroll-x-contain">
                <table className="w-full min-w-[680px] border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                      <th className="py-3 pl-5 pr-4">Admission No</th>
                      <th className="px-4 py-3">Student</th>
                      <th className="px-4 py-3">Class & Section</th>
                      <th className="px-4 py-3">Attendance Status</th>
                      <th className="py-3 pl-4 pr-5">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.map((stu) => {
                      const row = drafts[stu.id] ?? { status: 'Present', remarks: '' };
                      return (
                        <tr key={stu.id} className="hover:bg-slate-50/60">
                          <td className="py-3.5 pl-5 pr-4 font-mono text-xs font-medium text-slate-600 tabular-nums whitespace-nowrap">
                            {stu.admissionNo}
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-semibold text-[#000000]">{stu.name}</p>
                            <p className="text-xs text-slate-500">Guardian: {stu.parentName}</p>
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                            {stu.className} · {stu.section}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="inline-flex flex-wrap items-center gap-1.5">
                              {STUDENT_STATUSES.map((status) => {
                                const isSelected = row.status === status;
                                return (
                                  <button
                                    key={status}
                                    type="button"
                                    onClick={() => updateRowStatus(stu.id, status)}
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
                              onChange={(e) => updateRowRemarks(stu.id, e.target.value)}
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
        </>
      )}
    </div>
  );
}
