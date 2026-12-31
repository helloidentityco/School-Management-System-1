import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  Building2,
  CheckCircle2,
  GraduationCap,
  Layers,
  Lock,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import {
  ALL_CLASS_OPTIONS,
  ClassOption,
  canManageSections,
  formatNumber,
  normalizeAssignedClasses,
  normalizeAssignedSections,
  normalizeClassLabel,
  normalizeSectionName,
} from '../lib/types';
import {
  AddSectionModal,
  ClassStageGroup,
} from '../components/classes/AddSectionModal';
import { AssociateAccessScreen } from '../components/dashboard/AssociateAccessScreen';

type StageFilter = 'ALL' | 'Early Years' | 'Primary' | 'Middle' | 'Secondary';

const STAGE_GROUPS: readonly ClassStageGroup[] = [
  {
    id: 'Early Years',
    label: 'Early Years Wing',
    subtitle: 'Foundational Montessori & Kindergarten cohorts',
    classes: ['Playgroup', 'Nursery', 'Preschool', 'Prep'],
  },
  {
    id: 'Primary',
    label: 'Primary School (Classes 1 – 5)',
    subtitle: 'Core literacy, numeracy & primary homerooms',
    classes: ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5'],
  },
  {
    id: 'Middle',
    label: 'Middle School (Classes 6 – 8)',
    subtitle: 'Subject-departmentalized middle grades',
    classes: ['Class 6', 'Class 7', 'Class 8'],
  },
  {
    id: 'Secondary',
    label: 'Secondary / Matric (Classes 9 – 10)',
    subtitle: 'Board examination preparation wings',
    classes: ['Class 9', 'Class 10'],
  },
];

interface RemoveSectionTarget {
  className: ClassOption;
  sectionName: string;
}

export function ClassesSectionsPage() {
  const {
    activeRole,
    hasPermission,
    hasCampusPermission,
    activeSchool,
    activeStudents,
    activeStaffMembers,
    classSectionsByCampus,
    allCampusSections,
    addClassSection,
    removeClassSection,
  } = useTenant();

  const canEdit =
    canManageSections(activeRole) || hasPermission('classes') || hasCampusPermission('classes');
  const canView =
    activeRole !== 'STUDENT_PARENT' &&
    (activeRole !== 'SCHOOL_ASSOCIATE_ADMIN' || hasCampusPermission('classes'));

  const [stageFilter, setStageFilter] = useState<StageFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<RemoveSectionTarget | null>(null);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Student counts by [className][sectionLower]
  const studentCounts = useMemo(() => {
    const classTotals = new Map<string, number>();
    const sectionTotals = new Map<string, number>();

    for (const stu of activeStudents) {
      const cls = normalizeClassLabel(stu.className);
      const sec = normalizeSectionName(stu.section).toLowerCase();
      classTotals.set(cls, (classTotals.get(cls) ?? 0) + 1);
      const key = `${cls}::${sec}`;
      sectionTotals.set(key, (sectionTotals.get(key) ?? 0) + 1);
    }

    return { classTotals, sectionTotals };
  }, [activeStudents]);

  // Teacher assignments by [className][sectionLower]
  const teacherAssignedSectionSet = useMemo(() => {
    const map = new Map<string, number>();
    for (const stf of activeStaffMembers) {
      if (stf.roleTitle !== 'Teacher') continue;
      const classes = normalizeAssignedClasses(stf.assignedClasses);
      const secs = normalizeAssignedSections(stf.assignedSections);
      for (const cls of classes) {
        for (const sec of secs) {
          const key = `${cls}::${sec.toLowerCase()}`;
          map.set(key, (map.get(key) ?? 0) + 1);
        }
      }
    }
    return map;
  }, [activeStaffMembers]);

  const totalConfiguredSections = useMemo(() => {
    let total = 0;
    for (const cls of ALL_CLASS_OPTIONS) {
      total += (classSectionsByCampus[cls] ?? []).length;
    }
    return total;
  }, [classSectionsByCampus]);

  const activeCohortsCount = useMemo(
    () => studentCounts.sectionTotals.size,
    [studentCounts.sectionTotals]
  );

  const handleConfirmRemoveSection = () => {
    if (!removeTarget) return;
    setActionError('');
    setActionSuccess('');
    const result = removeClassSection(removeTarget.className, removeTarget.sectionName);
    if (!result.ok) {
      setActionError(result.error ?? 'Could not remove section.');
    } else {
      setActionSuccess(
        `${removeTarget.sectionName} removed from ${removeTarget.className}.`
      );
    }
    setRemoveTarget(null);
  };

  const handleSectionAdded = (className: ClassOption, addedSectionName: string) => {
    setActionError('');
    setActionSuccess(`${addedSectionName} added to ${className}.`);
  };

  const visibleGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return STAGE_GROUPS.filter((g) => stageFilter === 'ALL' || g.id === stageFilter)
      .map((group) => ({
        ...group,
        classes: group.classes.filter((cls) => {
          if (!q) return true;
          if (cls.toLowerCase().includes(q)) return true;
          const secs = classSectionsByCampus[cls] ?? [];
          return secs.some((sec) => sec.toLowerCase().includes(q));
        }),
      }))
      .filter((g) => g.classes.length > 0);
  }, [stageFilter, searchQuery, classSectionsByCampus]);

  if (!canView) {
    if (activeRole === 'SCHOOL_ASSOCIATE_ADMIN') {
      return (
        <AssociateAccessScreen
          mode="ACCESS_DENIED"
          scope="CAMPUS"
          blockedPath="/dashboard/classes"
        />
      );
    }
    return (
      <div className="identity-card mx-auto max-w-2xl rounded-xl border border-[#D4D8E8] bg-white p-8 text-center shadow-xs">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] text-[#0023BC]">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="text-lg font-bold text-[#000000]">
          Classes &amp; Sections Directory is Restricted
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Student and parent accounts can view their assigned class and section in Attendance,
          Marks, and Homework modules.
        </p>
        <div className="mt-5">
          <Link
            to="/dashboard"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 py-2 text-xs font-semibold text-white hover:bg-[#001B91]"
          >
            Return to Overview
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24 sm:pb-8">
      {/* Header with ONE centralized Add Section CTA */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-[#000000] sm:text-2xl">
              Classes &amp; Sections
            </h1>
            <span className="inline-flex items-center gap-1 rounded-md border border-[#C7D2FE] bg-[#EEF2FF] px-2.5 py-0.5 text-xs font-semibold text-[#0023BC]">
              <Building2 className="h-3 w-3 shrink-0" />
              <span>{activeSchool.name}</span>
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Configure campus sections for every canonical class (Playgroup – Class 10). Changes
            propagate immediately across Students, Teacher Assignments, Attendance, Marks,
            Homework, Lesson Plans, and Fee Vouchers.
          </p>
        </div>

        {canEdit && (
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              data-tour-target="tour-classes-add-section"
              onClick={() => {
                setActionError('');
                setAddModalOpen(true);
              }}
              className="identity-btn-primary inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-[#B4F73E] px-4 py-2 text-xs font-bold text-[#04071A] shadow-xs transition hover:brightness-95 whitespace-nowrap cursor-pointer"
            >
              <Plus className="h-4 w-4 shrink-0 stroke-[2.5]" />
              <span>Add Section</span>
            </button>
          </div>
        )}
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="identity-card rounded-xl border border-[#D4D8E8] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Canonical Classes</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] text-[#0023BC]">
              <BookOpen className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-[#000000]">
            {ALL_CLASS_OPTIONS.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Playgroup through Class 10</p>
        </div>

        <div className="identity-card rounded-xl border border-[#D4D8E8] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Configured Sections</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] text-[#0023BC]">
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-[#000000]">
            {formatNumber(totalConfiguredSections)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {allCampusSections.length} distinct section labels campus-wide
          </p>
        </div>

        <div className="identity-card rounded-xl border border-[#D4D8E8] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Active Cohorts</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] text-[#0023BC]">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-[#000000]">
            {formatNumber(activeCohortsCount)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Class-section rooms with enrolled students</p>
        </div>

        <div className="identity-card rounded-xl border border-[#D4D8E8] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Enrolled Students</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] text-[#0023BC]">
              <GraduationCap className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-[#000000]">
            {formatNumber(activeStudents.length)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Active students in {activeSchool.name}</p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="identity-card flex flex-col gap-3 rounded-xl border border-[#D4D8E8] bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'Early Years', 'Primary', 'Middle', 'Secondary'] as StageFilter[]).map(
            (stage) => (
              <button
                key={stage}
                type="button"
                onClick={() => setStageFilter(stage)}
                className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  stageFilter === stage
                    ? 'bg-[#0023BC] text-white'
                    : 'border border-[#D4D8E8] bg-white text-slate-700 hover:bg-[#F4F6FC]'
                }`}
              >
                {stage === 'ALL' ? `All Stages (${ALL_CLASS_OPTIONS.length})` : stage}
              </button>
            )
          )}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search class or section (e.g., Section D)..."
            className="min-h-[38px] w-full rounded-lg border border-[#D4D8E8] bg-white pl-9 pr-3 text-xs text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
          />
        </div>
      </div>

      {/* Inline Feedback Banners */}
      {actionSuccess && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionSuccess('')}
            aria-label="Dismiss success message"
            className="rounded p-1 hover:bg-emerald-100 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {actionError && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError('')}
            aria-label="Dismiss error message"
            className="rounded p-1 hover:bg-rose-100 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {!canEdit && (
        <div className="flex items-center gap-2.5 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-4 py-3 text-xs text-[#0023BC]">
          <Lock className="h-4 w-4 shrink-0" />
          <span>
            Read-only Academic Structure: Only Campus Principals and permitted Associate Admins can
            add or remove class sections.
          </span>
        </div>
      )}

      {/* Stage Groups with Clean Uncluttered Class Cards */}
      <div className="space-y-6">
        {visibleGroups.map((group) => (
          <section
            key={group.id}
            className="identity-card rounded-xl border border-[#D4D8E8] bg-white p-5 shadow-xs"
          >
            <div className="mb-4 flex flex-col gap-1 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#000000]">{group.label}</h2>
                <p className="text-xs text-slate-500">{group.subtitle}</p>
              </div>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                {group.classes.length} {group.classes.length === 1 ? 'class' : 'classes'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {group.classes.map((cls) => {
                const sections = classSectionsByCampus[cls] ?? [];
                const totalStudentsInClass = studentCounts.classTotals.get(cls) ?? 0;

                return (
                  <div
                    key={cls}
                    className="flex flex-col rounded-xl border border-[#D4D8E8] bg-[#F4F6FC]/45 p-4 transition-colors hover:border-[#0023BC]/40"
                  >
                    <div>
                      <h3 className="text-sm font-bold text-[#000000]">{cls}</h3>
                      <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                        {sections.length} {sections.length === 1 ? 'section' : 'sections'} ·{' '}
                        {formatNumber(totalStudentsInClass)}{' '}
                        {totalStudentsInClass === 1 ? 'student' : 'students'}
                      </p>
                    </div>

                    {/* Dynamic Section Chips */}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {sections.map((sec) => {
                        const key = `${cls}::${sec.toLowerCase()}`;
                        const stuCount = studentCounts.sectionTotals.get(key) ?? 0;
                        const teacherCount = teacherAssignedSectionSet.get(key) ?? 0;
                        const canSafelyRemove =
                          canEdit &&
                          sections.length > 1 &&
                          stuCount === 0 &&
                          teacherCount === 0;

                        return (
                          <span
                            key={sec}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#000000] shadow-2xs"
                          >
                            <span>{sec}</span>
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                                stuCount > 0
                                  ? 'bg-[#EEF2FF] text-[#0023BC]'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                              title={`${stuCount} enrolled students · ${teacherCount} assigned teachers`}
                            >
                              {stuCount}
                            </span>
                            {canSafelyRemove && (
                              <button
                                type="button"
                                onClick={() =>
                                  setRemoveTarget({ className: cls, sectionName: sec })
                                }
                                title={`Remove unused ${sec} from ${cls}`}
                                aria-label={`Remove ${sec} from ${cls}`}
                                className="inline-flex h-4 w-4 items-center justify-center rounded text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            )}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        {visibleGroups.length === 0 && (
          <div className="identity-card rounded-xl border border-[#D4D8E8] bg-white p-10 text-center">
            <p className="text-sm font-semibold text-[#000000]">
              No classes or sections match &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStageFilter('ALL');
              }}
              className="mt-3 text-xs font-semibold text-[#0023BC] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>

      {/* Centralized Add Section Modal */}
      <AddSectionModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        schoolName={activeSchool.name}
        stageGroups={STAGE_GROUPS}
        classSectionsByCampus={classSectionsByCampus}
        onAddSection={addClassSection}
        onSectionAdded={handleSectionAdded}
      />

      {/* Inline Remove Section Confirmation Modal (ZERO window.confirm) */}
      {removeTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm Remove Section"
          onClick={(e) => {
            if (e.target === e.currentTarget) setRemoveTarget(null);
          }}
        >
          <div className="identity-card w-full max-w-[calc(100vw-1.5rem)] sm:max-w-md rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl overflow-hidden">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                  <Trash2 className="h-4.5 w-4.5" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-[#000000]">
                    Remove {removeTarget.sectionName}?
                  </h2>
                  <p className="text-xs text-slate-500">
                    From {removeTarget.className} · {activeSchool.name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRemoveTarget(null)}
                aria-label="Cancel removal"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5 text-xs">
              <p className="text-slate-600">
                This section currently has <strong className="tabular-nums">0</strong> enrolled
                students and <strong className="tabular-nums">0</strong> assigned teachers, so it
                can be safely removed from dropdowns across the campus.
              </p>

              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRemoveTarget(null)}
                  className="identity-btn-secondary min-h-[40px] rounded-xl border border-[#D4D8E8] bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Keep Section
                </button>
                <button
                  type="button"
                  onClick={handleConfirmRemoveSection}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 font-bold text-white transition hover:bg-rose-700 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove Section</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
