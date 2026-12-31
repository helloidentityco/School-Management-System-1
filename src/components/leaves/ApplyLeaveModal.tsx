import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CalendarPlus, X } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  LeaveApplicantType,
  LeaveType,
  calculateInclusiveDays,
  isAdminRole,
  offsetIsoDate,
} from '../../lib/types';

interface ApplyLeaveModalProps {
  open: boolean;
  onClose: () => void;
}

const LEAVE_TYPES: LeaveType[] = ['Casual', 'Sick', 'Annual', 'Emergency'];

export function ApplyLeaveModal({ open, onClose }: ApplyLeaveModalProps) {
  const {
    currentUser,
    activeSchool,
    activeRole,
    activeDisplayRoleLabel,
    activeStaffMembers,
    activeStudents,
    currentStudent,
    currentStaffMember,
    applyLeaveRequest,
    hasCampusPermission,
  } = useTenant();

  const canManageAllLeaves = isAdminRole(activeRole) || hasCampusPermission('leaves');
  const isSelfEmployee =
    activeRole === 'TEACHER' ||
    (activeRole === 'SCHOOL_ASSOCIATE_ADMIN' && !canManageAllLeaves);
  const teacherProfile = currentStaffMember;

  const [applicantType, setApplicantType] = useState<LeaveApplicantType>('EMPLOYEE');
  const [selectedApplicantId, setSelectedApplicantId] = useState<string>('');
  const [leaveType, setLeaveType] = useState<LeaveType>('Casual');
  const [fromDate, setFromDate] = useState<string>(() => offsetIsoDate(1));
  const [toDate, setToDate] = useState<string>(() => offsetIsoDate(1));
  const [reason, setReason] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setReason('');
    setLeaveType('Casual');
    setFromDate(offsetIsoDate(1));
    setToDate(offsetIsoDate(1));

    if (isSelfEmployee) {
      setApplicantType('EMPLOYEE');
      setSelectedApplicantId(teacherProfile?.id ?? '');
    } else if (activeRole === 'STUDENT_PARENT') {
      setApplicantType('STUDENT');
      setSelectedApplicantId(currentStudent?.id ?? '');
    } else {
      const initialType: LeaveApplicantType =
        activeStaffMembers.length > 0 ? 'EMPLOYEE' : 'STUDENT';
      setApplicantType(initialType);
      setSelectedApplicantId(
        initialType === 'EMPLOYEE'
          ? activeStaffMembers[0]?.id ?? ''
          : activeStudents[0]?.id ?? ''
      );
    }
  }, [open, activeRole, teacherProfile, currentStudent, activeStaffMembers, activeStudents]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  const daysCount = calculateInclusiveDays(fromDate, toDate);

  const handleAdminTypeSwitch = (nextType: LeaveApplicantType) => {
    setApplicantType(nextType);
    setError('');
    if (nextType === 'EMPLOYEE') {
      setSelectedApplicantId(activeStaffMembers[0]?.id ?? '');
    } else {
      setSelectedApplicantId(activeStudents[0]?.id ?? '');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromDate || !toDate) {
      setError('Select both start and end dates.');
      return;
    }
    if (daysCount <= 0) {
      setError('End date must be on or after the start date.');
      return;
    }
    if (reason.trim().length < 5) {
      setError('Provide a brief reason for the leave request (at least 5 characters).');
      return;
    }

    if (activeRole === 'STUDENT_PARENT') {
      if (!currentStudent) {
        setError('Student profile not found.');
        return;
      }
      applyLeaveRequest({
        schoolId: currentStudent.schoolId,
        applicantType: 'STUDENT',
        applicantId: currentStudent.id,
        applicantName: currentStudent.name,
        applicantMeta: `${currentStudent.className} · ${currentStudent.section} (${currentStudent.admissionNo})`,
        leaveType,
        fromDate,
        toDate,
        daysCount,
        reason: reason.trim(),
      });
      onClose();
      return;
    }

    if (isSelfEmployee) {
      const staff = teacherProfile;
      applyLeaveRequest({
        schoolId: activeSchool.id,
        applicantType: 'EMPLOYEE',
        applicantId: staff?.id ?? currentUser?.id ?? 'staff-self',
        applicantName: staff?.name ?? currentUser?.name ?? activeDisplayRoleLabel,
        applicantMeta: staff
          ? [staff.roleTitle, staff.department].filter(Boolean).join(' · ')
          : activeDisplayRoleLabel,
        leaveType,
        fromDate,
        toDate,
        daysCount,
        reason: reason.trim(),
      });
      onClose();
      return;
    }

    // SUPER_ADMIN / SCHOOL_ADMIN submitting on behalf of an Employee or Student
    if (applicantType === 'EMPLOYEE') {
      const staff = activeStaffMembers.find((s) => s.id === selectedApplicantId);
      if (!staff) {
        setError('Select an employee from this campus.');
        return;
      }
      applyLeaveRequest({
        schoolId: activeSchool.id,
        applicantType: 'EMPLOYEE',
        applicantId: staff.id,
        applicantName: staff.name,
        applicantMeta: `${staff.roleTitle} · ${staff.department}`,
        leaveType,
        fromDate,
        toDate,
        daysCount,
        reason: reason.trim(),
      });
      onClose();
      return;
    }

    const stu = activeStudents.find((s) => s.id === selectedApplicantId);
    if (!stu) {
      setError('Select a student from this campus.');
      return;
    }
    applyLeaveRequest({
      schoolId: activeSchool.id,
      applicantType: 'STUDENT',
      applicantId: stu.id,
      applicantName: stu.name,
      applicantMeta: `${stu.className} · ${stu.section} (${stu.admissionNo})`,
      leaveType,
      fromDate,
      toDate,
      daysCount,
      reason: reason.trim(),
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-leave-title"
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
              <CalendarPlus className="h-4 w-4" />
            </div>
            <div>
              <h2 id="apply-leave-title" className="font-display text-base font-bold text-[#000000]">
                Apply for Leave
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Submits a new Pending request for approval in{' '}
                <span className="font-semibold text-[#000000]">{activeSchool.name}</span>.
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

        <form onSubmit={handleSubmit} noValidate className="flex-1 space-y-4 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5">
          {/* Role-Aware Applicant Controls */}
          {canManageAllLeaves && (
            <>
              <div>
                <span className="block text-xs font-semibold text-[#000000]">Applicant Type</span>
                <div className="mt-1.5 inline-flex rounded-lg border border-[#D4D8E8] bg-slate-100/80 p-0.5">
                  <button
                    type="button"
                    onClick={() => handleAdminTypeSwitch('EMPLOYEE')}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      applicantType === 'EMPLOYEE'
                        ? 'bg-white text-[#000000] shadow-xs'
                        : 'text-slate-600 hover:text-[#000000]'
                    }`}
                  >
                    Employee ({activeStaffMembers.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAdminTypeSwitch('STUDENT')}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      applicantType === 'STUDENT'
                        ? 'bg-white text-[#000000] shadow-xs'
                        : 'text-slate-600 hover:text-[#000000]'
                    }`}
                  >
                    Student ({activeStudents.length})
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="leave-applicant" className="block text-xs font-semibold text-[#000000]">
                  {applicantType === 'EMPLOYEE' ? 'Select Employee' : 'Select Student'}
                </label>
                <select
                  id="leave-applicant"
                  value={selectedApplicantId}
                  onChange={(e) => setSelectedApplicantId(e.target.value)}
                  className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-sm text-[#000000] focus:border-[#0023BC] focus:outline-none"
                >
                  {applicantType === 'EMPLOYEE' ? (
                    activeStaffMembers.length === 0 ? (
                      <option value="">No staff in this campus</option>
                    ) : (
                      activeStaffMembers.map((stf) => (
                        <option key={stf.id} value={stf.id}>
                          {stf.name} — {stf.roleTitle} ({stf.leaveBalance.casual}C / {stf.leaveBalance.sick}S / {stf.leaveBalance.annual}A)
                        </option>
                      ))
                    )
                  ) : activeStudents.length === 0 ? (
                    <option value="">No students in this campus</option>
                  ) : (
                    activeStudents.map((stu) => (
                      <option key={stu.id} value={stu.id}>
                        {stu.name} — {stu.className} {stu.section} ({stu.admissionNo})
                      </option>
                    ))
                  )}
                </select>
              </div>
            </>
          )}

          {activeRole === 'TEACHER' && (
            <div className="rounded-lg border border-[#D4D8E8] bg-slate-50/70 px-4 py-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#000000]">
                  {teacherProfile?.name ?? currentUser?.name ?? activeDisplayRoleLabel}
                </span>
                <span className="text-slate-500">
                  {teacherProfile
                    ? [teacherProfile.roleTitle, teacherProfile.department]
                        .filter(Boolean)
                        .join(' · ')
                    : activeDisplayRoleLabel}
                </span>
              </div>
              {teacherProfile && (
                <p className="mt-1.5 font-mono text-[11px] text-slate-600 tabular-nums">
                  Available Quotas: Casual {teacherProfile.leaveBalance.casual}d · Sick{' '}
                  {teacherProfile.leaveBalance.sick}d · Annual {teacherProfile.leaveBalance.annual}d
                </p>
              )}
            </div>
          )}

          {activeRole === 'STUDENT_PARENT' && currentStudent && (
            <div className="rounded-lg border border-[#D4D8E8] bg-slate-50/70 px-4 py-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#000000]">{currentStudent.name}</span>
                <span className="font-mono text-[11px] text-[#0023BC]">
                  {currentStudent.admissionNo}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-600">
                {currentStudent.className} · {currentStudent.section} · {activeSchool.name}
              </p>
            </div>
          )}

          {/* Leave Type */}
          <div>
            <label htmlFor="leave-type" className="block text-xs font-semibold text-[#000000]">
              Leave Type
            </label>
            <select
              id="leave-type"
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value as LeaveType)}
              className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-sm text-[#000000] focus:border-[#0023BC] focus:outline-none"
            >
              {LEAVE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type} Leave
                </option>
              ))}
            </select>
          </div>

          {/* Date Range + Auto-Calculated Days */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="leave-from" className="block text-xs font-semibold text-[#000000]">
                From Date <span className="text-rose-600">*</span>
              </label>
              <input
                id="leave-from"
                type="date"
                value={fromDate}
                onChange={(e) => {
                  const val = e.target.value;
                  setFromDate(val);
                  if (toDate && val > toDate) setToDate(val);
                  setError('');
                }}
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-2.5 font-mono text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="leave-to" className="block text-xs font-semibold text-[#000000]">
                To Date <span className="text-rose-600">*</span>
              </label>
              <input
                id="leave-to"
                type="date"
                value={toDate}
                min={fromDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setError('');
                }}
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-2.5 font-mono text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#000000]">Duration</span>
              <div className="mt-1 flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 font-mono text-xs font-semibold text-[#000000] tabular-nums">
                {daysCount > 0 ? `${daysCount} ${daysCount === 1 ? 'Day' : 'Days'}` : 'Invalid'}
              </div>
            </div>
          </div>

          {/* Reason */}
          <div>
            <label htmlFor="leave-reason" className="block text-xs font-semibold text-[#000000]">
              Reason <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="leave-reason"
              rows={3}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setError('');
              }}
              placeholder="Explain the reason for this leave request..."
              className="mt-1 block w-full rounded-lg border border-[#D4D8E8] px-3 py-2 text-sm text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
            />
          </div>

          {error && (
            <p className="flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </p>
          )}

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
              <CalendarPlus className="h-3.5 w-3.5" />
              <span>Submit Leave Request</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
