'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  BookOpen,
  Building2,
  Check,
  GraduationCap,
  Layers,
  Lock,
  Plus,
  Search,
  ShieldAlert,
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
  suggestNextSectionName,
} from '../lib/types';

type StageFilter = 'ALL' | 'Early Years' | 'Primary' | 'Middle' | 'Secondary';

const STAGE_GROUPS: {
  id: Exclude<StageFilter, 'ALL'>;
  label: string;
  subtitle: string;
  classes: ClassOption[];
}[] = [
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

export function ClassesSectionsPage() {
  const {
    activeRole,
    hasPermission,
    activeSchool,
    activeStudents,
    activeStaffMembers,
    classSectionsByCampus,
    allCampusSections,
    addClassSection,
    addSectionToClasses,
    removeClassSection,
  } = useTenant();

  const canEdit = canManageSections(activeRole) || hasPermission('classes');
  const canView = activeRole !== 'STUDENT_PARENT';

  const [stageFilter, setStageFilter] = useState<StageFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Per-class inline creator state
  const [editingClass, setEditingClass] = useState<string | null>(null);
  const [draftSectionName, setDraftSectionName] = useState('');
  const [inlineError, setInlineError] = useState('');

  // Bulk multi-class creator state
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkSectionName, setBulkSectionName] = useState('');
  const [bulkSelectedClasses, setBulkSelectedClasses] = useState<ClassOption[]>([
    ...ALL_CLASS_OPTIONS,
  ]);
  const [bulkError, setBulkError] = useState('');

  const [actionError, setActionError] = useState('');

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

  const openInlineCreator = (cls: ClassOption) => {
    if (!canEdit) return;
    const existing = classSectionsByCampus[cls] ?? [];
    setEditingClass(cls);
    setDraftSectionName(suggestNextSectionName(existing));
    setInlineError('');
    setActionError('');
  };

  const closeInlineCreator = () => {
    setEditingClass(null);
    setDraftSectionName('');
    setInlineError('');
  };

  const handleAddInline = (cls: ClassOption) => {
    const result = addClassSection(cls, draftSectionName);
    if (!result.ok) {
      setInlineError(result.error ?? 'Could not add section.');
      return;
    }
    closeInlineCreator();
  };

  const handleRemoveSection = (cls: ClassOption, sectionName: string) => {
    setActionError('');
    const result = removeClassSection(cls, sectionName);
    if (!result.ok && result.error) {
      setActionError(result.error);
    }
  };

  const openBulkCreator = () => {
    if (!canEdit) return;
    setBulkSectionName(suggestNextSectionName(allCampusSections));
    setBulkSelectedClasses([...ALL_CLASS_OPTIONS]);
    setBulkError('');
    setBulkOpen(true);
  };

  const handleToggleBulkClass = (cls: ClassOption) => {
    setBulkSelectedClasses((prev) =>
      prev.includes(cls) ? prev.filter((c) => c !== cls) : [...prev, cls]
    );
  };

  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (bulkSelectedClasses.length === 0) {
      setBulkError('Select at least one class to add this section to.');
      return;
    }
    const result = addSectionToClasses(bulkSelectedClasses, bulkSectionName);
    if (!result.ok) {
      setBulkError(result.error ?? 'Could not add section.');
      return;
    }
    setBulkOpen(false);
    setBulkSectionName('');
    setBulkError('');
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
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-[#D4D8E8] bg-white p-8 text-center shadow-xs">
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
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 py-2 text-xs font-semibold text-white hover:bg-[#001B91]"
          >
            Return to Overview
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-[#000000]">
              Classes &amp; Sections
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#C7D2FE] bg-[#EEF2FF] px-2.5 py-0.5 text-xs font-semibold text-[#0023BC]">
              <Building2 className="h-3 w-3" />
              {activeSchool.name}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Configure campus sections for every canonical class (Playgroup – Class 10). Changes
            propagate immediately across Students, Teacher Assignments, Attendance, Marks,
            Homework, Lesson Plans, and Fee Vouchers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {canEdit && (
            <button
              type="button"
              onClick={openBulkCreator}
              className="inline-flex items-center gap-2 rounded-lg bg-[#B8F00F] px-4 py-2.5 text-xs font-bold text-[#000000] shadow-xs transition-colors hover:bg-[#A6DB09] whitespace-nowrap"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              + Add Section to Multiple Classes
            </button>
          )}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5 shadow-xs">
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

        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5 shadow-xs">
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

        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5 shadow-xs">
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

        <div className="rounded-xl border border-[#D4D8E8] bg-white p-5 shadow-xs">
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
      <div className="flex flex-col gap-3 rounded-xl border border-[#D4D8E8] bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'Early Years', 'Primary', 'Middle', 'Secondary'] as StageFilter[]).map(
            (stage) => (
              <button
                key={stage}
                type="button"
                onClick={() => setStageFilter(stage)}
                className={`h-9 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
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
            className="h-9 w-full rounded-lg border border-[#D4D8E8] bg-white pl-9 pr-3 text-xs text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
          />
        </div>
      </div>

      {/* Inline Bulk Creator Panel */}
      {canEdit && bulkOpen && (
        <form
          onSubmit={handleBulkSubmit}
          className="rounded-xl border-2 border-[#0023BC] bg-[#F4F6FC] p-5 shadow-sm"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-[#000000]">
                Add Section Across Multiple Classes
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Create a new section (e.g., Section D or Girls Section) and apply it to all
                selected classes in {activeSchool.name}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBulkOpen(false)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:text-[#000000]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#000000]">
                New Section Name <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={bulkSectionName}
                onChange={(e) => {
                  setBulkSectionName(e.target.value);
                  if (bulkError) setBulkError('');
                }}
                maxLength={40}
                placeholder="e.g., Section D"
                className="mt-1.5 h-10 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-sm font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              />
            </div>

            <div className="lg:col-span-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#000000]">
                  Target Classes ({bulkSelectedClasses.length} selected)
                </span>
                <div className="flex items-center gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setBulkSelectedClasses([...ALL_CLASS_OPTIONS])}
                    className="font-semibold text-[#0023BC] hover:underline"
                  >
                    Select All
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    type="button"
                    onClick={() => setBulkSelectedClasses([])}
                    className="font-semibold text-slate-600 hover:underline"
                  >
                    Clear
                  </button>
                </div>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {ALL_CLASS_OPTIONS.map((cls) => {
                  const selected = bulkSelectedClasses.includes(cls);
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => handleToggleBulkClass(cls)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        selected
                          ? 'bg-[#0023BC] text-white'
                          : 'border border-[#D4D8E8] bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {selected && <Check className="h-3 w-3" />}
                      <span>{cls}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {bulkError && (
            <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-rose-600">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{bulkError}</span>
            </p>
          )}

          <div className="mt-4 flex items-center justify-end gap-2.5 border-t border-[#D4D8E8] pt-3">
            <button
              type="button"
              onClick={() => setBulkOpen(false)}
              className="h-9 rounded-lg border border-[#D4D8E8] bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-4 text-xs font-bold text-[#000000] hover:bg-[#A6DB09]"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Add to Selected Classes</span>
            </button>
          </div>
        </form>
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
            className="rounded p-1 hover:bg-rose-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {!canEdit && (
        <div className="flex items-center gap-2.5 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-4 py-3 text-xs text-[#0023BC]">
          <Lock className="h-4 w-4 shrink-0" />
          <span>
            Read-only Academic Structure: Only Campus Principals and Admin Staff can add or remove
            class sections.
          </span>
        </div>
      )}

      {/* Stage Groups */}
      <div className="space-y-6">
        {visibleGroups.map((group) => (
          <section
            key={group.id}
            className="rounded-xl border border-[#D4D8E8] bg-white p-5 shadow-xs"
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
                const isAddingHere = editingClass === cls;

                return (
                  <div
                    key={cls}
                    className="flex flex-col justify-between rounded-xl border border-[#D4D8E8] bg-[#F4F6FC]/45 p-4 transition-colors hover:border-[#0023BC]/40"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-[#000000]">{cls}</h3>
                          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                            {sections.length} {sections.length === 1 ? 'section' : 'sections'} ·{' '}
                            {formatNumber(totalStudentsInClass)}{' '}
                            {totalStudentsInClass === 1 ? 'student' : 'students'}
                          </p>
                        </div>

                        {canEdit && !isAddingHere && (
                          <button
                            type="button"
                            onClick={() => openInlineCreator(cls)}
                            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-[#B8F00F] px-2.5 text-[11px] font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap"
                          >
                            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                            <span>+ Add Section</span>
                          </button>
                        )}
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
                                  onClick={() => handleRemoveSection(cls, sec)}
                                  title={`Remove unused ${sec} from ${cls}`}
                                  aria-label={`Remove ${sec} from ${cls}`}
                                  className="inline-flex h-4 w-4 items-center justify-center rounded text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              )}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Inline Section Creator */}
                    {canEdit && isAddingHere && (
                      <div className="mt-3 rounded-lg border border-[#C7D2FE] bg-white p-2.5">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            autoFocus
                            value={draftSectionName}
                            onChange={(e) => {
                              setDraftSectionName(e.target.value);
                              if (inlineError) setInlineError('');
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddInline(cls);
                              } else if (e.key === 'Escape') {
                                e.preventDefault();
                                closeInlineCreator();
                              }
                            }}
                            maxLength={40}
                            placeholder="e.g., Section D or Girls Section"
                            className="h-8 min-w-0 flex-1 rounded-md border border-[#D4D8E8] bg-white px-2.5 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddInline(cls)}
                            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md bg-[#B8F00F] px-2.5 text-xs font-bold text-[#000000] hover:bg-[#A6DB09]"
                          >
                            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                            <span>Add</span>
                          </button>
                          <button
                            type="button"
                            onClick={closeInlineCreator}
                            aria-label="Cancel"
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#D4D8E8] bg-white text-slate-500 hover:bg-slate-50"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        {inlineError && (
                          <p className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-rose-600">
                            <AlertCircle className="h-3 w-3 shrink-0" />
                            <span>{inlineError}</span>
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        {visibleGroups.length === 0 && (
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-10 text-center">
            <p className="text-sm font-semibold text-[#000000]">
              No classes or sections match &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStageFilter('ALL');
              }}
              className="mt-3 text-xs font-semibold text-[#0023BC] hover:underline"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
