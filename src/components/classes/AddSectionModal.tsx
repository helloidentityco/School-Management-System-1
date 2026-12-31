import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Layers,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import {
  AddClassSectionResult,
  ClassOption,
  ClassSectionsMap,
  normalizeSectionName,
  suggestNextSectionName,
} from '../../lib/types';

export interface ClassStageGroup {
  id: string;
  label: string;
  subtitle: string;
  classes: ClassOption[];
}

interface AddSectionModalProps {
  open: boolean;
  onClose: () => void;
  schoolName: string;
  stageGroups: readonly ClassStageGroup[];
  classSectionsByCampus: ClassSectionsMap;
  onAddSection: (className: string, sectionName: string) => AddClassSectionResult;
  onSectionAdded?: (className: ClassOption, addedSectionName: string) => void;
}

export function AddSectionModal({
  open,
  onClose,
  schoolName,
  stageGroups,
  classSectionsByCampus,
  onAddSection,
  onSectionAdded,
}: AddSectionModalProps) {
  const allClasses = useMemo(
    () => stageGroups.flatMap((g) => g.classes),
    [stageGroups]
  );

  const [selectedClass, setSelectedClass] = useState<ClassOption>(
    allClasses[0] ?? 'Class 1'
  );
  const [sectionName, setSectionName] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (!open) return;
    setSelectedClass(allClasses[0] ?? 'Class 1');
    setSectionName('');
    setError('');
    setSuccessMessage('');
  }, [open, allClasses]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const existingSections = useMemo(
    () => classSectionsByCampus[selectedClass] ?? [],
    [classSectionsByCampus, selectedClass]
  );

  const suggestedSection = useMemo(
    () => suggestNextSectionName(existingSections),
    [existingSections]
  );

  const normalizedPreview = useMemo(
    () => normalizeSectionName(sectionName),
    [sectionName]
  );

  if (!open) return null;

  const submitSection = (keepOpen: boolean) => {
    setError('');
    setSuccessMessage('');

    const normalized = normalizeSectionName(sectionName);
    if (!normalized) {
      setError('Enter a section name (e.g., D, E, Green, or Rose).');
      return;
    }
    if (normalized.length > 40) {
      setError('Section name must be 40 characters or fewer.');
      return;
    }
    const isDuplicate = existingSections.some(
      (sec) => sec.toLowerCase() === normalized.toLowerCase()
    );
    if (isDuplicate) {
      setError(`"${normalized}" already exists in ${selectedClass} for ${schoolName}.`);
      return;
    }

    const result = onAddSection(selectedClass, sectionName);
    if (!result.ok) {
      setError(result.error ?? 'Could not add section.');
      return;
    }

    const finalLabel = result.normalizedName ?? normalized;
    onSectionAdded?.(selectedClass, finalLabel);

    if (keepOpen) {
      setSuccessMessage(`${finalLabel} added to ${selectedClass}.`);
      setSectionName('');
    } else {
      onClose();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitSection(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/75 p-2 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Add Section"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="identity-card relative w-full max-w-[calc(100vw-1rem)] sm:max-w-lg rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-5">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#000000]">
              <Layers className="h-4.5 w-4.5 shrink-0 text-[#0023BC]" />
              <span>Add Section</span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Select a class in {schoolName} and enter the new section name.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Add Section dialog"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-4 sm:p-5">
          {/* Field 1: Select Class (Grouped Dropdown) */}
          <div>
            <label
              htmlFor="add-section-class-select"
              className="mb-1.5 block text-xs font-semibold text-[#000000]"
            >
              Select Class <span className="text-rose-500">*</span>
            </label>
            <select
              id="add-section-class-select"
              value={selectedClass}
              onChange={(e) => {
                setSelectedClass(e.target.value as ClassOption);
                setError('');
                setSuccessMessage('');
              }}
              className="min-h-[42px] w-full rounded-xl border border-[#D4D8E8] bg-white px-3 text-sm font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
            >
              {stageGroups.map((group) => (
                <optgroup key={group.id} label={group.label}>
                  {group.classes.map((cls) => {
                    const count = (classSectionsByCampus[cls] ?? []).length;
                    return (
                      <option key={cls} value={cls}>
                        {cls} ({count} {count === 1 ? 'section' : 'sections'})
                      </option>
                    );
                  })}
                </optgroup>
              ))}
            </select>
          </div>

          {/* Live Existing Sections Preview */}
          <div className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC]/70 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wide text-slate-600">
                Existing sections in {selectedClass}
              </span>
              <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                {existingSections.length}{' '}
                {existingSections.length === 1 ? 'section' : 'sections'}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              {existingSections.map((sec) => (
                <span
                  key={sec}
                  className="inline-flex items-center rounded-lg border border-[#D4D8E8] bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                >
                  {sec}
                </span>
              ))}
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                <Sparkles className="h-3.5 w-3.5 text-[#0023BC]" />
                Suggested:
              </span>
              <button
                type="button"
                onClick={() => {
                  setSectionName(suggestedSection);
                  setError('');
                  setSuccessMessage('');
                }}
                className="inline-flex min-h-[28px] items-center rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] px-2.5 py-0.5 text-[11px] font-bold text-[#0023BC] transition hover:brightness-95 cursor-pointer"
              >
                Use {suggestedSection}
              </button>
            </div>
          </div>

          {/* Field 2: Section Name Input */}
          <div>
            <label
              htmlFor="add-section-name-input"
              className="mb-1.5 block text-xs font-semibold text-[#000000]"
            >
              Section Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="add-section-name-input"
              type="text"
              autoFocus
              value={sectionName}
              onChange={(e) => {
                setSectionName(e.target.value);
                if (error) setError('');
                if (successMessage) setSuccessMessage('');
              }}
              maxLength={40}
              placeholder={`e.g., ${suggestedSection.replace(/^Section\s+/, '')}, ${suggestedSection}, Green, or Rose`}
              className="min-h-[42px] w-full rounded-xl border border-[#D4D8E8] bg-white px-3 text-sm font-medium text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
            />
            {sectionName.trim().length > 0 && normalizedPreview && (
              <p className="mt-1.5 text-[11px] text-slate-500">
                Will be saved as:{' '}
                <strong className="text-[#0023BC]">{normalizedPreview}</strong> in{' '}
                <strong className="text-[#000000]">{selectedClass}</strong>
              </p>
            )}
          </div>

          {/* Inline Error */}
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Inline Success Banner (when using Add Another) */}
          {successMessage && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="identity-btn-secondary inline-flex min-h-[40px] items-center justify-center rounded-xl border border-[#D4D8E8] bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
            >
              {successMessage ? 'Done' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={() => submitSection(true)}
              className="identity-btn-secondary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-3.5 py-2 text-xs font-bold text-[#0023BC] transition hover:brightness-95 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" />
              <span>Add Another</span>
            </button>
            <button
              type="submit"
              className="identity-btn-primary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#B4F73E] px-4 py-2 text-xs font-bold text-[#04071A] transition hover:brightness-95 cursor-pointer"
            >
              <Plus className="h-4 w-4 shrink-0 stroke-[2.5]" />
              <span>Add Section</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
