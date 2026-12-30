'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Edit3,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import {
  ASSOCIATE_PERMISSION_MODULES,
  AssociateAdminRecord,
  getAssociateFirstAllowedRoute,
  getAssociatePermissionLabel,
} from '../lib/types';
import { AssociateAdminModal } from '../components/admin/AssociateAdminModal';

type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

export function AssociateAdminsPage() {
  const {
    activeRole,
    currentUser,
    associateAdmins,
    createAssociateAdmin,
    updateAssociateAdmin,
    toggleAssociateAdminStatus,
    deleteAssociateAdmin,
  } = useTenant();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<AssociateAdminRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const isStrictlySuperAdmin =
    activeRole === 'SUPER_ADMIN' && currentUser?.role === 'SUPER_ADMIN';

  const filteredAdmins = useMemo(() => {
    const q = search.trim().toLowerCase();
    return associateAdmins.filter((admin) => {
      if (statusFilter === 'ACTIVE' && !admin.isActive) return false;
      if (statusFilter === 'INACTIVE' && admin.isActive) return false;
      if (!q) return true;
      return (
        admin.name.toLowerCase().includes(q) ||
        admin.email.toLowerCase().includes(q) ||
        admin.permissions.some((k) => getAssociatePermissionLabel(k).toLowerCase().includes(q))
      );
    });
  }, [associateAdmins, search, statusFilter]);

  const stats = useMemo(() => {
    const total = associateAdmins.length;
    const active = associateAdmins.filter((a) => a.isActive).length;
    const inactive = total - active;
    const avgModules =
      total > 0
        ? Math.round(
            associateAdmins.reduce((sum, a) => sum + a.permissions.length, 0) / total
          )
        : 0;
    return { total, active, inactive, avgModules };
  }, [associateAdmins]);

  if (!isStrictlySuperAdmin) {
    const backHref =
      activeRole === 'ASSOCIATE_ADMIN'
        ? getAssociateFirstAllowedRoute(currentUser?.associatePermissions)
        : '/dashboard';
    return (
      <div className="mx-auto max-w-xl py-16">
        <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-slate-900">Access Denied</h1>
          <p className="mt-2 text-sm text-slate-600">
            The Associate Admins management console is strictly reserved for the Platform Super
            Admin.
          </p>
          <Link
            href={backHref}
            className="mt-6 inline-flex min-h-[42px] items-center justify-center rounded-xl bg-blue-900 px-5 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            Back to Workspace
          </Link>
        </div>
      </div>
    );
  }

  const openCreateModal = () => {
    setEditingRecord(null);
    setModalOpen(true);
  };

  const openEditModal = (record: AssociateAdminRecord) => {
    setEditingRecord(record);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-900">
            <ShieldCheck className="h-3.5 w-3.5" />
            Super Admin Exclusive
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Associate Admins</h1>
          <p className="max-w-2xl text-sm text-slate-600">
            Create delegated platform admin accounts and assign exact module access using
            checkboxes. Unchecked modules remain hidden from their sidebar and blocked on direct
            URLs.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-900 px-5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-800"
        >
          <Plus className="h-4 w-4" />
          Add Associate Admin
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Total Associates
            </span>
            <Users className="h-4 w-4 text-blue-800" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stats.total}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Active
            </span>
            <UserCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-700">{stats.active}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Deactivated
            </span>
            <UserX className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-700">{stats.inactive}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Avg Modules
            </span>
            <CheckCircle2 className="h-4 w-4 text-blue-700" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.avgModules}
            <span className="ml-1 text-sm font-medium text-slate-400">
              / {ASSOCIATE_PERMISSION_MODULES.length}
            </span>
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or permission..."
            className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(['ALL', 'ACTIVE', 'INACTIVE'] as StatusFilter[]).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`min-h-[40px] rounded-xl border px-3.5 text-xs font-semibold transition ${
                statusFilter === status
                  ? 'border-blue-900 bg-blue-900 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {status === 'ALL' ? 'All Statuses' : status === 'ACTIVE' ? 'Active' : 'Deactivated'}
            </button>
          ))}
        </div>
      </div>

      {/* Directory List */}
      {filteredAdmins.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h2 className="mt-3 text-base font-bold text-slate-900">
            {associateAdmins.length === 0
              ? 'No Associate Admins Yet'
              : 'No matching Associate Admins'}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            {associateAdmins.length === 0
              ? 'Create your first Associate Admin to delegate selected modules like Payment Approvals, Schools & Branches, or Student Operations.'
              : 'Try adjusting your search query or status filter.'}
          </p>
          {associateAdmins.length === 0 && (
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-5 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-blue-900 px-5 text-sm font-semibold text-white transition hover:bg-blue-800"
            >
              <Plus className="h-4 w-4" />
              Add Associate Admin
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredAdmins.map((admin) => {
            const isConfirmingDelete = confirmDeleteId === admin.id;
            return (
              <div
                key={admin.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:flex-row lg:items-start lg:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-900 text-sm font-bold text-white">
                      {admin.name
                        .split(' ')
                        .map((part) => part[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-base font-bold text-slate-900">
                          {admin.name}
                        </h3>
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                            admin.isActive
                              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200'
                              : 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200'
                          }`}
                        >
                          {admin.isActive ? 'Active' : 'Deactivated'}
                        </span>
                      </div>
                      <p className="truncate text-xs text-slate-500">{admin.email}</p>
                    </div>
                  </div>

                  {/* Assigned Permission Tags */}
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Assigned Modules ({admin.permissions.length}/
                      {ASSOCIATE_PERMISSION_MODULES.length})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {admin.permissions.map((perm) => (
                        <span
                          key={perm}
                          className="inline-flex items-center rounded-md border border-blue-200 bg-blue-50/70 px-2.5 py-1 text-[11px] font-semibold text-blue-900"
                        >
                          {getAssociatePermissionLabel(perm)}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(admin)}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleAssociateAdminStatus(admin.id)}
                    className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition ${
                      admin.isActive
                        ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                        : 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    }`}
                  >
                    {admin.isActive ? (
                      <>
                        <UserX className="h-3.5 w-3.5" />
                        Deactivate
                      </>
                    ) : (
                      <>
                        <UserCheck className="h-3.5 w-3.5" />
                        Reactivate
                      </>
                    )}
                  </button>

                  {isConfirmingDelete ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          deleteAssociateAdmin(admin.id);
                          setConfirmDeleteId(null);
                        }}
                        className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-rose-600 px-3 text-xs font-semibold text-white transition hover:bg-rose-700"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(admin.id)}
                      className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AssociateAdminModal
        open={modalOpen}
        editingRecord={editingRecord}
        onClose={() => {
          setModalOpen(false);
          setEditingRecord(null);
        }}
        onCreate={createAssociateAdmin}
        onUpdate={updateAssociateAdmin}
      />
    </div>
  );
}
