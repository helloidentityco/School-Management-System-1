import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Building2,
  Bus,
  CalendarDays,
  CheckSquare,
  ClipboardCheck,
  CornerDownRight,
  CreditCard,
  FileSpreadsheet,
  FileText,
  GitBranch,
  GraduationCap,
  Lock,
  NotebookPen,
  Plus,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import { MOCK_TEACHER_SCHEDULE } from '../lib/mock-data';
import {
  ROLE_META,
  canViewFinancials,
  computeGradeFromPercentage,
  formatIsoDateReadable,
  formatNumber,
  formatPKR,
  formatShortDate,
  getChildBranches,
  getLeaveDisplayBadge,
  getTrialDaysRemaining,
  isMainSchool,
} from '../lib/types';
import { CampusLevelBadge, SubscriptionBadge } from '../components/ui/BrandMark';
import { AddStudentModal } from '../components/students/AddStudentModal';
import { AddDriverModal } from '../components/transport/AddDriverModal';
import { EmployeePfLedgerModal } from '../components/hr/EmployeePfLedgerModal';
import { MobileSelfAttendanceCard } from '../components/hr/MobileSelfAttendanceCard';

interface KpiCardProps {
  label: string;
  value: string;
  helper: string;
}

function KpiCard({ label, value, helper }: KpiCardProps) {
  return (
    <div className="identity-card rounded-2xl p-5 transition-colors hover:border-[#2F5BFF]/45 dark:hover:border-[#B4F73E]/35">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#889BC2]">
        {label}
      </p>
      <p className="mt-2 font-mono text-2xl font-bold tracking-tight text-[#060B23] dark:text-[#F8FAFC] tabular-nums">
        {value}
      </p>
      <p className="mt-1 text-xs text-[#64748B] dark:text-[#889BC2]">{helper}</p>
    </div>
  );
}

interface QuickShortcutProps {
  to: string;
  label: string;
  description: string;
  icon: typeof Users;
}

function QuickShortcut({ to, label, description, icon: Icon }: QuickShortcutProps) {
  return (
    <Link
      to={to}
      className="identity-card group flex items-start justify-between gap-3 rounded-xl p-3.5 transition-all duration-150 hover:border-[#2F5BFF]/55 hover:bg-[#EEF2FF]/70 dark:hover:border-[#B4F73E]/45 dark:hover:bg-[#0D1740]"
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#DCE4F2] bg-[#EEF2FF] text-[#2F5BFF] transition-colors group-hover:bg-[#2F5BFF] group-hover:text-white dark:border-[#4F75FF]/30 dark:bg-[#0C153A] dark:text-[#B4F73E] dark:group-hover:bg-[#B4F73E] dark:group-hover:text-[#04071A]">
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#060B23] group-hover:text-[#0B1E5B] dark:text-[#F8FAFC] dark:group-hover:text-[#B4F73E] transition-colors truncate">
            {label}
          </p>
          <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#889BC2] line-clamp-1">
            {description}
          </p>
        </div>
      </div>
      <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#2F5BFF] dark:text-[#6F82A8] dark:group-hover:text-[#B4F73E]" />
    </Link>
  );
}

export function DashboardOverviewPage() {
  const { activeRole, hasPermission, isDriverSession } = useTenant();

  if (activeRole === 'SUPER_ADMIN' || hasPermission('overview')) {
    return <SuperAdminOverview />;
  }
  if (activeRole === 'SCHOOL_ADMIN' || activeRole === 'SCHOOL_ASSOCIATE_ADMIN') {
    return <SchoolAdminOverview />;
  }
  if (isDriverSession) return <DriverOverview />;
  if (activeRole === 'TEACHER') return <TeacherOverview />;
  return <StudentParentOverview />;
}

/* ============================================================================
 * 2b. DRIVER OVERVIEW (STRICT NON-ACADEMIC + GPS-EXEMPT)
 * ========================================================================== */
function DriverOverview() {
  const {
    currentUser,
    currentStaffMember,
    activeDisplayRoleLabel,
    activeSchool,
    activeDrivers,
    activeCalendarEvents,
  } = useTenant();
  const activeIsMain = isMainSchool(activeSchool);
  const driverDisplayName = currentStaffMember?.name ?? currentUser?.name ?? 'Driver';
  const driverSubtitle = currentStaffMember
    ? [currentStaffMember.roleTitle, currentStaffMember.department, activeSchool.name]
        .filter(Boolean)
        .join(' · ')
    : `${activeDisplayRoleLabel} · ${activeSchool.name}`;
  const leaveTotalDays = currentStaffMember
    ? currentStaffMember.leaveBalance.casual +
      currentStaffMember.leaveBalance.sick +
      currentStaffMember.leaveBalance.annual
    : 0;
  const upcomingCalendar = [...activeCalendarEvents].sort((a, b) =>
    a.startDate.localeCompare(b.startDate)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold text-[#0023BC]">
              {activeDisplayRoleLabel} Workspace
            </p>
            <CampusLevelBadge isMain={activeIsMain} />
            <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800 ring-1 ring-inset ring-emerald-200 whitespace-nowrap">
              Driver · GPS Exempt
            </span>
          </div>
          <h1 className="mt-1.5 font-display text-xl font-bold tracking-tight text-[#000000] break-words sm:text-2xl">
            Welcome, {driverDisplayName}
          </h1>
          <p className="mt-1 text-sm text-slate-600 break-words">{driverSubtitle}</p>
        </div>

        <Link
          to="/dashboard/transport"
          className="inline-flex min-h-[40px] items-center gap-1.5 self-start rounded-lg bg-[#0023BC] px-3.5 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#001B91] sm:min-h-[36px] sm:self-auto"
        >
          <Bus className="h-3.5 w-3.5 shrink-0" />
          <span>Transport &amp; Drivers</span>
        </Link>
      </div>

      {/* GPS-Exempt Self-Attendance Card */}
      <MobileSelfAttendanceCard />

      {/* Driver Operational KPI Strip (Zero Teacher / Academic KPIs) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          label="Campus Fleet"
          value={formatNumber(activeDrivers.length)}
          helper={`Active transport records at ${activeSchool.name}`}
        />
        <KpiCard
          label="Attendance Policy"
          value="GPS Exempt"
          helper="Check in & out without campus geofence lock"
        />
        <KpiCard
          label="My HR Leave Balance"
          value={`${formatNumber(leaveTotalDays)} Days`}
          helper="Casual, sick & annual quota remaining"
        />
      </div>

      {/* Quick Operational Links + Calendar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-[#D4D8E8] bg-white p-5">
          <h2 className="font-display text-sm font-semibold text-[#000000]">
            Driver Operations
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Scoped strictly to transport, attendance, leave requests, and campus schedule.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <QuickShortcut
              to="/dashboard/transport"
              label="Transport & Drivers"
              description="View campus vans, routes, and pick & drop directory"
              icon={Bus}
            />
            <QuickShortcut
              to="/dashboard/attendance/employees"
              label="Employee Attendance"
              description="Mark GPS-exempt check-in/out and review history"
              icon={UserCheck}
            />
            <QuickShortcut
              to="/dashboard/leaves"
              label="Leave Requests"
              description="Submit casual, sick, or annual leave applications"
              icon={CheckSquare}
            />
            <QuickShortcut
              to="/dashboard/calendar"
              label="Yearly Calendar"
              description="Check holidays, term dates, and campus schedules"
              icon={CalendarDays}
            />
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#D4D8E8] bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-[#000000]">
              Upcoming Calendar Dates
            </h2>
            <Link
              to="/dashboard/calendar"
              className="text-xs font-semibold text-[#0023BC] hover:underline"
            >
              Full Year
            </Link>
          </div>
          <ul className="mt-3 divide-y divide-slate-100 text-xs">
            {upcomingCalendar.length === 0 ? (
              <li className="py-3 text-slate-500">No upcoming events for this campus.</li>
            ) : (
              upcomingCalendar.slice(0, 4).map((ev) => (
                <li key={ev.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="font-medium text-[#000000] truncate">{ev.title}</span>
                  <span className="font-mono text-[11px] text-slate-500 whitespace-nowrap tabular-nums">
                    {formatIsoDateReadable(ev.startDate)}
                  </span>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 1. SUPER ADMIN OVERVIEW (COMPLETE A-TO-Z PLATFORM + CAMPUS ACCESS)
 * ========================================================================== */
function SuperAdminOverview() {
  const {
    schools,
    mainSchools,
    activeSchool,
    activeStudents,
    activeStaffMembers,
    activeLeaveRequests,
    activeFeeSlips,
    setActiveSchoolId,
  } = useTenant();

  const totalBranches = schools.filter((s) => s.parentSchoolId !== null).length;
  const activePaidSubscriptions = mainSchools.filter(
    (s) => s.isActive && s.subscriptionStatus === 'active'
  ).length;
  const activeTrials = mainSchools.filter(
    (s) => s.isActive && s.subscriptionStatus === 'trial'
  ).length;
  const suspendedCampuses = schools.filter((s) => !s.isActive).length;
  const pendingLeavesCount = activeLeaveRequests.filter((r) => r.status === 'Pending').length;
  const unpaidFeeSlipsCount = activeFeeSlips.filter((f) => f.status !== 'PAID').length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold text-[#0023BC]">Super Admin Workspace</p>
            <span className="inline-flex items-center rounded-md bg-[#B8F00F] px-2 py-0.5 text-[11px] font-bold text-[#000000]">
              Full A-to-Z Access
            </span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#000000]">
            Multi-Tenant Platform &amp; Campus Command Center
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Complete platform governance plus unrestricted campus access across Students, Attendance,
            Marks, Homework, Lesson Plans, Fee Vouchers, HR &amp; Leaves, and Transport.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/dashboard/schools"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-white px-3.5 text-xs font-semibold text-[#000000] transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            <Building2 className="h-3.5 w-3.5 text-slate-500" />
            <span>Manage Schools &amp; Branches</span>
          </Link>
          <Link
            to="/dashboard/billing"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-white px-3.5 text-xs font-semibold text-[#000000] transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            <CreditCard className="h-3.5 w-3.5 text-slate-500" />
            <span>Subscription Plans</span>
          </Link>
          <Link
            to="/register-school"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#001B91] whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Register Main School</span>
          </Link>
        </div>
      </div>

      {/* Platform SaaS KPI Strip (No student or teacher counts) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          label="Total Main Schools"
          value={formatNumber(mainSchools.length)}
          helper="Level 1 parent tenants"
        />
        <KpiCard
          label="Total Branch Campuses"
          value={formatNumber(totalBranches)}
          helper="Level 2 linked campuses"
        />
        <KpiCard
          label="Active Paid Subscriptions"
          value={formatNumber(activePaidSubscriptions)}
          helper="Converted paying Main Schools"
        />
        <KpiCard
          label="Active 7-Day Trials"
          value={formatNumber(activeTrials)}
          helper="Onboarding trial window"
        />
        <KpiCard
          label="Suspended Campuses"
          value={formatNumber(suspendedCampuses)}
          helper={`Out of ${formatNumber(schools.length)} total campuses`}
        />
      </div>

      {/* Multi-Tenant Hierarchy Table (Tenant metadata & billing only) */}
      <div className="rounded-xl border border-[#D4D8E8] bg-white overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-slate-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-[#000000]">
              Schools &amp; Branch Hierarchy Directory
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Main Schools appear at top level with their linked Branch Campuses nested below.
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {formatNumber(schools.length)} total campuses
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <th className="py-3 pl-6 pr-4">School / Campus</th>
                <th className="px-4 py-3">City &amp; Admin Contact</th>
                <th className="px-4 py-3">Subscription &amp; Trial</th>
                <th className="px-4 py-3">Access Status</th>
                <th className="py-3 pl-4 pr-6 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {mainSchools.map((mainSchool) => {
                const branches = getChildBranches(schools, mainSchool.id);
                const trialDays = getTrialDaysRemaining(mainSchool.trialEndsAt);
                const isSelected = activeSchool.id === mainSchool.id;

                return (
                  <Fragment key={mainSchool.id}>
                    <tr
                      className={`transition-colors hover:bg-slate-50/80 ${
                        isSelected ? 'bg-[#EEF2FF]/40' : ''
                      }`}
                    >
                      <td className="py-3.5 pl-6 pr-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#000000]">{mainSchool.name}</span>
                          <CampusLevelBadge isMain />
                        </div>
                        <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                          {mainSchool.code} · {branches.length}{' '}
                          {branches.length === 1 ? 'branch' : 'branches'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-xs font-medium text-[#000000]">{mainSchool.city}</p>
                        <p className="text-xs text-slate-500">
                          {mainSchool.adminName} · {mainSchool.adminEmail}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col items-start gap-1">
                          <SubscriptionBadge status={mainSchool.subscriptionStatus} />
                          <span className="text-[11px] text-slate-500">
                            {mainSchool.subscriptionStatus === 'trial'
                              ? `${trialDays}d left · ends ${formatShortDate(mainSchool.trialEndsAt)}`
                              : mainSchool.planName}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        {mainSchool.isActive ? (
                          <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200/80">
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-md bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-200/80">
                            Suspended
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 pl-4 pr-6 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveSchoolId(mainSchool.id)}
                            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                              isSelected
                                ? 'bg-[#B8F00F] text-[#000000]'
                                : 'border border-[#D4D8E8] bg-white text-[#0023BC] hover:bg-[#EEF2FF]'
                            }`}
                          >
                            <span>{isSelected ? 'Active Campus' : 'Select Campus'}</span>
                          </button>
                          <Link
                            to="/dashboard/schools"
                            className="inline-flex items-center gap-1 rounded-md border border-[#D4D8E8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#000000] transition-colors hover:border-[#A5B4FC] hover:text-[#0023BC] whitespace-nowrap"
                          >
                            <span>Manage Tenant</span>
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                        </div>
                      </td>
                    </tr>

                    {branches.map((branch) => {
                      const isSelectedBranch = activeSchool.id === branch.id;
                      return (
                        <tr
                          key={branch.id}
                          className={`transition-colors hover:bg-slate-50/80 ${
                            isSelectedBranch ? 'bg-[#EEF2FF]/40' : 'bg-slate-50/30'
                          }`}
                        >
                          <td className="py-3 pl-11 pr-4">
                            <div className="flex items-center gap-2">
                              <CornerDownRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                              <span className="font-medium text-slate-800">{branch.name}</span>
                              <CampusLevelBadge isMain={false} />
                            </div>
                            <p className="mt-0.5 pl-5 font-mono text-[11px] text-slate-400">
                              {branch.code} · parent: {mainSchool.code}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="text-xs font-medium text-slate-700">{branch.city}</p>
                            <p className="text-xs text-slate-500">
                              {branch.adminName} · {branch.adminEmail}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <SubscriptionBadge status={branch.subscriptionStatus} />
                          </td>
                          <td className="px-4 py-3">
                            {branch.isActive ? (
                              <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200/80">
                                Active
                              </span>
                            ) : (
                              <span className="inline-flex items-center rounded-md bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-200/80">
                                Suspended
                              </span>
                            )}
                          </td>
                          <td className="py-3 pl-4 pr-6 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setActiveSchoolId(branch.id)}
                                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                                  isSelectedBranch
                                    ? 'bg-[#B8F00F] text-[#000000]'
                                    : 'border border-[#D4D8E8] bg-white text-[#0023BC] hover:bg-[#EEF2FF]'
                                }`}
                              >
                                <span>{isSelectedBranch ? 'Active Campus' : 'Select Campus'}</span>
                              </button>
                              <Link
                                to="/dashboard/schools"
                                className="inline-flex items-center gap-1 rounded-md border border-[#D4D8E8] bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#A5B4FC] hover:text-[#0023BC] whitespace-nowrap"
                              >
                                <span>Manage</span>
                                <ArrowRight className="h-3 w-3" />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Active Campus Full-Access Workspace */}
      <div className="rounded-xl border border-[#D4D8E8] bg-white p-6">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-base font-bold text-[#000000]">
                Active Campus Modules — {activeSchool.name}
              </h2>
              <CampusLevelBadge isMain={isMainSchool(activeSchool)} />
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Switch campuses anytime using the top campus switcher or the directory above to manage
              every operational module directly.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums">
            <span className="rounded-md bg-[#F4F6FC] px-2.5 py-1 font-semibold text-[#000000] border border-[#D4D8E8]">
              {formatNumber(activeStudents.length)} Students
            </span>
            <span className="rounded-md bg-[#F4F6FC] px-2.5 py-1 font-semibold text-[#000000] border border-[#D4D8E8]">
              {formatNumber(activeStaffMembers.length)} Staff
            </span>
            <span className="rounded-md bg-[#B8F00F] px-2.5 py-1 font-bold text-[#000000]">
              {formatNumber(pendingLeavesCount)} Pending Leaves
            </span>
            <span className="rounded-md bg-[#EEF2FF] px-2.5 py-1 font-semibold text-[#0023BC] border border-[#C7D2FE]">
              {formatNumber(unpaidFeeSlipsCount)} Due Vouchers
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <QuickShortcut
            to="/dashboard/students"
            label="Students Directory"
            description="Enroll students, inspect credentials, and manage classes"
            icon={GraduationCap}
          />
          <QuickShortcut
            to="/dashboard/attendance/students"
            label="Student Attendance"
            description="Mark daily attendance and manage teacher class assignments"
            icon={ClipboardCheck}
          />
          <QuickShortcut
            to="/dashboard/fee-slips"
            label="Fee Vouchers & Challans"
            description="Generate PKR fee vouchers, mark paid, print, and download PDF"
            icon={FileText}
          />
          <QuickShortcut
            to="/dashboard/hr"
            label="HR & Staff Directory"
            description="Add staff, assign teacher classes, and inspect profiles"
            icon={Users}
          />
          <QuickShortcut
            to="/dashboard/attendance/employees"
            label="Employee Attendance"
            description="Log daily campus faculty & staff attendance registers"
            icon={UserCheck}
          />
          <QuickShortcut
            to="/dashboard/leaves"
            label="Leave Approvals"
            description="Review staff & student leaves with Paid, Unpaid, or Reject"
            icon={CheckSquare}
          />
          <QuickShortcut
            to="/dashboard/marks"
            label="Marks & Report Cards"
            description="Enter exam marks, publish results, and inspect grades"
            icon={FileSpreadsheet}
          />
          <QuickShortcut
            to="/dashboard/homework"
            label="Homework & PDFs"
            description="Publish daily homework assignments and inspect PDF uploads"
            icon={NotebookPen}
          />
          <QuickShortcut
            to="/dashboard/lesson-plans"
            label="Lesson Plans"
            description="Create, approve, and review weekly teaching outlines"
            icon={BookOpen}
          />
          <QuickShortcut
            to="/dashboard/calendar"
            label="Yearly Calendar"
            description="Manage campus holidays, exams, PTMs, and milestones"
            icon={CalendarDays}
          />
          <QuickShortcut
            to="/dashboard/transport"
            label="Transport & Drivers"
            description="Manage school vans, outsourced routes, and driver contacts"
            icon={Bus}
          />
          <QuickShortcut
            to="/dashboard/schools"
            label="Schools, Branches & Billing"
            description="Provision campuses, toggle status, and manage subscriptions"
            icon={Building2}
          />
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. SCHOOL / BRANCH ADMIN OVERVIEW
 * ========================================================================== */
function SchoolAdminOverview() {
  const {
    activeRole,
    activeDisplayRoleLabel,
    activeSchool,
    parentSchool,
    activeBranches,
    activeStaffMembers,
    activeLeaveRequests,
    activeDrivers,
    canActiveSchoolCreateBranch,
    setActiveSchoolId,
    hasCampusPermission,
  } = useTenant();

  const [addStudentOpen, setAddStudentOpen] = useState(false);
  const [addDriverOpen, setAddDriverOpen] = useState(false);

  const isPrincipal = canViewFinancials(activeRole);
  const isCampusAssociate = activeRole === 'SCHOOL_ASSOCIATE_ADMIN';
  const canStudents = isPrincipal || hasCampusPermission('students');
  const canClasses = isPrincipal || hasCampusPermission('classes');
  const canHr = isPrincipal || hasCampusPermission('hr');
  const canAttendance = isPrincipal || hasCampusPermission('attendance');
  const canLeaves = isPrincipal || hasCampusPermission('leaves');
  const canTransport = isPrincipal || hasCampusPermission('transport');
  const canFees = isPrincipal || hasCampusPermission('fees');
  const canPayroll = isPrincipal || hasCampusPermission('payroll');
  const canAcademics = isPrincipal || hasCampusPermission('academics');
  const canCalendar = isPrincipal || hasCampusPermission('calendar');
  const activeIsMain = isMainSchool(activeSchool);
  const trialDaysLeft = getTrialDaysRemaining(activeSchool.trialEndsAt);
  const pendingLeavesCount = activeLeaveRequests.filter((l) => l.status === 'Pending').length;
  const teachingStaffCount = activeStaffMembers.filter((s) => s.roleTitle === 'Teacher').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold text-[#0023BC]">
              {!isPrincipal
                ? `${activeDisplayRoleLabel} Workspace`
                : activeIsMain
                ? 'Principal / School Admin Workspace'
                : 'Branch Principal / Admin Workspace'}
            </p>
            <CampusLevelBadge isMain={activeIsMain} />
            {isPrincipal && <SubscriptionBadge status={activeSchool.subscriptionStatus} />}
          </div>
          <h1
            title={activeSchool.name}
            className="mt-1.5 min-w-0 truncate font-display text-xl sm:text-2xl font-bold tracking-tight text-[#000000]"
          >
            {activeSchool.name}
          </h1>
          <p className="mt-1 break-words text-xs text-slate-500">
            <span className="font-mono text-slate-600">{activeSchool.code}</span> · {activeSchool.city} ·
            Principal: {activeSchool.adminName} ({activeSchool.adminEmail})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 sm:shrink-0">
          {canTransport && (
            <button
              type="button"
              onClick={() => setAddDriverOpen(true)}
              className="inline-flex min-h-[40px] sm:min-h-[36px] items-center gap-1.5 rounded-lg bg-[#B8F00F] px-3.5 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap"
            >
              <Bus className="h-3.5 w-3.5 shrink-0" />
              <span>+ Add Driver</span>
            </button>
          )}
          {canStudents && (
            <button
              type="button"
              onClick={() => setAddStudentOpen(true)}
              className="inline-flex min-h-[40px] sm:min-h-[36px] items-center gap-1.5 rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] px-3.5 text-xs font-semibold text-[#0023BC] transition-colors hover:bg-[#e1eff9] whitespace-nowrap"
            >
              <UserPlus className="h-3.5 w-3.5 shrink-0" />
              <span>Enroll Student</span>
            </button>
          )}
          {isPrincipal &&
            (canActiveSchoolCreateBranch ? (
              <Link
                to="/dashboard/schools"
                className="inline-flex min-h-[40px] sm:min-h-[36px] items-center gap-1.5 rounded-lg bg-[#0023BC] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#001B91] whitespace-nowrap"
              >
                <GitBranch className="h-3.5 w-3.5 shrink-0" />
                <span>Manage Branches ({activeBranches.length})</span>
              </Link>
            ) : (
              parentSchool && (
                <button
                  type="button"
                  onClick={() => setActiveSchoolId(parentSchool.id)}
                  className="inline-flex min-h-[40px] sm:min-h-[36px] items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-white px-3.5 text-xs font-semibold text-[#000000] transition-colors hover:bg-slate-50 whitespace-nowrap"
                >
                  <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  <span className="truncate max-w-[200px]">Switch to {parentSchool.name}</span>
                </button>
              )
            ))}
        </div>
      </div>

      {/* Mobile GPS Self-Attendance for linked SCHOOL_ASSOCIATE_ADMIN employees (Drivers exempt) */}
      {isCampusAssociate && <MobileSelfAttendanceCard />}

      {/* Campus KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {canStudents && (
          <KpiCard
            label="Enrolled Students"
            value={formatNumber(activeSchool.stats.studentsCount)}
            helper={
              activeSchool.stats.studentsCount === 0
                ? 'New tenant · click Enroll Student to add learners'
                : `Across ${formatNumber(activeSchool.stats.classesCount)} active classes`
            }
          />
        )}
        {canHr && (
          <KpiCard
            label="HR & Faculty Staff"
            value={formatNumber(activeStaffMembers.length)}
            helper={
              activeStaffMembers.length === 0
                ? '0 employees added yet · add staff in HR Directory'
                : `${formatNumber(teachingStaffCount)} teachers · ${formatNumber(pendingLeavesCount)} pending leaves`
            }
          />
        )}
        {canClasses && (
          <KpiCard
            label="Classes & Sections"
            value={formatNumber(activeSchool.stats.classesCount)}
            helper={activeIsMain ? 'Main campus academic rooms' : 'Branch campus sections'}
          />
        )}
        {isPrincipal ? (
          <KpiCard
            label="Subscription Status"
            value={
              activeSchool.subscriptionStatus === 'trial'
                ? `${trialDaysLeft} Days Left`
                : activeSchool.subscriptionStatus === 'active'
                ? 'Active'
                : 'Expired'
            }
            helper={
              activeSchool.subscriptionStatus === 'trial'
                ? `Trial ends ${formatShortDate(activeSchool.trialEndsAt)}`
                : activeSchool.planName
            }
          />
        ) : (
          canTransport && (
            <KpiCard
              label="Transport & Drivers"
              value={formatNumber(activeDrivers.length)}
              helper="Active campus pick & drop vehicles"
            />
          )
        )}
      </div>

      {/* Strict 2-Level Hierarchy Status Card (Principal / Owner Only) */}
      {isPrincipal && (
      <div className="rounded-xl border border-[#D4D8E8] bg-white p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2">
              {canActiveSchoolCreateBranch ? (
                <GitBranch className="h-4 w-4 text-[#0023BC]" />
              ) : (
                <Lock className="h-4 w-4 text-slate-500" />
              )}
              <h2 className="font-display text-sm font-semibold text-[#000000]">
                {canActiveSchoolCreateBranch
                  ? 'Level 1 Main School · Branch Creation Enabled'
                  : `Level 2 Branch Campus · Linked to ${parentSchool?.name ?? 'Main School'}`}
              </h2>
            </div>

            {canActiveSchoolCreateBranch ? (
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Because <span className="font-semibold text-[#000000]">{activeSchool.name}</span> has{' '}
                <code className="font-mono text-[11px] text-[#001B91]">parentSchoolId: null</code>, you have access to the{' '}
                <span className="font-semibold text-[#000000]">Branches</span> sidebar module and can provision Level 2 branch campuses.
              </p>
            ) : (
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Under the strict 2-level hierarchy rule, Branch campuses (
                <code className="font-mono text-[11px] text-slate-700">
                  parentSchoolId: {activeSchool.parentSchoolId}
                </code>
                ) cannot create sub-branches. The <span className="font-semibold text-[#000000]">Branches</span>{' '}
                navigation item is automatically hidden from the sidebar while operating in this campus.
              </p>
            )}
          </div>

          {canActiveSchoolCreateBranch && (
            <Link
              to="/dashboard/schools"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0023BC] hover:text-[#001B91] whitespace-nowrap shrink-0"
            >
              <span>Open Branches module</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        {/* If Main School, show child branches right here for instant navigation */}
        {canActiveSchoolCreateBranch && (
          <div className="mt-5 border-t border-slate-100 pt-4">
            {activeBranches.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {activeBranches.map((branch) => (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => setActiveSchoolId(branch.id)}
                    className="group flex items-center justify-between gap-3 rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] px-4 py-3 text-left transition-colors hover:border-[#A5B4FC] hover:bg-white"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-[#000000] group-hover:text-[#0023BC]">
                          {branch.name}
                        </span>
                        <CampusLevelBadge isMain={false} />
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                        {formatNumber(branch.stats.studentsCount)} students ·{' '}
                        {formatNumber(branch.stats.staffCount)} staff
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-[#0023BC]" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-500">
                <span>No Branch Campuses created under {activeSchool.name} yet.</span>
                <Link
                  to="/dashboard/schools"
                  className="font-semibold text-[#0023BC] hover:underline"
                >
                  Add Your First Branch Campus →
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
      )}

      {/* 2-Column Campus Operations & Shortcuts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Leave Approvals Snapshot (or Personal Self-Service card for associates without leaves admin permission) */}
        <div className="lg:col-span-7 rounded-xl border border-[#D4D8E8] bg-white overflow-hidden">
          {canLeaves ? (
            <>
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h2 className="font-display text-sm font-semibold text-[#000000]">
                    Recent Leave Requests Queue
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Faculty & student requests scoped to {activeSchool.name}
                  </p>
                </div>
                <Link
                  to="/dashboard/leaves"
                  className="text-xs font-semibold text-[#0023BC] hover:text-[#001B91] whitespace-nowrap"
                >
                  View all
                </Link>
              </div>

              <div className="divide-y divide-slate-100">
                {activeLeaveRequests.length === 0 ? (
                  <div className="px-5 py-8 text-center text-xs text-slate-500">
                    No leave requests submitted for {activeSchool.name} yet.
                  </div>
                ) : (
                  activeLeaveRequests.slice(0, 5).map((item) => {
                    const badgeLabel = getLeaveDisplayBadge(item);
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-[#000000] truncate">{item.applicantName}</p>
                          <p className="text-xs text-slate-500">
                            {item.applicantMeta} · {item.leaveType} ·{' '}
                            {formatIsoDateReadable(item.fromDate)} ({item.daysCount}d)
                          </p>
                        </div>
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs whitespace-nowrap shrink-0 ${
                            badgeLabel === 'Paid Approved' || badgeLabel === 'Approved'
                              ? 'bg-[#B8F00F] font-bold text-[#000000]'
                              : badgeLabel === 'Unpaid Approved'
                              ? 'bg-[#EEF2FF] font-semibold text-[#0023BC] ring-1 ring-inset ring-[#0023BC]/25'
                              : badgeLabel === 'Pending'
                              ? 'bg-amber-50 font-semibold text-amber-800 ring-1 ring-inset ring-amber-200/80'
                              : 'bg-rose-50 font-semibold text-rose-700 ring-1 ring-inset ring-rose-200/80'
                          }`}
                        >
                          {badgeLabel}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          ) : (
            <div className="p-5">
              <h2 className="font-display text-sm font-semibold text-[#000000]">
                Personal Self-Service Access
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Your campus account is linked to HR &amp; Payroll. Use the shortcuts below to mark
                your own GPS-geofenced attendance or submit a personal leave request anytime.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <QuickShortcut
                  to="/dashboard/attendance/employees"
                  label="My Self-Attendance"
                  description="GPS-geofenced check-in & check-out"
                  icon={UserCheck}
                />
                <QuickShortcut
                  to="/dashboard/leaves"
                  label="My Personal Leaves"
                  description="Apply for leave & view your history"
                  icon={CheckSquare}
                />
              </div>
            </div>
          )}
        </div>

        {/* Right: Quick Action Shortcuts */}
        <div className="lg:col-span-5 rounded-xl border border-[#D4D8E8] bg-white p-5">
          <h2 className="font-display text-sm font-semibold text-[#000000]">
            Campus Quick Actions
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Jump into your authorized campus modules
          </p>

          <div className="mt-4 space-y-2.5">
            {canStudents && (
              <QuickShortcut
                to="/dashboard/students"
                label="Students Directory & Enrollment"
                description="Search enrolled students or add new admissions"
                icon={GraduationCap}
              />
            )}
            {canHr && (
              <QuickShortcut
                to="/dashboard/hr"
                label="HR & Staff Directory"
                description="Manage faculty profiles, contracts & departments"
                icon={Users}
              />
            )}
            {canAttendance && (
              <>
                <QuickShortcut
                  to="/dashboard/attendance/employees"
                  label="Employee Attendance"
                  description="Daily staff check-in sheets & monthly logs"
                  icon={UserCheck}
                />
                <QuickShortcut
                  to="/dashboard/attendance/students"
                  label="Student Attendance"
                  description="Monitor daily roll calls across sections"
                  icon={ClipboardCheck}
                />
              </>
            )}
            {canLeaves && (
              <QuickShortcut
                to="/dashboard/leaves"
                label="Leave Approvals"
                description="Approve staff and student leave applications"
                icon={CheckSquare}
              />
            )}
            {canTransport && (
              <QuickShortcut
                to="/dashboard/transport"
                label="Transport & Drivers"
                description={`${formatNumber(activeDrivers.length)} registered drivers · School & Outsource vans`}
                icon={Bus}
              />
            )}
            {canAcademics && isCampusAssociate && (
              <QuickShortcut
                to="/dashboard/homework"
                label="Academics & Homework"
                description="Manage homework, lesson plans & exam marks"
                icon={ClipboardCheck}
              />
            )}
            {canCalendar && isCampusAssociate && (
              <QuickShortcut
                to="/dashboard/calendar"
                label="Academic Calendar"
                description="Events, holidays & campus notices"
                icon={ClipboardCheck}
              />
            )}
            {canFees && isCampusAssociate && (
              <QuickShortcut
                to="/dashboard/fees"
                label="Fee Vouchers"
                description="Generate & track student fee slips"
                icon={CreditCard}
              />
            )}
            {canPayroll && isCampusAssociate && (
              <QuickShortcut
                to="/dashboard/payroll"
                label="Payroll & Salaries"
                description="Manage staff salaries & printable payslips"
                icon={CreditCard}
              />
            )}
            {isPrincipal && (
              <QuickShortcut
                to="/dashboard/billing"
                label="Subscription & Trial Plan"
                description="View trial expiry and plan upgrade options"
                icon={CreditCard}
              />
            )}
          </div>
        </div>
      </div>

      {canStudents && (
        <AddStudentModal open={addStudentOpen} onClose={() => setAddStudentOpen(false)} />
      )}
      {canTransport && (
        <AddDriverModal open={addDriverOpen} onClose={() => setAddDriverOpen(false)} />
      )}
    </div>
  );
}

/* ============================================================================
 * 3. TEACHER OVERVIEW
 * ========================================================================== */
function TeacherOverview() {
  const {
    currentUser,
    currentStaffMember,
    myOwnPfLedger,
    activeDisplayRoleLabel,
    activeSchool,
    activeCalendarEvents,
    activeHomeworkItems,
    activeLessonPlans,
  } = useTenant();
  const [pfHistoryOpen, setPfHistoryOpen] = useState(false);
  const activeIsMain = isMainSchool(activeSchool);
  const teacherMeta = ROLE_META.TEACHER;
  const teacherDisplayName =
    currentStaffMember?.name ?? currentUser?.name ?? teacherMeta.personaName;
  const teacherDepartment = currentStaffMember
    ? [currentStaffMember.roleTitle, currentStaffMember.department].filter(Boolean).join(' · ')
    : activeDisplayRoleLabel;
  const leaveTotalDays = currentStaffMember
    ? currentStaffMember.leaveBalance.casual +
      currentStaffMember.leaveBalance.sick +
      currentStaffMember.leaveBalance.annual
    : 8;

  const totalAssignedStudents = MOCK_TEACHER_SCHEDULE.reduce(
    (sum, slot) => sum + slot.studentsCount,
    0
  );
  const pendingAttendanceCount = MOCK_TEACHER_SCHEDULE.filter((s) => !s.attendanceMarked).length;
  const upcomingCalendar = [...activeCalendarEvents].sort((a, b) =>
    a.startDate.localeCompare(b.startDate)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold text-[#0023BC]">
              {activeDisplayRoleLabel} Workspace
            </p>
            <CampusLevelBadge isMain={activeIsMain} />
          </div>
          <h1 className="mt-1.5 font-display text-xl font-bold tracking-tight text-[#000000] break-words sm:text-2xl">
            Good morning, {teacherDisplayName}
          </h1>
          <p className="mt-1 text-sm text-slate-600 break-words">
            {teacherDepartment} · {activeSchool.name} ({activeSchool.city})
          </p>
        </div>

        <Link
          to="/dashboard/attendance/students"
          className="inline-flex min-h-[40px] items-center gap-1.5 self-start rounded-lg bg-[#0023BC] px-3.5 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#001B91] sm:min-h-[36px] sm:self-auto"
        >
          <ClipboardCheck className="h-3.5 w-3.5 shrink-0" />
          <span>Mark Student Attendance</span>
        </Link>
      </div>

      {/* Mobile GPS Self-Attendance (Teachers & Staff ONLY; Drivers exempt) */}
      <MobileSelfAttendanceCard />

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Today's Scheduled Classes"
          value={formatNumber(MOCK_TEACHER_SCHEDULE.length)}
          helper={`${pendingAttendanceCount} classes awaiting attendance`}
        />
        <KpiCard
          label="Assigned Students"
          value={formatNumber(totalAssignedStudents)}
          helper="Across 4 mathematics sections"
        />
        <KpiCard
          label="Homework & Lesson Plans"
          value={formatNumber(activeHomeworkItems.length + activeLessonPlans.length)}
          helper={`${formatNumber(activeHomeworkItems.length)} homework · ${formatNumber(activeLessonPlans.length)} lesson plans`}
        />
        <KpiCard
          label="My HR Leave Balance"
          value={`${formatNumber(leaveTotalDays)} Days`}
          helper="Casual, sick & annual quota remaining"
        />
      </div>

      {/* 2-Column Schedule + Shortcuts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-[#D4D8E8] bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-display text-sm font-semibold text-[#000000]">
                Today&apos;s Class Schedule
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Active timetable at {activeSchool.name}
              </p>
            </div>
            <Link
              to="/dashboard/lesson-plans"
              className="text-xs font-semibold text-[#0023BC] hover:text-[#001B91]"
            >
              Lesson Plans
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {MOCK_TEACHER_SCHEDULE.map((slot) => (
              <div
                key={slot.id}
                className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
                      {slot.time}
                    </span>
                    <span className="font-semibold text-sm text-[#000000]">{slot.subject}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                    {slot.gradeSection} · {slot.room} · {formatNumber(slot.studentsCount)} students
                  </p>
                </div>

                {slot.attendanceMarked ? (
                  <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200/80 whitespace-nowrap self-start sm:self-auto">
                    Attendance Marked
                  </span>
                ) : (
                  <Link
                    to="/dashboard/attendance/students"
                    className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-100 whitespace-nowrap self-start sm:self-auto"
                  >
                    <span>Pending Roll Call</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
            <h2 className="font-display text-sm font-semibold text-[#000000]">
              Faculty Shortcuts
            </h2>
            <div className="mt-3.5 space-y-2.5">
              <QuickShortcut
                to="/dashboard/marks"
                label="Marks Uploading"
                description="Enter quiz and exam scores per section"
                icon={FileSpreadsheet}
              />
              <QuickShortcut
                to="/dashboard/homework"
                label="Homework Uploading"
                description="Assign daily worksheets with due dates"
                icon={NotebookPen}
              />
              <QuickShortcut
                to="/dashboard/lesson-plans"
                label="Lesson Plans"
                description="Update weekly syllabus pacing notes"
                icon={BookOpen}
              />
              <QuickShortcut
                to="/dashboard/leaves"
                label="My HR Leaves"
                description="Submit casual or medical leave requests"
                icon={CheckSquare}
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-[#000000]">
                Upcoming Calendar Dates
              </h2>
              <Link
                to="/dashboard/calendar"
                className="text-xs font-semibold text-[#0023BC] hover:underline"
              >
                Full Year
              </Link>
            </div>
            <ul className="mt-3 divide-y divide-slate-100 text-xs">
              {upcomingCalendar.length === 0 ? (
                <li className="py-3 text-slate-500">No upcoming events for this campus.</li>
              ) : (
                upcomingCalendar.slice(0, 3).map((ev) => (
                  <li key={ev.id} className="flex items-center justify-between gap-3 py-2.5">
                    <span className="font-medium text-[#000000] truncate">{ev.title}</span>
                    <span className="font-mono text-[11px] text-slate-500 whitespace-nowrap tabular-nums">
                      {formatIsoDateReadable(ev.startDate)}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </div>

          {/* Self-Service Read-Only: My Provident Fund (PF) */}
          {currentStaffMember && myOwnPfLedger && (
            <div className="rounded-xl border border-[#C7D2FE] bg-[#F4F6FC] p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0023BC] text-[#B8F00F]">
                    <Wallet className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="font-display text-sm font-bold text-[#000000]">
                      My Provident Fund (PF)
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Read-only balance for {currentStaffMember.name}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded bg-[#000000] px-1.5 py-0.5 text-[10px] font-bold text-white whitespace-nowrap">
                  <Lock className="h-2.5 w-2.5 text-[#B8F00F]" />
                  <span>Private</span>
                </span>
              </div>

              <div className="mt-3.5 rounded-lg border border-[#C7D2FE] bg-white px-3.5 py-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#0023BC]">
                  Total Accumulated PF
                </p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-[#000000] tabular-nums">
                  {formatPKR(myOwnPfLedger.totalAccumulatedPf)}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 tabular-nums">
                  <span>
                    Paid:{' '}
                    <strong className="font-mono text-emerald-700">
                      {formatPKR(myOwnPfLedger.paidMonthsPfTotal)}
                    </strong>
                  </span>
                  <span>
                    Pending:{' '}
                    <strong className="font-mono text-amber-800">
                      {formatPKR(myOwnPfLedger.pendingMonthsPfTotal)}
                    </strong>
                  </span>
                  <span>
                    {myOwnPfLedger.monthsCount} mo. with PF &gt; 0 ({myOwnPfLedger.totalSavedMonthsCount}{' '}
                    saved)
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPfHistoryOpen(true)}
                className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#0023BC] px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#001B91]"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>View My PF History</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Strictly Self-Service Read-Only PF Ledger Modal (no Exit/Edit/Settlement controls) */}
      {currentStaffMember && myOwnPfLedger && (
        <EmployeePfLedgerModal
          open={pfHistoryOpen}
          mode="LEDGER"
          selfServiceReadOnly
          employeeName={currentStaffMember.name}
          roleLabel={currentStaffMember.roleTitle}
          departmentOrSubtitle={currentStaffMember.department}
          phone={currentStaffMember.phone}
          joiningDate={currentStaffMember.joiningDate}
          ledger={myOwnPfLedger}
          onClose={() => setPfHistoryOpen(false)}
        />
      )}
    </div>
  );
}

/* ============================================================================
 * 4. INDIVIDUAL STUDENT PORTAL OVERVIEW (SINGLE-STUDENT LOCKED VIEW)
 * ========================================================================== */
function StudentParentOverview() {
  const {
    schools,
    currentStudent,
    staffMembers,
    homeworkItems,
    studentAttendance,
    examMarks,
    calendarEvents,
    toggleHomeworkComplete,
  } = useTenant();

  if (!currentStudent) {
    return (
      <div className="rounded-xl border border-[#D4D8E8] bg-white p-8 text-center">
        <h1 className="font-display text-lg font-bold text-[#000000]">
          Student Profile Not Found
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Your session is not linked to an active student record. Please contact your School Admin.
        </p>
      </div>
    );
  }

  const studentCampus = schools.find((s) => s.id === currentStudent.schoolId) ?? schools[0];
  const campusIsMain = isMainSchool(studentCampus);

  const logs = studentAttendance.filter((r) => r.studentId === currentStudent.id);
  const presentOrLate = logs.filter((r) => r.status === 'Present' || r.status === 'Late').length;
  const attendancePct =
    logs.length > 0 ? Math.round((presentOrLate / logs.length) * 1000) / 10 : 100;

  const studentHomework = homeworkItems
    .filter(
      (hw) =>
        hw.schoolId === currentStudent.schoolId &&
        hw.className === currentStudent.className &&
        hw.section === currentStudent.section
    )
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const pendingHw = studentHomework.filter(
    (hw) => !hw.completedStudentIds.includes(currentStudent.id)
  ).length;

  const publishedMarks = examMarks.filter(
    (m) => m.studentId === currentStudent.id && m.status === 'Published'
  );
  const obtainedSum = publishedMarks.reduce((s, m) => s + m.obtainedMarks, 0);
  const totalSum = publishedMarks.reduce((s, m) => s + m.totalMarks, 0);
  const avgPct = totalSum > 0 ? Math.round((obtainedSum / totalSum) * 1000) / 10 : null;
  const overallGrade =
    avgPct !== null ? `${computeGradeFromPercentage(avgPct)} (${avgPct.toFixed(0)}%)` : '—';

  const classTeacher =
    staffMembers.find(
      (stf) => stf.schoolId === currentStudent.schoolId && stf.roleTitle === 'Teacher'
    )?.name ?? studentCampus.adminName;

  const nextCampusEvent = calendarEvents
    .filter((ev) => ev.schoolId === currentStudent.schoolId)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold text-[#0023BC]">
              Personal Student Portal
            </p>
            <CampusLevelBadge isMain={campusIsMain} />
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#000000]">
            {currentStudent.name}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            {currentStudent.className} · {currentStudent.section} · Admission{' '}
            <span className="font-mono text-[#000000]">{currentStudent.admissionNo}</span> · Login{' '}
            <span className="font-mono text-[#0023BC]">{currentStudent.loginId}</span> ·{' '}
            {studentCampus.name} ({studentCampus.city})
          </p>
        </div>

        <Link
          to="/dashboard/leaves"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#001B91] whitespace-nowrap self-start sm:self-auto"
        >
          <CheckSquare className="h-3.5 w-3.5" />
          <span>Request Leave</span>
        </Link>
      </div>

      {/* Student Personal KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Term Attendance Rate"
          value={`${attendancePct.toFixed(1)}%`}
          helper={
            logs.length > 0
              ? `${formatNumber(logs.length)} recorded days · ${classTeacher}`
              : `Class Faculty: ${classTeacher}`
          }
        />
        <KpiCard
          label="Published Standing"
          value={overallGrade}
          helper={
            publishedMarks.length > 0
              ? `Across ${formatNumber(publishedMarks.length)} published subjects`
              : 'No published exam marks yet'
          }
        />
        <KpiCard
          label="Pending Homework"
          value={formatNumber(pendingHw)}
          helper={`${formatNumber(studentHomework.length)} total class assignments`}
        />
        <KpiCard
          label="Next Campus Milestone"
          value={nextCampusEvent ? formatIsoDateReadable(nextCampusEvent.startDate) : 'Scheduled'}
          helper={nextCampusEvent ? nextCampusEvent.title : 'Check Yearly Calendar'}
        />
      </div>

      {/* 2-Column Homework + Shortcuts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-[#D4D8E8] bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-display text-sm font-semibold text-[#000000]">
                Homework &amp; Assignment Tracker
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Tasks assigned to {currentStudent.className} · {currentStudent.section}
              </p>
            </div>
            <Link
              to="/dashboard/homework"
              className="text-xs font-semibold text-[#0023BC] hover:text-[#001B91] whitespace-nowrap"
            >
              Open Homework
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {studentHomework.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs text-slate-500">
                No homework assigned for {currentStudent.className} · {currentStudent.section} yet.
              </div>
            ) : (
              studentHomework.slice(0, 4).map((hw) => {
                const isDone = hw.completedStudentIds.includes(currentStudent.id);
                return (
                  <div
                    key={hw.id}
                    className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#000000] truncate">{hw.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {hw.subject} · Due {formatIsoDateReadable(hw.dueDate)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleHomeworkComplete(hw.id, currentStudent.id)}
                      className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium ring-1 ring-inset transition-colors whitespace-nowrap ${
                        isDone
                          ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/80 hover:bg-emerald-100'
                          : 'bg-amber-50 text-amber-700 ring-amber-200/80 hover:bg-amber-100'
                      }`}
                    >
                      {isDone ? 'Completed' : 'Pending'}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
            <h2 className="font-display text-sm font-semibold text-[#000000]">
              Student Portal Shortcuts
            </h2>
            <div className="mt-3.5 space-y-2.5">
              <QuickShortcut
                to="/dashboard/attendance/students"
                label="My Attendance Log"
                description="Review your daily attendance records & percentages"
                icon={ClipboardCheck}
              />
              <QuickShortcut
                to="/dashboard/marks"
                label="My Marks & Report Card"
                description="Inspect published subject scores and term grades"
                icon={GraduationCap}
              />
              <QuickShortcut
                to="/dashboard/leaves"
                label="My Leave Requests"
                description="Submit and track your absence leave applications"
                icon={CheckSquare}
              />
              <QuickShortcut
                to="/dashboard/calendar"
                label="Yearly Calendar"
                description={`View exams, holidays & events at ${studentCampus.name}`}
                icon={CalendarDays}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
