import React, { useEffect, useMemo, useState } from 'react';
import { Banknote, BookOpenCheck, Calendar, Check, Clock, Edit3, FileText, Lock, LogOut, Mail, Phone, Wallet, X } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  StaffMember,
  StaffRoleTitle,
  StaffStatus,
  canViewFinancials,
  formatIsoDateReadable,
  formatPKR,
  getLeaveDisplayBadge,
  isAdminRole,
  normalizeAssignedClasses,
  normalizeAssignedSections,
} from '../../lib/types';
import { computeEmployeeCumulativePfLedger } from '../../lib/payroll-utils';
import { StaffRoleSelectWithAdd } from './StaffRoleSelectWithAdd';
import { EmployeePfLedgerModal } from './EmployeePfLedgerModal';
import { TimeInput12h } from '../ui/TimeInput12h';
import {
  DEFAULT_GRACE_MINUTES,
  DEFAULT_SHIFT_END_TIME,
  DEFAULT_SHIFT_START_TIME,
  computeLateCutoffHHMM,
  computeWorkedDurationLabel,
  formatShiftTimePKT,
  formatShiftWindowPKT,
  normalizeGraceMinutes,
  normalizeShiftEndTime,
  normalizeShiftStartTime,
} from '../../lib/attendance-utils';

const STATUS_VALUES: StaffStatus[] = ['Active', 'On Leave'];

interface StaffProfileDrawerProps {
  staff: StaffMember | null;
  onClose: () => void;
  onAssignClasses?: (staff: StaffMember) => void;
}

export function StaffProfileDrawer({
  staff,
  onClose,
  onAssignClasses,
}: StaffProfileDrawerProps) {
  const {
    activeRole,
    activeSchool,
    activeEmployeeAttendance,
    activeLeaveRequests,
    activeStaffPayslips,
    updateStaffMember,
    hasCampusPermission,
  } = useTenant();

  const [pfModalMode, setPfModalMode] = useState<'LEDGER' | 'SETTLEMENT' | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editRoleTitle, setEditRoleTitle] = useState<StaffRoleTitle>('Teacher');
  const [editDepartment, setEditDepartment] = useState('');
  const [editStatus, setEditStatus] = useState<StaffStatus>('Active');
  const [editMonthlySalary, setEditMonthlySalary] = useState('45000');
  const [editShiftStartTime, setEditShiftStartTime] = useState(DEFAULT_SHIFT_START_TIME);
  const [editShiftEndTime, setEditShiftEndTime] = useState(DEFAULT_SHIFT_END_TIME);
  const [editGraceMinutes, setEditGraceMinutes] = useState(String(DEFAULT_GRACE_MINUTES));
  const [editCasual, setEditCasual] = useState('0');
  const [editSick, setEditSick] = useState('0');
  const [editAnnual, setEditAnnual] = useState('0');
  const [editError, setEditError] = useState('');

  useEffect(() => {
    setIsEditing(false);
    setPfModalMode(null);
    setEditError('');
    if (!staff) return;
    setEditName(staff.name);
    setEditPhone(staff.phone);
    setEditRoleTitle(staff.roleTitle);
    setEditDepartment(staff.department);
    setEditStatus(staff.status);
    setEditMonthlySalary(staff.monthlySalary > 0 ? String(staff.monthlySalary) : '');
    setEditShiftStartTime(normalizeShiftStartTime(staff.shiftStartTime));
    setEditShiftEndTime(normalizeShiftEndTime(staff.shiftEndTime));
    setEditGraceMinutes(String(normalizeGraceMinutes(staff.graceMinutes)));
    setEditCasual(String(staff.leaveBalance.casual));
    setEditSick(String(staff.leaveBalance.sick));
    setEditAnnual(String(staff.leaveBalance.annual));
  }, [staff]);

  useEffect(() => {
    if (!staff) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isEditing) {
          setIsEditing(false);
        } else {
          onClose();
        }
      }
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [staff, isEditing, onClose]);

  const pfLedger = useMemo(
    () =>
      staff
        ? computeEmployeeCumulativePfLedger(staff.id, activeStaffPayslips, {
            schoolId: activeSchool.id,
          })
        : null,
    [staff?.id, activeStaffPayslips, activeSchool.id]
  );

  if (!staff) return null;

  const canManage = isAdminRole(activeRole) || hasCampusPermission('hr');
  const showFinancials = canViewFinancials(activeRole) || hasCampusPermission('payroll');

  const handleSaveDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (editName.trim().length < 2) {
      setEditError('Full name must be at least 2 characters.');
      return;
    }
    if (!editDepartment.trim()) {
      setEditError('Department is required.');
      return;
    }
    let validatedSalary: number | undefined;
    if (showFinancials) {
      const parsedSalary = Number(editMonthlySalary);
      if (!editMonthlySalary.trim() || !Number.isFinite(parsedSalary) || parsedSalary <= 0) {
        setEditError('Please enter a valid Monthly Salary greater than PKR 0.');
        return;
      }
      validatedSalary = Math.round(parsedSalary);
    }
    const parsedGrace = Number(editGraceMinutes);
    if (
      editGraceMinutes.trim() !== '' &&
      (!Number.isFinite(parsedGrace) || parsedGrace < 0 || parsedGrace > 180)
    ) {
      setEditError('Grace Time must be between 0 and 180 minutes.');
      return;
    }
    const ok = updateStaffMember(staff.id, {
      name: editName.trim(),
      phone: editPhone.trim(),
      roleTitle: editRoleTitle,
      department: editDepartment.trim(),
      status: editStatus,
      shiftStartTime: normalizeShiftStartTime(editShiftStartTime),
      shiftEndTime: normalizeShiftEndTime(editShiftEndTime),
      graceMinutes: normalizeGraceMinutes(editGraceMinutes),
      ...(showFinancials && validatedSalary !== undefined
        ? { monthlySalary: validatedSalary }
        : {}),
      leaveBalance: {
        casual: Math.max(0, Number(editCasual) || 0),
        sick: Math.max(0, Number(editSick) || 0),
        annual: Math.max(0, Number(editAnnual) || 0),
      },
    });
    if (ok) {
      setIsEditing(false);
      setEditError('');
    }
  };

  const recentAttendance = activeEmployeeAttendance
    .filter((r) => r.staffId === staff.id)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  const staffLeaves = activeLeaveRequests
    .filter((l) => l.applicantType === 'EMPLOYEE' && l.applicantId === staff.id)
    .sort((a, b) => b.fromDate.localeCompare(a.fromDate));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="staff-drawer-title"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        className="fixed inset-0 bg-[#000000]/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-[100dvh] sm:h-full w-full max-w-md flex-col bg-white shadow-2xl border-l border-[#D4D8E8]">
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 sm:gap-4 border-b border-[#D4D8E8] px-4 sm:px-6 py-4 sm:py-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                  staff.status === 'Active'
                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/80'
                    : 'bg-amber-50 text-amber-700 ring-amber-200/80'
                }`}
              >
                {staff.status}
              </span>
              <span className="text-xs font-medium text-slate-500">{staff.roleTitle}</span>
            </div>
            <h2
              id="staff-drawer-title"
              className="mt-2 font-display text-lg font-bold text-[#000000] truncate"
            >
              {staff.name}
            </h2>
            <p className="text-xs text-slate-500">{staff.department}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close staff profile"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#000000]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Contact Details / Edit Details Form */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-slate-500">Contact &amp; Employment</h3>
              {canManage && !isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-1 rounded-md border border-[#D4D8E8] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0023BC] transition-colors hover:bg-[#EEF2FF]"
                >
                  <Edit3 className="h-3 w-3" />
                  <span>Edit Details</span>
                </button>
              )}
            </div>

            {isEditing ? (
              <form
                onSubmit={handleSaveDetails}
                className="mt-3 space-y-3 rounded-xl border border-[#C7D2FE] bg-[#F4F6FC] p-3.5"
              >
                <div>
                  <label className="block text-[11px] font-semibold text-[#000000]">Full Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => {
                      setEditName(e.target.value);
                      if (editError) setEditError('');
                    }}
                    className="mt-1 h-8 w-full rounded-md border border-[#D4D8E8] bg-white px-2.5 text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-staff-role"
                    className="block text-[11px] font-semibold text-[#000000]"
                  >
                    Role
                  </label>
                  <StaffRoleSelectWithAdd
                    id="edit-staff-role"
                    ariaLabel="Staff Role"
                    value={editRoleTitle}
                    onChange={(nextRole) => {
                      setEditRoleTitle(nextRole);
                      if (editError) setEditError('');
                    }}
                    extraRoles={[staff.roleTitle]}
                    size="sm"
                    className="mt-1"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#000000]">Status</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as StaffStatus)}
                      className="mt-1 h-9 w-full rounded-md border border-[#D4D8E8] bg-white px-2 text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
                    >
                      {STATUS_VALUES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#000000]">Phone</label>
                    <input
                      type="text"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="mt-1 h-9 w-full rounded-md border border-[#D4D8E8] bg-white px-2.5 font-mono text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#000000]">Department</label>
                  <input
                    type="text"
                    value={editDepartment}
                    onChange={(e) => {
                      setEditDepartment(e.target.value);
                      if (editError) setEditError('');
                    }}
                    className="mt-1 h-9 w-full rounded-md border border-[#D4D8E8] bg-white px-2.5 text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
                  />
                </div>
                <div className="rounded-lg border border-[#C7D2FE] bg-white p-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-[#000000]">
                      <Clock className="h-3 w-3 text-[#0023BC]" />
                      Shift &amp; Grace (PKT)
                    </span>
                    <span className="font-mono text-[10px] font-bold text-[#0023BC] tabular-nums">
                      Late &gt;{' '}
                      {formatShiftTimePKT(
                        computeLateCutoffHHMM(editShiftStartTime, normalizeGraceMinutes(editGraceMinutes))
                      )}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[10px] font-semibold text-slate-500 tabular-nums">
                    Window: {formatShiftWindowPKT(editShiftStartTime, editShiftEndTime)}
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    <div>
                      <label htmlFor="edit-shift-start" className="block text-[10px] font-medium text-slate-600">
                        Start (In)
                      </label>
                      <TimeInput12h
                        id="edit-shift-start"
                        ariaLabel="Duty Start (12-hour AM/PM PKT)"
                        value={editShiftStartTime}
                        onChange={(val) => {
                          setEditShiftStartTime(val);
                          if (editError) setEditError('');
                        }}
                        className="mt-0.5 h-10 sm:h-8 w-full bg-[#F4F6FC]"
                      />
                    </div>
                    <div>
                      <label htmlFor="edit-shift-end" className="block text-[10px] font-medium text-slate-600">
                        End (Out)
                      </label>
                      <TimeInput12h
                        id="edit-shift-end"
                        ariaLabel="Duty End (12-hour AM/PM PKT)"
                        value={editShiftEndTime}
                        onChange={(val) => {
                          setEditShiftEndTime(val);
                          if (editError) setEditError('');
                        }}
                        className="mt-0.5 h-10 sm:h-8 w-full bg-[#F4F6FC]"
                      />
                    </div>
                    <div>
                      <label htmlFor="edit-grace-minutes" className="block text-[10px] font-medium text-slate-600">
                        Grace (m)
                      </label>
                      <input
                        id="edit-grace-minutes"
                        type="number"
                        min={0}
                        max={180}
                        step={1}
                        value={editGraceMinutes}
                        onChange={(e) => {
                          setEditGraceMinutes(e.target.value);
                          if (editError) setEditError('');
                        }}
                        className="mt-0.5 h-8 w-full rounded-md border border-[#D4D8E8] bg-[#F4F6FC] px-2 font-mono text-[11px] text-[#000000] tabular-nums focus:border-[#0023BC] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
                {showFinancials && (
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-[11px] font-semibold text-[#000000]">
                        Monthly Salary (PKR) <span className="text-rose-600">*</span>
                      </label>
                      <span className="inline-flex items-center gap-1 rounded bg-[#000000] px-1.5 py-0.5 text-[9px] font-bold text-white">
                        <Lock className="h-2.5 w-2.5" />
                        <span>Principal-Only</span>
                      </span>
                    </div>
                    <div className="relative mt-1">
                      <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-[11px] font-bold text-slate-500">
                        PKR
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        autoComplete="off"
                        value={editMonthlySalary}
                        onWheel={(e) => e.currentTarget.blur()}
                        onChange={(e) => {
                          setEditMonthlySalary(e.target.value.replace(/\D/g, ''));
                          if (editError) setEditError('');
                        }}
                        placeholder="e.g., 45000"
                        className="no-spinner h-8 w-full rounded-md border border-[#D4D8E8] bg-white pl-10 pr-2.5 font-mono text-xs font-bold text-[#000000] tabular-nums placeholder:font-normal placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none"
                      />
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#000000]">Casual (d)</label>
                    <input
                      type="number"
                      min={0}
                      value={editCasual}
                      onChange={(e) => setEditCasual(e.target.value)}
                      className="mt-1 h-8 w-full rounded-md border border-[#D4D8E8] bg-white px-2 font-mono text-xs text-[#000000] tabular-nums focus:border-[#0023BC] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#000000]">Sick (d)</label>
                    <input
                      type="number"
                      min={0}
                      value={editSick}
                      onChange={(e) => setEditSick(e.target.value)}
                      className="mt-1 h-8 w-full rounded-md border border-[#D4D8E8] bg-white px-2 font-mono text-xs text-[#000000] tabular-nums focus:border-[#0023BC] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#000000]">Annual (d)</label>
                    <input
                      type="number"
                      min={0}
                      value={editAnnual}
                      onChange={(e) => setEditAnnual(e.target.value)}
                      className="mt-1 h-8 w-full rounded-md border border-[#D4D8E8] bg-white px-2 font-mono text-xs text-[#000000] tabular-nums focus:border-[#0023BC] focus:outline-none"
                    />
                  </div>
                </div>
                {editError && (
                  <p className="text-[11px] font-medium text-rose-600">{editError}</p>
                )}
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setEditError('');
                    }}
                    className="inline-flex h-8 items-center rounded-md border border-[#D4D8E8] bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex h-8 items-center gap-1 rounded-md bg-[#B8F00F] px-3 text-xs font-bold text-[#000000] hover:bg-[#A6DB09]"
                  >
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    <span>Save Changes</span>
                  </button>
                </div>
              </form>
            ) : (
              <dl className="mt-3 space-y-2.5 text-xs">
                <div className="flex items-center gap-2.5 text-slate-700">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span className="truncate">{staff.email}</span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-700">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span className="font-mono tabular-nums">{staff.phone}</span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-700">
                  <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span>Joined {formatIsoDateReadable(staff.joiningDate)}</span>
                </div>
                <div className="flex items-start gap-2.5 text-slate-700">
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0023BC]" />
                  <div className="font-mono text-[11px] tabular-nums">
                    <p className="font-semibold text-[#000000]">
                      {formatShiftWindowPKT(staff.shiftStartTime, staff.shiftEndTime)}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {normalizeGraceMinutes(staff.graceMinutes)}m grace · late after{' '}
                      {formatShiftTimePKT(
                        computeLateCutoffHHMM(staff.shiftStartTime, staff.graceMinutes)
                      )}
                    </p>
                  </div>
                </div>
                {showFinancials && (
                  <>
                    <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#0023BC]/20 bg-[#EEF2FF]/60 px-3.5 py-2.5">
                      <div className="flex items-center gap-2">
                        <Banknote className="h-4 w-4 shrink-0 text-[#0023BC]" />
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wide text-[#0023BC]">
                            Monthly Salary
                          </p>
                          {staff.monthlySalary > 0 ? (
                            <p className="font-mono text-sm font-bold text-[#000000] tabular-nums">
                              {formatPKR(staff.monthlySalary)}{' '}
                              <span className="text-[11px] font-medium text-slate-500">/ month</span>
                            </p>
                          ) : (
                            <p className="text-xs font-semibold text-amber-800">
                              Not Set — click Edit Details
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded bg-[#000000] px-2 py-0.5 text-[10px] font-bold text-white whitespace-nowrap">
                        <Lock className="h-2.5 w-2.5" />
                        <span>Principal-Only</span>
                      </span>
                    </div>

                    {pfLedger && (
                      <div className="mt-2.5 rounded-xl border border-[#C7D2FE] bg-[#F4F6FC] p-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2">
                            <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-[#0023BC]" />
                            <div>
                              <p className="text-[10px] font-bold uppercase tracking-wide text-[#0023BC]">
                                Total Accumulated PF
                              </p>
                              <p className="mt-0.5 font-mono text-base font-extrabold text-[#000000] tabular-nums">
                                {formatPKR(pfLedger.totalAccumulatedPf)}
                              </p>
                              <p className="mt-0.5 text-[10px] text-slate-600 tabular-nums">
                                Paid: <span className="font-mono font-semibold text-emerald-700">{formatPKR(pfLedger.paidMonthsPfTotal)}</span>
                                {' · '}
                                Pending: <span className="font-mono font-semibold text-amber-800">{formatPKR(pfLedger.pendingMonthsPfTotal)}</span>
                                {' · '}
                                {pfLedger.monthsCount} mo.
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="mt-2.5 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setPfModalMode('LEDGER')}
                            className="inline-flex h-7 items-center gap-1.5 rounded-md bg-[#0023BC] px-2.5 text-[11px] font-bold text-white transition-colors hover:bg-[#001B91] whitespace-nowrap"
                          >
                            <FileText className="h-3 w-3" />
                            <span>View PF Ledger</span>
                          </button>
                          {canManage && (
                            <button
                              type="button"
                              onClick={() => setPfModalMode('SETTLEMENT')}
                              className="inline-flex h-7 items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-2.5 text-[11px] font-bold text-amber-900 transition-colors hover:bg-amber-100 whitespace-nowrap"
                            >
                              <LogOut className="h-3 w-3" />
                              <span>Exit Settlement</span>
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </dl>
            )}
          </div>

          {/* Assigned Classes (Teachers) */}
          {staff.roleTitle === 'Teacher' && (() => {
            const assignedClasses = normalizeAssignedClasses(staff.assignedClasses);
            const assignedSections = normalizeAssignedSections(staff.assignedSections);
            return (
              <div className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BookOpenCheck className="h-4 w-4 text-[#0023BC]" />
                    <h3 className="text-xs font-bold text-[#000000]">Assigned Classes</h3>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] tabular-nums ${
                      assignedClasses.length > 0
                        ? 'bg-[#B8F00F] font-bold text-[#000000]'
                        : 'bg-amber-100 font-semibold text-amber-900'
                    }`}
                  >
                    {assignedClasses.length === 0
                      ? 'Unassigned'
                      : assignedClasses.length === 1
                      ? '1 Class'
                      : `${assignedClasses.length} Classes`}
                  </span>
                </div>

                {assignedClasses.length === 0 ? (
                  <p className="mt-2.5 text-xs text-slate-600">
                    No classes assigned yet. This teacher cannot mark student attendance until
                    assigned.
                  </p>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {assignedClasses.map((cls) => (
                      <span
                        key={cls}
                        className="inline-flex items-center rounded-md border border-[#C7D2FE] bg-white px-2.5 py-1 text-xs font-semibold text-[#0023BC]"
                      >
                        {cls}
                      </span>
                    ))}
                  </div>
                )}

                <p className="mt-2.5 text-[11px] text-slate-500">
                  Sections:{' '}
                  <span className="font-semibold text-[#000000]">
                    {assignedSections.length > 0 ? assignedSections.join(', ') : 'All Sections'}
                  </span>
                </p>

                {canManage && onAssignClasses && (
                  <button
                    type="button"
                    onClick={() => onAssignClasses(staff)}
                    className="mt-3 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-[#0023BC] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#001B91]"
                  >
                    <BookOpenCheck className="h-3.5 w-3.5" />
                    <span>Edit Assigned Classes</span>
                  </button>
                )}
              </div>
            );
          })()}

          {/* Leave Balance Cards */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500">Remaining Leave Balances</h3>
            <div className="mt-3 grid grid-cols-3 gap-3">
              <div className="rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] p-3 text-center">
                <p className="text-[11px] font-medium text-slate-500">Casual</p>
                <p className="mt-1 font-display text-xl font-bold text-[#000000] tabular-nums">
                  {staff.leaveBalance.casual}
                </p>
                <p className="text-[10px] text-slate-400">days</p>
              </div>
              <div className="rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] p-3 text-center">
                <p className="text-[11px] font-medium text-slate-500">Sick</p>
                <p className="mt-1 font-display text-xl font-bold text-[#000000] tabular-nums">
                  {staff.leaveBalance.sick}
                </p>
                <p className="text-[10px] text-slate-400">days</p>
              </div>
              <div className="rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] p-3 text-center">
                <p className="text-[11px] font-medium text-slate-500">Annual</p>
                <p className="mt-1 font-display text-xl font-bold text-[#000000] tabular-nums">
                  {staff.leaveBalance.annual}
                </p>
                <p className="text-[10px] text-slate-400">days</p>
              </div>
            </div>
          </div>

          {/* Recent Attendance History */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500">Recent Attendance</h3>
            {recentAttendance.length === 0 ? (
              <p className="mt-2.5 rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-3 text-xs text-slate-500">
                No attendance logs recorded yet.
              </p>
            ) : (
              <ul className="mt-2.5 divide-y divide-slate-100 rounded-lg border border-[#D4D8E8]">
                {recentAttendance.map((rec) => {
                  const durationLabel = computeWorkedDurationLabel(
                    rec.checkInTime,
                    rec.checkOutTime
                  );
                  return (
                    <li
                      key={rec.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-mono font-medium text-[#000000] tabular-nums">
                          {formatIsoDateReadable(rec.date)}
                        </p>
                        {(rec.checkInTime || rec.checkOutTime) && (
                          <p className="mt-0.5 flex flex-wrap items-center gap-1 font-mono text-[10px] text-slate-500 tabular-nums">
                            <span>
                              In {rec.checkInTime ? formatShiftTimePKT(rec.checkInTime) : '—'} · Out{' '}
                              {rec.checkOutTime ? formatShiftTimePKT(rec.checkOutTime) : '—'}
                              {durationLabel ? ` (${durationLabel})` : ''}
                            </span>
                            {rec.autoCheckedOut && (
                              <span
                                title="System Auto Check-Out (05:00 PM PKT)"
                                className="inline-flex items-center rounded bg-slate-100 px-1 py-0.5 font-mono text-[9px] font-bold text-slate-600 ring-1 ring-inset ring-slate-200 whitespace-nowrap"
                              >
                                Auto {formatShiftTimePKT(rec.checkOutTime)}
                              </span>
                            )}
                          </p>
                        )}
                        {rec.remarks && (
                          <p className="mt-0.5 text-[11px] text-slate-500 truncate">{rec.remarks}</p>
                        )}
                      </div>
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${
                          rec.status === 'Present'
                            ? 'bg-emerald-50 text-emerald-700'
                            : rec.status === 'Late'
                            ? 'bg-orange-50 text-orange-700'
                            : rec.status === 'Half Day'
                            ? 'bg-[#EEF2FF] text-[#001B91]'
                            : rec.status === 'On Leave'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {rec.status}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Recent Leave Requests */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500">Leave Request History</h3>
            {staffLeaves.length === 0 ? (
              <p className="mt-2.5 rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-3 text-xs text-slate-500">
                No leave applications on record.
              </p>
            ) : (
              <ul className="mt-2.5 space-y-2.5">
                {staffLeaves.map((leave) => {
                  const badgeLabel = getLeaveDisplayBadge(leave);
                  return (
                    <li
                      key={leave.id}
                      className="rounded-lg border border-[#D4D8E8] bg-[#F4F6FC]/60 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#000000]">
                          {leave.leaveType} Leave · {leave.daysCount}d
                        </span>
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] whitespace-nowrap ${
                            badgeLabel === 'Paid Approved'
                              ? 'bg-[#B8F00F] font-bold text-[#000000]'
                              : badgeLabel === 'Unpaid Approved'
                              ? 'bg-[#EEF2FF] font-semibold text-[#0023BC] ring-1 ring-inset ring-[#0023BC]/25'
                              : badgeLabel === 'Pending'
                              ? 'bg-amber-50 font-semibold text-amber-800'
                              : 'bg-rose-50 font-semibold text-rose-700'
                          }`}
                        >
                          {badgeLabel}
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-[11px] text-slate-500 tabular-nums">
                        {formatIsoDateReadable(leave.fromDate)} → {formatIsoDateReadable(leave.toDate)}
                      </p>
                      <p className="mt-1 text-slate-600">{leave.reason}</p>
                      {leave.reviewNote && (
                        <p className="mt-1 text-[11px] text-slate-500">
                          <span className="font-semibold text-[#000000]">Note:</span>{' '}
                          {leave.reviewNote}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Cumulative PF Ledger & Final Settlement / Exit Summary Modal */}
      {showFinancials && pfLedger && (
        <EmployeePfLedgerModal
          open={pfModalMode !== null}
          mode={pfModalMode ?? 'LEDGER'}
          employeeName={staff.name}
          roleLabel={staff.roleTitle}
          departmentOrSubtitle={staff.department}
          phone={staff.phone}
          joiningDate={staff.joiningDate}
          ledger={pfLedger}
          confirmActionLabel={
            canManage && staff.status !== 'On Leave' ? 'Mark On Leave (Preserve PF)' : undefined
          }
          confirmActionVariant="amber"
          onConfirmAction={
            canManage && staff.status !== 'On Leave'
              ? () => {
                  updateStaffMember(staff.id, {
                    name: staff.name,
                    phone: staff.phone,
                    roleTitle: staff.roleTitle,
                    department: staff.department,
                    status: 'On Leave',
                    shiftStartTime: normalizeShiftStartTime(staff.shiftStartTime),
                    shiftEndTime: normalizeShiftEndTime(staff.shiftEndTime),
                    graceMinutes: normalizeGraceMinutes(staff.graceMinutes),
                    leaveBalance: { ...staff.leaveBalance },
                  });
                  setPfModalMode(null);
                }
              : undefined
          }
          onClose={() => setPfModalMode(null)}
        />
      )}
    </div>
  );
}
