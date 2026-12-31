import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  Building2,
  CheckCircle2,
  CreditCard,
  Eye,
  GraduationCap,
  IdCard,
  Layers,
  Search,
  ShieldAlert,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import {
  ALL_CLASS_OPTIONS,
  canManageSections,
  canViewFinancials,
  formatIsoDateReadable,
  formatNumber,
  formatPKR,
  getPlanStudentCap,
  getStudentContactPhone,
  getStudentFatherName,
  isAdminRole,
} from '../lib/types';
import { AddStudentModal } from '../components/students/AddStudentModal';
import { StudentProfileDrawer } from '../components/students/StudentProfileDrawer';
import { StudentIdCardModal } from '../components/students/StudentIdCardModal';
import { ClassSelectOptions } from '../components/ui/ClassSelectOptions';
import { SectionSelectWithAdd } from '../components/ui/SectionSelectWithAdd';

function getStudentInitials(name: string): string {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function StudentsDirectoryPage() {
  const {
    activeRole,
    hasPermission,
    hasCampusPermission,
    activeSchool,
    plans,
    activeStudents,
    getSectionsForClass,
    openBillingModal,
  } = useTenant();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState<string>('ALL');
  const [selectedSection, setSelectedSection] = useState<string>('ALL');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [idCardStudentId, setIdCardStudentId] = useState<string | null>(null);

  const selectedStudent = useMemo(
    () => activeStudents.find((s) => s.id === selectedStudentId) ?? null,
    [activeStudents, selectedStudentId]
  );

  const idCardStudent = useMemo(
    () => activeStudents.find((s) => s.id === idCardStudentId) ?? null,
    [activeStudents, idCardStudentId]
  );

  const canManageStudents = isAdminRole(activeRole) || hasCampusPermission('students');
  const canViewDirectory =
    canManageStudents || hasPermission('students');
  const showFinancials = canViewFinancials(activeRole) || hasCampusPermission('fees');

  const planCap = useMemo(() => getPlanStudentCap(activeSchool, plans), [activeSchool, plans]);
  const totalEnrolled = Math.max(activeSchool.stats.studentsCount, activeStudents.length);
  const capacityPct =
    planCap.limit !== null && planCap.limit > 0
      ? Math.min(100, Math.round((totalEnrolled / planCap.limit) * 100))
      : null;
  const isAtCap = planCap.limit !== null && totalEnrolled >= planCap.limit;

  const availableClasses = useMemo(() => {
    const set = new Set<string>(activeStudents.map((s) => s.className));
    return (ALL_CLASS_OPTIONS as readonly string[]).filter((g) => set.has(g)).concat(
      Array.from(set).filter((g) => !(ALL_CLASS_OPTIONS as readonly string[]).includes(g))
    );
  }, [activeStudents]);

  const activeSectionsCount = useMemo(() => {
    const cohorts = new Set(activeStudents.map((s) => `${s.className}::${s.section}`));
    return cohorts.size;
  }, [activeStudents]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeStudents.filter((stu) => {
      if (selectedClass !== 'ALL' && stu.className !== selectedClass) return false;
      if (selectedSection !== 'ALL' && stu.section !== selectedSection) return false;
      if (!q) return true;
      return (
        stu.name.toLowerCase().includes(q) ||
        stu.admissionNo.toLowerCase().includes(q) ||
        stu.loginId.toLowerCase().includes(q) ||
        (stu.fatherName ?? '').toLowerCase().includes(q) ||
        (stu.motherName ?? '').toLowerCase().includes(q) ||
        (stu.guardianName ?? '').toLowerCase().includes(q) ||
        (stu.guardianEmail ?? '').toLowerCase().includes(q) ||
        stu.parentName.toLowerCase().includes(q) ||
        stu.parentEmail.toLowerCase().includes(q) ||
        (stu.contactPhone ?? stu.phone ?? '').toLowerCase().includes(q) ||
        stu.className.toLowerCase().includes(q) ||
        stu.section.toLowerCase().includes(q)
      );
    });
  }, [activeStudents, searchQuery, selectedClass, selectedSection]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedClass !== 'ALL' || selectedSection !== 'ALL';

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedClass('ALL');
    setSelectedSection('ALL');
  };

  if (!canViewDirectory) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-[#D4D8E8] bg-white p-8 text-center shadow-xs">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] text-[#0023BC]">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="text-lg font-semibold text-[#000000]">
          Student Directory is Restricted to Campus Administration
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Your current role does not have access to student enrollment administration.
          {activeRole === 'TEACHER'
            ? ' Teachers can view class rosters inside Student Attendance and Marks & Results.'
            : ' Students can view their own attendance, marks, and homework from the Student Portal.'}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {activeRole === 'TEACHER' ? (
            <Link
              to="/dashboard/attendance/students"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 py-2 text-xs font-semibold text-white hover:bg-[#001B91]"
            >
              Go to Student Attendance
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 py-2 text-xs font-semibold text-white hover:bg-[#001B91]"
            >
              Return to Overview
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-[#000000]">
              Students Directory
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#C7D2FE] bg-[#EEF2FF] px-2.5 py-0.5 text-xs font-semibold text-[#0023BC]">
              <Building2 className="h-3 w-3" />
              {activeSchool.name}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Manage campus student enrollments. Newly added students sync instantly into Student
            Attendance, Marks & Results, and the Student Portal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {canManageSections(activeRole) && (
            <Link
              to="/dashboard/classes"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#000000] shadow-xs transition-colors hover:border-[#0023BC] hover:bg-[#EEF2FF] hover:text-[#0023BC]"
            >
              <Layers className="h-3.5 w-3.5" />
              Manage Sections
            </Link>
          )}
          {canManageStudents && (
            <button
              type="button"
              data-tour-target="tour-students-add"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#B8F00F] px-4 py-2.5 text-xs font-bold text-[#000000] shadow-xs transition-colors hover:bg-[#A6DB09]"
            >
              <UserPlus className="h-4 w-4" />
              + Add Student
            </button>
          )}
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Enrolled Students</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] text-[#0023BC]">
              <GraduationCap className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-[#000000]">
            {formatNumber(totalEnrolled)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {activeStudents.length} active directory {activeStudents.length === 1 ? 'record' : 'records'} listed
          </p>
        </div>

        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Active Classes</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] text-[#0023BC]">
              <BookOpen className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-[#000000]">
            {availableClasses.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Distinct grades with enrolled students
          </p>
        </div>

        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Sections Count</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] text-[#0023BC]">
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-[#000000]">
            {activeSectionsCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Active class & section cohorts
          </p>
        </div>

        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Plan Capacity Usage</span>
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
                isAtCap
                  ? 'border-amber-200 bg-amber-50 text-amber-700'
                  : 'border-[#C7D2FE] bg-[#EEF2FF] text-[#0023BC]'
              }`}
            >
              <CreditCard className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <p className="text-xl font-bold tracking-tight tabular-nums text-[#000000]">
              {planCap.limit !== null
                ? `${formatNumber(totalEnrolled)} / ${formatNumber(planCap.limit)}`
                : 'Unlimited'}
            </p>
            {planCap.limit !== null && (
              <button
                type="button"
                onClick={openBillingModal}
                className="text-xs font-semibold text-[#0023BC] hover:text-[#001B91] hover:underline"
              >
                Upgrade
              </button>
            )}
          </div>
          {capacityPct !== null ? (
            <div className="mt-2">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all ${
                    isAtCap
                      ? 'bg-amber-500'
                      : capacityPct >= 85
                        ? 'bg-amber-400'
                        : 'bg-[#0023BC]'
                  }`}
                  style={{ width: `${capacityPct}%` }}
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
                {capacityPct}% of {activeSchool.planName} limit
              </p>
            </div>
          ) : (
            <p className="mt-1 text-xs text-slate-500 truncate">{planCap.planLabel}</p>
          )}
        </div>
      </div>

      {/* Filter Toolbar & Directory Table */}
      <div className="overflow-hidden rounded-xl border border-[#D4D8E8] bg-white shadow-xs">
        <div className="flex flex-col gap-3 border-b border-[#D4D8E8] p-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student by name, roll no, father, mother, guardian, or phone..."
              aria-label="Search students"
              className="w-full rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] py-2 pl-9 pr-9 text-sm text-[#000000] placeholder:text-slate-400 transition-colors focus:border-[#0023BC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Class & Section Filters + Count */}
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedClass}
              onChange={(e) => {
                const nextCls = e.target.value;
                setSelectedClass(nextCls);
                if (selectedSection !== 'ALL') {
                  const nextSecs = getSectionsForClass(nextCls);
                  if (
                    !nextSecs.some((sec) => sec.toLowerCase() === selectedSection.toLowerCase())
                  ) {
                    setSelectedSection('ALL');
                  }
                }
              }}
              aria-label="Filter by class"
              className="h-9 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
            >
              <ClassSelectOptions includeAll allValue="ALL" allLabel="All Classes" />
            </select>

            <SectionSelectWithAdd
              ariaLabel="Filter by section"
              classNameValue={selectedClass}
              value={selectedSection}
              onChange={setSelectedSection}
              includeAllOption
              allOptionValue="ALL"
              allOptionLabel="All Sections"
              extraSections={activeStudents.map((s) => s.section)}
              size="sm"
            />

            <span className="ml-1 text-xs text-slate-500 tabular-nums">
              Showing <strong className="text-[#000000]">{filteredStudents.length}</strong> of{' '}
              <strong className="text-[#000000]">{activeStudents.length}</strong>
            </span>
          </div>
        </div>

        {/* Table / Empty States */}
        {activeStudents.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] text-[#0023BC]">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-semibold text-[#000000]">
              No students enrolled in {activeSchool.name} yet
            </h3>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              Enroll your first student to activate daily roll call in Student Attendance and
              gradebooks in Marks & Results.
            </p>
            {canManageStudents && (
              <button
                type="button"
                onClick={() => setAddModalOpen(true)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 py-2 text-xs font-semibold text-white hover:bg-[#001B91]"
              >
                <UserPlus className="h-3.5 w-3.5" />
                + Add First Student
              </button>
            )}
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] text-slate-400">
              <Search className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-semibold text-[#000000]">No matching students found</h3>
            <p className="mt-1 text-xs text-slate-500">
              Try adjusting your search query, class, or section filter.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-3 rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] px-3.5 py-1.5 text-xs font-semibold text-[#0023BC] hover:bg-[#e1eff9]"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto overscroll-x-contain">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#D4D8E8] bg-[#F4F6FC] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3">Admission No</th>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Class & Section</th>
                  {showFinancials && <th className="px-5 py-3 text-right">Monthly Fee</th>}
                  <th className="px-5 py-3">Portal Login ID</th>
                  <th className="px-5 py-3">Father / Contact</th>
                  <th className="px-5 py-3">Admission Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D4D8E8] text-sm">
                {filteredStudents.map((stu) => (
                  <tr
                    key={stu.id}
                    onClick={() => setSelectedStudentId(stu.id)}
                    className="cursor-pointer transition-colors hover:bg-[#F4F6FC]"
                  >
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#0023BC]">
                      {stu.admissionNo}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-8 shrink-0 overflow-hidden rounded-md border border-[#C7D2FE] bg-[#EEF2FF]">
                          {stu.photoUrl ? (
                            <img
                              src={stu.photoUrl}
                              alt={`${stu.name} photo`}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[11px] font-bold text-[#0023BC]">
                              {getStudentInitials(stu.name)}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-[#000000]">{stu.name}</p>
                          {stu.gender && (
                            <p className="text-[11px] text-slate-400">{stu.gender}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center rounded-md border border-[#C7D2FE] bg-[#EEF2FF] px-2 py-0.5 text-xs font-medium text-[#0023BC]">
                        {stu.className} · {stu.section}
                      </span>
                    </td>
                    {showFinancials && (
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        {stu.monthlyFee > 0 ? (
                          <>
                            <p className="font-mono text-xs font-bold text-[#000000] tabular-nums">
                              {formatPKR(stu.monthlyFee)}
                            </p>
                            <p className="text-[10px] text-slate-400">per month</p>
                          </>
                        ) : (
                          <span className="inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-200">
                            Not Set
                          </span>
                        )}
                      </td>
                    )}
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                      {stu.loginId}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium text-slate-700">
                      {getStudentFatherName(stu)}
                      {(stu.contactPhone || stu.phone) && (
                        <span className="block text-[11px] font-normal tabular-nums text-slate-400">
                          {getStudentContactPhone(stu)}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs tabular-nums text-slate-500">
                      {stu.admissionDate ? formatIsoDateReadable(stu.admissionDate) : 'Pre-seeded'}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" />
                        {stu.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIdCardStudentId(stu.id);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#B8F00F] px-2.5 py-1.5 text-xs font-bold text-[#000000] shadow-xs transition-colors hover:bg-[#A6DB09]"
                        >
                          <IdCard className="h-3.5 w-3.5" />
                          Generate ID Card
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedStudentId(stu.id);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#D4D8E8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#000000] transition-colors hover:border-[#C7D2FE] hover:bg-[#EEF2FF] hover:text-[#0023BC]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Student Modal */}
      <AddStudentModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        defaultClassName={selectedClass !== 'ALL' ? selectedClass : undefined}
        defaultSection={selectedSection !== 'ALL' ? selectedSection : undefined}
      />

      {/* Student Profile Drawer */}
      <StudentProfileDrawer
        student={selectedStudent}
        onClose={() => setSelectedStudentId(null)}
        onGenerateIdCard={(stu) => setIdCardStudentId(stu.id)}
      />

      {/* Official Student ID Card Modal */}
      <StudentIdCardModal
        student={idCardStudent}
        onClose={() => setIdCardStudentId(null)}
      />
    </div>
  );
}
