'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckSquare,
  Eye,
  EyeOff,
  ShieldCheck,
  Square,
  X,
} from 'lucide-react';
import {
  ASSOCIATE_PERMISSION_MODULES,
  AssociateAdminActionResult,
  AssociateAdminRecord,
  AssociatePermissionGroup,
  AssociatePermissionKey,
  CreateAssociateAdminInput,
  UpdateAssociateAdminInput,
} from '../../lib/types';

interface AssociateAdminModalProps {
  open: boolean;
  editingRecord: AssociateAdminRecord | null;
  onClose: () => void;
  onCreate: (input: CreateAssociateAdminInput) => AssociateAdminActionResult;
  onUpdate: (id: string, input: UpdateAssociateAdminInput) => AssociateAdminActionResult;
}

const GROUP_ORDER: AssociatePermissionGroup[] = ['Platform', 'Academics', 'Operations'];

export function AssociateAdminModal({
  open,
  editingRecord,
  onClose,
  onCreate,
  onUpdate,
}: AssociateAdminModalProps) {
  const isEditing = Boolean(editingRecord);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [permissions, setPermissions] = useState<AssociatePermissionKey[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingRecord) {
      setName(editingRecord.name);
      setEmail(editingRecord.email);
      setPassword('');
      setShowPassword(false);
      setIsActive(editingRecord.isActive);
      setPermissions([...editingRecord.permissions]);
      setError('');
    } else {
      setName('');
      setEmail('');
      setPassword('');
      setShowPassword(false);
      setIsActive(true);
      setPermissions(['overview']);
      setError('');
    }
  }, [open, editingRecord]);

  const groupedModules = useMemo(() => {
    return GROUP_ORDER.map((group) => ({
      group,
      modules: ASSOCIATE_PERMISSION_MODULES.filter((m) => m.group === group),
    }));
  }, []);

  const allSelected = permissions.length === ASSOCIATE_PERMISSION_MODULES.length;

  if (!open) return null;

  const togglePermission = (key: AssociatePermissionKey) => {
    setError('');
    setPermissions((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const handleToggleAll = () => {
    setError('');
    if (allSelected) {
      setPermissions([]);
    } else {
      setPermissions(ASSOCIATE_PERMISSION_MODULES.map((m) => m.key));
    }
  };

  const handleToggleGroup = (group: AssociatePermissionGroup) => {
    setError('');
    const groupKeys = ASSOCIATE_PERMISSION_MODULES.filter((m) => m.group === group).map(
      (m) => m.key
    );
    const everyInGroup = groupKeys.every((k) => permissions.includes(k));
    if (everyInGroup) {
      setPermissions((prev) => prev.filter((k) => !groupKeys.includes(k)));
    } else {
      setPermissions((prev) => Array.from(new Set([...prev, ...groupKeys])));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter the Associate Admin full name.');
      return;
    }
    if (!email.trim() || !email.trim().includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!isEditing && password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (isEditing && password.length > 0 && password.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }
    if (permissions.length === 0) {
      setError('Please select at least one module permission checkbox before saving.');
      return;
    }

    const result = editingRecord
      ? onUpdate(editingRecord.id, {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password: password.length > 0 ? password : undefined,
          permissions,
          isActive,
        })
      : onCreate({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          permissions,
          isActive,
        });

    if (!result.ok) {
      setError(result.error || 'Could not save Associate Admin account.');
      return;
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="associate-admin-modal-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50/80 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-900 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="associate-admin-modal-title"
                className="text-lg font-bold tracking-tight text-slate-900"
              >
                {isEditing ? 'Edit Associate Admin' : 'Add Associate Admin'}
              </h2>
              <p className="text-xs text-slate-600">
                Assign modular platform access using checkboxes. Associate Admins can never manage
                other Associate Admins or promote themselves.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm font-medium text-rose-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            {/* Account Credentials */}
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Full Name <span className="text-rose-600">*</span>
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError('');
                  }}
                  placeholder="e.g., Usman Tariq"
                  className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Email Address <span className="text-rose-600">*</span>
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  placeholder="e.g., usman.ops@identity.pk"
                  className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  {isEditing ? 'Reset Password (optional)' : 'Password'}{' '}
                  {!isEditing && <span className="text-rose-600">*</span>}
                </span>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                    }}
                    placeholder={isEditing ? 'Leave blank to keep current password' : 'Minimum 6 characters'}
                    className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white pl-3.5 pr-11 text-sm text-slate-900 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                    required={!isEditing}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </label>

              <div className="space-y-1.5">
                <span className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Account Status
                </span>
                <button
                  type="button"
                  onClick={() => setIsActive((prev) => !prev)}
                  className={`flex min-h-[42px] w-full items-center justify-between rounded-xl border px-3.5 text-sm font-semibold transition ${
                    isActive
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-slate-300 bg-slate-100 text-slate-600'
                  }`}
                >
                  <span>{isActive ? 'Active — Can Sign In' : 'Deactivated — Blocked'}</span>
                  <span
                    className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition ${
                      isActive ? 'bg-emerald-600 justify-end' : 'bg-slate-400 justify-start'
                    }`}
                  >
                    <span className="h-4 w-4 rounded-full bg-white shadow-xs" />
                  </span>
                </button>
              </div>
            </div>

            {/* Permission Checkbox Grid */}
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Module Permissions <span className="text-rose-600">*</span>
                  </h3>
                  <p className="text-xs text-slate-600">
                    Selected: <span className="font-semibold text-blue-900">{permissions.length}</span>{' '}
                    of {ASSOCIATE_PERMISSION_MODULES.length} modules
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleToggleAll}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-100"
                >
                  {allSelected ? (
                    <>
                      <Square className="h-4 w-4 text-slate-500" />
                      Clear All
                    </>
                  ) : (
                    <>
                      <CheckSquare className="h-4 w-4 text-blue-800" />
                      Select All
                    </>
                  )}
                </button>
              </div>

              <div className="space-y-4 pt-1">
                {groupedModules.map(({ group, modules }) => {
                  const everyInGroup = modules.every((m) => permissions.includes(m.key));
                  const groupCount = modules.filter((m) => permissions.includes(m.key)).length;
                  return (
                    <div key={group} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          {group} ({groupCount}/{modules.length})
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleGroup(group)}
                          className="text-xs font-semibold text-blue-800 hover:underline"
                        >
                          {everyInGroup ? `Clear ${group}` : `Select ${group}`}
                        </button>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {modules.map((mod) => {
                          const checked = permissions.includes(mod.key);
                          return (
                            <label
                              key={mod.key}
                              className={`flex min-h-[52px] cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                                checked
                                  ? 'border-blue-600 bg-blue-50/70 text-slate-900 shadow-2xs'
                                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => togglePermission(mod.key)}
                                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-800 focus:ring-blue-700"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-bold text-slate-900">{mod.label}</div>
                                <div className="text-[11px] leading-snug text-slate-500">
                                  {mod.description}
                                </div>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 bg-white px-5 py-3.5 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-blue-900 px-5 text-sm font-semibold text-white transition hover:bg-blue-800"
            >
              <ShieldCheck className="h-4 w-4" />
              {isEditing ? 'Save Changes' : 'Create Associate Admin'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
