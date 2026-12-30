'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  Lock,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  canManageStaffRoles,
  isProtectedStaffRole,
  normalizeStaffRoleName,
} from '../../lib/types';

interface ManageStaffRolesModalProps {
  open: boolean;
  onClose: () => void;
}

export function ManageStaffRolesModal({ open, onClose }: ManageStaffRolesModalProps) {
  const {
    activeRole,
    activeSchool,
    activeStaffMembers,
    campusStaffRoles,
    addStaffRole,
    removeStaffRole,
  } = useTenant();

  const [draftRole, setDraftRole] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const canManage = canManageStaffRoles(activeRole);

  useEffect(() => {
    if (!open) return;
    setDraftRole('');
    setError('');
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const roleUsageCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const member of activeStaffMembers) {
      const key = normalizeStaffRoleName(member.roleTitle).toLowerCase();
      if (!key) continue;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  }, [activeStaffMembers]);

  if (!open || !canManage) return null;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = addStaffRole(draftRole);
    if (!result.ok) {
      setError(result.error ?? 'Unable to add role.');
      inputRef.current?.focus();
      return;
    }
    setDraftRole('');
    setError('');
    inputRef.current?.focus();
  };

  const handleRemove = (roleName: string) => {
    setError('');
    const result = removeStaffRole(roleName);
    if (!result.ok) {
      setError(result.error ?? `Unable to remove "${roleName}".`);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="manage-staff-roles-title"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#D4D8E8] bg-[#F4F6FC] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0023BC] text-white">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="manage-staff-roles-title"
                className="text-base font-bold text-[#000000]"
              >
                Manage HR Staff Roles
              </h2>
              <p className="text-xs text-slate-600">
                {activeSchool.name} · Add custom roles or safely remove unused ones
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close manage staff roles dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-slate-500 transition-colors hover:border-[#D4D8E8] hover:bg-white hover:text-[#000000]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Add Role Form */}
        <form onSubmit={handleAddSubmit} className="border-b border-[#D4D8E8] px-6 py-4">
          <label
            htmlFor="new-campus-staff-role-input"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Add New Staff Role
          </label>
          <div className="mt-2 flex items-center gap-2">
            <input
              ref={inputRef}
              id="new-campus-staff-role-input"
              type="text"
              value={draftRole}
              onChange={(e) => {
                setDraftRole(e.target.value);
                if (error) setError('');
              }}
              maxLength={40}
              placeholder="e.g., Office Boy, Clerk, Watchman, Guard, Lab Assistant"
              className="h-10 min-w-0 flex-1 rounded-lg border border-[#D4D8E8] bg-white px-3 text-sm font-medium text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
            />
            <button
              type="submit"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-4 text-sm font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>+ Add Role</span>
            </button>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500">
            Suggested campus roles: Office Boy, Clerk, Watchman, Guard, Lab Assistant, Librarian, Accountant.
          </p>

          {error && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </form>

        {/* Active Campus Roles List */}
        <div className="max-h-[360px] overflow-y-auto px-6 py-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Active Campus Roles ({campusStaffRoles.length})
            </span>
            <span className="text-[11px] text-slate-500">
              Roles assigned to staff cannot be removed
            </span>
          </div>

          <div className="divide-y divide-[#E4E7F2] rounded-xl border border-[#D4D8E8]">
            {campusStaffRoles.map((role) => {
              const count =
                roleUsageCounts.get(normalizeStaffRoleName(role).toLowerCase()) ?? 0;
              const isCore = isProtectedStaffRole(role);
              const isLastRole = campusStaffRoles.length <= 1;
              const blocked = isCore || count > 0 || isLastRole;

              const blockReason = isCore
                ? 'Core portal role cannot be removed'
                : count > 0
                ? `Assigned to ${count} staff member${count === 1 ? '' : 's'} — reassign before removing`
                : isLastRole
                ? 'At least one active role is required'
                : 'Remove unused role';

              return (
                <div
                  key={role}
                  className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[#F8FAFF]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-bold text-[#000000]">
                        {role}
                      </span>
                      {isCore && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-[#C7D2FE] bg-[#EEF2FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#0023BC]">
                          <Lock className="h-2.5 w-2.5" />
                          Core Role
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Users className="h-3 w-3 text-slate-400" />
                        {count} {count === 1 ? 'employee' : 'employees'} assigned
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={blocked}
                    onClick={() => handleRemove(role)}
                    title={blockReason}
                    className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      blocked
                        ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400'
                        : 'border-rose-200 bg-white text-rose-600 hover:border-rose-300 hover:bg-rose-50'
                    }`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove Role</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#D4D8E8] bg-[#F4F6FC] px-6 py-3.5">
          <p className="text-xs text-slate-600">
            Changes sync immediately across HR Directory, Staff Forms, Attendance &amp; Payroll.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-[#D4D8E8] bg-white px-4 text-xs font-bold text-[#000000] transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
