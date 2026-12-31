import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Banknote,
  CheckSquare,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  Square,
  UserPlus,
  X,
} from 'lucide-react';
import {
  CreateSchoolAssociateAdminInput,
  SCHOOL_ASSOCIATE_MODULES,
  SchoolAssociateAdminActionResult,
  SchoolAssociateAdminRecord,
  SchoolAssociateModuleGroup,
  SchoolAssociateModuleKey,
  UpdateSchoolAssociateAdminInput,
  formatPKR,
  getTodayIsoDate,
} from '../../lib/types';

interface SchoolAssociateAdminModalProps {
  open: boolean;
  schoolId: string;
  schoolName: string;
  editingRecord: SchoolAssociateAdminRecord | null;
  onClose: () => void;
  onCreate: (input: CreateSchoolAssociateAdminInput) => SchoolAssociateAdminActionResult;
  onUpdate: (
    id: string,
    input: UpdateSchoolAssociateAdminInput
  ) => SchoolAssociateAdminActionResult;
}

const GROUP_ORDER: SchoolAssociateModuleGroup[] = ['Academics', 'Operations', 'Financial'];

export function SchoolAssociateAdminModal({
  open,
  schoolId,
  schoolName,
  editingRecord,
  onClose,
  onCreate,
  onUpdate,
}: SchoolAssociateAdminModalProps) {
  const isEditing = Boolean(editingRecord);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [designation, setDesignation] = useState('Associate Admin');
  const [department, setDepartment] = useState('Office Operations');
  const [monthlySalaryInput, setMonthlySalaryInput] = useState('45000');
  const [joiningDate, setJoiningDate] = useState(() => getTodayIsoDate());
  const [pfEnabled, setPfEnabled] = useState(false);
  const [pfRateInput, setPfRateInput] = useState('5');
  const [isActive, setIsActive] = useState(true);
  const [permissions, setPermissions] = useState<SchoolAssociateModuleKey[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingRecord) {
      setName(editingRecord.name);
      setEmail(editingRecord.email);
      setPassword('');
      setShowPassword(false);
      setPhone(editingRecord.phone || '');
      setDesignation(editingRecord.designation || 'Associate Admin');
      setDepartment(editingRecord.department || 'Office Operations');
      setMonthlySalaryInput(String(editingRecord.monthlySalary ?? 0));
      setJoiningDate(editingRecord.joiningDate || getTodayIsoDate());
      setPfEnabled(Boolean(editingRecord.pfEnabled));
      setPfRateInput(String(editingRecord.pfRate > 0 ? editingRecord.pfRate : 5));
      setIsActive(editingRecord.isActive);
      setPermissions([...editingRecord.permissions]);
      setError('');
    } else {
      setName('');
      setEmail('');
      setPassword('');
      setShowPassword(false);
      setPhone('');
      setDesignation('Associate Admin');
      setDepartment('Office Operations');
      setMonthlySalaryInput('45000');
      setJoiningDate(getTodayIsoDate());
      setPfEnabled(false);
      setPfRateInput('5');
      setIsActive(true);
      setPermissions(['students', 'classes', 'attendance']);
      setError('');
    }
  }, [open, editingRecord]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const groupedModules = useMemo(
    () =>
      GROUP_ORDER.map((group) => ({
        group,
        modules: SCHOOL_ASSOCIATE_MODULES.filter((m) => m.group === group),
      })),
    []
  );

  const allSelected = permissions.length === SCHOOL_ASSOCIATE_MODULES.length;
  const parsedSalary = Number(monthlySalaryInput);
  const parsedPfRate = Number(pfRateInput);
  const estimatedPfMonthly =
    pfEnabled && Number.isFinite(parsedSalary) && parsedSalary > 0 && Number.isFinite(parsedPfRate)
      ? Math.round((parsedSalary * Math.min(25, Math.max(0, parsedPfRate))) / 100)
      : 0;

  if (!open) return null;

  const togglePermission = (key: SchoolAssociateModuleKey) => {
    setError('');
    setPermissions((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const handleSelectAll = () => {
    setError('');
    setPermissions(SCHOOL_ASSOCIATE_MODULES.map((m) => m.key));
  };

  const handleClearAll = () => {
    setError('');
    setPermissions([]);
  };

  const handleToggleGroup = (group: SchoolAssociateModuleGroup) => {
    setError('');
    const groupKeys = SCHOOL_ASSOCIATE_MODULES.filter((m) => m.group === group).map((m) => m.key);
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
    if (!Number.isFinite(parsedSalary) || parsedSalary < 0) {
      setError('Monthly basic salary must be PKR 0 or higher.');
      return;
    }
    if (permissions.length === 0) {
      setError('Please select at least one campus module checkbox before saving.');
      return;
    }

    const safePfRate =
      pfEnabled && Number.isFinite(parsedPfRate) ? Math.min(25, Math.max(0, parsedPfRate)) : 0;

    const result = editingRecord
      ? onUpdate(editingRecord.id, {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password: password.length > 0 ? password : undefined,
          phone: phone.trim(),
          designation: designation.trim() || 'Associate Admin',
          department: department.trim() || 'Office Operations',
          monthlySalary: Math.round(parsedSalary),
          joiningDate: joiningDate || getTodayIsoDate(),
          pfEnabled,
          pfRate: safePfRate,
          permissions,
          isActive,
        })
      : onCreate({
          schoolId,
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          phone: phone.trim(),
          designation: designation.trim() || 'Associate Admin',
          department: department.trim() || 'Office Operations',
          monthlySalary: Math.round(parsedSalary),
          joiningDate: joiningDate || getTodayIsoDate(),
          pfEnabled,
          pfRate: safePfRate,
          permissions,
          isActive,
        });

    if (!result.ok) {
      setError(result.error || 'Could not save School Associate Admin account.');
      return;
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04071A]/65 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="school-associate-modal-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#DCE4F2] bg-white shadow-2xl dark:border-[#4F75FF]/30 dark:bg-[#0B1437]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#DCE4F2] bg-[#F8FAFF] px-5 py-4 dark:border-[#4F75FF]/20 dark:bg-[#070D26] sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1E5B] text-[#B4F73E] dark:bg-[#3366FF]/20 dark:text-[#B4F73E]">
              {isEditing ? (
                <ShieldCheck className="h-5 w-5" />
              ) : (
                <UserPlus className="h-5 w-5" />
              )}
            </div>
            <div>
              <h2
                id="school-associate-modal-title"
                className="text-lg font-bold tracking-tight text-[#060B23] dark:text-[#F8FAFC]"
              >
                {isEditing ? 'Edit Campus Associate Admin' : 'Add Campus Associate Admin'}
              </h2>
              <p className="text-xs text-slate-600 dark:text-[#A3B3D3]">
                {schoolName} · Auto-linked to HR, GPS Self-Attendance &amp; Payroll.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:border-[#4F75FF]/25 dark:bg-[#0D1740] dark:text-[#A3B3D3] dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/50 dark:text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Section 1: Account & HR Details */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#2F5BFF] dark:text-[#B4F73E]">
                  Account &amp; HR Profile
                </h3>
                <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-[#122052] dark:text-[#A3B3D3]">
                  Auto-linked to HR &amp; Payroll
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#DCE6FA]">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setError('');
                    }}
                    placeholder="e.g., Ayesha Tariq"
                    className="h-11 w-full rounded-xl border border-[#DCE4F2] bg-white px-3.5 text-sm text-slate-900 focus:border-[#2F5BFF] focus:outline-none focus:ring-2 focus:ring-[#2F5BFF]/20 dark:border-[#4F75FF]/25 dark:bg-[#070D26] dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#DCE6FA]">
                    Login Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                    }}
                    placeholder="associate@school.edu.pk"
                    className="h-11 w-full rounded-xl border border-[#DCE4F2] bg-white px-3.5 text-sm text-slate-900 focus:border-[#2F5BFF] focus:outline-none focus:ring-2 focus:ring-[#2F5BFF]/20 dark:border-[#4F75FF]/25 dark:bg-[#070D26] dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#DCE6FA]">
                    {isEditing ? 'New Password (optional)' : 'Password'}{' '}
                    {!isEditing && <span className="text-rose-500">*</span>}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setError('');
                      }}
                      placeholder={isEditing ? 'Leave blank to keep current' : 'Minimum 6 characters'}
                      className="h-11 w-full rounded-xl border border-[#DCE4F2] bg-white pl-3.5 pr-11 text-sm text-slate-900 focus:border-[#2F5BFF] focus:outline-none focus:ring-2 focus:ring-[#2F5BFF]/20 dark:border-[#4F75FF]/25 dark:bg-[#070D26] dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-[#A3B3D3] dark:hover:bg-[#162761]"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#DCE6FA]">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+92 300 000 0000"
                    className="h-11 w-full rounded-xl border border-[#DCE4F2] bg-white px-3.5 text-sm text-slate-900 focus:border-[#2F5BFF] focus:outline-none focus:ring-2 focus:ring-[#2F5BFF]/20 dark:border-[#4F75FF]/25 dark:bg-[#070D26] dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#DCE6FA]">
                    Designation
                  </label>
                  <input
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="e.g., Vice Principal, Admin Coordinator"
                    className="h-11 w-full rounded-xl border border-[#DCE4F2] bg-white px-3.5 text-sm text-slate-900 focus:border-[#2F5BFF] focus:outline-none focus:ring-2 focus:ring-[#2F5BFF]/20 dark:border-[#4F75FF]/25 dark:bg-[#070D26] dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#DCE6FA]">
                    Department
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="e.g., Office Operations"
                    className="h-11 w-full rounded-xl border border-[#DCE4F2] bg-white px-3.5 text-sm text-slate-900 focus:border-[#2F5BFF] focus:outline-none focus:ring-2 focus:ring-[#2F5BFF]/20 dark:border-[#4F75FF]/25 dark:bg-[#070D26] dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#DCE6FA]">
                    Monthly Basic Salary (PKR) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={monthlySalaryInput}
                    onChange={(e) => {
                      setMonthlySalaryInput(e.target.value);
                      setError('');
                    }}
                    className="h-11 w-full rounded-xl border border-[#DCE4F2] bg-white px-3.5 text-sm tabular-nums text-slate-900 focus:border-[#2F5BFF] focus:outline-none focus:ring-2 focus:ring-[#2F5BFF]/20 dark:border-[#4F75FF]/25 dark:bg-[#070D26] dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#DCE6FA]">
                    Joining Date
                  </label>
                  <input
                    type="date"
                    value={joiningDate}
                    onChange={(e) => setJoiningDate(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#DCE4F2] bg-white px-3.5 text-sm text-slate-900 focus:border-[#2F5BFF] focus:outline-none focus:ring-2 focus:ring-[#2F5BFF]/20 dark:border-[#4F75FF]/25 dark:bg-[#070D26] dark:text-white"
                  />
                </div>
              </div>

              {/* Optional PF & Active status row */}
              <div className="grid gap-3 rounded-xl border border-[#DCE4F2] bg-[#F8FAFF] p-3.5 dark:border-[#4F75FF]/20 dark:bg-[#070D26] sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label className="flex min-h-[40px] cursor-pointer items-center gap-2.5 text-xs font-semibold text-slate-800 dark:text-[#DCE6FA]">
                    <input
                      type="checkbox"
                      checked={pfEnabled}
                      onChange={(e) => setPfEnabled(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 accent-[#2F5BFF]"
                    />
                    <span>Enable Provident Fund (PF) Default</span>
                  </label>
                  {pfEnabled && (
                    <div className="flex items-center gap-2 pl-6">
                      <input
                        type="number"
                        min={0}
                        max={25}
                        step={0.5}
                        value={pfRateInput}
                        onChange={(e) => setPfRateInput(e.target.value)}
                        aria-label="PF percentage rate"
                        className="h-9 w-20 rounded-lg border border-[#DCE4F2] bg-white px-2.5 text-xs tabular-nums text-slate-900 dark:border-[#4F75FF]/25 dark:bg-[#0B1437] dark:text-white"
                      />
                      <span className="text-[11px] text-slate-500 dark:text-[#A3B3D3]">
                        % ({formatPKR(estimatedPfMonthly)}/mo est.)
                      </span>
                    </div>
                  )}
                </div>

                <label className="flex min-h-[40px] cursor-pointer items-center justify-between gap-2.5 rounded-lg border border-transparent px-1 text-xs font-semibold text-slate-800 dark:text-[#DCE6FA]">
                  <span>
                    Portal Account Status
                    <span className="block text-[11px] font-normal text-slate-500 dark:text-[#A3B3D3]">
                      {isActive
                        ? 'Active — can sign in and access checked modules'
                        : 'Inactive — login & session blocked immediately'}
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 accent-emerald-600"
                  />
                </label>
              </div>
            </div>

            {/* Section 2: Module Permissions */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#2F5BFF] dark:text-[#B4F73E]">
                    Campus Module Permissions ({permissions.length}/{SCHOOL_ASSOCIATE_MODULES.length})
                  </h3>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#A3B3D3]">
                    Unchecked modules stay hidden from their sidebar and blocked on direct URLs.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSelectAll}
                    disabled={allSelected}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DCE4F2] bg-white px-3 text-xs font-semibold text-[#0B1E5B] transition hover:bg-[#EEF2FF] disabled:opacity-50 dark:border-[#4F75FF]/30 dark:bg-[#0D1740] dark:text-[#B4F73E] dark:hover:bg-[#162761]"
                  >
                    <CheckSquare className="h-3.5 w-3.5" />
                    Select All Modules
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    disabled={permissions.length === 0}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DCE4F2] bg-white px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50 dark:border-[#4F75FF]/25 dark:bg-[#0D1740] dark:text-[#A3B3D3] dark:hover:bg-[#162761]"
                  >
                    <Square className="h-3.5 w-3.5" />
                    Clear All
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {groupedModules.map(({ group, modules }) => {
                  const groupKeys = modules.map((m) => m.key);
                  const allInGroup = groupKeys.every((k) => permissions.includes(k));
                  return (
                    <div
                      key={group}
                      className="rounded-xl border border-[#DCE4F2] bg-[#F8FAFF]/60 p-3.5 dark:border-[#4F75FF]/20 dark:bg-[#070D26]/80"
                    >
                      <div className="mb-2.5 flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-bold text-[#060B23] dark:text-[#F8FAFC]">
                          {group === 'Financial' && (
                            <Banknote className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                          )}
                          {group}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleGroup(group)}
                          className="text-[11px] font-semibold text-[#2F5BFF] hover:underline dark:text-[#B4F73E]"
                        >
                          {allInGroup ? 'Clear group' : 'Select group'}
                        </button>
                      </div>

                      <div className="grid gap-2 sm:grid-cols-2">
                        {modules.map((mod) => {
                          const checked = permissions.includes(mod.key);
                          return (
                            <label
                              key={mod.key}
                              className={`flex min-h-[44px] cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                                checked
                                  ? 'border-[#2F5BFF] bg-[#EEF2FF]/70 dark:border-[#B4F73E]/60 dark:bg-[#3366FF]/15'
                                  : 'border-[#DCE4F2] bg-white hover:border-[#2F5BFF]/40 dark:border-[#4F75FF]/15 dark:bg-[#0B1437] dark:hover:border-[#4F75FF]/45'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => togglePermission(mod.key)}
                                className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#2F5BFF]"
                              />
                              <span className="min-w-0 flex-1">
                                <span className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#060B23] dark:text-[#F8FAFC]">
                                  <span>{mod.label}</span>
                                  {mod.isFinancial && (
                                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                                      Financial
                                    </span>
                                  )}
                                </span>
                                <span className="mt-0.5 block text-[11px] leading-snug text-slate-500 dark:text-[#A3B3D3]">
                                  {mod.description}
                                </span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Principal-exclusive locked note */}
              <div className="flex items-start gap-2.5 rounded-xl border border-[#DCE4F2] bg-slate-50 px-3.5 py-2.5 text-[11px] text-slate-600 dark:border-[#4F75FF]/20 dark:bg-[#070D26] dark:text-[#A3B3D3]">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-[#B4F73E]" />
                <span>
                  <strong className="text-slate-800 dark:text-white">
                    Always Principal-Exclusive (Non-Assignable):
                  </strong>{' '}
                  Subscription &amp; Billing, Campus Associate Admins Management, Branches, and
                  Platform Super Admin consoles stay permanently locked. Even without Attendance or
                  Leaves permissions, this Associate can still mark their own GPS-geofenced daily
                  self-attendance and apply for personal leave.
                </span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#DCE4F2] bg-[#F8FAFF] px-5 py-4 dark:border-[#4F75FF]/20 dark:bg-[#070D26] sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="identity-btn-secondary inline-flex min-h-[42px] items-center justify-center rounded-xl px-4 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="identity-btn-primary inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-5 text-xs font-semibold"
            >
              <ShieldCheck className="h-4 w-4" />
              {isEditing ? 'Save Changes & Sync HR' : 'Create Associate Admin'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
