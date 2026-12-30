'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, Plus, X } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  ALL_CLASS_OPTIONS,
  canManageSections,
  normalizeSectionName,
  sortSectionLabels,
  suggestNextSectionName,
} from '../../lib/types';

const ADD_NEW_SECTION_SENTINEL = '__ADD_NEW_CLASS_SECTION__';

export interface SectionSelectWithAddProps {
  id?: string;
  ariaLabel?: string;
  /** Target class name ('Playgroup'..'Class 10') or 'ALL' for campus-wide filter dropdowns */
  classNameValue?: string;
  /** Optional multi-class list (when adding a section across multiple selected classes) */
  targetClasses?: string[];
  value: string;
  onChange: (section: string) => void;
  includeAllOption?: boolean;
  allOptionValue?: string;
  allOptionLabel?: string;
  /** Extra sections present on historical records so filters never lose legacy values */
  extraSections?: string[];
  /** Explicit restriction list (e.g., TEACHER assignedSections) */
  allowedSectionsOverride?: string[];
  /** Override creation permission (still strictly blocked for TEACHER and STUDENT_PARENT) */
  allowCreate?: boolean;
  /** Show '+ Add Section' as an inline button next to the select (default: true when permitted) */
  showInlineButton?: boolean;
  size?: 'sm' | 'md';
  disabled?: boolean;
  className?: string;
  selectClassName?: string;
  inlineButtonLabel?: string;
}

export function SectionSelectWithAdd({
  id,
  ariaLabel,
  classNameValue,
  targetClasses,
  value,
  onChange,
  includeAllOption = false,
  allOptionValue = 'ALL',
  allOptionLabel = 'All Sections',
  extraSections,
  allowedSectionsOverride,
  allowCreate = true,
  showInlineButton = true,
  size = 'md',
  disabled = false,
  className,
  selectClassName,
  inlineButtonLabel = '+ Add Section',
}: SectionSelectWithAddProps) {
  const {
    activeRole,
    allCampusSections,
    getSectionsForClass,
    addClassSection,
    addSectionToClasses,
  } = useTenant();

  const canCreate = allowCreate && canManageSections(activeRole) && !disabled;

  const baseSections = useMemo(() => {
    if (allowedSectionsOverride && allowedSectionsOverride.length > 0) {
      return sortSectionLabels(allowedSectionsOverride);
    }
    if (targetClasses && targetClasses.length > 0) {
      const union: string[] = [];
      for (const cls of targetClasses) {
        union.push(...getSectionsForClass(cls));
      }
      return sortSectionLabels(union);
    }
    if (!classNameValue || classNameValue === 'ALL' || classNameValue === 'All') {
      return allCampusSections;
    }
    return getSectionsForClass(classNameValue);
  }, [
    allowedSectionsOverride,
    targetClasses,
    classNameValue,
    allCampusSections,
    getSectionsForClass,
  ]);

  const sectionOptions = useMemo(() => {
    const extras = (extraSections ?? []).filter(
      (s) => s && s.toLowerCase() !== 'all' && s !== allOptionValue
    );
    const valExtra =
      value &&
      value !== allOptionValue &&
      value.toLowerCase() !== 'all' &&
      value !== ADD_NEW_SECTION_SENTINEL
        ? [value]
        : [];
    return sortSectionLabels([...baseSections, ...extras, ...valExtra]);
  }, [baseSections, extraSections, value, allOptionValue]);

  const [isAdding, setIsAdding] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [selectedTargetClass, setSelectedTargetClass] = useState<string>(
    classNameValue && classNameValue !== 'ALL' && classNameValue !== 'All'
      ? classNameValue
      : ALL_CLASS_OPTIONS[0]
  );
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (classNameValue && classNameValue !== 'ALL' && classNameValue !== 'All') {
      setSelectedTargetClass(classNameValue);
    }
  }, [classNameValue]);

  const openCreator = () => {
    const suggested = suggestNextSectionName(sectionOptions);
    setDraftName(suggested);
    setError('');
    setIsAdding(true);
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
  };

  const closeCreator = () => {
    setIsAdding(false);
    setDraftName('');
    setError('');
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const next = e.target.value;
    if (next === ADD_NEW_SECTION_SENTINEL) {
      if (canCreate) {
        openCreator();
      }
      return;
    }
    onChange(next);
  };

  const handleCreateSubmit = () => {
    const cleaned = normalizeSectionName(draftName);
    if (!cleaned) {
      setError('Enter a section name (e.g., D or Section Blue).');
      inputRef.current?.focus();
      return;
    }

    let result;
    if (targetClasses && targetClasses.length > 0) {
      result = addSectionToClasses(targetClasses, cleaned);
    } else if (!classNameValue || classNameValue === 'ALL' || classNameValue === 'All') {
      if (selectedTargetClass === '__ALL_CLASSES__') {
        result = addSectionToClasses([...ALL_CLASS_OPTIONS], cleaned);
      } else {
        result = addClassSection(selectedTargetClass, cleaned);
      }
    } else {
      result = addClassSection(classNameValue, cleaned);
    }

    if (!result.ok || !result.normalizedName) {
      setError(result.error ?? 'Unable to add this section.');
      inputRef.current?.focus();
      return;
    }

    onChange(result.normalizedName);
    closeCreator();
  };

  const defaultSelectClasses =
    size === 'md'
      ? 'block h-10 w-full min-w-0 rounded-lg border border-[#D4D8E8] bg-white px-3 text-sm font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500'
      : 'h-9 min-w-[130px] rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500';

  const isGlobalFilter =
    !targetClasses?.length &&
    (!classNameValue || classNameValue === 'ALL' || classNameValue === 'All');

  return (
    <div className={className}>
      <div className="flex min-w-0 items-center gap-2">
        <select
          id={id}
          aria-label={ariaLabel}
          value={value}
          disabled={disabled}
          onChange={handleSelectChange}
          className={selectClassName ?? defaultSelectClasses}
        >
          {includeAllOption && <option value={allOptionValue}>{allOptionLabel}</option>}
          {sectionOptions.map((sec) => (
            <option key={sec} value={sec}>
              {sec}
            </option>
          ))}
          {canCreate && (
            <optgroup label="Actions">
              <option value={ADD_NEW_SECTION_SENTINEL}>+ Add New Section...</option>
            </optgroup>
          )}
        </select>

        {canCreate && showInlineButton && !isAdding && (
          <button
            type="button"
            onClick={openCreator}
            title="Add a new section for this class"
            className={`inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] font-semibold text-[#0023BC] transition-colors hover:border-[#0023BC] hover:bg-[#E0E7FF] whitespace-nowrap ${
              size === 'md' ? 'h-10 px-2.5 text-xs' : 'h-9 px-2.5 text-xs'
            }`}
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.4]" />
            <span>{inlineButtonLabel.replace(/^\+\s*/, '')}</span>
          </button>
        )}
      </div>

      {canCreate && isAdding && (
        <div className="mt-2 rounded-xl border border-[#C7D2FE] bg-[#F4F6FC] p-2.5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#0023BC]">
              {targetClasses && targetClasses.length > 0
                ? `Add section to ${targetClasses.length} selected ${
                    targetClasses.length === 1 ? 'class' : 'classes'
                  }`
                : isGlobalFilter
                ? 'Add new campus section'
                : `New section for ${classNameValue}`}
            </span>
            <button
              type="button"
              onClick={closeCreator}
              aria-label="Cancel add section"
              className="inline-flex h-5 w-5 items-center justify-center rounded text-slate-400 hover:bg-white hover:text-[#000000]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {isGlobalFilter && (
            <div className="mt-1.5">
              <select
                value={selectedTargetClass}
                onChange={(e) => setSelectedTargetClass(e.target.value)}
                aria-label="Select target class for new section"
                className="h-8 w-full rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none"
              >
                <option value="__ALL_CLASSES__">All Classes (Playgroup – Class 10)</option>
                {ALL_CLASS_OPTIONS.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls} only
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="mt-1.5 flex items-center gap-1.5">
            <input
              ref={inputRef}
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
                  handleCreateSubmit();
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  e.stopPropagation();
                  closeCreator();
                }
              }}
              maxLength={40}
              placeholder="e.g., Section D or Girls Section"
              className={`h-8 min-w-0 flex-1 rounded-lg border bg-white px-2.5 text-xs font-medium text-[#000000] placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                error
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
              }`}
            />
            <button
              type="button"
              onClick={handleCreateSubmit}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-[#B8F00F] px-3 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap"
            >
              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Add</span>
            </button>
          </div>

          {error && (
            <p className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-rose-600">
              <AlertCircle className="h-3 w-3 shrink-0" />
              <span>{error}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
