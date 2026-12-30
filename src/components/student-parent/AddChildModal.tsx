'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Sparkles, UserPlus, X } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  DEFAULT_CLASS_OPTION,
  DEFAULT_CLASS_SECTIONS,
  ROLE_META,
  StudentRecord,
  isMainSchool,
  normalizeClassLabel,
  sortSectionLabels,
} from '../../lib/types';
import { ClassSelectOptions } from '../ui/ClassSelectOptions';

export function AddChildModal() {
  const {
    schools,
    activeSchool,
    students,
    linkedChildren,
    classSectionsBySchool,
    addChildModalOpen,
    closeAddChildModal,
    linkChild,
  } = useTenant();

  const [existingStudentId, setExistingStudentId] = useState<string | undefined>(undefined);
  const [fullName, setFullName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [schoolId, setSchoolId] = useState(activeSchool.id);
  const [grade, setGrade] = useState<string>(DEFAULT_CLASS_OPTION);
  const [section, setSection] = useState<string>(DEFAULT_CLASS_SECTIONS[0]);
  const [parentName, setParentName] = useState(ROLE_META.STUDENT_PARENT.personaName);
  const [error, setError] = useState('');

  const availableSectionsForChoice = useMemo(() => {
    const schoolMap = classSectionsBySchool[schoolId];
    const normalizedGrade = normalizeClassLabel(grade);
    const list = schoolMap?.[normalizedGrade] ?? [...DEFAULT_CLASS_SECTIONS];
    return sortSectionLabels(section ? [...list, section] : list);
  }, [classSectionsBySchool, schoolId, grade, section]);

  // Unlinked enrolled students available as quick-select presets (prioritizing active campus first)
  const unlinkedPresets = useMemo(() => {
    const linkedIds = new Set(linkedChildren.map((c) => c.id));
    const unlinked = students.filter((s) => !linkedIds.has(s.id));
    const sameCampus = unlinked.filter((s) => s.schoolId === activeSchool.id);
    const otherCampuses = unlinked.filter((s) => s.schoolId !== activeSchool.id);
    return [...sameCampus, ...otherCampuses].slice(0, 6);
  }, [students, linkedChildren, activeSchool.id]);

  useEffect(() => {
    if (!addChildModalOpen) return;
    setExistingStudentId(undefined);
    setFullName('');
    setRollNumber('');
    setSchoolId(activeSchool.id);
    setGrade(DEFAULT_CLASS_OPTION);
    setSection('Section A');
    setParentName(ROLE_META.STUDENT_PARENT.personaName);
    setError('');
  }, [addChildModalOpen, activeSchool.id]);

  useEffect(() => {
    if (!addChildModalOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAddChildModal();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [addChildModalOpen, closeAddChildModal]);

  if (!addChildModalOpen) return null;

  const applyPreset = (stu: StudentRecord) => {
    setExistingStudentId(stu.id);
    setFullName(stu.name);
    setRollNumber(stu.admissionNo);
    setSchoolId(stu.schoolId);
    setGrade(normalizeClassLabel(stu.className));
    setSection(stu.section);
    setParentName(stu.parentName || ROLE_META.STUDENT_PARENT.personaName);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setError('Enter the student’s full name (at least 2 characters).');
      return;
    }
    if (rollNumber.trim().length < 3) {
      setError('Enter a valid Admission / Student ID (at least 3 characters).');
      return;
    }
    if (!schoolId) {
      setError('Select the enrolled Main School or Branch campus.');
      return;
    }
    if (parentName.trim().length < 2) {
      setError('Enter the guardian or contact name.');
      return;
    }

    const result = linkChild({
      existingStudentId,
      fullName: fullName.trim(),
      rollNumber: rollNumber.trim(),
      schoolId,
      grade,
      section,
      parentName: parentName.trim(),
    });

    if (result) {
      closeAddChildModal();
    } else {
      setError('A student profile with this Student ID at the selected campus is already linked.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-child-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-[#000000]/50 backdrop-blur-[1px]"
        onClick={closeAddChildModal}
        aria-hidden="true"
      />

      <div className="relative z-10 max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#0023BC]">
              <UserPlus className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="add-child-modal-title"
                className="font-display text-base font-bold text-[#000000]"
              >
                Link Student Profile to Portal
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Manage attendance, published marks, homework, and leave requests for linked student
                profiles under one unified portal.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAddChildModal}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#000000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/35"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 px-6 py-5">
          {/* Quick-Select Unlinked Enrolled Students */}
          {unlinkedPresets.length > 0 && (
            <div className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                <Sparkles className="h-3.5 w-3.5 text-[#0023BC]" />
                <span>Quick-link an existing enrolled student (optional)</span>
              </div>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {unlinkedPresets.map((stu) => {
                  const campus = schools.find((s) => s.id === stu.schoolId);
                  const isPicked = existingStudentId === stu.id;
                  return (
                    <button
                      key={stu.id}
                      type="button"
                      onClick={() => applyPreset(stu)}
                      className={`rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/35 ${
                        isPicked
                          ? 'border-[#0023BC] bg-[#EEF2FF]/80'
                          : 'border-[#D4D8E8] bg-white hover:border-[#A5B4FC]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-[#000000]">
                          {stu.name}
                        </span>
                        <span className="font-mono text-[10px] text-slate-500 shrink-0 tabular-nums">
                          {stu.admissionNo}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500">
                        {stu.className} · {stu.section} · {campus?.name ?? 'Campus'}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Custom / Editable Fields */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="child-full-name" className="block text-xs font-semibold text-[#000000]">
                Student Full Name <span className="text-rose-600">*</span>
              </label>
              <input
                id="child-full-name"
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setExistingStudentId(undefined);
                  setError('');
                }}
                placeholder="e.g., Bilal Tariq"
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-sm text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              />
            </div>

            <div>
              <label htmlFor="child-roll" className="block text-xs font-semibold text-[#000000]">
                Admission / Student ID <span className="text-rose-600">*</span>
              </label>
              <input
                id="child-roll"
                type="text"
                value={rollNumber}
                onChange={(e) => {
                  setRollNumber(e.target.value);
                  setExistingStudentId(undefined);
                  setError('');
                }}
                placeholder="e.g., AH-2026-088"
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="child-campus" className="block text-xs font-semibold text-[#000000]">
              Campus (Main School or Branch) <span className="text-rose-600">*</span>
            </label>
            <select
              id="child-campus"
              value={schoolId}
              onChange={(e) => {
                setSchoolId(e.target.value);
                setExistingStudentId(undefined);
                setError('');
              }}
              className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-sm text-[#000000] focus:border-[#0023BC] focus:outline-none"
            >
              {schools.map((sch) => (
                <option key={sch.id} value={sch.id}>
                  {sch.name} — {isMainSchool(sch) ? 'Main School' : 'Branch'} ({sch.city})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="child-grade" className="block text-xs font-semibold text-[#000000]">
                Class
              </label>
              <select
                id="child-grade"
                value={grade}
                onChange={(e) => {
                  setGrade(e.target.value);
                  setExistingStudentId(undefined);
                }}
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none"
              >
                <ClassSelectOptions />
              </select>
            </div>

            <div>
              <label htmlFor="child-section" className="block text-xs font-semibold text-[#000000]">
                Section
              </label>
              <select
                id="child-section"
                value={section}
                onChange={(e) => {
                  setSection(e.target.value);
                  setExistingStudentId(undefined);
                }}
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none"
              >
                {availableSectionsForChoice.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="child-parent" className="block text-xs font-semibold text-[#000000]">
                Guardian / Contact <span className="text-rose-600">*</span>
              </label>
              <input
                id="child-parent"
                type="text"
                value={parentName}
                onChange={(e) => {
                  setParentName(e.target.value);
                  setError('');
                }}
                placeholder="Guardian name"
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              />
            </div>
          </div>

          {error && (
            <p className="flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={closeAddChildModal}
              className="inline-flex h-9 items-center rounded-lg border border-[#D4D8E8] bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white hover:bg-[#001B91]"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Link Profile &amp; Switch View</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
