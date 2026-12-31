import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, BookOpen, Plus, Trash2, X } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { DEFAULT_SUBJECTS, isAdminRole } from '../../lib/types';

const ADD_NEW_VALUE = '__ADD_NEW_SUBJECT__';
const MANAGE_CUSTOM_VALUE = '__MANAGE_CUSTOM_SUBJECTS__';

export interface SubjectSelectProps {
  id?: string;
  ariaLabel?: string;
  value: string;
  onChange: (subject: string) => void;
  includeAllOption?: boolean;
  allOptionLabel?: string;
  /** Optional extra subjects already present on records so filter dropdowns never hide them */
  extraSubjects?: string[];
  /** Override whether the "+ Add New Subject / Course..." action is shown (defaults to true for School Admin & Teacher) */
  allowAdd?: boolean;
  /** Allow School / Branch Admins to remove custom-added subjects */
  allowManageCustom?: boolean;
  /** Visual sizing preset to match toolbar filters ('sm') or modal form inputs ('md') */
  size?: 'sm' | 'md';
  disabled?: boolean;
  /** Optional explicit subset of allowed subjects (e.g. a teacher's assigned subjects for a class) */
  allowedSubjects?: readonly string[];
  className?: string;
  selectClassName?: string;
}

export function SubjectSelect({
  id,
  ariaLabel,
  value,
  onChange,
  includeAllOption = false,
  allOptionLabel = 'All Subjects',
  extraSubjects,
  allowAdd,
  allowManageCustom = true,
  size = 'sm',
  disabled = false,
  allowedSubjects,
  className,
  selectClassName,
}: SubjectSelectProps) {
  const {
    activeSchool,
    activeRole,
    activeCustomSubjects,
    availableSubjects,
    addCustomSubject,
    removeCustomSubject,
    hasCampusPermission,
  } = useTenant();

  const canManageAcademics = isAdminRole(activeRole) || hasCampusPermission('academics');
  const canAdd =
    allowAdd !== undefined ? allowAdd : canManageAcademics || activeRole === 'TEACHER';
  const canManage = allowManageCustom && canManageAcademics && activeCustomSubjects.length > 0;

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'manage'>('add');
  const [draftName, setDraftName] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Merge core defaults + any record-only historical subjects not in defaults/customs
  const { coreOptions, customOptions } = useMemo(() => {
    const allowedSet =
      allowedSubjects && allowedSubjects.length > 0
        ? new Set(allowedSubjects.map((s) => s.trim().toLowerCase()).filter(Boolean))
        : null;
    const customSet = new Set(activeCustomSubjects.map((s) => s.toLowerCase()));
    const seenCore = new Set<string>();
    const cores: string[] = [];

    const sourceCore = allowedSet ? [...allowedSubjects!] : DEFAULT_SUBJECTS;
    for (const s of sourceCore) {
      const trimmed = s.trim();
      const key = trimmed.toLowerCase();
      if (trimmed && !seenCore.has(key) && (!allowedSet || allowedSet.has(key))) {
        seenCore.add(key);
        cores.push(trimmed);
      }
    }

    if (extraSubjects && !allowedSet) {
      for (const s of extraSubjects) {
        const trimmed = s.trim();
        const key = trimmed.toLowerCase();
        if (trimmed && key !== 'all' && !seenCore.has(key) && !customSet.has(key)) {
          seenCore.add(key);
          cores.push(trimmed);
        }
      }
    }

    const filteredCustoms = allowedSet
      ? activeCustomSubjects.filter((s) => allowedSet.has(s.toLowerCase()))
      : activeCustomSubjects;

    return {
      coreOptions: allowedSet ? cores.filter((s) => !customSet.has(s.toLowerCase())) : cores,
      customOptions: filteredCustoms,
    };
  }, [activeCustomSubjects, extraSubjects, allowedSubjects]);

  // Focus input when opening in Add mode
  useEffect(() => {
    if (!modalOpen || modalMode !== 'add') return;
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [modalOpen, modalMode]);

  // Capture-phase Escape handler so closing the quick-add modal never closes a parent modal
  useEffect(() => {
    if (!modalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        setModalOpen(false);
        setError('');
      }
    };
    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [modalOpen]);

  const openModal = (mode: 'add' | 'manage') => {
    setModalMode(mode);
    setDraftName('');
    setError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setDraftName('');
    setError('');
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const next = e.target.value;
    if (next === ADD_NEW_VALUE) {
      openModal('add');
      return;
    }
    if (next === MANAGE_CUSTOM_VALUE) {
      openModal('manage');
      return;
    }
    onChange(next);
  };

  const handleAddAndSelect = () => {
    const result = addCustomSubject(draftName);
    if (!result.ok || !result.subject) {
      setError(result.error ?? 'Unable to add this subject.');
      inputRef.current?.focus();
      return;
    }
    onChange(result.subject);
    closeModal();
  };

  const handleRemoveCustom = (subjectName: string) => {
    const removed = removeCustomSubject(subjectName);
    if (removed && value.toLowerCase() === subjectName.toLowerCase()) {
      const fallback = includeAllOption
        ? 'All'
        : availableSubjects.find((s) => s.toLowerCase() !== subjectName.toLowerCase()) ??
          DEFAULT_SUBJECTS[0];
      onChange(fallback);
    }
  };

  const defaultSelectClasses =
    size === 'md'
      ? 'block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-sm font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20'
      : 'h-9 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20';

  const modalContent =
    modalOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-add-subject-title"
            className="fixed inset-0 z-[70] flex items-center justify-center p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="fixed inset-0 bg-[#000000]/55 backdrop-blur-[1px]"
              onClick={closeModal}
              aria-hidden="true"
            />

            <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl">
              {/* Header */}
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#0023BC]">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <div>
                    <h2
                      id="quick-add-subject-title"
                      className="font-display text-base font-bold text-[#000000]"
                    >
                      {modalMode === 'manage'
                        ? 'Manage Custom Subjects'
                        : 'Add New Subject / Course'}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Scoped to{' '}
                      <span className="font-semibold text-[#000000]">{activeSchool.name}</span> ·
                      Available across all modules
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close subject dialog"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#000000]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Body */}
              <div className="space-y-4 px-5 py-5">
                <div>
                  <label
                    htmlFor="custom-subject-name-input"
                    className="block text-xs font-semibold text-[#000000]"
                  >
                    Enter Subject / Course Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    ref={inputRef}
                    id="custom-subject-name-input"
                    type="text"
                    value={draftName}
                    onChange={(e) => {
                      setDraftName(e.target.value);
                      if (error) setError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        e.stopPropagation();
                        handleAddAndSelect();
                      }
                    }}
                    maxLength={60}
                    placeholder="e.g., Robotics, Arabic, Economics, O-Level Accounting"
                    className={`mt-1.5 block h-10 w-full rounded-lg border bg-white px-3 text-sm text-[#000000] placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                      error
                        ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
                    }`}
                  />
                  {error ? (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{error}</span>
                    </p>
                  ) : (
                    <p className="mt-1.5 text-[11px] text-slate-500">
                      Press <span className="font-mono font-semibold text-[#000000]">Enter</span> to
                      add and automatically select this course in your form.
                    </p>
                  )}
                </div>

                {/* Admin Custom Subject Manager */}
                {canManageAcademics && customOptions.length > 0 && (
                  <div className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#000000]">
                        Campus Custom Courses ({customOptions.length})
                      </p>
                      <span className="text-[11px] text-slate-500">Core subjects are protected</span>
                    </div>
                    <ul className="mt-2.5 max-h-40 divide-y divide-[#D4D8E8]/70 overflow-y-auto rounded-lg border border-[#D4D8E8] bg-white">
                      {customOptions.map((customSubj) => (
                        <li
                          key={customSubj}
                          className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              onChange(customSubj);
                              closeModal();
                            }}
                            className="truncate text-left font-medium text-[#000000] hover:text-[#0023BC]"
                            title={`Select ${customSubj}`}
                          >
                            {customSubj}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveCustom(customSubj)}
                            aria-label={`Remove custom subject ${customSubj}`}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="inline-flex h-9 items-center rounded-lg border border-[#D4D8E8] bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleAddAndSelect}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-4 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                    <span>Add &amp; Select</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div className={className}>
      <select
        id={id}
        aria-label={ariaLabel}
        value={value}
        disabled={disabled}
        onChange={handleSelectChange}
        className={selectClassName ?? defaultSelectClasses}
      >
        {includeAllOption && <option value="All">{allOptionLabel}</option>}

        {customOptions.length > 0 ? (
          <>
            <optgroup label="Core Subjects">
              {coreOptions.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </optgroup>
            <optgroup label="Campus Custom Courses">
              {customOptions.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </optgroup>
          </>
        ) : (
          coreOptions.map((subj) => (
            <option key={subj} value={subj}>
              {subj}
            </option>
          ))
        )}

        {canAdd && (
          <optgroup label="Actions">
            <option value={ADD_NEW_VALUE}>+ Add New Subject / Course...</option>
            {canManage && (
              <option value={MANAGE_CUSTOM_VALUE}>
                Manage Custom Subjects ({customOptions.length})
              </option>
            )}
          </optgroup>
        )}
      </select>

      {modalContent}
    </div>
  );
}
