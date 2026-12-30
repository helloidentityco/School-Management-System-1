'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { BookOpenCheck, Check, Layers, Plus, Users, X } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  CLASS_OPTION_GROUPS,
  ClassOption,
  StaffMember,
  canManageSections,
  normalizeAssignedClasses,
  normalizeAssignedSections,
  normalizeSectionName,
  sortSectionLabels,
  suggestNextSectionName,
} from '../../lib/types';

interface TeacherClassAssignModalProps {
  open: boolean;
  onClose: () => void;
  staff?: StaffMember | null;
  allowTeacherPicker?: boolean;
}

export function TeacherClassAssignModal({
  open,
  onClose,
  staff = null,
  allowTeacherPicker = false,
}: TeacherClassAssignModalProps) {
  const {
    activeRole,
    activeSchool,
    activeStaffMembers,
    activeStudents,
    allCampusSections,
    getSectionsForClass,
    addSectionToClasses,
    updateStaffClassAssignments,
  } = useTenant();

  const canCreateSection = canManageSections(activeRole);

  const campusTeachers = useMemo(
    () => activeStaffMembers.filter((m) => m.roleTitle === 'Teacher'),
    [activeStaffMembers]
  );

  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
  const [selectedClasses, setSelectedClasses] = useState<ClassOption[]>([]);
  const [selectedSections, setSelectedSections] = useState<string[]>([]);
  const [addingSection, setAddingSection] = useState(false);
  const [newSectionDraft, setNewSectionDraft] = useState('');
  const [sectionError, setSectionError] = useState('');

  const targetTeacher: StaffMember | null = useMemo(() => {
    if (staff) {
      return activeStaffMembers.find((s) => s.id === staff.id) ?? staff;
    }
    if (selectedTeacherId) {
      return campusTeachers.find((t) => t.id === selectedTeacherId) ?? null;
    }
    return campusTeachers[0] ?? null;
  }, [staff, activeStaffMembers, selectedTeacherId, campusTeachers]);

  // Initialize selected teacher ID when modal opens
  useEffect(() => {
    if (!open) return;
    if (staff) {
      setSelectedTeacherId(staff.id);
    } else if (campusTeachers.length > 0) {
      setSelectedTeacherId((prev) =>
        campusTeachers.some((t) => t.id === prev) ? prev : campusTeachers[0].id
      );
    } else {
      setSelectedTeacherId('');
    }
  }, [open, staff, campusTeachers]);

  // Sync classes & sections whenever targetTeacher changes while modal is open
  useEffect(() => {
    if (!open || !targetTeacher) return;
    setSelectedClasses(normalizeAssignedClasses(targetTeacher.assignedClasses));
    setSelectedSections(normalizeAssignedSections(targetTeacher.assignedSections));
    setAddingSection(false);
    setNewSectionDraft('');
    setSectionError('');
  }, [open, targetTeacher]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  const studentCountByClass = useMemo(() => {
    const counts = new Map<string, number>();
    for (const stu of activeStudents) {
      counts.set(stu.className, (counts.get(stu.className) ?? 0) + 1);
    }
    return counts;
  }, [activeStudents]);

  const availableSectionOptions = useMemo(() => {
    const pool =
      selectedClasses.length > 0
        ? selectedClasses.flatMap((cls) => getSectionsForClass(cls))
        : allCampusSections;
    return sortSectionLabels([...pool, ...selectedSections]);
  }, [selectedClasses, getSectionsForClass, allCampusSections, selectedSections]);

  const matchedStudentsCount = useMemo(() => {
    if (selectedClasses.length === 0) return 0;
    const classSet = new Set<string>(selectedClasses);
    const sectionSet = new Set<string>(
      selectedSections.map((s) => normalizeSectionName(s).toLowerCase())
    );
    return activeStudents.filter((stu) => {
      if (!classSet.has(stu.className)) return false;
      if (
        sectionSet.size > 0 &&
        !sectionSet.has(normalizeSectionName(stu.section).toLowerCase())
      ) {
        return false;
      }
      return true;
    }).length;
  }, [activeStudents, selectedClasses, selectedSections]);

  if (!open) return null;

  const toggleClass = (cls: ClassOption) => {
    setSelectedClasses((prev) =>
      prev.includes(cls) ? prev.filter((c) => c !== cls) : [...prev, cls]
    );
  };

  const toggleSection = (sec: string) => {
    setSelectedSections((prev) =>
      prev.includes(sec) ? prev.filter((s) => s !== sec) : [...prev, sec]
    );
  };

  const handleAddInlineSection = () => {
    const res = addSectionToClasses(selectedClasses, newSectionDraft);
    if (!res.ok || !res.normalizedName) {
      setSectionError(res.error ?? 'Unable to add section.');
      return;
    }
    setSelectedSections((prev) =>
      prev.includes(res.normalizedName!) ? prev : [...prev, res.normalizedName!]
    );
    setAddingSection(false);
    setNewSectionDraft('');
    setSectionError('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetTeacher) return;
    const ok = updateStaffClassAssignments(
      targetTeacher.id,
      selectedClasses,
      selectedSections
    );
    if (ok) {
      onClose();
    }
  };

  const countBadgeText =
    selectedClasses.length === 0
      ? 'Unassigned'
      : selectedClasses.length === 1
      ? '1 Class Assigned'
      : `${selectedClasses.length} Classes Assigned`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="assign-teacher-classes-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-[#000000]/55 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0023BC] text-white">
              <BookOpenCheck className="h-4 w-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="assign-teacher-classes-title"
                  className="font-display text-base font-bold text-[#000000]"
                >
                  Assign Teacher Classes
                </h2>
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] tabular-nums ${
                    selectedClasses.length > 0
                      ? 'bg-[#B8F00F] font-bold text-[#000000]'
                      : 'bg-amber-100 font-semibold text-amber-900'
                  }`}
                >
                  {countBadgeText}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                {activeSchool.name} · Teachers can view &amp; mark student attendance only for
                their assigned class(es).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close class assignment modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#000000]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        {!targetTeacher ? (
          <div className="px-6 py-10 text-center">
            <p className="font-display text-sm font-bold text-[#000000]">
              No teachers found on {activeSchool.name}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Add a teacher in HR &amp; Staff Directory first to assign classes.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 inline-flex h-9 items-center rounded-lg bg-[#000000] px-4 text-xs font-semibold text-white hover:bg-[#171717]"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSave} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              {/* Teacher Selector or Summary Banner */}
              {allowTeacherPicker && !staff ? (
                <div>
                  <label
                    htmlFor="assign-teacher-select"
                    className="block text-xs font-semibold text-[#000000]"
                  >
                    Select Teacher ({activeSchool.name})
                  </label>
                  <select
                    id="assign-teacher-select"
                    value={targetTeacher.id}
                    onChange={(e) => setSelectedTeacherId(e.target.value)}
                    className="mt-1.5 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-semibold text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
                  >
                    {campusTeachers.map((teacher) => {
                      const count = normalizeAssignedClasses(teacher.assignedClasses).length;
                      return (
                        <option key={teacher.id} value={teacher.id}>
                          {teacher.name} — {teacher.department} ({count}{' '}
                          {count === 1 ? 'class' : 'classes'})
                        </option>
                      );
                    })}
                  </select>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold text-[#000000]">
                      {targetTeacher.name}
                    </p>
                    <p className="truncate text-xs text-slate-600">
                      {targetTeacher.roleTitle} · {targetTeacher.department} ·{' '}
                      {targetTeacher.email}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                      Eligible Roster
                    </p>
                    <p className="font-mono text-xs font-bold text-[#0023BC] tabular-nums">
                      {matchedStudentsCount}{' '}
                      {matchedStudentsCount === 1 ? 'student' : 'students'}
                    </p>
                  </div>
                </div>
              )}

              {/* Grouped Class Multi-Select */}
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-[#000000]">
                      Assigned Classes (Select 1, 2, or more)
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Checked classes appear in this teacher&apos;s Student Attendance roll call.
                    </p>
                  </div>
                  {selectedClasses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedClasses([])}
                      className="text-[11px] font-semibold text-rose-600 hover:underline"
                    >
                      Clear All
                    </button>
                  )}
                </div>

                {CLASS_OPTION_GROUPS.map((group) => (
                  <div key={group.label} className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      {group.label}
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {group.options.map((cls) => {
                        const isChecked = selectedClasses.includes(cls);
                        const rosterCount = studentCountByClass.get(cls) ?? 0;
                        return (
                          <button
                            key={cls}
                            type="button"
                            onClick={() => toggleClass(cls)}
                            aria-pressed={isChecked}
                            className={`flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                              isChecked
                                ? 'border-[#0023BC] bg-[#EEF2FF] text-[#000000] shadow-xs'
                                : 'border-[#D4D8E8] bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span
                                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                                  isChecked
                                    ? 'border-[#0023BC] bg-[#0023BC] text-white'
                                    : 'border-slate-300 bg-white'
                                }`}
                              >
                                {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                              </span>
                              <span className="truncate text-xs font-semibold text-[#000000]">
                                {cls}
                              </span>
                            </div>
                            <span className="shrink-0 font-mono text-[11px] text-slate-500 tabular-nums">
                              {rosterCount} {rosterCount === 1 ? 'stu' : 'stus'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Optional Section Scope */}
              <div className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC]/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-[#0023BC]" />
                    <p className="text-xs font-bold text-[#000000]">
                      Section Scope{' '}
                      <span className="font-normal text-slate-500">(optional)</span>
                    </p>
                  </div>
                  <span className="text-[11px] font-medium text-slate-600">
                    {selectedSections.length === 0
                      ? `All Sections (${availableSectionOptions.length})`
                      : `Restricted to ${selectedSections.join(', ')}`}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Leave unchecked to allow all sections within the selected class(es), or pick
                  specific sections.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedSections([])}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      selectedSections.length === 0
                        ? 'border-[#000000] bg-[#000000] text-white'
                        : 'border-[#D4D8E8] bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    All Sections
                  </button>
                  {availableSectionOptions.map((sec) => {
                    const active = selectedSections.includes(sec);
                    return (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => toggleSection(sec)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[#0023BC] bg-[#0023BC] text-white'
                            : 'border-[#D4D8E8] bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {active && <Check className="h-3 w-3 stroke-[3]" />}
                        <span>{sec}</span>
                      </button>
                    );
                  })}
                  {canCreateSection && !addingSection && (
                    <button
                      type="button"
                      onClick={() => {
                        setNewSectionDraft(suggestNextSectionName(availableSectionOptions));
                        setSectionError('');
                        setAddingSection(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] px-3 py-1.5 text-xs font-bold text-[#0023BC] transition-colors hover:border-[#0023BC]"
                    >
                      <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                      <span>Add Section</span>
                    </button>
                  )}
                </div>
                {canCreateSection && addingSection && (
                  <div className="mt-3 rounded-lg border border-[#C7D2FE] bg-white p-2.5">
                    <p className="mb-1.5 text-[11px] font-semibold text-[#0023BC]">
                      {selectedClasses.length > 0
                        ? `Add section to ${selectedClasses.length} selected ${
                            selectedClasses.length === 1 ? 'class' : 'classes'
                          }`
                        : 'Add section to all classes in campus'}
                    </p>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        autoFocus
                        value={newSectionDraft}
                        onChange={(e) => {
                          setNewSectionDraft(e.target.value);
                          if (sectionError) setSectionError('');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddInlineSection();
                          } else if (e.key === 'Escape') {
                            e.preventDefault();
                            setAddingSection(false);
                          }
                        }}
                        maxLength={40}
                        placeholder="e.g., Section D or Girls Section"
                        className="h-8 min-w-0 flex-1 rounded-md border border-[#D4D8E8] px-2.5 text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddInlineSection}
                        className="h-8 rounded-md bg-[#B8F00F] px-3 text-xs font-bold text-[#000000] hover:bg-[#A6DB09]"
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAddingSection(false);
                          setSectionError('');
                        }}
                        className="h-8 rounded-md border border-[#D4D8E8] px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </div>
                    {sectionError && (
                      <p className="mt-1 text-[11px] font-medium text-rose-600">{sectionError}</p>
                    )}
                  </div>
                )}
              </div>

              {/* Roster Preview Note */}
              <div className="flex items-center justify-between gap-3 rounded-lg border border-[#C7D2FE] bg-[#EEF2FF]/60 px-3.5 py-2.5 text-xs">
                <div className="flex items-center gap-2 text-[#001B91]">
                  <Users className="h-4 w-4 shrink-0" />
                  <span>
                    <strong>{targetTeacher.name}</strong> will be authorized to mark attendance for{' '}
                    <strong className="font-mono tabular-nums">{matchedStudentsCount}</strong>{' '}
                    {matchedStudentsCount === 1 ? 'student' : 'students'} on {activeSchool.name}.
                  </span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-white px-6 py-4">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-9 items-center rounded-lg border border-[#D4D8E8] bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-4 text-xs font-bold text-[#000000] transition-colors hover:bg-[#a6da0c]"
              >
                <BookOpenCheck className="h-3.5 w-3.5" />
                <span>Save Class Assignments</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
