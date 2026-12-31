import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  CheckSquare,
  Clock,
  Plus,
  RefreshCw,
  ShieldAlert,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import {
  LeaveApplicantType,
  LeaveDecision,
  LeaveRequest,
  formatIsoDateReadable,
  formatNumber,
  getLeaveDisplayBadge,
  isAdminRole,
  isLeaveApproved,
  isMainSchool,
  resolveLeavePayType,
} from '../lib/types';
import { CampusLevelBadge } from '../components/ui/BrandMark';
import { ApplyLeaveModal } from '../components/leaves/ApplyLeaveModal';

type StatusFilterTab = 'All' | 'Pending' | 'Approved' | 'Paid' | 'Unpaid' | 'Rejected';
type ApplicantFilter = 'ALL' | LeaveApplicantType;

function getCurrentDecision(req: LeaveRequest): LeaveDecision {
  if (req.status === 'Rejected') return 'REJECTED';
  if (isLeaveApproved(req.status)) {
    if (req.applicantType === 'STUDENT') return 'APPROVED';
    return resolveLeavePayType(req.status, req.payType, req.applicantType) === 'UNPAID'
      ? 'UNPAID'
      : 'PAID';
  }
  return req.applicantType === 'STUDENT' ? 'APPROVED' : 'PAID';
}

export function LeavesManagementPage() {
  const {
    schools,
    activeSchool,
    activeRole,
    activeDisplayRoleLabel,
    activeLeaveRequests,
    leaveRequests,
    currentStudent,
    hasPermission,
    hasCampusPermission,
    currentStaffMember,
    approvePaidLeave,
    approveUnpaidLeave,
    approveStudentLeave,
    rejectLeaveRequest,
  } = useTenant();

  const isAdmin =
    isAdminRole(activeRole) || hasPermission('leaves') || hasCampusPermission('leaves');

  const [statusTab, setStatusTab] = useState<StatusFilterTab>(
    isAdmin ? 'Pending' : 'All'
  );
  const [applicantFilter, setApplicantFilter] = useState<ApplicantFilter>('ALL');
  const [applyOpen, setApplyOpen] = useState(false);

  // Inline 3-way review panel state for Admin (Paid / Unpaid / Reject)
  const [reviewingState, setReviewingState] = useState<{
    requestId: string;
    decision: LeaveDecision;
    note: string;
  } | null>(null);

  const isSelfEmployeeLeaves =
    activeRole === 'TEACHER' || (activeRole === 'SCHOOL_ASSOCIATE_ADMIN' && !isAdmin);

  const canAccess =
    isAdmin ||
    isSelfEmployeeLeaves ||
    activeRole === 'STUDENT_PARENT';

  const teacherProfile = currentStaffMember;

  // Scope requests based on active role
  const roleScopedRequests = useMemo(() => {
    if (isAdmin) {
      return activeLeaveRequests;
    }
    if (isSelfEmployeeLeaves) {
      if (!teacherProfile) return [];
      return activeLeaveRequests.filter(
        (r) =>
          r.applicantType === 'EMPLOYEE' &&
          (r.applicantId === teacherProfile.id ||
            r.applicantName.toLowerCase() === teacherProfile.name.toLowerCase())
      );
    }
    // STUDENT_PARENT: show requests strictly for the logged-in student
    if (!currentStudent) return [];
    return leaveRequests.filter(
      (r) => r.applicantType === 'STUDENT' && r.applicantId === currentStudent.id
    );
  }, [isAdmin, activeRole, activeLeaveRequests, leaveRequests, teacherProfile, currentStudent]);

  const applicantScopedRequests = useMemo(() => {
    if (isAdmin && applicantFilter !== 'ALL') {
      return roleScopedRequests.filter((r) => r.applicantType === applicantFilter);
    }
    return roleScopedRequests;
  }, [roleScopedRequests, isAdmin, applicantFilter]);

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let paid = 0;
    let unpaid = 0;
    let rejected = 0;

    for (const r of applicantScopedRequests) {
      if (r.status === 'Pending') {
        pending += 1;
      } else if (r.status === 'Rejected') {
        rejected += 1;
      } else if (isLeaveApproved(r.status)) {
        if (r.applicantType === 'STUDENT') {
          approved += 1;
        } else if (resolveLeavePayType(r.status, r.payType, r.applicantType) === 'UNPAID') {
          unpaid += 1;
        } else {
          paid += 1;
        }
      }
    }

    return {
      All: applicantScopedRequests.length,
      Pending: pending,
      Approved: approved,
      Paid: paid,
      Unpaid: unpaid,
      Rejected: rejected,
    };
  }, [applicantScopedRequests]);

  const statusTabsToDisplay = useMemo<StatusFilterTab[]>(() => {
    if ((isAdmin && applicantFilter === 'STUDENT') || activeRole === 'STUDENT_PARENT') {
      return ['All', 'Pending', 'Approved', 'Rejected'];
    }
    if ((isAdmin && applicantFilter === 'EMPLOYEE') || activeRole === 'TEACHER') {
      return ['All', 'Pending', 'Paid', 'Unpaid', 'Rejected'];
    }
    return ['All', 'Pending', 'Approved', 'Paid', 'Unpaid', 'Rejected'];
  }, [isAdmin, applicantFilter, activeRole]);

  const visibleRequests = useMemo(() => {
    return applicantScopedRequests.filter((req) => {
      if (statusTab === 'All') return true;
      if (statusTab === 'Pending') return req.status === 'Pending';
      if (statusTab === 'Rejected') return req.status === 'Rejected';
      if (statusTab === 'Approved') {
        return req.applicantType === 'STUDENT' && isLeaveApproved(req.status);
      }
      if (statusTab === 'Paid') {
        return (
          req.applicantType === 'EMPLOYEE' &&
          isLeaveApproved(req.status) &&
          resolveLeavePayType(req.status, req.payType, req.applicantType) === 'PAID'
        );
      }
      if (statusTab === 'Unpaid') {
        return (
          req.applicantType === 'EMPLOYEE' &&
          isLeaveApproved(req.status) &&
          resolveLeavePayType(req.status, req.payType, req.applicantType) === 'UNPAID'
        );
      }
      return true;
    });
  }, [applicantScopedRequests, statusTab]);

  if (!canAccess) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-rose-200 bg-white p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-rose-600">Role Access Guard</p>
            <h1 className="mt-1 font-display text-xl font-bold text-[#000000]">
              Leave Management is handled at Campus level
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Only School / Branch Admins, Teachers, and Students can access leave requests.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/dashboard"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#000000] px-4 text-xs font-semibold text-white hover:bg-[#171717]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Overview</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const pageHeading =
    isAdmin
      ? 'Leave Approvals Queue'
      : activeRole === 'TEACHER'
      ? 'My HR Leaves'
      : 'My Leave Requests';

  const pageSubheading =
    isAdmin
      ? `Review employee and student leave requests with Paid, Unpaid, or Reject decisions for ${activeSchool.name}.`
      : activeRole === 'TEACHER'
      ? `Submit personal HR leave applications, track Paid/Unpaid decisions, and monitor quotas at ${activeSchool.name}.`
      : `Submit absence leave requests and monitor approval status for ${currentStudent?.name ?? 'your profile'}.`;

  const studentCampus =
    currentStudent
      ? schools.find((s) => s.id === currentStudent.schoolId) ?? activeSchool
      : activeSchool;

  const openDecisionPanel = (req: LeaveRequest, decision: LeaveDecision) => {
    setReviewingState({
      requestId: req.id,
      decision,
      note: req.reviewNote || '',
    });
  };

  const confirmReview = () => {
    if (!reviewingState) return;
    if (reviewingState.decision === 'APPROVED') {
      approveStudentLeave(reviewingState.requestId, reviewingState.note);
    } else if (reviewingState.decision === 'PAID') {
      approvePaidLeave(reviewingState.requestId, reviewingState.note);
    } else if (reviewingState.decision === 'UNPAID') {
      approveUnpaidLeave(reviewingState.requestId, reviewingState.note);
    } else {
      rejectLeaveRequest(reviewingState.requestId, reviewingState.note);
    }
    setReviewingState(null);
  };

  const renderStatusBadge = (req: LeaveRequest) => {
    const label = getLeaveDisplayBadge(req);

    if (label === 'Approved') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-[#B8F00F] px-2 py-0.5 text-xs font-bold text-[#000000] whitespace-nowrap">
          <Check className="h-3 w-3 stroke-[2.75]" />
          <span>Approved</span>
        </span>
      );
    }
    if (label === 'Paid Approved') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-[#B8F00F] px-2 py-0.5 text-xs font-bold text-[#000000] whitespace-nowrap">
          <Check className="h-3 w-3 stroke-[2.75]" />
          <span>Paid Approved</span>
        </span>
      );
    }
    if (label === 'Unpaid Approved') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-[#EEF2FF] px-2 py-0.5 text-xs font-semibold text-[#0023BC] ring-1 ring-inset ring-[#0023BC]/25 whitespace-nowrap">
          <Wallet className="h-3 w-3" />
          <span>Unpaid Approved</span>
        </span>
      );
    }
    if (label === 'Pending') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-200 whitespace-nowrap">
          <Clock className="h-3 w-3" />
          <span>Pending</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-200 whitespace-nowrap">
        <X className="h-3 w-3" />
        <span>Rejected</span>
      </span>
    );
  };

  const getDecisionQuotaHint = (req: LeaveRequest, decision: LeaveDecision): string => {
    if (req.applicantType !== 'EMPLOYEE') {
      if (decision === 'REJECTED') {
        return 'Marks student leave request as Rejected.';
      }
      return 'Marks student leave request as Approved.';
    }

    const wasPaid =
      req.status === 'Approved' &&
      resolveLeavePayType(req.status, req.payType, req.applicantType) === 'PAID';

    if (decision === 'PAID') {
      return wasPaid
        ? `Already deducted from ${req.leaveType} balance (${req.daysCount}d).`
        : `Deducts ${req.daysCount} ${req.daysCount === 1 ? 'day' : 'days'} from ${req.leaveType} leave quota.`;
    }
    if (decision === 'UNPAID') {
      return wasPaid
        ? `Unpaid Leave · restores ${req.daysCount}d back to ${req.leaveType} leave quota.`
        : 'Unpaid Leave · no deduction from paid leave balance.';
    }
    return wasPaid
      ? `Rejects request · restores ${req.daysCount}d back to ${req.leaveType} leave quota.`
      : 'Rejects leave request · no leave balance deduction.';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold text-[#0023BC]">
              {activeDisplayRoleLabel}
            </p>
            <CampusLevelBadge
              isMain={isMainSchool(
                activeRole === 'STUDENT_PARENT' ? studentCampus : activeSchool
              )}
            />
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#000000]">
            {pageHeading}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{pageSubheading}</p>
        </div>

        <button
          type="button"
          onClick={() => setApplyOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#001B91] whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Apply Leave</span>
        </button>
      </div>

      {/* KPI Summary Strip (Pending / Paid Leaves / Unpaid Leaves / Rejected) */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setStatusTab('Pending')}
          className={`rounded-xl border bg-white p-4 text-left transition-all ${
            statusTab === 'Pending'
              ? 'border-[#0023BC] ring-1 ring-[#0023BC]/20'
              : 'border-[#D4D8E8] hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-500">Pending Review</p>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
              <Clock className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#000000] tabular-nums">
            {formatNumber(counts.Pending)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">Awaiting admin decision</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusTab('Paid')}
          className={`rounded-xl border bg-white p-4 text-left transition-all ${
            statusTab === 'Paid'
              ? 'border-[#0023BC] ring-1 ring-[#0023BC]/20'
              : 'border-[#D4D8E8] hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-500">Paid Leaves</p>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#B8F00F] text-[#000000]">
              <CheckCircle2 className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#000000] tabular-nums">
            {formatNumber(counts.Paid)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">Approved with paid quota</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusTab('Unpaid')}
          className={`rounded-xl border bg-white p-4 text-left transition-all ${
            statusTab === 'Unpaid'
              ? 'border-[#0023BC] ring-1 ring-[#0023BC]/20'
              : 'border-[#D4D8E8] hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-500">Unpaid Leaves</p>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#0023BC]">
              <Wallet className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#000000] tabular-nums">
            {formatNumber(counts.Unpaid)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">Approved without pay</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusTab('Rejected')}
          className={`rounded-xl border bg-white p-4 text-left transition-all ${
            statusTab === 'Rejected'
              ? 'border-[#0023BC] ring-1 ring-[#0023BC]/20'
              : 'border-[#D4D8E8] hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-500">Rejected</p>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
              <XCircle className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#000000] tabular-nums">
            {formatNumber(counts.Rejected)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">Declined applications</p>
        </button>
      </div>

      {/* Role-Specific Context Strip */}
      {activeRole === 'TEACHER' && teacherProfile && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-4">
            <p className="text-xs font-medium text-slate-500">Casual Leave Balance</p>
            <p className="mt-1.5 font-display text-2xl font-bold text-[#000000] tabular-nums">
              {formatNumber(teacherProfile.leaveBalance.casual)}{' '}
              <span className="text-xs font-medium text-slate-400">days</span>
            </p>
          </div>
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-4">
            <p className="text-xs font-medium text-slate-500">Sick Leave Balance</p>
            <p className="mt-1.5 font-display text-2xl font-bold text-[#000000] tabular-nums">
              {formatNumber(teacherProfile.leaveBalance.sick)}{' '}
              <span className="text-xs font-medium text-slate-400">days</span>
            </p>
          </div>
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-4">
            <p className="text-xs font-medium text-slate-500">Annual Leave Balance</p>
            <p className="mt-1.5 font-display text-2xl font-bold text-[#000000] tabular-nums">
              {formatNumber(teacherProfile.leaveBalance.annual)}{' '}
              <span className="text-xs font-medium text-slate-400">days</span>
            </p>
          </div>
        </div>
      )}

      {activeRole === 'STUDENT_PARENT' && currentStudent && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D4D8E8] bg-white px-5 py-3 text-xs">
          <div>
            <span className="font-semibold text-[#000000]">{currentStudent.name}</span>
            <span className="text-slate-500">
              {' '}
              · {currentStudent.className} · {currentStudent.section} · Admission{' '}
              <span className="font-mono text-[#000000]">{currentStudent.admissionNo}</span> ·{' '}
              {studentCampus.name}
            </span>
          </div>
          <span className="font-mono text-[11px] text-slate-500 tabular-nums">
            {formatNumber(roleScopedRequests.length)}{' '}
            {roleScopedRequests.length === 1 ? 'request' : 'requests'} logged
          </span>
        </div>
      )}

      {/* Filter Tabs + Applicant Filter + Requests List */}
      <div className="rounded-xl border border-[#D4D8E8] bg-white overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Status Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter leave requests by decision status"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] p-0.5"
          >
            {statusTabsToDisplay.map(
              (tab) => {
                const active = statusTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStatusTab(tab)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#000000] text-white shadow-xs'
                        : 'text-slate-600 hover:text-[#000000]'
                    }`}
                  >
                    <span>{tab}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? 'text-[#B8F00F]' : 'text-slate-400'
                      }`}
                    >
                      {formatNumber(counts[tab])}
                    </span>
                  </button>
                );
              }
            )}
          </div>

          {/* Applicant Type Filter (Admin) */}
          {isAdmin && (
            <div
              role="group"
              aria-label="Filter by applicant type"
              className="inline-flex items-center gap-1 rounded-lg border border-[#D4D8E8] bg-white p-0.5"
            >
              {(
                [
                  ['ALL', 'All Applicants'],
                  ['EMPLOYEE', 'Employees'],
                  ['STUDENT', 'Students'],
                ] as [ApplicantFilter, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setApplicantFilter(key);
                    if (key === 'EMPLOYEE' && statusTab === 'Approved') {
                      setStatusTab('All');
                    } else if (
                      key === 'STUDENT' &&
                      (statusTab === 'Paid' || statusTab === 'Unpaid')
                    ) {
                      setStatusTab('All');
                    }
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    applicantFilter === key
                      ? 'bg-[#EEF2FF] text-[#0023BC] font-semibold'
                      : 'text-slate-600 hover:text-[#000000]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Requests Feed */}
        {visibleRequests.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4F6FC] text-slate-500">
              <CheckSquare className="h-5 w-5" />
            </div>
            <h2 className="mt-3 font-display text-sm font-semibold text-[#000000]">
              No {statusTab === 'All' ? '' : `${statusTab.toLowerCase()} `}leave requests
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {statusTab === 'Pending'
                ? 'All caught up — there are no pending leave requests waiting for review.'
                : 'No leave applications match the current filter.'}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              {statusTab !== 'All' && (
                <button
                  type="button"
                  onClick={() => setStatusTab('All')}
                  className="inline-flex h-9 items-center rounded-lg border border-[#D4D8E8] bg-white px-4 text-xs font-semibold text-[#000000] hover:bg-[#F4F6FC]"
                >
                  Show All Requests
                </button>
              )}
              <button
                type="button"
                onClick={() => setApplyOpen(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white hover:bg-[#001B91]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Apply Leave</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {visibleRequests.map((req) => {
              const isReviewingThis = reviewingState?.requestId === req.id;

              return (
                <div
                  key={req.id}
                  className="p-5 transition-colors hover:bg-[#F4F6FC]/40"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-bold text-[#000000]">
                          {req.applicantName}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                            req.applicantType === 'EMPLOYEE'
                              ? 'bg-[#EEF2FF] text-[#001B91] ring-[#C7D2FE]'
                              : 'bg-slate-100 text-slate-700 ring-slate-200/80'
                          }`}
                        >
                          {req.applicantType === 'EMPLOYEE' ? 'Employee' : 'Student'}
                        </span>
                        {renderStatusBadge(req)}
                      </div>

                      <p className="text-xs text-slate-500">
                        {req.applicantMeta} ·{' '}
                        <span className="font-semibold text-slate-700">
                          {req.leaveType} Leave
                        </span>
                      </p>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#000000] tabular-nums">
                          <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                          <span>
                            {formatIsoDateReadable(req.fromDate)}
                            {req.toDate !== req.fromDate
                              ? ` → ${formatIsoDateReadable(req.toDate)}`
                              : ''}
                          </span>
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-[#0023BC] tabular-nums">
                          {req.daysCount} {req.daysCount === 1 ? 'day' : 'days'}
                        </span>
                      </div>

                      <p className="pt-1 text-sm text-slate-700">{req.reason}</p>

                      {(req.reviewNote || req.reviewedAt) && req.status !== 'Pending' && (
                        <div className="pt-1.5 text-xs text-slate-500 space-y-0.5">
                          {req.reviewNote && (
                            <p>
                              <span className="font-semibold text-[#000000]">
                                Admin note:
                              </span>{' '}
                              {req.reviewNote}
                            </p>
                          )}
                          {(req.reviewedBy || req.reviewedAt) && (
                            <p className="text-[11px] text-slate-400">
                              {req.reviewedBy ? `Reviewed by ${req.reviewedBy}` : 'Reviewed'}
                              {req.reviewedAt
                                ? ` · ${formatIsoDateReadable(req.reviewedAt)}`
                                : ''}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Admin Action Controls: Approve / Reject for Students, Paid / Unpaid / Reject for Employees */}
                    {isAdmin && !isReviewingThis && (
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {req.status === 'Pending' ? (
                          req.applicantType === 'STUDENT' ? (
                            <>
                              <button
                                type="button"
                                onClick={() => openDecisionPanel(req, 'APPROVED')}
                                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-3 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap"
                              >
                                <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                                <span>Approve</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openDecisionPanel(req, 'REJECTED')}
                                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 whitespace-nowrap"
                              >
                                <X className="h-3.5 w-3.5" />
                                <span>Reject</span>
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => openDecisionPanel(req, 'PAID')}
                                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-3 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap"
                              >
                                <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                                <span>Paid</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openDecisionPanel(req, 'UNPAID')}
                                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0023BC] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#001B91] whitespace-nowrap"
                              >
                                <Wallet className="h-3.5 w-3.5" />
                                <span>Unpaid</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openDecisionPanel(req, 'REJECTED')}
                                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 whitespace-nowrap"
                              >
                                <X className="h-3.5 w-3.5" />
                                <span>Reject</span>
                              </button>
                            </>
                          )
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              openDecisionPanel(req, getCurrentDecision(req))
                            }
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-semibold text-[#000000] transition-colors hover:bg-[#F4F6FC] whitespace-nowrap"
                          >
                            <RefreshCw className="h-3 w-3 text-[#0023BC]" />
                            <span>Change Decision</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Inline Decision & Optional Note Bar */}
                  {isReviewingThis && reviewingState && (
                    <div className="mt-4 rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-4 space-y-3">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div className="inline-flex flex-wrap items-center gap-1.5">
                          <span className="mr-1 text-xs font-semibold text-[#000000]">
                            Decision:
                          </span>
                          {req.applicantType === 'STUDENT' ? (
                            <button
                              type="button"
                              onClick={() =>
                                setReviewingState({ ...reviewingState, decision: 'APPROVED' })
                              }
                              className={`inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-xs transition-colors ${
                                reviewingState.decision === 'APPROVED'
                                  ? 'bg-[#B8F00F] font-bold text-[#000000] ring-1 ring-[#000000]/20'
                                  : 'border border-[#D4D8E8] bg-white font-semibold text-slate-600 hover:text-[#000000]'
                              }`}
                            >
                              <Check className="h-3 w-3 stroke-[2.5]" />
                              <span>Approve</span>
                            </button>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  setReviewingState({ ...reviewingState, decision: 'PAID' })
                                }
                                className={`inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-xs transition-colors ${
                                  reviewingState.decision === 'PAID'
                                    ? 'bg-[#B8F00F] font-bold text-[#000000] ring-1 ring-[#000000]/20'
                                    : 'border border-[#D4D8E8] bg-white font-semibold text-slate-600 hover:text-[#000000]'
                                }`}
                              >
                                <Check className="h-3 w-3 stroke-[2.5]" />
                                <span>Paid</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setReviewingState({ ...reviewingState, decision: 'UNPAID' })
                                }
                                className={`inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-xs transition-colors ${
                                  reviewingState.decision === 'UNPAID'
                                    ? 'bg-[#0023BC] font-semibold text-white'
                                    : 'border border-[#D4D8E8] bg-white font-semibold text-slate-600 hover:text-[#000000]'
                                }`}
                              >
                                <Wallet className="h-3 w-3" />
                                <span>Unpaid</span>
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setReviewingState({
                                ...reviewingState,
                                decision: 'REJECTED',
                              })
                            }
                            className={`inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-xs transition-colors ${
                              reviewingState.decision === 'REJECTED'
                                ? 'bg-rose-600 font-semibold text-white'
                                : 'border border-[#D4D8E8] bg-white font-semibold text-slate-600 hover:text-rose-700'
                            }`}
                          >
                            <X className="h-3 w-3" />
                            <span>Reject</span>
                          </button>
                        </div>

                        <p className="text-[11px] font-medium text-slate-600">
                          {getDecisionQuotaHint(req, reviewingState.decision)}
                        </p>
                      </div>

                      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                        <input
                          type="text"
                          value={reviewingState.note}
                          onChange={(e) =>
                            setReviewingState({
                              ...reviewingState,
                              note: e.target.value,
                            })
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              confirmReview();
                            }
                          }}
                          placeholder={
                            reviewingState.decision === 'APPROVED'
                              ? 'Optional remark for approval (e.g. parent note verified)...'
                              : reviewingState.decision === 'PAID'
                              ? 'Optional remark for Paid approval (e.g. substitute assigned)...'
                              : reviewingState.decision === 'UNPAID'
                              ? 'Optional remark for Unpaid approval (e.g. quota exceeded)...'
                              : 'Optional reason for rejection...'
                          }
                          className="h-9 flex-1 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none"
                        />
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setReviewingState(null)}
                            className="inline-flex h-9 items-center rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-medium text-slate-600 hover:bg-slate-50"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={confirmReview}
                            className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs whitespace-nowrap transition-colors ${
                              reviewingState.decision === 'APPROVED' ||
                              reviewingState.decision === 'PAID'
                                ? 'bg-[#B8F00F] font-bold text-[#000000] hover:bg-[#A6DB09]'
                                : reviewingState.decision === 'UNPAID'
                                ? 'bg-[#0023BC] font-semibold text-white hover:bg-[#001B91]'
                                : 'bg-rose-600 font-semibold text-white hover:bg-rose-700'
                            }`}
                          >
                            <span>
                              {reviewingState.decision === 'APPROVED'
                                ? 'Confirm Approve'
                                : reviewingState.decision === 'PAID'
                                ? 'Confirm Paid'
                                : reviewingState.decision === 'UNPAID'
                                ? 'Confirm Unpaid'
                                : 'Confirm Reject'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Apply Leave Modal */}
      <ApplyLeaveModal open={applyOpen} onClose={() => setApplyOpen(false)} />
    </div>
  );
}
