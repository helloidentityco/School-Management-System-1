import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Banknote,
  BookOpenCheck,
  Check,
  Clock,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  UserPlus,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  CLASS_OPTION_GROUPS,
  ClassOption,
  DEFAULT_DEMO_PASSWORD,
  DEFAULT_SUBJECTS,
  StaffRoleTitle,
  canManageSections,
  canViewFinancials,
  formatPKR,
  getTodayIsoDate,
  sortSectionLabels,
  suggestNextSectionName,
} from '../../lib/types';
import { SubjectSelect } from '../ui/SubjectSelect';
import { StaffRoleSelectWithAdd } from './StaffRoleSelectWithAdd';
import { TimeInput12h } from '../ui/TimeInput12h';
import {
  DEFAULT_GRACE_MINUTES,
  DEFAULT_SHIFT_END_TIME,
  DEFAULT_SHIFT_START_TIME,
  computeLateCutoffHHMM,
  formatShiftTimePKT,
  formatShiftWindowPKT,
  normalizeGraceMinutes,
  normalizeShiftEndTime,
  normalizeShiftStartTime,
} from '../../lib/attendance-utils';

interface AddStaffModalProps {
  open: boolean;
  onClose: () => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface StaffFormState {
  name: string;
  email: string;
  phone: string;
  roleTitle: StaffRoleTitle;
  department: string;
  joiningDate: string;
  monthlySalary: string;
  shiftStartTime: string;
  shiftEndTime: string;
  graceMinutes: string;
  password: string;
  casual: string;
  sick: string;
  annual: string;
}

type StaffFormErrors = Partial<Record<keyof StaffFormState, string>>;

export function AddStaffModal({ open, onClose }: AddStaffModalProps) {
  const {
    activeRole,
    activeSchool,
    authAccounts,
    availableSubjects,
    allCampusSections,
    campusStaffRoles,
    getSectionsForClass,
    addSectionToClasses,
    addStaffMember,
    hasCampusPermission,
  } = useTenant();
  const showFinancials = canViewFinancials(activeRole) || hasCampusPermission('payroll');
  const canCreateSection = canManageSections(activeRole) || hasCampusPermission('classes');
  const defaultSubject = availableSubjects[0] ?? DEFAULT_SUBJECTS[0];
  const defaultRoleTitle = campusStaffRoles.includes('Teacher')
    ? 'Teacher'
    : campusStaffRoles[0] ?? 'Teacher';
  const [form, setForm] = useState<StaffFormState>({
    name: '',
    email: '',
    phone: '',
    roleTitle: defaultRoleTitle,
    department: defaultSubject,
    joiningDate: getTodayIsoDate(),
    monthlySalary: '',
    shiftStartTime: DEFAULT_SHIFT_START_TIME,
    shiftEndTime: DEFAULT_SHIFT_END_TIME,
    graceMinutes: String(DEFAULT_GRACE_MINUTES),
    password: DEFAULT_DEMO_PASSWORD,
    casual: '8',
    sick: '10',
    annual: '14',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [assignedClasses, setAssignedClasses] = useState<ClassOption[]>([]);
  const [assignedSections, setAssignedSections] = useState<string[]>([]);
  const [addingSection, setAddingSection] = useState(false);
  const [newSectionDraft, setNewSectionDraft] = useState('');
  const [sectionError, setSectionError] = useState('');
  const [errors, setErrors] = useState<StaffFormErrors>({});

  const wasOpenRef = useRef(false);

  useEffect(() => {
    const justOpened = open && !wasOpenRef.current;
    wasOpenRef.current = open;
    if (!justOpened) return;
    const initialRole = campusStaffRoles.includes('Teacher')
      ? 'Teacher'
      : campusStaffRoles[0] ?? 'Teacher';
    setForm({
      name: '',
      email: '',
      phone: '',
      roleTitle: initialRole,
      department: initialRole === 'Teacher' ? availableSubjects[0] ?? DEFAULT_SUBJECTS[0] : '',
      joiningDate: getTodayIsoDate(),
      monthlySalary: '',
      shiftStartTime: DEFAULT_SHIFT_START_TIME,
      shiftEndTime: DEFAULT_SHIFT_END_TIME,
      graceMinutes: String(DEFAULT_GRACE_MINUTES),
      password: DEFAULT_DEMO_PASSWORD,
      casual: '8',
      sick: '10',
      annual: '14',
    });
    setAssignedClasses([]);
    setAssignedSections([]);
    setAddingSection(false);
    setNewSectionDraft('');
    setSectionError('');
    setShowPassword(false);
    setErrors({});
  }, [open, availableSubjects, campusStaffRoles]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  const setField = <K extends keyof StaffFormState>(key: K, value: StaffFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = (): StaffFormErrors => {
    const next: StaffFormErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      next.name = 'Full name is required.';
    }
    const normalizedEmail = form.email.trim().toLowerCase();
    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      next.email = 'Valid work email is required.';
    } else if (authAccounts.some((acc) => acc.email.toLowerCase() === normalizedEmail)) {
      next.email = 'This email already has a portal login account.';
    }
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 7) {
      next.phone = 'Valid phone number is required.';
    }
    if (!form.department.trim()) {
      next.department = 'Department is required.';
    }
    if (showFinancials) {
      const parsedSalary = Number(form.monthlySalary);
      if (!form.monthlySalary.trim() || !Number.isFinite(parsedSalary) || parsedSalary <= 0) {
        next.monthlySalary = 'Enter a valid Monthly Salary greater than PKR 0.';
      }
    }
    if (form.password.trim() && form.password.trim().length < 4) {
      next.password = 'Initial password must be at least 4 characters.';
    }
    const parsedGrace = Number(form.graceMinutes);
    if (
      form.graceMinutes.trim() !== '' &&
      (!Number.isFinite(parsedGrace) || parsedGrace < 0 || parsedGrace > 180)
    ) {
      next.graceMinutes = 'Enter grace time between 0 and 180 minutes.';
    }
    return next;
  };

  const toggleAssignedClass = (cls: ClassOption) => {
    setAssignedClasses((prev) =>
      prev.includes(cls) ? prev.filter((c) => c !== cls) : [...prev, cls]
    );
  };

  const availableSectionOptions = (() => {
    const pool =
      assignedClasses.length > 0
        ? assignedClasses.flatMap((cls) => getSectionsForClass(cls))
        : allCampusSections;
    return sortSectionLabels([...pool, ...assignedSections]);
  })();

  const toggleAssignedSection = (sec: string) => {
    setAssignedSections((prev) =>
      prev.includes(sec) ? prev.filter((s) => s !== sec) : [...prev, sec]
    );
  };

  const handleAddInlineSection = () => {
    const res = addSectionToClasses(assignedClasses, newSectionDraft);
    if (!res.ok || !res.normalizedName) {
      setSectionError(res.error ?? 'Unable to add section.');
      return;
    }
    setAssignedSections((prev) =>
      prev.includes(res.normalizedName!) ? prev : [...prev, res.normalizedName!]
    );
    setAddingSection(false);
    setNewSectionDraft('');
    setSectionError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    addStaffMember({
      schoolId: activeSchool.id,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      roleTitle: form.roleTitle,
      department: form.department.trim(),
      joiningDate: form.joiningDate || getTodayIsoDate(),
      monthlySalary: showFinancials ? Math.round(Number(form.monthlySalary)) : 0,
      shiftStartTime: normalizeShiftStartTime(form.shiftStartTime),
      shiftEndTime: normalizeShiftEndTime(form.shiftEndTime),
      graceMinutes: normalizeGraceMinutes(form.graceMinutes),
      password: form.password.trim() || DEFAULT_DEMO_PASSWORD,
      leaveBalance: {
        casual: Math.max(0, parseInt(form.casual, 10) || 0),
        sick: Math.max(0, parseInt(form.sick, 10) || 0),
        annual: Math.max(0, parseInt(form.annual, 10) || 0),
      },
      assignedClasses: form.roleTitle === 'Teacher' ? assignedClasses : [],
      assignedSections:
        form.roleTitle === 'Teacher' && assignedSections.length > 0
          ? assignedSections
          : undefined,
    });
    onClose();
  };

  const previewSalary = Number(form.monthlySalary);
  const validPreviewSalary = Number.isFinite(previewSalary) && previewSalary > 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-staff-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4"
    >
      <div
        className="fixed inset-0 bg-[#000000]/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[90dvh] w-[95vw] sm:w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl">
        <div className="flex shrink-0 items-start justify-between gap-3 sm:gap-4 border-b border-slate-100 px-4 sm:px-6 py-3.5 sm:py-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#0023BC]">
              <UserPlus className="h-4 w-4" />
            </div>
            <div>
              <h2 id="add-staff-title" className="font-display text-base font-bold text-[#000000]">
                Add Staff Member
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Adding employee record to{' '}
                <span className="font-semibold text-[#000000]">{activeSchool.name}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#000000]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          <div>
            <label htmlFor="staff-name" className="block text-xs font-semibold text-[#000000]">
              Full Name <span className="text-rose-600">*</span>
            </label>
            <input
              id="staff-name"
              type="text"
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              placeholder="e.g. Ayesha Salman"
              className={`mt-1 block h-9 w-full rounded-lg border px-3 text-sm focus:outline-none focus:ring-2 ${
                errors.name
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
              }`}
            />
            {errors.name && (
              <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errors.name}</span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="staff-email" className="block text-xs font-semibold text-[#000000]">
                Work Email <span className="text-rose-600">*</span>
              </label>
              <input
                id="staff-email"
                type="email"
                value={form.email}
                onChange={(e) => setField('email', e.target.value)}
                placeholder="ayesha@school.edu.pk"
                className={`mt-1 block h-9 w-full rounded-lg border px-3 text-sm focus:outline-none focus:ring-2 ${
                  errors.email
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
                }`}
              />
              {errors.email && (
                <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.email}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="staff-phone" className="block text-xs font-semibold text-[#000000]">
                Phone Number <span className="text-rose-600">*</span>
              </label>
              <input
                id="staff-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setField('phone', e.target.value)}
                placeholder="+92 300 123 4567"
                className={`mt-1 block h-9 w-full rounded-lg border px-3 text-sm focus:outline-none focus:ring-2 ${
                  errors.phone
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
                }`}
              />
              {errors.phone && (
                <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.phone}</span>
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="staff-role" className="block text-xs font-semibold text-[#000000]">
              Role Title <span className="text-rose-600">*</span>
            </label>
            <StaffRoleSelectWithAdd
              id="staff-role"
              ariaLabel="Role Title"
              value={form.roleTitle}
              onChange={(nextRole) => {
                setForm((prev) => {
                  let nextDept = prev.department;
                  if (nextRole === 'Teacher') {
                    if (!availableSubjects.includes(prev.department)) {
                      nextDept = availableSubjects[0] ?? DEFAULT_SUBJECTS[0];
                    }
                  } else if (
                    prev.roleTitle === 'Teacher' &&
                    availableSubjects.includes(prev.department)
                  ) {
                    nextDept = '';
                  }
                  return { ...prev, roleTitle: nextRole, department: nextDept };
                });
                if (errors.department) setErrors((prev) => ({ ...prev, department: undefined }));
              }}
              size="md"
              className="mt-1"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="staff-dept" className="block text-xs font-semibold text-[#000000]">
                {form.roleTitle === 'Teacher' ? 'Subject / Department' : 'Department'}{' '}
                <span className="text-rose-600">*</span>
              </label>
              {form.roleTitle === 'Teacher' ? (
                <SubjectSelect
                  id="staff-dept"
                  value={form.department || defaultSubject}
                  onChange={(subj) => setField('department', subj)}
                  className="mt-1"
                  selectClassName={`block h-9 w-full rounded-lg border bg-white px-2.5 text-xs font-medium text-[#000000] focus:outline-none focus:ring-2 ${
                    errors.department
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
                  }`}
                />
              ) : (
                <input
                  id="staff-dept"
                  type="text"
                  value={form.department}
                  onChange={(e) => setField('department', e.target.value)}
                  placeholder="e.g. Administration, Security, Operations"
                  className={`mt-1 block h-9 w-full rounded-lg border px-3 text-sm focus:outline-none focus:ring-2 ${
                    errors.department
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
                  }`}
                />
              )}
              {errors.department && (
                <p className="mt-1 text-[11px] text-rose-600">{errors.department}</p>
              )}
            </div>

            <div>
              <label htmlFor="staff-join" className="block text-xs font-semibold text-[#000000]">
                Joining Date
              </label>
              <input
                id="staff-join"
                type="date"
                value={form.joiningDate}
                onChange={(e) => setField('joiningDate', e.target.value)}
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              />
            </div>
          </div>

          {/* Shift Timing & Grace Period (Asia/Karachi PKT) */}
          <div className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#000000]">
                <Clock className="h-3.5 w-3.5 text-[#0023BC]" />
                <span>Shift Timing &amp; Grace Period (PKT)</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center rounded-md bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-[#000000] ring-1 ring-inset ring-[#D4D8E8] tabular-nums">
                  {formatShiftWindowPKT(form.shiftStartTime, form.shiftEndTime)}
                </span>
                <span className="inline-flex items-center rounded-md bg-[#EEF2FF] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0023BC] tabular-nums">
                  Late after{' '}
                  {formatShiftTimePKT(
                    computeLateCutoffHHMM(form.shiftStartTime, normalizeGraceMinutes(form.graceMinutes))
                  )}{' '}
                  PKT
                </span>
              </div>
            </div>
            <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="staff-shift-start"
                  className="block text-[11px] font-semibold text-slate-700"
                >
                  Duty Start (In, PKT)
                </label>
                <TimeInput12h
                  id="staff-shift-start"
                  ariaLabel="Duty Start time (12-hour AM/PM PKT)"
                  value={form.shiftStartTime}
                  onChange={(val) => setField('shiftStartTime', val)}
                  className="mt-1 h-10 sm:h-9 w-full rounded-lg"
                  inputClassName="px-2.5 text-xs"
                  toggleClassName="px-2 text-[11px]"
                />
              </div>
              <div>
                <label
                  htmlFor="staff-shift-end"
                  className="block text-[11px] font-semibold text-slate-700"
                >
                  Duty End (Out, PKT)
                </label>
                <TimeInput12h
                  id="staff-shift-end"
                  ariaLabel="Duty End time (12-hour AM/PM PKT)"
                  value={form.shiftEndTime}
                  onChange={(val) => setField('shiftEndTime', val)}
                  className="mt-1 h-10 sm:h-9 w-full rounded-lg"
                  inputClassName="px-2.5 text-xs"
                  toggleClassName="px-2 text-[11px]"
                />
              </div>
              <div>
                <label
                  htmlFor="staff-grace-minutes"
                  className="block text-[11px] font-semibold text-slate-700"
                >
                  Grace Time (min)
                </label>
                <input
                  id="staff-grace-minutes"
                  type="number"
                  min={0}
                  max={180}
                  step={1}
                  value={form.graceMinutes}
                  onChange={(e) => setField('graceMinutes', e.target.value)}
                  className={`mt-1 block h-9 w-full rounded-lg border bg-white px-2.5 font-mono text-xs font-semibold text-[#000000] tabular-nums focus:outline-none focus:ring-2 ${
                    errors.graceMinutes
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
                  }`}
                />
              </div>
            </div>
            {errors.graceMinutes ? (
              <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errors.graceMinutes}</span>
              </p>
            ) : (
              <p className="mt-1.5 text-[11px] text-slate-500">
                Arrivals after duty start + grace window count as Late in PKT. Cumulative rule:{' '}
                <strong className="text-[#000000]">3 Lates = 1 Absent</strong> (reference only — no
                auto-deduction).
              </p>
            )}
          </div>

          {/* Monthly Salary (PKR) — Principal / Super Admin Only Confidential Payroll */}
          {showFinancials && (
          <div className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="staff-salary"
                className="flex items-center gap-1.5 text-xs font-bold text-[#000000]"
              >
                <Banknote className="h-3.5 w-3.5 text-[#0023BC]" />
                <span>
                  Monthly Salary (PKR) <span className="text-rose-600">*</span>
                </span>
              </label>
              <span className="inline-flex items-center gap-1 rounded bg-[#000000] px-2 py-0.5 text-[10px] font-bold text-white">
                <Lock className="h-2.5 w-2.5" />
                <span>Principal-Only · Hidden from Staff</span>
              </span>
            </div>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs font-bold text-slate-500">
                  PKR
                </span>
                <input
                  id="staff-salary"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="off"
                  value={form.monthlySalary}
                  onWheel={(e) => e.currentTarget.blur()}
                  onChange={(e) => setField('monthlySalary', e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g., 45000"
                  className={`no-spinner block h-9 w-full rounded-lg border bg-white pl-12 pr-3 font-mono text-sm font-bold text-[#000000] tabular-nums placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.monthlySalary
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
                  }`}
                />
              </div>
              {validPreviewSalary && (
                <span className="inline-flex h-9 shrink-0 items-center rounded-lg bg-[#B8F00F] px-3 font-mono text-xs font-bold text-[#000000] tabular-nums whitespace-nowrap">
                  {formatPKR(Math.round(previewSalary))} / mo
                </span>
              )}
            </div>
            {errors.monthlySalary ? (
              <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{errors.monthlySalary}</span>
              </p>
            ) : (
              <p className="mt-1.5 text-[11px] text-slate-500">
                Strictly confidential. Visible and editable only by School Principals / Admins and
                Super Admins.
              </p>
            )}
          </div>
          )}

          {/* Assigned Classes (Teachers Only) */}
          {form.roleTitle === 'Teacher' && (
            <div className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC]/70 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <BookOpenCheck className="h-3.5 w-3.5 text-[#0023BC]" />
                  <span className="text-xs font-bold text-[#000000]">
                    Assigned Classes (Select 1, 2, or more)
                  </span>
                </div>
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] tabular-nums ${
                    assignedClasses.length > 0
                      ? 'bg-[#B8F00F] font-bold text-[#000000]'
                      : 'bg-white font-semibold text-slate-600 ring-1 ring-inset ring-slate-200'
                  }`}
                >
                  {assignedClasses.length === 0
                    ? 'Assign now or later'
                    : assignedClasses.length === 1
                    ? '1 Class Assigned'
                    : `${assignedClasses.length} Classes Assigned`}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Determines which student rosters this teacher can view &amp; mark attendance for.
              </p>

              <div className="space-y-2.5">
                {CLASS_OPTION_GROUPS.map((group) => (
                  <div key={group.label}>
                    <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      {group.label}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {group.options.map((cls) => {
                        const checked = assignedClasses.includes(cls);
                        return (
                          <button
                            key={cls}
                            type="button"
                            onClick={() => toggleAssignedClass(cls)}
                            aria-pressed={checked}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                              checked
                                ? 'border-[#0023BC] bg-[#0023BC] text-white'
                                : 'border-[#D4D8E8] bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {checked && <Check className="h-3 w-3 stroke-[3]" />}
                            <span>{cls}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#D4D8E8]/80 pt-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-600">
                    Section Scope (optional):
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAssignedSections([])}
                      className={`rounded-md border px-2 py-1 text-[11px] font-semibold ${
                        assignedSections.length === 0
                          ? 'border-[#000000] bg-[#000000] text-white'
                          : 'border-[#D4D8E8] bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      All
                    </button>
                    {availableSectionOptions.map((sec) => {
                      const active = assignedSections.includes(sec);
                      return (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => toggleAssignedSection(sec)}
                          aria-pressed={active}
                          className={`rounded-md border px-2 py-1 text-[11px] font-semibold ${
                            active
                              ? 'border-[#0023BC] bg-[#EEF2FF] text-[#0023BC]'
                              : 'border-[#D4D8E8] bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {sec}
                        </button>
                      );
                    })}
                    {canCreateSection && !addingSection && (
                      <button
                        type="button"
                        onClick={() => {
                          setNewSectionDraft(suggestNextSectionName(availableSectionOptions));
                          setSectionError('');
                          setAddingSection(true);
                        }}
                        className="rounded-md border border-[#C7D2FE] bg-[#EEF2FF] px-2 py-1 text-[11px] font-bold text-[#0023BC] hover:border-[#0023BC]"
                      >
                        + Add Section
                      </button>
                    )}
                  </div>
                </div>
                {canCreateSection && addingSection && (
                  <div className="mt-2 rounded-lg border border-[#C7D2FE] bg-white p-2">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        autoFocus
                        value={newSectionDraft}
                        onChange={(e) => {
                          setNewSectionDraft(e.target.value);
                          if (sectionError) setSectionError('');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddInlineSection();
                          } else if (e.key === 'Escape') {
                            e.preventDefault();
                            setAddingSection(false);
                          }
                        }}
                        maxLength={40}
                        placeholder="e.g., Section D"
                        className="h-7 min-w-0 flex-1 rounded border border-[#D4D8E8] px-2 text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddInlineSection}
                        className="h-7 rounded bg-[#B8F00F] px-2.5 text-[11px] font-bold text-[#000000] hover:bg-[#A6DB09]"
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAddingSection(false);
                          setSectionError('');
                        }}
                        className="h-7 rounded border border-[#D4D8E8] px-2 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </div>
                    {sectionError && (
                      <p className="mt-1 text-[11px] font-medium text-rose-600">{sectionError}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Optional Initial Portal Login Password */}
          <div className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF]/50 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="staff-password"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#000000]"
              >
                <KeyRound className="h-3.5 w-3.5 text-[#0023BC]" />
                <span>
                  Initial Portal Password{' '}
                  <span className="font-normal text-slate-500">(optional, default: {DEFAULT_DEMO_PASSWORD})</span>
                </span>
              </label>
            </div>
            <div className="relative mt-1.5">
              <input
                id="staff-password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => setField('password', e.target.value)}
                placeholder={DEFAULT_DEMO_PASSWORD}
                className={`block h-9 w-full rounded-lg border bg-white pl-3 pr-10 font-mono text-xs text-[#000000] focus:outline-none focus:ring-2 ${
                  errors.password
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/20'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-[#000000]"
              >
                {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
            {errors.password ? (
              <p className="mt-1 text-[11px] text-rose-600">{errors.password}</p>
            ) : (
              <p className="mt-1 text-[11px] text-slate-500">
                Provisions login credentials using their work email so they can sign in at{' '}
                <code className="font-mono text-[#001B91]">/login</code>.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <p className="text-xs font-semibold text-[#000000]">Annual Leave Quotas (Days)</p>
            <div className="mt-3 grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="quota-casual" className="block text-[11px] font-medium text-slate-600">
                  Casual
                </label>
                <input
                  id="quota-casual"
                  type="number"
                  min={0}
                  max={60}
                  value={form.casual}
                  onChange={(e) => setField('casual', e.target.value)}
                  className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-2.5 font-mono text-xs text-[#000000] tabular-nums focus:border-[#0023BC] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="quota-sick" className="block text-[11px] font-medium text-slate-600">
                  Sick
                </label>
                <input
                  id="quota-sick"
                  type="number"
                  min={0}
                  max={60}
                  value={form.sick}
                  onChange={(e) => setField('sick', e.target.value)}
                  className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-2.5 font-mono text-xs text-[#000000] tabular-nums focus:border-[#0023BC] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="quota-annual" className="block text-[11px] font-medium text-slate-600">
                  Annual
                </label>
                <input
                  id="quota-annual"
                  type="number"
                  min={0}
                  max={60}
                  value={form.annual}
                  onChange={(e) => setField('annual', e.target.value)}
                  className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-2.5 font-mono text-xs text-[#000000] tabular-nums focus:border-[#0023BC] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 items-center rounded-lg border border-[#D4D8E8] bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white hover:bg-[#001B91]"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Save Staff Member</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
