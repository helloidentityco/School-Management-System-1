'use client';

import React, { useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, Plus, X } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  canManageStaffRoles,
  normalizeStaffRoleName,
  sortStaffRoleLabels,
} from '../../lib/types';

const ADD_NEW_STAFF_ROLE_SENTINEL = '__ADD_NEW_STAFF_ROLE__';

export interface StaffRoleSelectWithAddProps {
  id?: string;
  ariaLabel?: string;
  value: string;
  onChange: (roleName: string) => void;
  includeAllOption?: boolean;
  allOptionValue?: string;
  allOptionLabel?: string;
  /** Extra roles present on historical staff records so filters/forms never lose legacy values */
  extraRoles?: string[];
  /** Override creation permission (still strictly blocked for TEACHER and STUDENT_PARENT) */
  allowCreate?: boolean;
  /** Show '+ Add Role' inline button next to the select (default: true when permitted) */
  showInlineButton?: boolean;
  size?: 'sm' | 'md';
  disabled?: boolean;
  className?: string;
  selectClassName?: string;
  inlineButtonLabel?: string;
}

export function StaffRoleSelectWithAdd({
  id,
  ariaLabel,
  value,
  onChange,
  includeAllOption = false,
  allOptionValue = 'All',
  allOptionLabel = 'All Roles',
  extraRoles,
  allowCreate = true,
  showInlineButton = true,
  size = 'md',
  disabled = false,
  className,
  selectClassName,
  inlineButtonLabel = '+ Add Role',
}: StaffRoleSelectWithAddProps) {
  const { activeRole, campusStaffRoles, addStaffRole } = useTenant();

  const canCreate = allowCreate && canManageStaffRoles(activeRole) && !disabled;

  const roleOptions = useMemo(() => {
    const extras = (extraRoles ?? []).filter(
      (r) => r && r.toLowerCase() !== 'all' && r !== allOptionValue
    );
    const valExtra =
      value &&
      value !== allOptionValue &&
      value.toLowerCase() !== 'all' &&
      value !== ADD_NEW_STAFF_ROLE_SENTINEL
        ? [value]
        : [];
    return sortStaffRoleLabels([...campusStaffRoles, ...extras, ...valExtra]);
  }, [campusStaffRoles, extraRoles, value, allOptionValue]);

  const [isAdding, setIsAdding] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const openCreator = () => {
    setDraftName('');
    setError('');
    setIsAdding(true);
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  const closeCreator = () => {
    setIsAdding(false);
    setDraftName('');
    setError('');
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const next = e.target.value;
    if (next === ADD_NEW_STAFF_ROLE_SENTINEL) {
      if (canCreate) {
        openCreator();
      }
      return;
    }
    onChange(next);
  };

  const handleCreateSubmit = () => {
    const cleaned = normalizeStaffRoleName(draftName);
    if (!cleaned) {
      setError('Enter a role name (e.g., Office Boy, Clerk, Watchman, Guard).');
      inputRef.current?.focus();
      return;
    }

    const result = addStaffRole(cleaned);
    if (!result.ok || !result.roleName) {
      setError(result.error ?? 'Unable to add this HR role.');
      inputRef.current?.focus();
      return;
    }

    onChange(result.roleName);
    closeCreator();
  };

  const defaultSelectClasses =
    size === 'md'
      ? 'block h-10 min-w-0 flex-1 rounded-lg border border-[#D4D8E8] bg-white px-3 text-sm font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500'
      : 'h-9 min-w-[140px] flex-1 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500';

  return (
    <div className={className}>
      <div className="flex items-center gap-2">
        <select
          id={id}
          aria-label={ariaLabel}
          value={value}
          disabled={disabled}
          onChange={handleSelectChange}
          className={selectClassName ?? defaultSelectClasses}
        >
          {includeAllOption && <option value={allOptionValue}>{allOptionLabel}</option>}
          {roleOptions.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
          {canCreate && (
            <optgroup label="Actions">
              <option value={ADD_NEW_STAFF_ROLE_SENTINEL}>+ Add Role...</option>
            </optgroup>
          )}
        </select>

        {canCreate && showInlineButton && !isAdding && (
          <button
            type="button"
            onClick={openCreator}
            title="Add a new HR staff role for this campus"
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
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#0023BC]">
              Add new campus HR role
            </span>
            <button
              type="button"
              onClick={closeCreator}
              aria-label="Cancel add role"
              className="inline-flex h-5 w-5 items-center justify-center rounded text-slate-400 hover:bg-white hover:text-[#000000]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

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
              placeholder="e.g., Office Boy, Clerk, Watchman, Guard"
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
