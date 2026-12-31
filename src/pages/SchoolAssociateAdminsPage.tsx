import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Edit3,
  Lock,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  Users,
  Wallet,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import {
  SCHOOL_ASSOCIATE_MODULES,
  SchoolAssociateAdminRecord,
  formatPKR,
  getSchoolAssociateModuleLabel,
  isAdminRole,
} from '../lib/types';
import { SchoolAssociateAdminModal } from '../components/admin/SchoolAssociateAdminModal';

type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

export function SchoolAssociateAdminsPage() {
  const {
    activeRole,
    activeSchool,
    schoolAssociateAdmins,
    createSchoolAssociateAdmin,
    updateSchoolAssociateAdmin,
    toggleSchoolAssociateAdminStatus,
    deleteSchoolAssociateAdmin,
  } = useTenant();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<SchoolAssociateAdminRecord | null>(null);
  const [confirmRemoveRecord, setConfirmRemoveRecord] =
    useState<SchoolAssociateAdminRecord | null>(null);

  const canManage = isAdminRole(activeRole);

  const filteredAdmins = useMemo(() => {
    const q = search.trim().toLowerCase();
    return schoolAssociateAdmins.filter((admin) => {
      if (statusFilter === 'ACTIVE' && !admin.isActive) return false;
      if (statusFilter === 'INACTIVE' && admin.isActive) return false;
      if (!q) return true;
      return (
        admin.name.toLowerCase().includes(q) ||
        admin.email.toLowerCase().includes(q) ||
        admin.designation.toLowerCase().includes(q) ||
        admin.department.toLowerCase().includes(q) ||
        admin.permissions.some((k) => getSchoolAssociateModuleLabel(k).toLowerCase().includes(q))
      );
    });
  }, [schoolAssociateAdmins, search, statusFilter]);

  const stats = useMemo(() => {
    const total = schoolAssociateAdmins.length;
    const active = schoolAssociateAdmins.filter((a) => a.isActive).length;
    const linkedPayroll = schoolAssociateAdmins.filter((a) => Boolean(a.staffId)).length;
    const monthlyPayroll = schoolAssociateAdmins
      .filter((a) => a.isActive)
      .reduce((sum, a) => sum + (a.monthlySalary || 0), 0);
    return { total, active, linkedPayroll, monthlyPayroll };
  }, [schoolAssociateAdmins]);

  if (!canManage) {
    return (
      <div className="mx-auto max-w-xl py-16">
        <div className="identity-card rounded-2xl p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#060B23] dark:text-[#F8FAFC]">
            Access Denied
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-[#A3B3D3]">
            Campus Associate Admins management is strictly reserved for the School Principal and
            Super Admin.
          </p>
          <Link
            to="/dashboard"
            className="identity-btn-primary mt-6 inline-flex min-h-[42px] items-center justify-center rounded-xl px-5 text-sm font-semibold"
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const openCreateModal = () => {
    setEditingRecord(null);
    setModalOpen(true);
  };

  const openEditModal = (record: SchoolAssociateAdminRecord) => {
    setEditingRecord(record);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="identity-card flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#EEF2FF] px-2.5 py-1 text-xs font-semibold text-[#0B1E5B] dark:bg-[#3366FF]/20 dark:text-[#B4F73E]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Principal Exclusive · {activeSchool.name}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#060B23] dark:text-[#F8FAFC]">
            Associate Admins
          </h1>
          <p className="max-w-2xl text-sm text-slate-600 dark:text-[#A3B3D3]">
            Create campus Associate Admin accounts with modular checkbox permissions. Each Associate
            is automatically linked to HR, GPS-geofenced Self-Attendance, and Payroll in PKR.
          </p>
        </div>
        <button
          type="button"
          data-tour-target="tour-associates-add"
          onClick={openCreateModal}
          className="identity-btn-primary inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold"
        >
          <Plus className="h-4 w-4" />
          Add Associate Admin
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="identity-card rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-[#A3B3D3]">
              Total Associates
            </span>
            <Users className="h-4 w-4 text-[#2F5BFF] dark:text-[#B4F73E]" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#060B23] dark:text-[#F8FAFC]">
            {stats.total}
          </p>
        </div>

        <div className="identity-card rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-[#A3B3D3]">
              Active
            </span>
            <UserCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
            {stats.active}
          </p>
        </div>

        <div className="identity-card rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-[#A3B3D3]">
              Linked to HR &amp; Payroll
            </span>
            <CheckCircle2 className="h-4 w-4 text-[#2F5BFF] dark:text-[#B4F73E]" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[#060B23] dark:text-[#F8FAFC]">
            {stats.linkedPayroll}
          </p>
        </div>

        <div className="identity-card rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-[#A3B3D3]">
              Active Basic Payroll
            </span>
            <Wallet className="h-4 w-4 text-[#2F5BFF] dark:text-[#B4F73E]" />
          </div>
          <p className="mt-2 text-xl font-bold tabular-nums text-[#060B23] dark:text-[#F8FAFC]">
            {formatPKR(stats.monthlyPayroll)}
          </p>
        </div>
      </div>

      {/* Filters & Info Bar */}
      <div className="identity-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, designation, email, module..."
            className="h-10 w-full rounded-xl border border-[#DCE4F2] bg-white pl-9 pr-3 text-sm text-slate-900 focus:border-[#2F5BFF] focus:outline-none focus:ring-2 focus:ring-[#2F5BFF]/20 dark:border-[#4F75FF]/25 dark:bg-[#070D26] dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['ALL', 'ACTIVE', 'INACTIVE'] as StatusFilter[]).map((key) => {
            const active = statusFilter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`min-h-[40px] rounded-xl px-3.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#0B1E5B] text-white dark:bg-[#B4F73E] dark:text-[#04071A]'
                    : 'border border-[#DCE4F2] bg-white text-slate-600 hover:bg-slate-50 dark:border-[#4F75FF]/25 dark:bg-[#070D26] dark:text-[#A3B3D3]'
                }`}
              >
                {key === 'ALL' ? 'All' : key === 'ACTIVE' ? 'Active' : 'Inactive'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Directory */}
      {filteredAdmins.length === 0 ? (
        <div className="identity-card rounded-2xl p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#2F5BFF] dark:bg-[#3366FF]/15 dark:text-[#B4F73E]">
            <Users className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-bold text-[#060B23] dark:text-[#F8FAFC]">
            No Campus Associate Admins found
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#A3B3D3]">
            {schoolAssociateAdmins.length === 0
              ? 'Create your first delegated Associate Admin to share campus operations securely.'
              : 'Try adjusting your search or status filter.'}
          </p>
        </div>
      ) : (
        <div className="identity-card overflow-hidden rounded-2xl">
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#DCE4F2] bg-[#F8FAFF] text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-[#4F75FF]/20 dark:bg-[#070D26] dark:text-[#A3B3D3]">
                  <th className="px-5 py-3.5">Associate Admin</th>
                  <th className="px-4 py-3.5">Designation</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Assigned Modules</th>
                  <th className="px-4 py-3.5 text-right">Basic Salary (PKR)</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE4F2]/70 dark:divide-[#4F75FF]/15">
                {filteredAdmins.map((admin) => (
                  <tr
                    key={admin.id}
                    className="transition hover:bg-[#F8FAFF]/80 dark:hover:bg-[#0D1740]/60"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#060B23] dark:text-[#F8FAFC]">
                        {admin.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-[#A3B3D3]">{admin.email}</p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-xs font-semibold text-slate-800 dark:text-[#DCE6FA]">
                        {admin.designation}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-[#A3B3D3]">
                        {admin.department}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      {admin.isActive ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                          <UserCheck className="h-3.5 w-3.5" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                          <UserX className="h-3.5 w-3.5" />
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <p className="mb-1 text-[11px] font-semibold text-slate-500 dark:text-[#A3B3D3]">
                        {admin.permissions.length} / {SCHOOL_ASSOCIATE_MODULES.length} modules
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {admin.permissions.slice(0, 4).map((key) => {
                          const isFin = key === 'fees' || key === 'payroll';
                          return (
                            <span
                              key={key}
                              className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                                isFin
                                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                                  : 'bg-[#EEF2FF] text-[#0B1E5B] dark:bg-[#3366FF]/20 dark:text-[#DCE6FA]'
                              }`}
                            >
                              {getSchoolAssociateModuleLabel(key)}
                            </span>
                          );
                        })}
                        {admin.permissions.length > 4 && (
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-[#122052] dark:text-[#A3B3D3]">
                            +{admin.permissions.length - 4} more
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <p className="font-bold tabular-nums text-[#060B23] dark:text-[#F8FAFC]">
                        {formatPKR(admin.monthlySalary)}
                      </p>
                      {admin.pfEnabled && admin.pfRate > 0 && (
                        <p className="text-[11px] text-slate-500 dark:text-[#A3B3D3]">
                          PF {admin.pfRate}%
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(admin)}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#DCE4F2] bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#4F75FF]/25 dark:bg-[#070D26] dark:text-[#DCE6FA]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSchoolAssociateAdminStatus(admin.id)}
                          className={`inline-flex min-h-[38px] items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition ${
                            admin.isActive
                              ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                          }`}
                        >
                          {admin.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveRecord(admin)}
                          aria-label={`Remove ${admin.name}`}
                          className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="divide-y divide-[#DCE4F2] dark:divide-[#4F75FF]/15 lg:hidden">
            {filteredAdmins.map((admin) => (
              <div key={admin.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-[#060B23] dark:text-[#F8FAFC]">
                      {admin.name}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-[#A3B3D3]">
                      {admin.designation} · {admin.email}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-semibold ${
                      admin.isActive
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                        : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                    }`}
                  >
                    {admin.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold tabular-nums text-[#060B23] dark:text-[#F8FAFC]">
                    {formatPKR(admin.monthlySalary)} / mo
                  </span>
                  <span className="text-slate-500 dark:text-[#A3B3D3]">
                    {admin.permissions.length} / {SCHOOL_ASSOCIATE_MODULES.length} modules
                  </span>
                </div>

                <div className="flex flex-wrap gap-1">
                  {admin.permissions.map((key) => {
                    const isFin = key === 'fees' || key === 'payroll';
                    return (
                      <span
                        key={key}
                        className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                          isFin
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                            : 'bg-[#EEF2FF] text-[#0B1E5B] dark:bg-[#3366FF]/20 dark:text-[#DCE6FA]'
                        }`}
                      >
                        {getSchoolAssociateModuleLabel(key)}
                      </span>
                    );
                  })}
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(admin)}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-[#DCE4F2] bg-white text-xs font-semibold text-slate-700 dark:border-[#4F75FF]/25 dark:bg-[#070D26] dark:text-[#DCE6FA]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSchoolAssociateAdminStatus(admin.id)}
                    className={`inline-flex min-h-[40px] items-center justify-center rounded-xl border text-xs font-semibold ${
                      admin.isActive
                        ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                    }`}
                  >
                    {admin.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmRemoveRecord(admin)}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Non-assignable lock note */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-[#DCE4F2] bg-white/70 px-4 py-3 text-xs text-slate-600 dark:border-[#4F75FF]/20 dark:bg-[#0B1437]/70 dark:text-[#A3B3D3]">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#2F5BFF] dark:text-[#B4F73E]" />
        <span>
          <strong className="text-[#060B23] dark:text-white">Strict Campus Isolation:</strong>{' '}
          Billing &amp; Subscription, Campus Associate Admins, Branches, and Platform Super Admin
          routes are permanently reserved for Principals/Super Admins and never assignable here.
          Platform-level Associate Admins remain managed separately by Super Admin.
        </span>
      </div>

      {/* Create/Edit Modal */}
      <SchoolAssociateAdminModal
        open={modalOpen}
        schoolId={activeSchool.id}
        schoolName={activeSchool.name}
        editingRecord={editingRecord}
        onClose={() => setModalOpen(false)}
        onCreate={createSchoolAssociateAdmin}
        onUpdate={updateSchoolAssociateAdmin}
      />

      {/* Inline Remove Confirmation Modal (zero window.confirm) */}
      {confirmRemoveRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#04071A]/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-remove-assoc-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#DCE4F2] bg-white p-6 shadow-2xl dark:border-[#4F75FF]/30 dark:bg-[#0B1437]">
            <h2
              id="confirm-remove-assoc-title"
              className="text-lg font-bold text-[#060B23] dark:text-[#F8FAFC]"
            >
              Remove Associate Admin Access?
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-[#A3B3D3]">
              This removes portal login access for{' '}
              <strong className="text-[#060B23] dark:text-white">
                {confirmRemoveRecord.name}
              </strong>{' '}
              ({confirmRemoveRecord.email}). Their linked HR record and historical payroll slips
              will remain preserved in the directory.
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmRemoveRecord(null)}
                className="identity-btn-secondary inline-flex min-h-[40px] items-center justify-center rounded-xl px-4 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteSchoolAssociateAdmin(confirmRemoveRecord.id);
                  setConfirmRemoveRecord(null);
                }}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 text-xs font-semibold text-white transition hover:bg-rose-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Confirm Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
