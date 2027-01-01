export type UserRole =
  | 'SUPER_ADMIN'
  | 'ASSOCIATE_ADMIN'
  | 'SCHOOL_ADMIN'
  | 'SCHOOL_ASSOCIATE_ADMIN'
  | 'TEACHER'
  | 'STUDENT_PARENT';

/** Detects legacy persisted role literals from older builds for safe migration into SCHOOL_ASSOCIATE_ADMIN. */
export function isLegacyStaffAdminRole(role: unknown): boolean {
  return role === 'STAFF_ADMIN' || role === 'ADMIN_STAFF';
}

/** Returns true ONLY for Principal / School Owner (SCHOOL_ADMIN) and Super Admin — strictly controls Salary, Student Fees, and Fee Slips by default. Delegated fee/payroll access is checked explicitly via permission helpers. */
export function canViewFinancials(role: UserRole): boolean {
  return role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN';
}

/** Returns true ONLY for full campus leadership roles (Super Admin and Principal / School Admin). School Associate Admins must pass explicit module permission checks via `canAccessCampusModule`. */
export function isAdminRole(role: UserRole): boolean {
  return role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN';
}

/** Returns true ONLY for full roles permitted to add or manage campus class sections by default. School Associate Admins require `'classes'` permission. */
export function canManageSections(role: UserRole): boolean {
  return role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN';
}

/** Returns true ONLY for full roles permitted to add or remove HR staff roles by default. School Associate Admins require `'hr'` permission. */
export function canManageStaffRoles(role: UserRole): boolean {
  return role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN';
}

/** Returns true ONLY for Principal / School Admin and Super Admin — excludes SCHOOL_ASSOCIATE_ADMIN & STUDENT_PARENT. */
export function canManageLessonPlans(role: UserRole): boolean {
  return role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN';
}

/** Returns true ONLY for roles permitted to author/create/update lesson plans (SUPER_ADMIN, SCHOOL_ADMIN, TEACHER). */
export function canCreateLessonPlans(role: UserRole): boolean {
  return role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN' || role === 'TEACHER';
}

/**
 * Returns true ONLY for roles permitted to see the Active Plan / Subscription Status Banner.
 * - SCHOOL_ADMIN (Principal): visible across the campus dashboard
 * - SUPER_ADMIN: visible inside platform/billing management contexts
 * - SCHOOL_ASSOCIATE_ADMIN, TEACHER, ASSOCIATE_ADMIN & STUDENT_PARENT: strictly hidden
 */
export function canViewSubscriptionBanner(
  role: UserRole,
  _options?: { isPlatformContext?: boolean; allowStaffAdmin?: boolean }
): boolean {
  if (role === 'SCHOOL_ADMIN') return true;
  if (role === 'SUPER_ADMIN') return true;
  return false;
}

export const DEFAULT_DEMO_PASSWORD = 'demo123';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  /** `null` for platform-wide SUPER_ADMIN / ASSOCIATE_ADMIN; assigned campus ID for tenant roles */
  schoolId: string | null;
  /** Linked HR staff record ID when user is a campus staff member / teacher / school associate admin */
  staffId?: string;
  /** Linked student record ID when `role === 'STUDENT_PARENT'` */
  studentId?: string;
  /** Modular platform & module permissions when `role === 'ASSOCIATE_ADMIN'` */
  associatePermissions?: AssociatePermissionKey[];
  /** Modular campus permissions when `role === 'SCHOOL_ASSOCIATE_ADMIN'` */
  campusPermissions?: SchoolAssociateModuleKey[];
  /** Designation shown for `SCHOOL_ASSOCIATE_ADMIN` (e.g., Vice Principal, Admin Coordinator) */
  designation?: string;
  /** Explicit account active state (false blocks login and active dashboard access) */
  isActive?: boolean;
  isDemoMaster?: boolean;
}

export interface AuthAccount extends AuthUser {
  password: string;
  demoLabel?: string;
  demoDescription?: string;
  featuredOnLogin?: boolean;
}

export type SubscriptionStatus = 'trial' | 'active' | 'expired';

export type BillingCycle = 'monthly' | 'yearly';

export type PlatformModuleId =
  | 'students'
  | 'student-attendance'
  | 'marks'
  | 'homework'
  | 'lesson-plans'
  | 'calendar'
  | 'hr'
  | 'employee-attendance'
  | 'leaves'
  | 'branches'
  | 'website';

export type PlatformModuleGroup =
  | 'Academics & Portal'
  | 'HR & Operations'
  | 'Governance & Website';

export interface PlatformModuleMeta {
  id: PlatformModuleId;
  label: string;
  description: string;
  group: PlatformModuleGroup;
  alwaysUnlocked?: boolean;
}

export const PLATFORM_MODULES: PlatformModuleMeta[] = [
  {
    id: 'students',
    label: 'Student Directory & Enrollment',
    description: 'Admission profiles, student portal credentials & capacity tracking',
    group: 'Academics & Portal',
    alwaysUnlocked: true,
  },
  {
    id: 'student-attendance',
    label: 'Student Attendance',
    description: 'Daily section roll calls, late/leave logs & student portal sync',
    group: 'Academics & Portal',
    alwaysUnlocked: true,
  },
  {
    id: 'marks',
    label: 'Marks & Gradebook',
    description: 'Exam scoring sheets, grade computation & published report cards',
    group: 'Academics & Portal',
  },
  {
    id: 'homework',
    label: 'Homework & Assignments',
    description: 'Worksheet publishing, due-date tracking & completion toggles',
    group: 'Academics & Portal',
  },
  {
    id: 'lesson-plans',
    label: 'Lesson Plans & Syllabus',
    description: 'Weekly teacher pacing plans and principal review notes',
    group: 'Academics & Portal',
  },
  {
    id: 'calendar',
    label: 'Yearly Academic Calendar',
    description: 'Term schedules, exam windows, holidays & PTM announcements',
    group: 'Academics & Portal',
  },
  {
    id: 'hr',
    label: 'HR & Staff Directory',
    description: 'Faculty onboarding, departments, roles & portal login provisioning',
    group: 'HR & Operations',
    alwaysUnlocked: true,
  },
  {
    id: 'employee-attendance',
    label: 'Employee Attendance',
    description: 'Daily faculty check-in sheets and half-day/leave status sync',
    group: 'HR & Operations',
  },
  {
    id: 'leaves',
    label: 'Leave Approvals & Requests',
    description: 'Employee & student leave applications with quota deductions',
    group: 'HR & Operations',
  },
  {
    id: 'branches',
    label: 'Multi-Branch Management (Level 2)',
    description: 'Provision and oversee Level 2 Branch Campuses under Main School',
    group: 'Governance & Website',
  },
  {
    id: 'website',
    label: 'Full Website & Custom Portal Access',
    description: 'Branded campus portal landing pages and extended parent/student tools',
    group: 'Governance & Website',
  },
];

export type ModuleOverrideState = 'default' | 'enabled' | 'disabled';

export type TenantPaymentMethod =
  | 'Bank Transfer'
  | 'JazzCash'
  | 'EasyPaisa'
  | 'Card / Online'
  | 'Cash'
  | 'Cheque';

export type TenantPaymentStatus = 'Pending' | 'Paid' | 'Rejected';

export interface PlatformBankAccountDetails {
  bankName: string;
  accountTitle: string;
  accountNumber: string;
  iban: string;
  branch: string;
  isEnabled: boolean;
}

export interface PlatformWalletDetails {
  accountTitle: string;
  mobileNumber: string;
  instructions?: string;
  isEnabled: boolean;
}

export interface PlatformPaymentAccounts {
  bank: PlatformBankAccountDetails;
  jazzCash: PlatformWalletDetails;
  easyPaisa: PlatformWalletDetails;
}

export interface TenantPaymentRecord {
  id: string;
  schoolId: string;
  paidDate: string; // YYYY-MM-DD
  periodLabel: string;
  amount: number;
  method: TenantPaymentMethod;
  referenceNo: string;
  notes: string;
  status: TenantPaymentStatus;
  referenceCode?: string; // e.g., SUB-YYYY-NNNN
  transactionRef?: string;
  paymentDate?: string; // YYYY-MM-DD
  billingCycle?: BillingCycle;
  planId?: string;
  planName?: string;
  proofFileName?: string;
  proofDataUrl?: string;
  proofNote?: string;
  rejectionReason?: string;
  submittedAt?: string; // ISO timestamp
  reviewedAt?: string; // ISO timestamp
  reviewedBy?: string;
}

export interface RecordTenantPaymentInput {
  schoolId: string;
  amount: number;
  method: TenantPaymentMethod;
  referenceNo: string;
  periodLabel: string;
  notes: string;
  paidDate?: string;
}

export interface SubmitSubscriptionPaymentInput {
  schoolId: string;
  planId: string;
  billingCycle: BillingCycle;
  amount: number;
  method: TenantPaymentMethod;
  transactionRef: string;
  paymentDate: string; // YYYY-MM-DD
  periodLabel?: string;
  proofFileName?: string;
  proofDataUrl?: string;
  proofNote?: string;
}

export interface SubscriptionActionResult {
  ok: boolean;
  error?: string;
  payment?: TenantPaymentRecord;
}

export interface UpdateTenantControlsInput {
  planId: string;
  customMonthlyFee: number | null;
  subscriptionStatus: SubscriptionStatus;
  isActive: boolean;
  auditNote?: string;
}

export interface SchoolStats {
  studentsCount: number;
  staffCount: number;
  classesCount: number;
}

export interface School {
  id: string;
  name: string;
  code: string;
  city: string;
  /**
   * Strict 2-level hierarchy:
   * - `null` => Level 1 Main School (allowed to create/own branches)
   * - `string` => Level 2 Branch Campus linked to a Main School (cannot create sub-branches)
   */
  parentSchoolId: string | null;
  adminName: string;
  adminEmail: string;
  phone: string;
  trialStartsAt: string; // ISO timestamp
  trialEndsAt: string; // ISO timestamp (+7 days default)
  subscriptionExpiresAt?: string; // ISO timestamp set/extended on paid approval
  subscriptionStatus: SubscriptionStatus;
  planId?: string;
  planName: string;
  billingCycle?: BillingCycle;
  customMonthlyFee?: number | null;
  auditNote?: string;
  moduleOverrides?: Partial<Record<PlatformModuleId, ModuleOverrideState>>;
  /** Optional per-school / per-branch GPS geofence settings for employee mobile self-attendance. */
  attendanceGeofence?: AttendanceGeofenceConfig;
  isActive: boolean;
  stats: SchoolStats;
}

export interface AttendanceGeofenceConfig {
  enabled: boolean;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  maxAccuracyMeters?: number;
  label?: string;
  updatedAt?: string;
}

export interface SubscriptionPlan {
  id: string;
  code: string;
  name: string;
  audience: string;
  description: string;
  monthlyPrice: number;
  yearlyMonthlyPrice: number; // per month when billed yearly (20% savings)
  trialDays: number;
  maxStudents: number | null;
  maxStaff: number | null;
  maxBranches: number | null;
  maxStudentsLabel: string;
  maxStaffLabel: string;
  branchAllowanceLabel: string;
  multiBranchEnabled: boolean;
  /** Explicit alias kept in sync with multiBranchEnabled for strict plan checks. */
  allowBranches?: boolean;
  fullWebsiteAccess: boolean;
  isActive: boolean;
  recommended?: boolean;
  includedModules: PlatformModuleId[];
  features: string[];
}

export interface PlanEditorInput {
  code: string;
  name: string;
  audience: string;
  description: string;
  monthlyPrice: number;
  trialDays: number;
  maxStudents: number | null;
  maxStaff: number | null;
  maxBranches: number | null;
  multiBranchEnabled: boolean;
  fullWebsiteAccess: boolean;
  isActive: boolean;
  recommended: boolean;
  includedModules: PlatformModuleId[];
  features: string[];
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'starter',
    code: 'SINGLE-CAMPUS',
    name: 'Single Campus',
    audience: 'For standalone academies',
    description: 'Essential academic operations, student/employee attendance, and HR directory for a single school.',
    monthlyPrice: 15000,
    yearlyMonthlyPrice: 12000,
    trialDays: 7,
    maxStudents: 500,
    maxStaff: 40,
    maxBranches: 0,
    maxStudentsLabel: 'Up to 500',
    maxStaffLabel: 'Up to 40',
    branchAllowanceLabel: 'Single Campus Only — 0 Branches',
    multiBranchEnabled: false,
    allowBranches: false,
    fullWebsiteAccess: false,
    isActive: true,
    includedModules: [
      'students',
      'student-attendance',
      'marks',
      'homework',
      'calendar',
      'hr',
      'employee-attendance',
    ],
    features: [
      'Student & employee daily attendance',
      'Marks gradebook & homework publishing',
      'Yearly academic calendar & holidays',
      'Core HR staff directory & profiles',
    ],
  },
  {
    id: 'growth',
    code: 'GROWTH-CAMPUS',
    name: 'Growth Campus',
    audience: 'For expanding high-capacity campuses',
    description: 'Complete HR leave workflows, lesson plan audits, and expanded seat capacity.',
    monthlyPrice: 35000,
    yearlyMonthlyPrice: 28000,
    trialDays: 7,
    maxStudents: 1500,
    maxStaff: 150,
    maxBranches: 0,
    maxStudentsLabel: 'Up to 1,500',
    maxStaffLabel: 'Up to 150',
    branchAllowanceLabel: 'Single Campus Only — 0 Branches',
    multiBranchEnabled: false,
    allowBranches: false,
    fullWebsiteAccess: false,
    isActive: true,
    recommended: true,
    includedModules: [
      'students',
      'student-attendance',
      'marks',
      'homework',
      'lesson-plans',
      'calendar',
      'hr',
      'employee-attendance',
      'leaves',
    ],
    features: [
      'Everything in Single Campus plan',
      'Up to 1,500 students & 150 staff seats',
      'Staff & student leave approval workflows',
      'Lesson plans & syllabus coverage audits',
    ],
  },
  {
    id: 'enterprise',
    code: 'PREMIUM-MULTI-BRANCH',
    name: 'Premium Multi-Branch',
    audience: 'For multi-campus school networks',
    description: 'Unlimited campuses under strict 2-level governance with full website access and consolidated HR.',
    monthlyPrice: 75000,
    yearlyMonthlyPrice: 60000,
    trialDays: 7,
    maxStudents: null,
    maxStaff: null,
    maxBranches: null,
    maxStudentsLabel: 'Unlimited',
    maxStaffLabel: 'Unlimited',
    branchAllowanceLabel: 'Multi-Branch Enabled (Unlimited Level 2)',
    multiBranchEnabled: true,
    allowBranches: true,
    fullWebsiteAccess: true,
    isActive: true,
    includedModules: [
      'students',
      'student-attendance',
      'marks',
      'homework',
      'lesson-plans',
      'calendar',
      'hr',
      'employee-attendance',
      'leaves',
      'branches',
      'website',
    ],
    features: [
      'Everything in Growth Campus plan',
      'Unlimited Level 2 Branch Campuses',
      'Full website & custom portal access',
      'Unlimited students & HR staff seats',
      'Audit-ready term & cross-campus oversight',
    ],
  },
];

export interface LinkedChild {
  id: string;
  fullName: string;
  rollNumber: string;
  grade: string;
  section: string;
  schoolId: string;
  parentName?: string;
  attendanceRate: number;
  averageGrade: string;
  pendingHomeworkCount: number;
  upcomingExam: string;
  classTeacher: string;
}

export interface LinkChildInput {
  /** Optional existing StudentRecord id when linking a pre-enrolled student */
  existingStudentId?: string;
  fullName: string;
  rollNumber: string;
  schoolId: string;
  grade: string;
  section: string;
  parentName: string;
}

export interface TeacherClassSlot {
  id: string;
  time: string;
  subject: string;
  gradeSection: string;
  room: string;
  studentsCount: number;
  attendanceMarked: boolean;
}

export interface LeavePreviewItem {
  id: string;
  applicantName: string;
  roleLabel: string;
  leaveType: string;
  dateRange: string;
  days: number;
  status: 'pending' | 'approved' | 'rejected';
}

export interface AcademicEventItem {
  id: string;
  title: string;
  dateLabel: string;
  category: 'Exam' | 'Holiday' | 'Parent Meeting' | 'Faculty';
}

export interface HomeworkPreviewItem {
  id: string;
  subject: string;
  title: string;
  dueDate: string;
  status: 'pending' | 'submitted' | 'graded';
  score?: string;
}

export interface RegisterSchoolInput {
  name: string;
  code: string;
  city: string;
  adminName: string;
  adminEmail: string;
  phone: string;
  password?: string;
}

export interface AddBranchInput {
  parentSchoolId: string;
  name: string;
  code: string;
  city: string;
  adminName: string;
  adminEmail: string;
  phone: string;
  adminPassword?: string;
}

export interface CountdownParts {
  isExpired: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  daysLeftCeil: number;
  formatted: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description: string;
  variant: 'success' | 'info' | 'warning';
}

/**
 * STRICT 2-LEVEL BRANCH RULE:
 * Only a Main School (`parentSchoolId === null`) can create or own Branches.
 * A Branch (`parentSchoolId !== null`) can NEVER create sub-branches.
 */
export function canCreateBranch(school: School | null | undefined): boolean {
  if (!school) return false;
  return school.parentSchoolId === null;
}

export function isMainSchool(school: School | null | undefined): boolean {
  return canCreateBranch(school);
}

export function getChildBranches(schools: School[], mainSchoolId: string): School[] {
  return schools.filter((s) => s.parentSchoolId === mainSchoolId);
}

export function getParentSchool(schools: School[], school: School | null | undefined): School | null {
  if (!school || !school.parentSchoolId) return null;
  return schools.find((s) => s.id === school.parentSchoolId) ?? null;
}

export type BranchCreationResult =
  | { ok: true; branch: School }
  | { ok: false; error: string };

export interface SchoolBranchAllowance {
  allowed: boolean;
  allowBranches: boolean;
  maxBranches: number | null;
  currentBranchCount: number;
  remainingBranches: number | null;
  planName: string;
  statusLabel: string;
  reason?: 'NOT_MAIN_SCHOOL' | 'PLAN_DISALLOWS_BRANCHES' | 'LIMIT_REACHED';
  errorMessage?: string;
}

/**
 * Single Campus and Growth Campus plans strictly allow 0 branches,
 * regardless of any stale persisted localStorage flags.
 */
export function isRestrictedZeroBranchPlan(
  plan?: Pick<SubscriptionPlan, 'id' | 'code' | 'name'> | null,
  school?: Pick<School, 'planId' | 'planName'> | null
): boolean {
  const planId = (plan?.id ?? '').trim().toLowerCase();
  const planCode = (plan?.code ?? '').trim().toUpperCase();
  const planName = (plan?.name ?? '').trim().toLowerCase();
  const schoolPlanId = (school?.planId ?? '').trim().toLowerCase();
  const schoolPlanName = (school?.planName ?? '').trim().toLowerCase();

  if (planId === 'starter' || planId === 'growth') return true;
  if (planCode === 'SINGLE-CAMPUS' || planCode === 'GROWTH-CAMPUS') return true;
  if (
    planName.includes('single campus') ||
    planName.includes('growth campus') ||
    planName === 'starter'
  ) {
    return true;
  }

  if (!plan) {
    if (schoolPlanId === 'starter' || schoolPlanId === 'growth') return true;
    if (
      schoolPlanName.includes('single campus') ||
      schoolPlanName.includes('growth campus') ||
      schoolPlanName.includes('single') ||
      schoolPlanName.includes('growth') ||
      schoolPlanName.includes('starter')
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Normalizes a SubscriptionPlan so Single Campus and Growth Campus always
 * enforce maxBranches = 0, multiBranchEnabled = false, and allowBranches = false.
 */
export function normalizePlanBranchLimits(plan: SubscriptionPlan): SubscriptionPlan {
  const forceZero = isRestrictedZeroBranchPlan(plan);
  const rawAllows =
    typeof plan.allowBranches === 'boolean'
      ? plan.multiBranchEnabled && plan.allowBranches
      : plan.multiBranchEnabled;

  const isUnlimited = plan.maxBranches === null || (typeof plan.maxBranches === 'number' && plan.maxBranches < 0);
  const hasPositiveCap = typeof plan.maxBranches === 'number' && plan.maxBranches > 0;
  const allowBranches = !forceZero && rawAllows && (isUnlimited || hasPositiveCap);

  if (!allowBranches) {
    return {
      ...plan,
      maxBranches: 0,
      multiBranchEnabled: false,
      allowBranches: false,
      branchAllowanceLabel: 'Single Campus Only — 0 Branches',
      includedModules: Array.isArray(plan.includedModules)
        ? plan.includedModules.filter((m) => m !== 'branches')
        : [],
    };
  }

  if (isUnlimited) {
    return {
      ...plan,
      maxBranches: null,
      multiBranchEnabled: true,
      allowBranches: true,
      branchAllowanceLabel:
        plan.branchAllowanceLabel && !/0\s*branch/i.test(plan.branchAllowanceLabel)
          ? plan.branchAllowanceLabel
          : 'Multi-Branch Enabled (Unlimited Level 2)',
    };
  }

  const normalizedCap = Math.max(1, Math.round(plan.maxBranches as number));
  return {
    ...plan,
    maxBranches: normalizedCap,
    multiBranchEnabled: true,
    allowBranches: true,
    branchAllowanceLabel: `Multi-Branch Enabled (Up to ${formatNumber(normalizedCap)} Branches)`,
  };
}

/**
 * Evaluates whether a Level 1 Main School is permitted to create another Level 2 branch
 * under its active subscription plan.
 */
export function getSchoolBranchAllowance(
  school: School | null | undefined,
  plans: SubscriptionPlan[],
  schools: School[]
): SchoolBranchAllowance {
  if (!school || !canCreateBranch(school)) {
    return {
      allowed: false,
      allowBranches: false,
      maxBranches: 0,
      currentBranchCount: 0,
      remainingBranches: 0,
      planName: school?.planName ?? 'Unknown Plan',
      statusLabel: '0 branches allowed',
      reason: 'NOT_MAIN_SCHOOL',
      errorMessage: 'Branch campuses cannot create sub-branches under the 2-level hierarchy policy.',
    };
  }

  const currentBranchCount = getChildBranches(schools, school.id).length;
  const matchedRaw = resolveSchoolPlan(school, plans);
  const matched = matchedRaw ? normalizePlanBranchLimits(matchedRaw) : undefined;
  const planName = matched?.name ?? school.planName ?? 'Current Plan';

  if (
    !matched ||
    isRestrictedZeroBranchPlan(matched, school) ||
    !matched.allowBranches ||
    !matched.multiBranchEnabled ||
    matched.maxBranches === 0
  ) {
    return {
      allowed: false,
      allowBranches: false,
      maxBranches: 0,
      currentBranchCount,
      remainingBranches: 0,
      planName,
      statusLabel: '0 branches allowed',
      reason: 'PLAN_DISALLOWS_BRANCHES',
      errorMessage: 'Branch creation requires the Premium Multi-Branch plan.',
    };
  }

  if (matched.maxBranches !== null && matched.maxBranches > 0) {
    const remainingBranches = Math.max(0, matched.maxBranches - currentBranchCount);
    if (remainingBranches <= 0) {
      return {
        allowed: false,
        allowBranches: true,
        maxBranches: matched.maxBranches,
        currentBranchCount,
        remainingBranches: 0,
        planName,
        statusLabel: `Branch limit reached (${currentBranchCount}/${formatNumber(matched.maxBranches)})`,
        reason: 'LIMIT_REACHED',
        errorMessage: `Branch limit reached (${formatNumber(matched.maxBranches)} max on ${planName}). Upgrade to Premium Multi-Branch to add more branches.`,
      };
    }

    return {
      allowed: true,
      allowBranches: true,
      maxBranches: matched.maxBranches,
      currentBranchCount,
      remainingBranches,
      planName,
      statusLabel: `Branches allowed (${currentBranchCount}/${formatNumber(matched.maxBranches)})`,
    };
  }

  return {
    allowed: true,
    allowBranches: true,
    maxBranches: null,
    currentBranchCount,
    remainingBranches: null,
    planName,
    statusLabel: 'Branches allowed (Unlimited)',
  };
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function formatPKR(amount: number, compact = false): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  if (compact) {
    const abs = Math.abs(safe);
    if (abs >= 1_000_000) {
      return `PKR ${(safe / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
    }
    if (abs >= 10_000) {
      return `PKR ${(safe / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
    }
  }
  return `PKR ${safe.toLocaleString('en-US')}`;
}

export type SchoolLockReason = 'TRIAL_ENDED' | 'EXPIRED' | 'SUSPENDED';

export interface SchoolAccessBlockStatus {
  isBlocked: boolean;
  reason: SchoolLockReason | null;
  statusLabel: string;
  detailMessage: string;
}

/**
 * Single source of truth for checking whether a school's operational access
 * is blocked due to an ended 7-Day Free Trial, expired subscription, or suspension.
 */
export function getSchoolAccessBlockStatus(
  school: School | null | undefined,
  nowMs: number = Date.now()
): SchoolAccessBlockStatus {
  if (!school) {
    return {
      isBlocked: false,
      reason: null,
      statusLabel: 'Active',
      detailMessage: '',
    };
  }

  const rawSub = String(school.subscriptionStatus ?? '').trim().toLowerCase();
  const legacyStatus = String((school as School & { status?: string }).status ?? '')
    .trim()
    .toLowerCase();

  if (
    school.isActive === false ||
    rawSub === 'suspended' ||
    rawSub === 'locked' ||
    legacyStatus === 'suspended' ||
    legacyStatus === 'locked'
  ) {
    return {
      isBlocked: true,
      reason: 'SUSPENDED',
      statusLabel: 'Access Suspended',
      detailMessage:
        'Access to this campus workspace has been suspended. Renew your subscription or contact platform support to restore full access.',
    };
  }

  if (rawSub === 'expired' || legacyStatus === 'expired') {
    return {
      isBlocked: true,
      reason: 'EXPIRED',
      statusLabel: 'Free Trial Ended',
      detailMessage:
        'Your 7-Day Free Trial or subscription period has ended. Select a plan and upload your payment receipt to unlock all campus modules.',
    };
  }

  if (rawSub === 'trial') {
    const trialEndMs = new Date(school.trialEndsAt).getTime();
    if (Number.isFinite(trialEndMs) && nowMs >= trialEndMs) {
      return {
        isBlocked: true,
        reason: 'TRIAL_ENDED',
        statusLabel: 'Free Trial Ended',
        detailMessage:
          'Your 7-Day Free Trial has ended. Select a plan and upload your payment receipt to unlock all campus modules.',
      };
    }
  }

  return {
    isBlocked: false,
    reason: null,
    statusLabel: 'Active',
    detailMessage: '',
  };
}

export function isSchoolAccessBlocked(
  school: School | null | undefined,
  nowMs: number = Date.now()
): boolean {
  return getSchoolAccessBlockStatus(school, nowMs).isBlocked;
}

export function getTrialDaysRemaining(trialEndsAt: string, nowMs: number = Date.now()): number {
  const diffMs = new Date(trialEndsAt).getTime() - nowMs;
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export function getCountdownParts(trialEndsAt: string, nowMs: number = Date.now()): CountdownParts {
  const diffMs = new Date(trialEndsAt).getTime() - nowMs;
  if (diffMs <= 0) {
    return {
      isExpired: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      daysLeftCeil: 0,
      formatted: '00d : 00h : 00m : 00s',
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const daysLeftCeil = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    isExpired: false,
    days,
    hours,
    minutes,
    seconds,
    daysLeftCeil,
    formatted: `${pad(days)}d : ${pad(hours)}h : ${pad(minutes)}m : ${pad(seconds)}s`,
  };
}

export function formatShortDate(isoDate: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(isoDate));
}

export function slugifySchoolCode(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 32);
}

export const ROLE_META: Record<
  UserRole,
  {
    label: string;
    shortLabel: string;
    description: string;
    personaName: string;
    personaTitle: string;
  }
> = {
  SUPER_ADMIN: {
    label: 'Super Admin',
    shortLabel: 'Super Admin',
    description: 'Complete A-to-Z platform & campus access across schools, branches, academics, HR, finance, and transport.',
    personaName: 'Salman Farooq',
    personaTitle: 'Platform Owner',
  },
  ASSOCIATE_ADMIN: {
    label: 'Associate Admin',
    shortLabel: 'Associate Admin',
    description: 'Delegated platform administrator with modular checkbox-controlled access assigned by Super Admin.',
    personaName: 'Associate Administrator',
    personaTitle: 'Modular Platform Access',
  },
  SCHOOL_ADMIN: {
    label: 'Principal / School Admin',
    shortLabel: 'Principal / School Admin',
    description: 'School owner & campus leadership — manages staff, students, attendance, fee vouchers, salaries, leaves, and branches.',
    personaName: 'Dr. Ayesha Siddiqui',
    personaTitle: 'Principal / School Owner',
  },
  SCHOOL_ASSOCIATE_ADMIN: {
    label: 'School Associate Admin',
    shortLabel: 'Associate Admin',
    description: 'Principal-managed campus associate with checkbox-assigned module access and linked HR/payroll profile.',
    personaName: 'Noman Siddiqui',
    personaTitle: 'Campus Associate Admin',
  },
  TEACHER: {
    label: 'Teacher',
    shortLabel: 'Teacher',
    description: 'Daily student attendance, marks uploading, homework, and lesson plans.',
    personaName: 'Bilal Mahmood',
    personaTitle: 'Senior Mathematics Faculty',
  },
  STUDENT_PARENT: {
    label: 'Student',
    shortLabel: 'Student',
    description: 'Individual student attendance, published marks, homework, and leave requests.',
    personaName: 'Zainab Tariq',
    personaTitle: 'Student Portal Account',
  },
};

export function getSystemRoleDisplayLabel(role: UserRole): string {
  switch (role) {
    case 'SCHOOL_ADMIN':
      return 'Principal';
    case 'SCHOOL_ASSOCIATE_ADMIN':
      return 'Associate Admin';
    case 'TEACHER':
      return 'Teacher';
    case 'STUDENT_PARENT':
      return 'Parent';
    case 'SUPER_ADMIN':
      return 'Super Admin';
    case 'ASSOCIATE_ADMIN':
      return 'Associate Admin';
    default:
      return 'Staff';
  }
}

export function getUserDisplayRoleLabel(params: {
  role: UserRole;
  staffMember?: Pick<StaffMember, 'roleTitle'> | null;
}): string {
  const hrRole = params.staffMember?.roleTitle?.trim();
  if (hrRole) {
    return normalizeStaffRoleName(hrRole) || hrRole;
  }
  return getSystemRoleDisplayLabel(params.role);
}

/* ============================================================================
 * PHASE 3: HR, ATTENDANCE & LEAVE MANAGEMENT TYPES
 * ========================================================================== */

export type StaffRoleTitle = string;

export const DEFAULT_STAFF_ROLES = [
  'Teacher',
  'Associate Admin',
  'Coordinator',
  'Accountant',
  'Support',
] as const;

/** Core system roles whose portal authentication & teacher-class logic depend on exact role semantics. */
export const PROTECTED_SYSTEM_STAFF_ROLES = ['Teacher', 'Associate Admin'] as const;

export type StaffRolesBySchool = Record<string, string[]>;

export interface AddStaffRoleResult {
  ok: boolean;
  roleName?: string;
  error?: string;
}

export interface RemoveStaffRoleResult {
  ok: boolean;
  error?: string;
}

/**
 * Normalizes an HR / staff role name cleanly to Title Case while preserving short uppercase acronyms
 * (e.g., "office boy" -> "Office Boy", "it coordinator" -> "IT Coordinator", "watch-man" -> "Watch-Man").
 */
export function normalizeStaffRoleName(raw: string): string {
  const cleaned = (raw ?? '').trim().replace(/\s+/g, ' ');
  if (!cleaned) return '';

  const formatSegment = (segment: string): string => {
    if (!segment) return '';
    if (segment.length >= 2 && segment.length <= 4 && segment === segment.toUpperCase() && /^[A-Z]+$/.test(segment)) {
      return segment;
    }
    const lower = segment.toLowerCase();
    if (lower === 'it' || lower === 'hr' || lower === 'pt' || lower === 'pe' || lower === 'vp') {
      return lower.toUpperCase();
    }
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  };

  return cleaned
    .split(' ')
    .map((word) => word.split('-').map(formatSegment).join('-'))
    .join(' ');
}

export function isProtectedStaffRole(roleName: string): boolean {
  const lower = normalizeStaffRoleName(roleName).toLowerCase();
  return PROTECTED_SYSTEM_STAFF_ROLES.some((core) => core.toLowerCase() === lower);
}

/**
 * Identifies any built-in or HR-created custom Driver role designation
 * (e.g., "Driver", "School Van Driver", "Bus Driver", "Van Driver").
 */
export function isDriverRoleTitle(roleTitle?: string | null): boolean {
  const normalized = normalizeStaffRoleName(roleTitle ?? '');
  if (!normalized) return false;
  return /\bdriver\b/i.test(normalized) || /driver/i.test(normalized);
}

/**
 * Returns true when an HR staff record represents a Driver (and therefore must NOT
 * inherit Teacher academic permissions and is strictly exempt from Campus GPS geofencing).
 */
export function isDriverStaffRecord(
  staff?: Pick<StaffMember, 'roleTitle' | 'department'> | null
): boolean {
  if (!staff) return false;
  return isDriverRoleTitle(staff.roleTitle);
}

/** Non-academic operational routes allowed for HR Driver accounts. */
export const DRIVER_ALLOWED_ROUTE_PREFIXES = [
  '/dashboard/transport',
  '/dashboard/attendance/employees',
  '/dashboard/leaves',
  '/dashboard/calendar',
] as const;

/** Returns true strictly when a pathname is allowed for a logged-in Driver account. */
export function isDriverAllowedPath(pathname: string): boolean {
  const cleaned = (pathname || '').trim().replace(/\/+$/, '') || '/';
  if (cleaned === '/dashboard') return true;
  return DRIVER_ALLOWED_ROUTE_PREFIXES.some(
    (prefix) => cleaned === prefix || cleaned.startsWith(`${prefix}/`)
  );
}

/**
 * Deduplicates staff role labels case-insensitively and sorts:
 * Default EduCore roles in canonical order first, followed by custom campus roles alphabetically.
 */
export function sortStaffRoleLabels(roles: string[]): string[] {
  const deduped = new Map<string, string>();
  for (const raw of roles) {
    if (typeof raw !== 'string') continue;
    const normalized = normalizeStaffRoleName(raw);
    if (!normalized) continue;
    const key = normalized.toLowerCase();
    if (!deduped.has(key)) {
      deduped.set(key, normalized);
    }
  }

  const defaultOrder = new Map<string, number>(
    DEFAULT_STAFF_ROLES.map((role, index) => [role.toLowerCase(), index])
  );

  return Array.from(deduped.values()).sort((a, b) => {
    const idxA = defaultOrder.get(a.toLowerCase());
    const idxB = defaultOrder.get(b.toLowerCase());
    if (idxA !== undefined && idxB !== undefined) return idxA - idxB;
    if (idxA !== undefined) return -1;
    if (idxB !== undefined) return 1;
    return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
  });
}

export type StaffStatus = 'Active' | 'On Leave';

export interface StaffLeaveBalance {
  casual: number;
  sick: number;
  annual: number;
}

export interface StaffMember {
  id: string;
  schoolId: string;
  name: string;
  email: string;
  phone: string;
  roleTitle: StaffRoleTitle;
  department: string;
  joiningDate: string; // YYYY-MM-DD
  status: StaffStatus;
  /** Principal/Admin-only monthly salary in PKR (never exposed to TEACHER role UI) */
  monthlySalary: number;
  /** Daily duty start time in 24-hour HH:mm format (Asia/Karachi PKT). Defaults to "08:00". */
  shiftStartTime?: string;
  /** Daily duty end time in 24-hour HH:mm format (Asia/Karachi PKT). Defaults to "14:00". */
  shiftEndTime?: string;
  /** Allowed grace period in minutes after shiftStartTime (non-negative integer). Defaults to 10. */
  graceMinutes?: number;
  leaveBalance: StaffLeaveBalance;
  /** Canonical EduCore classes assigned to this teacher (1, 2, or more) */
  assignedClasses: string[];
  /** Optional section scope (e.g., ['Section A', 'Section B']). Empty/undefined = all sections of assignedClasses */
  assignedSections?: string[];
  /** Legacy flag used during hydration cleanup to exclude auto-seeded Principal / School Owner records */
  isSchoolOwner?: boolean;
  /** Optional PF enrollment flag synced from Principal's Associate Admin form */
  pfEnabled?: boolean;
  /** Optional PF contribution percentage (0-25%) synced from Principal's Associate Admin form */
  pfRate?: number;
}

export interface AddStaffInput {
  schoolId: string;
  name: string;
  email: string;
  phone: string;
  roleTitle: StaffRoleTitle;
  department: string;
  joiningDate: string;
  monthlySalary: number;
  shiftStartTime?: string;
  shiftEndTime?: string;
  graceMinutes?: number;
  leaveBalance: StaffLeaveBalance;
  password?: string;
  assignedClasses?: string[];
  assignedSections?: string[];
  pfEnabled?: boolean;
  pfRate?: number;
}

export interface UpdateStaffInput {
  name: string;
  phone: string;
  roleTitle: StaffRoleTitle;
  department: string;
  status: StaffStatus;
  monthlySalary?: number;
  shiftStartTime?: string;
  shiftEndTime?: string;
  graceMinutes?: number;
  leaveBalance: StaffLeaveBalance;
  pfEnabled?: boolean;
  pfRate?: number;
}

/** Safe fallback default monthly salary (PKR) for legacy localStorage staff records or newly added custom roles. */
export function getDefaultStaffSalary(roleTitle: StaffRoleTitle): number {
  const normalized = normalizeStaffRoleName(roleTitle).toLowerCase();
  switch (normalized) {
    case 'coordinator':
      return 55000;
    case 'accountant':
      return 50000;
    case 'teacher':
      return 45000;
    case 'associate admin':
    case 'admin staff':
      return 42000;
    case 'librarian':
    case 'lab assistant':
      return 38000;
    case 'clerk':
      return 35000;
    case 'support':
      return 32000;
    case 'watchman':
    case 'guard':
    case 'security guard':
    case 'office boy':
      return 30000;
    default:
      return 35000;
  }
}

/**
 * Returns true when a staff record represents a legacy auto-generated
 * Principal / School Owner (SCHOOL_ADMIN) rather than a genuine hired employee.
 */
export function isPrincipalOwnerStaffRecord(
  member: Pick<StaffMember, 'id' | 'email' | 'roleTitle' | 'department' | 'isSchoolOwner'>,
  schools: Pick<School, 'adminEmail'>[],
  authAccounts: Pick<AuthAccount, 'id' | 'email' | 'role'>[]
): boolean {
  if (member.isSchoolOwner) return true;

  const id = (member.id || '').trim();
  if (id.startsWith('stf-admin-') || id.startsWith('stf-br-')) {
    return true;
  }

  const email = (member.email || '').trim().toLowerCase();
  if (!email) return false;

  // Any email registered as a Main School or Branch Campus Principal / Owner
  if (schools.some((s) => (s.adminEmail || '').trim().toLowerCase() === email)) {
    return true;
  }

  // Any non-hired SCHOOL_ADMIN auth account (excludes employees hired via addStaffMember whose ids start with usr-stf-)
  if (
    authAccounts.some(
      (acc) =>
        acc.role === 'SCHOOL_ADMIN' &&
        !acc.id.startsWith('usr-stf-') &&
        (acc.email || '').trim().toLowerCase() === email
    )
  ) {
    return true;
  }

  return false;
}

export interface SaveStudentAttendanceResult {
  ok: boolean;
  savedCount: number;
  blockedCount: number;
  error?: string;
}

export type StudentGender = 'Male' | 'Female' | 'Other';

export const EARLY_YEARS_CLASS_OPTIONS = [
  'Playgroup',
  'Nursery',
  'Preschool',
  'Prep',
] as const;

export const PRIMARY_CLASS_OPTIONS = [
  'Class 1',
  'Class 2',
  'Class 3',
  'Class 4',
  'Class 5',
] as const;

export const MIDDLE_CLASS_OPTIONS = [
  'Class 6',
  'Class 7',
  'Class 8',
] as const;

export const SECONDARY_CLASS_OPTIONS = [
  'Class 9',
  'Class 10',
] as const;

export const CANONICAL_CLASSES = [
  'Playgroup',
  'Nursery',
  'Preschool',
  'Prep',
  'Class 1',
  'Class 2',
  'Class 3',
  'Class 4',
  'Class 5',
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
] as const;

export const ALL_CLASS_OPTIONS = CANONICAL_CLASSES;

export type ClassOption = (typeof CANONICAL_CLASSES)[number];

export interface ClassOptionGroup {
  label: string;
  options: readonly ClassOption[];
}

export const CLASS_OPTION_GROUPS: readonly ClassOptionGroup[] = [
  {
    label: 'Early Years',
    options: EARLY_YEARS_CLASS_OPTIONS,
  },
  {
    label: 'Primary (Class 1 – Class 5)',
    options: PRIMARY_CLASS_OPTIONS,
  },
  {
    label: 'Middle (Class 6 – Class 8)',
    options: MIDDLE_CLASS_OPTIONS,
  },
  {
    label: 'Secondary (Class 9 – Class 10)',
    options: SECONDARY_CLASS_OPTIONS,
  },
] as const;

export const DEFAULT_CLASS_OPTION: ClassOption = 'Class 7';

/**
 * Universal normalizer mapping any legacy Grade/Class label (e.g. "Grade 1"–"Grade 10",
 * "Classes 1–5 (Primary)", "Classes 6–8 (Middle)", "Classes 9–10 (Matric / Secondary)",
 * "KG", "Montessori") into an individual canonical EduCore ClassOption ("Playgroup"–"Class 10").
 */
export function normalizeClassLabel(rawClass?: string | null): ClassOption {
  const cleaned = (rawClass ?? '').trim();
  if (!cleaned) return DEFAULT_CLASS_OPTION;

  const exact = CANONICAL_CLASSES.find(
    (opt) => opt.toLowerCase() === cleaned.toLowerCase()
  );
  if (exact) return exact;

  const lower = cleaned.toLowerCase();

  if (lower.includes('playgroup') || lower === 'pg' || lower === 'play group') {
    return 'Playgroup';
  }
  if (lower.includes('nursery')) {
    return 'Nursery';
  }
  if (
    lower.includes('preschool') ||
    lower.includes('pre-school') ||
    lower.includes('pre school')
  ) {
    return 'Preschool';
  }
  if (
    lower === 'prep' ||
    lower.startsWith('prep ') ||
    lower === 'kg' ||
    lower.includes('kg-') ||
    lower.includes('kindergarten') ||
    lower.includes('montessori')
  ) {
    return 'Prep';
  }

  // Backward-compatible migration for legacy grouped ranges
  if (lower.includes('primary') || lower.includes('1–5') || lower.includes('1-5')) {
    return 'Class 3';
  }
  if (lower.includes('middle') || lower.includes('6–8') || lower.includes('6-8')) {
    return 'Class 7';
  }
  if (
    lower.includes('matric') ||
    lower.includes('secondary') ||
    lower.includes('9–10') ||
    lower.includes('9-10')
  ) {
    return 'Class 9';
  }

  const numMatch = lower.match(/\b(?:grade|class|std|standard)?\s*(\d{1,2})\b/);
  if (numMatch) {
    const num = parseInt(numMatch[1], 10);
    if (num >= 1 && num <= 10) return `Class ${num}` as ClassOption;
    if (num >= 11 && num <= 12) return 'Class 10';
  }

  return DEFAULT_CLASS_OPTION;
}

/**
 * Replaces embedded legacy "Grade 1"–"Grade 10" or legacy grouped range strings in metadata
 * (e.g. leave applicantMeta or demo labels) with their individual canonical class label.
 */
export function normalizeLegacyGradeText(text: string): string {
  if (!text) return text;
  return text
    .replace(/Classes\s*1[–-]5\s*\(Primary\)/gi, 'Class 3')
    .replace(/Classes\s*6[–-]8\s*\(Middle\)/gi, 'Class 7')
    .replace(/Classes\s*9[–-]10\s*\(Matric\s*\/\s*Secondary\)/gi, 'Class 9')
    .replace(/\bGrade\s*(\d{1,2})\b/gi, (match) => normalizeClassLabel(match));
}

/** Backward-compatible alias pointing to the canonical EduCore class list */
export const STUDENT_GRADE_OPTIONS: string[] = [...CANONICAL_CLASSES];

export const DEFAULT_CLASS_SECTIONS = ['Section A', 'Section B', 'Section C'] as const;
/** @deprecated Use dynamic campus class sections from TenantContext (`getSectionsForClass`) */
export const CANONICAL_SECTIONS = DEFAULT_CLASS_SECTIONS;
/** @deprecated Use dynamic campus class sections from TenantContext (`getSectionsForClass`) */
export const STUDENT_SECTION_OPTIONS: string[] = [...DEFAULT_CLASS_SECTIONS];
/** @deprecated Use dynamic campus class sections from TenantContext (`getSectionsForClass`) */
export const STANDARD_SECTIONS: readonly string[] = DEFAULT_CLASS_SECTIONS;

export type ClassSectionsMap = Record<string, string[]>;
export type ClassSectionsBySchool = Record<string, ClassSectionsMap>;

export interface AddClassSectionResult {
  ok: boolean;
  normalizedName?: string;
  error?: string;
}

export interface RemoveClassSectionResult {
  ok: boolean;
  error?: string;
}

/**
 * Normalizes a section name:
 * - "d" or "section d" -> "Section D"
 * - "section blue" -> "Section Blue"
 * - "Girls Section" -> "Girls Section"
 */
export function normalizeSectionName(raw: string): string {
  const cleaned = (raw ?? '').trim().replace(/\s+/g, ' ');
  if (!cleaned) return '';

  if (/^[A-Za-z]$/.test(cleaned)) {
    return `Section ${cleaned.toUpperCase()}`;
  }

  const singleLetterMatch = cleaned.match(/^section\s+([A-Za-z])$/i);
  if (singleLetterMatch) {
    return `Section ${singleLetterMatch[1].toUpperCase()}`;
  }

  const sectionPrefixMatch = cleaned.match(/^section\s+(.+)$/i);
  if (sectionPrefixMatch) {
    const rest = sectionPrefixMatch[1].trim();
    if (!rest) return '';
    return `Section ${rest.charAt(0).toUpperCase()}${rest.slice(1)}`;
  }

  return `${cleaned.charAt(0).toUpperCase()}${cleaned.slice(1)}`;
}

/**
 * Sorts dynamic section labels cleanly:
 * Standard letter sections ("Section A" .. "Section Z") first in A-Z order,
 * followed by named/custom sections in natural alphabetical order, deduplicated case-insensitively.
 */
export function sortSectionLabels(sections: string[]): string[] {
  const deduped = new Map<string, string>();
  for (const raw of sections) {
    if (typeof raw !== 'string') continue;
    const normalized = normalizeSectionName(raw);
    if (!normalized) continue;
    const key = normalized.toLowerCase();
    if (!deduped.has(key)) {
      deduped.set(key, normalized);
    }
  }

  return Array.from(deduped.values()).sort((a, b) => {
    const matchA = a.match(/^Section\s+([A-Z])$/);
    const matchB = b.match(/^Section\s+([A-Z])$/);
    if (matchA && matchB) {
      return matchA[1].localeCompare(matchB[1]);
    }
    if (matchA) return -1;
    if (matchB) return 1;
    return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
  });
}

/**
 * Suggests the next sequential alphabetical section name (e.g., "Section D") for quick creation.
 */
export function suggestNextSectionName(existingSections: string[]): string {
  const existingSet = new Set(
    existingSections
      .map((s) => normalizeSectionName(s).toLowerCase())
      .filter(Boolean)
  );
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let i = 0; i < alphabet.length; i += 1) {
    const candidate = `Section ${alphabet[i]}`;
    if (!existingSet.has(candidate.toLowerCase())) {
      return candidate;
    }
  }
  return `Section ${existingSections.length + 1}`;
}

/**
 * Deduplicates and normalizes a list of assigned class names into canonical EduCore order.
 */
export function normalizeAssignedClasses(classes?: string[] | null): ClassOption[] {
  if (!Array.isArray(classes) || classes.length === 0) return [];
  const normalizedSet = new Set<ClassOption>();
  for (const raw of classes) {
    if (typeof raw !== 'string' || !raw.trim()) continue;
    normalizedSet.add(normalizeClassLabel(raw));
  }
  return ALL_CLASS_OPTIONS.filter((opt) => normalizedSet.has(opt));
}

/**
 * Deduplicates and normalizes optional assigned sections while preserving ALL dynamic/custom sections.
 */
export function normalizeAssignedSections(sections?: string[] | null): string[] {
  if (!Array.isArray(sections) || sections.length === 0) return [];
  return sortSectionLabels(sections);
}

/**
 * Verifies whether a student falls within a teacher's assigned campus, class(es),
 * and optional assigned section(s).
 */
export function isStudentAssignedToTeacher(
  student: Pick<StudentRecord, 'schoolId' | 'className' | 'section'>,
  teacher: Pick<StaffMember, 'schoolId' | 'assignedClasses' | 'assignedSections'> | null | undefined
): boolean {
  if (!teacher) return false;
  if (student.schoolId !== teacher.schoolId) return false;
  const assignedClasses = normalizeAssignedClasses(teacher.assignedClasses);
  if (assignedClasses.length === 0) return false;
  const stuClass = normalizeClassLabel(student.className);
  if (!assignedClasses.includes(stuClass)) return false;
  const assignedSections = normalizeAssignedSections(teacher.assignedSections);
  if (assignedSections.length > 0) {
    const stuSectionLower = normalizeSectionName(student.section).toLowerCase();
    if (!assignedSections.some((sec) => sec.toLowerCase() === stuSectionLower)) {
      return false;
    }
  }
  return true;
}

export interface StudentRecord {
  id: string;
  schoolId: string;
  admissionNo: string;
  name: string;
  className: string;
  section: string;
  /** Mandatory Father Name (synced with legacy parentName for backward compatibility) */
  fatherName?: string;
  /** Mandatory Mother Name on enrollment */
  motherName?: string;
  /** Optional Guardian Name */
  guardianName?: string;
  /** Optional Guardian Email */
  guardianEmail?: string;
  /** Legacy compatibility field mirrored from fatherName / guardianName */
  parentName: string;
  /** Legacy compatibility field mirrored from optional guardianEmail */
  parentEmail: string;
  loginId: string;
  password: string;
  phone?: string;
  contactPhone?: string;
  gender?: StudentGender;
  photoUrl?: string;
  /** Principal/Admin-only monthly tuition fee in PKR (never exposed to STUDENT_PARENT UI) */
  monthlyFee: number;
  /** Optional assigned transport van/driver ID (campus-scoped) */
  assignedDriverId?: string | null;
  admissionDate?: string; // YYYY-MM-DD
  status: 'Active';
}

export interface AddStudentInput {
  schoolId: string;
  name: string;
  admissionNo?: string;
  className: string;
  section: string;
  fatherName: string;
  motherName: string;
  guardianName?: string;
  guardianEmail?: string;
  email?: string;
  loginId: string;
  password: string;
  phone: string;
  contactPhone?: string;
  gender: StudentGender;
  monthlyFee: number;
  assignedDriverId?: string | null;
  photoUrl?: string;
  admissionDate?: string;
}

export interface UpdateStudentDetailsInput {
  className?: string;
  section?: string;
  fatherName?: string;
  motherName?: string;
  guardianName?: string;
  guardianEmail?: string;
  phone?: string;
  contactPhone?: string;
  gender?: StudentGender;
  monthlyFee?: number;
  assignedDriverId?: string | null;
  photoUrl?: string | null;
}

/** Returns student's Father Name with graceful fallback to legacy parentName/guardianName records. */
export function getStudentFatherName(
  student: Pick<StudentRecord, 'fatherName' | 'parentName' | 'guardianName'>
): string {
  return (
    student.fatherName?.trim() ||
    student.parentName?.trim() ||
    student.guardianName?.trim() ||
    'Not Provided'
  );
}

/** Returns student's emergency contact phone with graceful fallback across contactPhone/phone. */
export function getStudentContactPhone(
  student: Pick<StudentRecord, 'contactPhone' | 'phone'>
): string {
  return student.contactPhone?.trim() || student.phone?.trim() || 'Not Provided';
}

/** Safe fallback default monthly tuition fee (PKR) for legacy localStorage student records. */
export function getDefaultStudentMonthlyFee(className: string): number {
  const normalized = normalizeClassLabel(className);
  if (
    normalized === 'Playgroup' ||
    normalized === 'Nursery' ||
    normalized === 'Preschool' ||
    normalized === 'Prep'
  ) {
    return 7500;
  }
  if (
    normalized === 'Class 1' ||
    normalized === 'Class 2' ||
    normalized === 'Class 3' ||
    normalized === 'Class 4' ||
    normalized === 'Class 5'
  ) {
    return 9500;
  }
  if (normalized === 'Class 6' || normalized === 'Class 7' || normalized === 'Class 8') {
    return 12500;
  }
  return 14500;
}

export interface AddStudentResult {
  ok: boolean;
  student?: StudentRecord;
  error?: string;
  capReached?: boolean;
  planLimit?: number;
  currentCount?: number;
}

export interface PlanStudentCapacity {
  limit: number | null;
  planLabel: string;
}

/**
 * Subscription plan student enrollment caps:
 * - 7-Day Trial => Unlimited (`null`)
 * - Dynamic match against `plans` list (if provided), falling back to legacy name matching.
 */
export function resolveSchoolPlan(
  school: School,
  plans: SubscriptionPlan[] = SUBSCRIPTION_PLANS
): SubscriptionPlan | undefined {
  if (school.planId) {
    const byId = plans.find((p) => p.id === school.planId);
    if (byId) return byId;
  }
  const normalized = (school.planName || '').toLowerCase();
  const byName = plans.find((p) => p.name.toLowerCase() === normalized);
  if (byName) return byName;

  if (normalized.includes('starter') || normalized.includes('single')) {
    return plans.find(
      (p) => p.id === 'starter' || p.name.toLowerCase().includes('single')
    );
  }
  if (normalized.includes('growth')) {
    return plans.find(
      (p) => p.id === 'growth' || p.name.toLowerCase().includes('growth')
    );
  }
  if (normalized.includes('enterprise') || normalized.includes('premium') || normalized.includes('multi')) {
    return plans.find(
      (p) => p.id === 'enterprise' || p.name.toLowerCase().includes('multi')
    );
  }
  return undefined;
}

export function getEffectiveMonthlyFee(
  school: School,
  plans: SubscriptionPlan[] = SUBSCRIPTION_PLANS
): number {
  if (typeof school.customMonthlyFee === 'number' && !Number.isNaN(school.customMonthlyFee)) {
    return Math.max(0, school.customMonthlyFee);
  }
  const matchedPlan = resolveSchoolPlan(school, plans);
  if (matchedPlan) {
    return school.billingCycle === 'yearly'
      ? matchedPlan.yearlyMonthlyPrice
      : matchedPlan.monthlyPrice;
  }
  return 0;
}

export function getPlanStudentCap(
  school: School,
  plans: SubscriptionPlan[] = SUBSCRIPTION_PLANS
): PlanStudentCapacity {
  if (school.subscriptionStatus === 'trial') {
    return { limit: null, planLabel: '7-Day Free Trial (Unlimited)' };
  }
  const matched = resolveSchoolPlan(school, plans);
  if (matched) {
    if (matched.maxStudents === null) {
      return { limit: null, planLabel: `${matched.name} (Unlimited)` };
    }
    return {
      limit: matched.maxStudents,
      planLabel: `${matched.name} (${formatNumber(matched.maxStudents)} max)`,
    };
  }
  const normalized = (school.planName || '').toLowerCase();
  if (normalized.includes('starter') || normalized.includes('single')) {
    return { limit: 500, planLabel: 'Single Campus (500 max)' };
  }
  if (normalized.includes('growth')) {
    return { limit: 1500, planLabel: 'Growth Campus (1,500 max)' };
  }
  return { limit: null, planLabel: `${school.planName || 'Multi-Branch'} (Unlimited)` };
}

/**
 * Generates a guaranteed globally unique Student ID / Roll Number across all
 * students and linkedChildren (e.g., ADM-2026-0001). Never collides with any
 * existing record across any campus.
 */
export function generateUniqueStudentRollNumber(
  students: Pick<StudentRecord, 'admissionNo' | 'schoolId'>[],
  linkedChildren: Pick<LinkedChild, 'rollNumber'>[] = [],
  _schoolId?: string
): string {
  const year = new Date().getFullYear();
  const existingSet = new Set<string>();

  for (const s of students) {
    if (s.admissionNo) {
      existingSet.add(s.admissionNo.trim().toLowerCase());
    }
  }
  for (const child of linkedChildren) {
    if (child.rollNumber) {
      existingSet.add(child.rollNumber.trim().toLowerCase());
    }
  }

  let seq = 1;
  let candidate = `ADM-${year}-${String(seq).padStart(4, '0')}`;
  while (existingSet.has(candidate.toLowerCase())) {
    seq += 1;
    candidate = `ADM-${year}-${String(seq).padStart(4, '0')}`;
  }
  return candidate;
}

export function suggestNextAdmissionNo(
  students: StudentRecord[],
  schoolId: string,
  linkedChildren: LinkedChild[] = []
): string {
  return generateUniqueStudentRollNumber(students, linkedChildren, schoolId);
}

export function getSchoolEmailDomain(school: School | null | undefined): string {
  const adminEmail = school?.adminEmail?.trim().toLowerCase() ?? '';
  const atIdx = adminEmail.indexOf('@');
  if (atIdx !== -1 && atIdx < adminEmail.length - 1) {
    return adminEmail.slice(atIdx + 1);
  }
  const code = school?.code?.trim().toLowerCase().replace(/[^a-z0-9-]/g, '') || 'educore';
  return `${code}.edu`;
}

export function suggestStudentLoginId(
  name: string,
  admissionNo: string,
  school: School | null | undefined,
  existingLoginIds: string[] = []
): string {
  const domain = getSchoolEmailDomain(school);
  const taken = new Set(existingLoginIds.map((id) => id.trim().toLowerCase()));

  const cleanNameParts = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter(Boolean);

  const admSlug = admissionNo
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]/g, '');

  const baseLocal =
    cleanNameParts.length >= 2
      ? `${cleanNameParts[0]}.${cleanNameParts[cleanNameParts.length - 1]}`
      : cleanNameParts.length === 1
      ? cleanNameParts[0]
      : `std.${admSlug || 'student'}`;

  const primary = `${baseLocal}@${domain}`;
  if (!taken.has(primary)) return primary;

  if (admSlug) {
    const withAdm = `${baseLocal}.${admSlug}@${domain}`;
    if (!taken.has(withAdm)) return withAdm;
  }

  let counter = 2;
  while (taken.has(`${baseLocal}${counter}@${domain}`)) {
    counter += 1;
  }
  return `${baseLocal}${counter}@${domain}`;
}

export function generateRandomStudentPassword(): string {
  const digits = Math.floor(1000 + Math.random() * 9000);
  const prefixes = ['edu', 'std', 'cam', 'sch'];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  return `${prefix}-${digits}`;
}

export type EmployeeAttendanceStatus = 'Present' | 'Late' | 'Absent' | 'Half Day' | 'On Leave';
export type EmployeeAttendanceSource = 'ADMIN' | 'MOBILE_GPS';
export type EmployeeCheckoutSource = 'ADMIN' | 'MOBILE_GPS' | 'SYSTEM_AUTO_5PM';

export interface EmployeeAttendanceRecord {
  id: string;
  schoolId: string;
  staffId: string;
  date: string; // YYYY-MM-DD
  status: EmployeeAttendanceStatus;
  remarks: string;
  /** Optional check-in time in 24-hour HH:mm format (Asia/Karachi PKT). */
  checkInTime?: string;
  /** Optional check-out time in 24-hour HH:mm format (Asia/Karachi PKT). */
  checkOutTime?: string;
  /** True when the record was automatically closed at 17:00 PKT by the system. */
  autoCheckedOut?: boolean;
  /** Source of the check-out timestamp ('ADMIN', 'MOBILE_GPS', or 'SYSTEM_AUTO_5PM'). */
  checkoutSource?: EmployeeCheckoutSource;
  /** True when arrival exceeded shiftStartTime + graceMinutes or status was marked Late. */
  isLate?: boolean;
  /** Minutes strictly past shiftStartTime + graceMinutes (0 when on time). */
  lateMinutes?: number;
  /** True when an admin explicitly picked a status overriding automatic check-in detection. */
  manualOverride?: boolean;
  /** Snapshot of employee shift start time when attendance was saved. */
  appliedShiftStartTime?: string;
  /** Snapshot of employee shift end time when attendance was saved. */
  appliedShiftEndTime?: string;
  /** Snapshot of employee grace period in minutes when attendance was saved. */
  appliedGraceMinutes?: number;
  /** Source of the attendance record ('ADMIN' manual roll call vs 'MOBILE_GPS' self check-in/out). */
  source?: EmployeeAttendanceSource;
  /** True when employee coordinates were verified inside the active campus geofence. */
  locationVerified?: boolean;
  /** Rounded Haversine distance in meters from campus center at verification time. */
  distanceMeters?: number;
  /** Reported browser GPS accuracy in meters at verification time. */
  accuracyMeters?: number;
  /** Captured latitude at verification time (audit reference). */
  capturedLat?: number;
  /** Captured longitude at verification time (audit reference). */
  capturedLng?: number;
}

export type StudentAttendanceStatus = 'Present' | 'Absent' | 'Late' | 'Leave';

export interface StudentAttendanceRecord {
  id: string;
  schoolId: string;
  studentId: string;
  className: string;
  section: string;
  date: string; // YYYY-MM-DD
  status: StudentAttendanceStatus;
  remarks: string;
}

export type LeaveApplicantType = 'EMPLOYEE' | 'STUDENT';
export type LeaveType = 'Casual' | 'Sick' | 'Annual' | 'Emergency';
export type LeaveRequestStatus = 'Pending' | 'Approved' | 'APPROVED' | 'Rejected';
export type LeavePayType = 'PAID' | 'UNPAID' | null;
export type LeaveDecision = 'PAID' | 'UNPAID' | 'APPROVED' | 'REJECTED';
export type LeaveDisplayBadge =
  | 'Paid Approved'
  | 'Unpaid Approved'
  | 'Approved'
  | 'Rejected'
  | 'Pending';

export interface LeaveRequest {
  id: string;
  schoolId: string;
  applicantType: LeaveApplicantType;
  applicantId: string;
  applicantName: string;
  applicantMeta: string;
  leaveType: LeaveType;
  fromDate: string; // YYYY-MM-DD
  toDate: string; // YYYY-MM-DD
  daysCount: number;
  reason: string;
  status: LeaveRequestStatus;
  /** Tracks whether an approved employee leave was granted as Paid ('PAID') or Unpaid ('UNPAID'); null for students, Pending, or Rejected */
  payType: LeavePayType;
  reviewNote: string;
  reviewedAt: string | null;
  reviewedBy?: string | null;
}

export function isLeaveApproved(status: LeaveRequestStatus): boolean {
  return status === 'Approved' || status === 'APPROVED';
}

export function resolveLeavePayType(
  status: LeaveRequestStatus,
  payType?: LeavePayType,
  applicantType?: LeaveApplicantType
): LeavePayType {
  if (!isLeaveApproved(status) || applicantType === 'STUDENT') return null;
  return payType === 'UNPAID' ? 'UNPAID' : 'PAID';
}

export function getLeaveDisplayBadge(
  req: Pick<LeaveRequest, 'status' | 'payType' | 'applicantType'>
): LeaveDisplayBadge {
  if (isLeaveApproved(req.status)) {
    if (req.applicantType === 'STUDENT') return 'Approved';
    return req.payType === 'UNPAID' ? 'Unpaid Approved' : 'Paid Approved';
  }
  if (req.status === 'Rejected') return 'Rejected';
  return 'Pending';
}

export interface ApplyLeaveInput {
  schoolId: string;
  applicantType: LeaveApplicantType;
  applicantId: string;
  applicantName: string;
  applicantMeta: string;
  leaveType: LeaveType;
  fromDate: string;
  toDate: string;
  daysCount: number;
  reason: string;
}

export function getTodayIsoDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function offsetIsoDate(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function calculateInclusiveDays(fromDate: string, toDate: string): number {
  if (!fromDate || !toDate) return 0;
  const start = new Date(`${fromDate}T00:00:00`);
  const end = new Date(`${toDate}T00:00:00`);
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diff >= 0 ? diff + 1 : 0;
}

export function formatIsoDateReadable(isoDate: string): string {
  if (!isoDate) return '—';
  const trimmed = isoDate.trim();
  const dateOnlyMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  const parsed = dateOnlyMatch
    ? new Date(
        parseInt(dateOnlyMatch[1], 10),
        parseInt(dateOnlyMatch[2], 10) - 1,
        parseInt(dateOnlyMatch[3], 10)
      )
    : new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(parsed);
}

/** Formats a day-of-month integer as an ordinal string (e.g., 1 -> "1st", 10 -> "10th"). */
export function formatOrdinalDay(day: number): string {
  const safe = Math.max(1, Math.round(Number(day) || 10));
  const mod100 = safe % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${safe}th`;
  switch (safe % 10) {
    case 1:
      return `${safe}st`;
    case 2:
      return `${safe}nd`;
    case 3:
      return `${safe}rd`;
    default:
      return `${safe}th`;
  }
}

/* ============================================================================
 * PHASE 4: MARKS, HOMEWORK, YEARLY CALENDAR & LESSON PLANS TYPES
 * ========================================================================== */

export type ExamName = 'Monthly Test' | 'Midterm Exam' | 'Final Exam';
export type ExamMarkStatus = 'Draft' | 'Published';
export type LetterGrade = 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';

export const EXAM_NAMES: ExamName[] = ['Monthly Test', 'Midterm Exam', 'Final Exam'];

export const DEFAULT_SUBJECTS: string[] = [
  'Mathematics',
  'English Language',
  'English Literature',
  'Urdu',
  'Sindhi',
  'Islamiat',
  'Pak Studies',
  'History',
  'General Science',
  'Physics',
  'Chemistry',
  'Biology',
  'Computer Science',
  'Social Studies',
];

/** Backward-compatible alias pointing to canonical default subjects list */
export const ACADEMIC_SUBJECTS: string[] = DEFAULT_SUBJECTS;

export type CustomSubjectsBySchool = Record<string, string[]>;

export interface AddCustomSubjectResult {
  ok: boolean;
  subject?: string;
  error?: string;
}

export interface ExamMarkRecord {
  id: string;
  schoolId: string;
  studentId: string;
  studentName: string;
  admissionNo: string;
  className: string;
  section: string;
  examName: ExamName;
  subject: string;
  obtainedMarks: number;
  totalMarks: number;
  status: ExamMarkStatus;
  updatedAt: string; // ISO timestamp
}

export interface SaveExamMarkEntryInput {
  studentId: string;
  studentName: string;
  admissionNo: string;
  className: string;
  section: string;
  obtainedMarks: number;
}

export interface HomeworkItem {
  id: string;
  schoolId: string;
  className: string;
  section: string;
  subject: string;
  title: string;
  instructions: string;
  dueDate: string; // YYYY-MM-DD (Today-only on newly published homework)
  attachmentName?: string;
  attachmentFileName?: string;
  attachmentFileSize?: number;
  attachmentDataUrl?: string;
  assignedBy: string;
  createdAt: string; // ISO timestamp
  completedStudentIds: string[];
}

export interface CreateHomeworkInput {
  schoolId: string;
  className: string;
  section: string;
  subject: string;
  title: string;
  instructions: string;
  dueDate: string;
  attachmentName?: string;
  attachmentFileName?: string;
  attachmentFileSize?: number;
  attachmentDataUrl?: string;
  assignedBy: string;
}

export interface CreateHomeworkResult {
  ok: boolean;
  homework?: HomeworkItem;
  error?: string;
}

export interface StudentHomeworkSubmission {
  key: string; // `${homeworkId}_${studentId}`
  homeworkId: string;
  studentId: string;
  schoolId: string;
  studentName: string;
  admissionNo: string;
  fileName: string;
  fileSize: number;
  dataUrl: string;
  submittedAt: string; // ISO timestamp
}

export interface SubmitHomeworkPdfInput {
  homeworkId: string;
  studentId: string;
  schoolId: string;
  studentName: string;
  admissionNo: string;
  fileName: string;
  fileSize: number;
  dataUrl: string;
}

export interface SubmitHomeworkPdfResult {
  ok: boolean;
  submission?: StudentHomeworkSubmission;
  error?: string;
}

export type StudentSubmissionsMap = Record<string, StudentHomeworkSubmission>;

export type CalendarEventCategory = 'Holiday' | 'Exam' | 'PTM' | 'School Event';

export const CALENDAR_CATEGORIES: CalendarEventCategory[] = [
  'Holiday',
  'Exam',
  'PTM',
  'School Event',
];

export interface CalendarEvent {
  id: string;
  schoolId: string;
  title: string;
  category: CalendarEventCategory;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  description: string;
}

export interface CreateCalendarEventInput {
  schoolId: string;
  title: string;
  category: CalendarEventCategory;
  startDate: string;
  endDate: string;
  description: string;
}

export type LessonPlanStatus = 'Planned' | 'In Progress' | 'Completed';

export const LESSON_PLAN_STATUSES: LessonPlanStatus[] = [
  'Planned',
  'In Progress',
  'Completed',
];

/** Backward-compatible alias pointing to the canonical EduCore class list */
export const LESSON_PLAN_CLASS_OPTIONS: string[] = [...ALL_CLASS_OPTIONS];

export const LESSON_PLAN_SECTION_OPTIONS: string[] = [
  'Section A',
  'Section B',
  'Section C',
];

/**
 * Maps legacy individual Grade labels (e.g. "Grade 8") or Early Years names
 * to their canonical EduCore ClassOption.
 */
export function resolveLessonPlanClassGroup(className: string): ClassOption {
  return normalizeClassLabel(className);
}

export interface LessonPlan {
  id: string;
  schoolId: string;
  teacherName: string;
  teacherId?: string;
  authorEmail?: string;
  createdBy?: string;
  className: string;
  section: string;
  subject: string;
  weekLabel: string;
  targetDate: string; // YYYY-MM-DD
  topic: string;
  objectives: string;
  teachingMethod: string;
  resources?: string;
  attachmentFileName?: string;
  attachmentFileSize?: number;
  attachmentDataUrl?: string;
  status: LessonPlanStatus;
  adminReviewed: boolean;
  adminNote?: string;
  createdAt?: string;
  updatedAt?: string;
  lastEditedAt?: string;
  lastEditedBy?: string;
}

export interface CreateLessonPlanInput {
  schoolId: string;
  teacherName: string;
  teacherId?: string;
  authorEmail?: string;
  createdBy?: string;
  className: string;
  section: string;
  subject: string;
  weekLabel: string;
  targetDate: string;
  topic: string;
  objectives: string;
  teachingMethod: string;
  resources?: string;
  attachmentFileName?: string;
  attachmentFileSize?: number;
  attachmentDataUrl?: string;
}

export interface CreateLessonPlanResult {
  ok: boolean;
  lessonPlan?: LessonPlan;
  error?: string;
}

export interface UpdateLessonPlanInput {
  className: string;
  section: string;
  subject: string;
  weekLabel: string;
  targetDate: string;
  topic: string;
  objectives: string;
  teachingMethod: string;
  resources?: string;
  status?: LessonPlanStatus;
  attachmentFileName?: string;
  attachmentFileSize?: number;
  attachmentDataUrl?: string | null;
  removeAttachment?: boolean;
}

export interface UpdateLessonPlanResult {
  ok: boolean;
  lessonPlan?: LessonPlan;
  error?: string;
}

export interface LessonPlanEditAuthContext {
  role: UserRole;
  activeSchoolId: string;
  currentUser?: Pick<AuthUser, 'id' | 'email' | 'name' | 'staffId'> | null;
  currentStaffMember?: Pick<
    StaffMember,
    'id' | 'email' | 'name' | 'schoolId' | 'assignedClasses' | 'assignedSections'
  > | null;
}

export function isTeacherLessonPlanOwner(
  plan: Pick<LessonPlan, 'teacherId' | 'authorEmail' | 'createdBy' | 'teacherName'>,
  ctx: Pick<LessonPlanEditAuthContext, 'currentUser' | 'currentStaffMember'>
): boolean {
  const staffId = ctx.currentStaffMember?.id;
  if (staffId && plan.teacherId && plan.teacherId === staffId) {
    return true;
  }

  const userId = ctx.currentUser?.id;
  if (userId && plan.createdBy && plan.createdBy === userId) {
    return true;
  }

  const userEmail = (ctx.currentStaffMember?.email || ctx.currentUser?.email || '')
    .trim()
    .toLowerCase();
  if (userEmail && plan.authorEmail && plan.authorEmail.trim().toLowerCase() === userEmail) {
    return true;
  }

  const authorOrUserName = (ctx.currentStaffMember?.name || ctx.currentUser?.name || '')
    .trim()
    .toLowerCase();
  if (authorOrUserName && plan.teacherName.trim().toLowerCase() === authorOrUserName) {
    return true;
  }

  return false;
}

export function canEditLessonPlan(
  plan: LessonPlan,
  ctx: LessonPlanEditAuthContext
): boolean {
  if (!ctx.activeSchoolId || plan.schoolId !== ctx.activeSchoolId) {
    return false;
  }

  if (ctx.role === 'SCHOOL_ASSOCIATE_ADMIN' || ctx.role === 'STUDENT_PARENT') {
    return false;
  }

  if (ctx.role === 'SUPER_ADMIN' || ctx.role === 'SCHOOL_ADMIN') {
    return true;
  }

  if (ctx.role === 'TEACHER') {
    if (isTeacherLessonPlanOwner(plan, ctx)) {
      return true;
    }

    const assignedClasses = normalizeAssignedClasses(ctx.currentStaffMember?.assignedClasses);
    if (assignedClasses.length > 0) {
      const planClass = normalizeClassLabel(plan.className);
      if (!assignedClasses.includes(planClass)) {
        return false;
      }
      const assignedSections = normalizeAssignedSections(ctx.currentStaffMember?.assignedSections);
      if (assignedSections.length > 0) {
        const planSection = normalizeSectionName(plan.section).toLowerCase();
        return assignedSections.some((sec) => sec.toLowerCase() === planSection);
      }
      return true;
    }
  }

  return false;
}

export function computeGradeFromPercentage(percentage: number): LetterGrade {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B';
  if (percentage >= 60) return 'C';
  if (percentage >= 50) return 'D';
  return 'F';
}

/* ============================================================================
 * TRANSPORT & DRIVERS MANAGEMENT TYPES
 * ========================================================================== */

export type DriverTransportType = 'SCHOOL_VAN' | 'OUTSOURCED';
export type VanType = 'SCHOOL_VAN' | 'OUTSOURCE_VAN';

export type DriverStatus = 'ACTIVE' | 'INACTIVE';

export const VAN_NAME_PRESETS: string[] = [
  'Suzuki Bolan',
  'Toyota HiAce',
  'Suzuki Every',
  'Honda BR-V',
  'Other Van',
];

export interface DriverRecord {
  id: string;
  schoolId: string;
  driverName: string;
  contactNo: string;
  transportType: DriverTransportType;
  /** Legacy compatibility field mirrored from transportType ('SCHOOL_VAN' | 'OUTSOURCE_VAN') */
  vanType: VanType;
  vanName: string;
  vehicleNumber: string;
  routeArea?: string;
  /** Principal-only monthly salary in PKR for SCHOOL_VAN drivers (always 0 for OUTSOURCED) */
  monthlySalary?: number;
  assignedStudentsCount?: number;
  status: DriverStatus;
  createdAt: string; // ISO timestamp
}

export interface AddDriverInput {
  schoolId: string;
  driverName: string;
  contactNo: string;
  transportType?: DriverTransportType;
  vanType?: VanType;
  vanName: string;
  vehicleNumber: string;
  routeArea?: string;
  monthlySalary?: number;
  assignedStudentsCount?: number;
  status?: DriverStatus;
}

export interface UpdateDriverInput {
  driverName?: string;
  contactNo?: string;
  transportType?: DriverTransportType;
  vanType?: VanType;
  vanName?: string;
  vehicleNumber?: string;
  routeArea?: string;
  monthlySalary?: number;
  assignedStudentsCount?: number;
  status?: DriverStatus;
}

export function normalizeDriverTransportType(
  transportType?: unknown,
  vanType?: unknown
): DriverTransportType {
  if (
    transportType === 'OUTSOURCED' ||
    transportType === 'OUTSOURCE_VAN' ||
    vanType === 'OUTSOURCE_VAN' ||
    vanType === 'OUTSOURCED'
  ) {
    return 'OUTSOURCED';
  }
  return 'SCHOOL_VAN';
}

export function toLegacyVanType(transportType: DriverTransportType): VanType {
  return transportType === 'OUTSOURCED' ? 'OUTSOURCE_VAN' : 'SCHOOL_VAN';
}

export function getDriverTransportLabel(
  driver: Pick<DriverRecord, 'transportType' | 'vanType'>
): string {
  return normalizeDriverTransportType(driver.transportType, driver.vanType) === 'SCHOOL_VAN'
    ? 'School Van'
    : 'Outsourced';
}

export function formatDriverSelectOption(
  driver: Pick<
    DriverRecord,
    'vanName' | 'vehicleNumber' | 'driverName' | 'transportType' | 'vanType' | 'routeArea'
  >
): string {
  const typeLabel = getDriverTransportLabel(driver);
  const routePart = driver.routeArea ? ` · ${driver.routeArea}` : '';
  return `${driver.vehicleNumber} (${driver.vanName}) — ${driver.driverName} (${typeLabel}${routePart})`;
}

/* ============================================================================
 * FEE SLIPS & VOUCHERS TYPES (CAMPUS-SCOPED, PKR)
 * ========================================================================== */

export type FeeSlipStatus = 'PAID' | 'PARTIAL' | 'UNPAID';

export type FeeSlipPaymentMethod =
  | 'Cash'
  | 'Bank Transfer'
  | 'JazzCash / Easypaisa'
  | 'Card';

export const FEE_SLIP_PAYMENT_METHODS: FeeSlipPaymentMethod[] = [
  'Cash',
  'Bank Transfer',
  'JazzCash / Easypaisa',
  'Card',
];

export const FEE_BILLING_MONTH_PRESETS: string[] = [
  'November 2026',
  'December 2026',
  'January 2027',
  'February 2027',
  'March 2027',
];

export interface FeeChargeItem {
  id: string;
  label: string;
  amount: number; // PKR (>= 0)
}

export const VOUCHER_COPY_LABELS = ['Bank Copy', 'Student Copy', 'School Copy'] as const;
export type VoucherCopyLabel = (typeof VOUCHER_COPY_LABELS)[number];

export interface BankAccountInfo {
  bankName: string;
  accountTitle: string;
  accountNumber: string;
  iban: string;
}

export type BankAccountActiveMode = 'PRIMARY' | 'SECONDARY' | 'BOTH';

export interface BankAccountSettings {
  primary: BankAccountInfo;
  secondary: BankAccountInfo;
  activeMode: BankAccountActiveMode;
}

export type BankAccountSettingsBySchool = Record<string, BankAccountSettings>;

export interface ResolvedBankAccountEntry {
  role: 'PRIMARY' | 'SECONDARY';
  label: string;
  account: BankAccountInfo;
}

export function createDefaultBankAccountSettings(schoolName = 'School Campus'): BankAccountSettings {
  const safeTitle = (schoolName || 'School Campus').trim();
  return {
    primary: {
      bankName: 'HBL (Habib Bank Limited)',
      accountTitle: `${safeTitle} Fee Collection`,
      accountNumber: '0142-79014825-03',
      iban: 'PK36HABB0001427901482503',
    },
    secondary: {
      bankName: 'Meezan Bank Limited',
      accountTitle: `${safeTitle} Backup Account`,
      accountNumber: '0214-01059283-01',
      iban: 'PK82MEZN0002140105928301',
    },
    activeMode: 'PRIMARY',
  };
}

export function normalizeBankAccountInfo(
  raw?: Partial<BankAccountInfo> | null,
  fallback?: BankAccountInfo
): BankAccountInfo {
  return {
    bankName: typeof raw?.bankName === 'string' ? raw.bankName.trim() : fallback?.bankName ?? '',
    accountTitle:
      typeof raw?.accountTitle === 'string' ? raw.accountTitle.trim() : fallback?.accountTitle ?? '',
    accountNumber:
      typeof raw?.accountNumber === 'string'
        ? raw.accountNumber.trim()
        : fallback?.accountNumber ?? '',
    iban: typeof raw?.iban === 'string' ? raw.iban.trim().toUpperCase().replace(/\s+/g, '') : fallback?.iban ?? '',
  };
}

export function normalizeBankAccountSettings(
  raw?: Partial<BankAccountSettings> | null,
  schoolName = 'School Campus'
): BankAccountSettings {
  const defaults = createDefaultBankAccountSettings(schoolName);
  const rawMode = String(raw?.activeMode ?? defaults.activeMode).toUpperCase();
  const activeMode: BankAccountActiveMode =
    rawMode === 'SECONDARY' ? 'SECONDARY' : rawMode === 'BOTH' ? 'BOTH' : 'PRIMARY';
  return {
    primary: normalizeBankAccountInfo(raw?.primary, defaults.primary),
    secondary: normalizeBankAccountInfo(raw?.secondary, defaults.secondary),
    activeMode,
  };
}

export function isBankAccountConfigured(account?: Partial<BankAccountInfo> | null): boolean {
  if (!account) return false;
  return Boolean(
    (account.iban && account.iban.trim()) ||
      (account.accountNumber && account.accountNumber.trim()) ||
      (account.bankName && account.bankName.trim())
  );
}

export function resolveActiveBankAccounts(
  settings?: BankAccountSettings | null
): ResolvedBankAccountEntry[] {
  if (!settings) return [];
  const primaryValid = isBankAccountConfigured(settings.primary);
  const secondaryValid = isBankAccountConfigured(settings.secondary);
  const entries: ResolvedBankAccountEntry[] = [];

  if (settings.activeMode === 'PRIMARY' && primaryValid) {
    entries.push({ role: 'PRIMARY', label: 'Primary Bank', account: settings.primary });
  } else if (settings.activeMode === 'SECONDARY' && secondaryValid) {
    entries.push({ role: 'SECONDARY', label: 'Backup Bank', account: settings.secondary });
  } else if (settings.activeMode === 'BOTH') {
    if (primaryValid) {
      entries.push({ role: 'PRIMARY', label: 'Primary', account: settings.primary });
    }
    if (secondaryValid) {
      entries.push({ role: 'SECONDARY', label: 'Backup', account: settings.secondary });
    }
  } else if (primaryValid) {
    entries.push({ role: 'PRIMARY', label: 'Primary Bank', account: settings.primary });
  } else if (secondaryValid) {
    entries.push({ role: 'SECONDARY', label: 'Backup Bank', account: settings.secondary });
  }

  return entries;
}

export function normalizeExtraCharges(items?: FeeChargeItem[] | null): FeeChargeItem[] {
  if (!Array.isArray(items) || items.length === 0) return [];
  const cleaned: FeeChargeItem[] = [];
  items.forEach((item, idx) => {
    if (!item || typeof item !== 'object') return;
    const label = typeof item.label === 'string' ? item.label.trim().replace(/\s+/g, ' ') : '';
    const amount = Math.max(0, Math.round(Number(item.amount) || 0));
    if (!label || amount <= 0) return;
    const id =
      typeof item.id === 'string' && item.id.trim()
        ? item.id.trim()
        : `chg-${Date.now()}-${idx}`;
    cleaned.push({ id, label, amount });
  });
  return cleaned;
}

export function getExtraChargesTotal(items?: FeeChargeItem[] | null): number {
  if (!Array.isArray(items) || items.length === 0) return 0;
  let sum = 0;
  for (const item of items) {
    const amount = Math.max(0, Math.round(Number(item?.amount) || 0));
    if (item?.label?.trim() && amount > 0) {
      sum += amount;
    }
  }
  return sum;
}

export interface LateFeePolicy {
  /** Day of month (1-28) up to which NO late fee applies. Default: 10 (1st-10th grace period). */
  graceDay: number;
  /** Default late fee amount in PKR applied when past graceDay and auto-apply is enabled. */
  defaultLateFeeAmount: number;
  /** Automatically apply defaultLateFeeAmount when reference/due date is after graceDay. */
  autoApplyAfterGrace: boolean;
}

export type LateFeePolicyBySchool = Record<string, LateFeePolicy>;

export type LateFeeResolutionSource = 'GRACE' | 'AUTO' | 'MANUAL' | 'DISABLED';

export interface LateFeeResolution {
  lateFeeAmount: number;
  isPastGrace: boolean;
  graceDay: number;
  dayOfMonth: number | null;
  source: LateFeeResolutionSource;
}

export function createDefaultLateFeePolicy(): LateFeePolicy {
  return {
    graceDay: 10,
    defaultLateFeeAmount: 500,
    autoApplyAfterGrace: true,
  };
}

export function normalizeLateFeePolicy(raw?: Partial<LateFeePolicy> | null): LateFeePolicy {
  const defaults = createDefaultLateFeePolicy();
  const rawGrace = Number(raw?.graceDay);
  const graceDay = Number.isFinite(rawGrace)
    ? Math.min(28, Math.max(1, Math.round(rawGrace)))
    : defaults.graceDay;
  const rawAmount = Number(raw?.defaultLateFeeAmount);
  const defaultLateFeeAmount = Number.isFinite(rawAmount)
    ? Math.max(0, Math.round(rawAmount))
    : defaults.defaultLateFeeAmount;
  const autoApplyAfterGrace =
    typeof raw?.autoApplyAfterGrace === 'boolean'
      ? raw.autoApplyAfterGrace
      : defaults.autoApplyAfterGrace;
  return {
    graceDay,
    defaultLateFeeAmount,
    autoApplyAfterGrace,
  };
}

/** Extracts the calendar day (1..31) from a YYYY-MM-DD string safely with zero timezone drift. */
export function getDateDayOfMonth(isoDate?: string | null): number | null {
  if (typeof isoDate !== 'string') return null;
  const match = isoDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const day = parseInt(match[3], 10);
  return Number.isFinite(day) && day >= 1 && day <= 31 ? day : null;
}

/** Returns true strictly when the date's day-of-month exceeds graceDay (default 10 => 1st-10th grace = false, 11+ = true). */
export function isPastLateFeeGracePeriod(
  referenceDate?: string | null,
  graceDay = 10
): boolean {
  const day = getDateDayOfMonth(referenceDate);
  if (day === null) return false;
  const safeGrace = Math.min(28, Math.max(1, Math.round(Number(graceDay) || 10)));
  return day > safeGrace;
}

export function resolveLateFeeAmount(params: {
  referenceDate?: string | null;
  policy?: LateFeePolicy | null;
  manualOverrideAmount?: number | null;
  isManualOverride?: boolean;
  autoApply?: boolean;
}): LateFeeResolution {
  const policy = normalizeLateFeePolicy(params.policy);
  const dayOfMonth = getDateDayOfMonth(params.referenceDate);
  const isPastGrace = dayOfMonth !== null && dayOfMonth > policy.graceDay;

  if (params.isManualOverride) {
    return {
      lateFeeAmount: Math.max(0, Math.round(Number(params.manualOverrideAmount) || 0)),
      isPastGrace,
      graceDay: policy.graceDay,
      dayOfMonth,
      source: 'MANUAL',
    };
  }

  const autoApply =
    typeof params.autoApply === 'boolean' ? params.autoApply : policy.autoApplyAfterGrace;
  if (!autoApply) {
    return {
      lateFeeAmount: 0,
      isPastGrace,
      graceDay: policy.graceDay,
      dayOfMonth,
      source: 'DISABLED',
    };
  }

  if (isPastGrace) {
    return {
      lateFeeAmount: policy.defaultLateFeeAmount,
      isPastGrace: true,
      graceDay: policy.graceDay,
      dayOfMonth,
      source: 'AUTO',
    };
  }

  return {
    lateFeeAmount: 0,
    isPastGrace: false,
    graceDay: policy.graceDay,
    dayOfMonth,
    source: 'GRACE',
  };
}

export interface FeeSlip {
  id: string;
  slipNumber: string; // e.g., SLIP-2026-1042
  schoolId: string;
  campusName: string;
  studentId?: string;
  studentName: string;
  rollNumber?: string;
  className: string; // Canonical EduCore ClassOption
  section?: string;
  billingMonth: string; // e.g., December 2026
  issueDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  tuitionFee: number; // PKR
  transportFee?: number; // PKR
  otherCharges?: number; // PKR (legacy lump-sum exam/lab/activity)
  extraCharges?: FeeChargeItem[]; // PKR (itemized Exam Fee, Picnic Fee, custom charges)
  lateFeeAmount?: number; // PKR (actually charged late fee when paid after graceDay or manually applied; 0 on fresh issued vouchers)
  lateFeeAfterDueDate?: number; // PKR (scheduled dynamic late fee shown for "After 10th" — NOT baked into base payable)
  isLateFeeManualOverride?: boolean;
  discount?: number; // PKR
  paidAmount: number; // PKR
  status: FeeSlipStatus;
  paymentMethod?: FeeSlipPaymentMethod;
  remarks?: string;
}

export type FeeVoucher = FeeSlip;

export interface CreateFeeSlipInput {
  schoolId: string;
  campusName?: string;
  studentId?: string;
  studentName: string;
  rollNumber?: string;
  className: string;
  section?: string;
  billingMonth: string;
  issueDate: string;
  dueDate: string;
  tuitionFee: number;
  transportFee?: number;
  otherCharges?: number;
  extraCharges?: FeeChargeItem[];
  lateFeeAmount?: number;
  lateFeeAfterDueDate?: number;
  isLateFeeManualOverride?: boolean;
  discount?: number;
  paidAmount?: number;
  status?: FeeSlipStatus;
  paymentMethod?: FeeSlipPaymentMethod;
  remarks?: string;
}

export interface UpdateFeeSlipStatusInput {
  status?: FeeSlipStatus;
  paidAmount?: number;
  paymentMethod?: FeeSlipPaymentMethod;
  remarks?: string;
  extraCharges?: FeeChargeItem[];
  lateFeeAmount?: number;
  lateFeeAfterDueDate?: number;
  isLateFeeManualOverride?: boolean;
}

export interface BulkCreateFeeVouchersInput {
  className: string;
  section: string; // 'ALL' or specific section name
  billingMonth: string; // e.g., 'January 2027'
  issueDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  extraCharges?: FeeChargeItem[];
  lateFeeAmount?: number;
  /** Dynamic late fee shown for payments after the grace day (NOT baked into base payable total) */
  lateFeeAfterDueDate?: number;
  isLateFeeManualOverride?: boolean;
  paymentMethod?: FeeSlipPaymentMethod;
  remarks?: string;
  /** Legacy flag retained for compatibility; duplicate creation for the same student/month is always prevented */
  skipExistingForMonth?: boolean;
  /** Include already-paid vouchers for this exact billing month in the returned print batch (default: false) */
  includePaidForMonth?: boolean;
}

export interface BulkCreateFeeVouchersResult {
  ok: boolean;
  error?: string;
  createdCount: number;
  skippedCount: number;
  totalActiveStudents?: number;
  existingUnpaidCount?: number;
  paidThisMonthCount?: number;
  skippedPaidCount?: number;
  vouchers: FeeSlip[];
}

export interface FeeSlipTotals {
  extraChargesTotal: number;
  lateFeeAmount: number;
  grossTotal: number;
  discountAmount: number;
  /** Pure normal fee (Tuition + Transport + Other + Extra Charges - Discount), excluding any late fee */
  payableWithinDueDate: number;
  netPayable: number;
  paidAmount: number;
  balanceDue: number;
}

/**
 * Resolves the dynamic late fee amount that applies ONLY if paid after the grace day (e.g., after the 10th).
 * Uses the voucher's configured `lateFeeAfterDueDate` when present, falling back to the campus policy amount
 * (never hardcoded to 500 in templates).
 */
export function resolveVoucherAfterDueDateLateFee(
  slip: Pick<FeeSlip, 'lateFeeAfterDueDate' | 'lateFeeAmount' | 'isLateFeeManualOverride'>,
  campusDefaultLateFeeAmount?: number | null
): number {
  if (typeof slip.lateFeeAfterDueDate === 'number' && Number.isFinite(slip.lateFeeAfterDueDate)) {
    return Math.max(0, Math.round(slip.lateFeeAfterDueDate));
  }
  const charged = Math.max(0, Math.round(Number(slip.lateFeeAmount) || 0));
  if (slip.isLateFeeManualOverride) {
    return charged;
  }
  if (charged > 0) {
    return charged;
  }
  const fallback = Number(campusDefaultLateFeeAmount);
  return Number.isFinite(fallback) ? Math.max(0, Math.round(fallback)) : createDefaultLateFeePolicy().defaultLateFeeAmount;
}

export function calculateFeeSlipTotals(
  slip: Pick<
    FeeSlip,
    'tuitionFee' | 'transportFee' | 'otherCharges' | 'discount' | 'paidAmount'
  > & {
    extraCharges?: FeeChargeItem[] | null;
    lateFeeAmount?: number | null;
  }
): FeeSlipTotals {
  const tuition = Math.max(0, Math.round(Number(slip.tuitionFee) || 0));
  const transport = Math.max(0, Math.round(Number(slip.transportFee) || 0));
  const other = Math.max(0, Math.round(Number(slip.otherCharges) || 0));
  const extraChargesTotal = getExtraChargesTotal(slip.extraCharges);
  const lateFeeAmount = Math.max(0, Math.round(Number(slip.lateFeeAmount) || 0));
  const baseGross = tuition + transport + other + extraChargesTotal;
  const grossTotal = baseGross + lateFeeAmount;
  const rawDiscount = Math.max(0, Math.round(Number(slip.discount) || 0));
  const discountAmount = Math.min(grossTotal, rawDiscount);
  const payableWithinDueDate = Math.max(0, baseGross - Math.min(baseGross, rawDiscount));
  const netPayable = Math.max(0, grossTotal - discountAmount);
  const paidAmount = Math.min(netPayable, Math.max(0, Math.round(Number(slip.paidAmount) || 0)));
  const balanceDue = Math.max(0, netPayable - paidAmount);

  return {
    extraChargesTotal,
    lateFeeAmount,
    grossTotal,
    discountAmount,
    payableWithinDueDate,
    netPayable,
    paidAmount,
    balanceDue,
  };
}

export function resolveFeeSlipPaymentState(
  netPayable: number,
  rawPaidAmount: number,
  requestedStatus?: FeeSlipStatus
): { status: FeeSlipStatus; paidAmount: number } {
  const safeNet = Math.max(0, Math.round(netPayable));
  if (safeNet === 0) {
    return { status: 'PAID', paidAmount: 0 };
  }

  if (requestedStatus === 'PAID') {
    return { status: 'PAID', paidAmount: safeNet };
  }

  if (requestedStatus === 'UNPAID') {
    return { status: 'UNPAID', paidAmount: 0 };
  }

  const clampedPaid = Math.min(safeNet, Math.max(0, Math.round(rawPaidAmount || 0)));
  if (requestedStatus === 'PARTIAL') {
    if (clampedPaid <= 0) {
      return { status: 'PARTIAL', paidAmount: Math.min(safeNet, Math.max(1, Math.round(safeNet / 2))) };
    }
    if (clampedPaid >= safeNet) {
      return { status: 'PAID', paidAmount: safeNet };
    }
    return { status: 'PARTIAL', paidAmount: clampedPaid };
  }

  if (clampedPaid >= safeNet) {
    return { status: 'PAID', paidAmount: safeNet };
  }
  if (clampedPaid > 0) {
    return { status: 'PARTIAL', paidAmount: clampedPaid };
  }
  return { status: 'UNPAID', paidAmount: 0 };
}

export function getMaxFeeSlipSequence(slips: FeeSlip[]): number {
  let maxSeq = 1040;
  for (const s of slips) {
    const match = s.slipNumber.match(/(\d{4,})$/);
    if (match) {
      const seq = parseInt(match[1], 10);
      if (Number.isFinite(seq) && seq > maxSeq) {
        maxSeq = seq;
      }
    }
  }
  return maxSeq;
}

export function suggestNextFeeSlipNumber(slips: FeeSlip[]): string {
  const year = new Date().getFullYear();
  return `SLIP-${year}-${getMaxFeeSlipSequence(slips) + 1}`;
}

/* ============================================================================
 * PAYROLL & DRIVER / STAFF PAYSLIP TYPES (PRINCIPAL-ONLY, PKR)
 * ========================================================================== */

export type PayslipPaymentStatus = 'PAID' | 'PENDING';

export const PAYROLL_MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const PAYROLL_YEAR_OPTIONS = ['2025', '2026', '2027'] as const;

export const DEFAULT_PAYROLL_MONTH = 'December 2026';

export interface DriverPayslipRecord {
  id: string;
  schoolId: string;
  driverId: string;
  payMonth: string; // e.g., 'December 2026'
  baseSalary: number; // PKR
  medicalAllowance?: number; // PKR earning/addition (>= 0, default 0)
  bonus: number; // PKR (>= 0)
  pfDeduction?: number; // Provident Fund deduction in PKR (>= 0, default 0)
  deductions: number; // Other / manual deductions in PKR (>= 0) — excludes unpaidLeaveDeduction & pfDeduction to avoid double cuts
  unpaidLeaveDays?: number;
  unpaidLeaveDeduction?: number; // Applied PKR leave deduction (default 0; never auto-deducted)
  unpaidLeaveNote?: string;
  perDayRate?: number;
  daysInMonth?: number;
  netSalary?: number; // Persisted net payable = Math.max(0, (base + medicalAllowance + bonus) - (pfDeduction + unpaidLeaveDeduction + deductions))
  status: PayslipPaymentStatus;
  paidAt?: string;
  remarks?: string;
  updatedAt: string;
}

export interface UpsertDriverPayslipInput {
  driverId: string;
  payMonth: string;
  medicalAllowance?: number;
  bonus?: number;
  pfDeduction?: number;
  deductions?: number;
  unpaidLeaveDays?: number;
  unpaidLeaveDeduction?: number;
  unpaidLeaveNote?: string;
  perDayRate?: number;
  daysInMonth?: number;
  status?: PayslipPaymentStatus;
  remarks?: string;
  silentToast?: boolean;
}

export interface StaffPayslipRecord {
  id: string;
  schoolId: string;
  staffId: string;
  payMonth: string; // e.g., 'December 2026'
  baseSalary: number; // PKR
  medicalAllowance?: number; // PKR earning/addition (>= 0, default 0)
  bonus: number; // PKR (>= 0)
  pfDeduction?: number; // Provident Fund deduction in PKR (>= 0, default 0)
  deductions: number; // Other / manual deductions in PKR (>= 0) — excludes unpaidLeaveDeduction & pfDeduction to avoid double cuts
  unpaidLeaveDays?: number;
  unpaidLeaveDeduction?: number; // Applied PKR leave deduction (default 0; never auto-deducted)
  unpaidLeaveNote?: string;
  perDayRate?: number;
  daysInMonth?: number;
  netSalary?: number; // Persisted net payable = Math.max(0, (base + medicalAllowance + bonus) - (pfDeduction + unpaidLeaveDeduction + deductions))
  status: PayslipPaymentStatus;
  paidAt?: string;
  remarks?: string;
  updatedAt: string;
}

export interface UpsertStaffPayslipInput {
  staffId: string;
  payMonth: string;
  medicalAllowance?: number;
  bonus?: number;
  pfDeduction?: number;
  deductions?: number;
  unpaidLeaveDays?: number;
  unpaidLeaveDeduction?: number;
  unpaidLeaveNote?: string;
  perDayRate?: number;
  daysInMonth?: number;
  status?: PayslipPaymentStatus;
  remarks?: string;
  silentToast?: boolean;
}

export function isEligibleForDriverPayslip(
  driver: Pick<DriverRecord, 'transportType' | 'vanType'>
): boolean {
  return normalizeDriverTransportType(driver.transportType, driver.vanType) === 'SCHOOL_VAN';
}

export function computePayslipNetPayable(
  baseSalary: number,
  bonus = 0,
  deductions = 0,
  unpaidLeaveDeduction = 0,
  medicalAllowance = 0,
  pfDeduction = 0
): number {
  const safeBase = Math.max(0, Math.round(Number(baseSalary) || 0));
  const safeMedical = Math.max(0, Math.round(Number(medicalAllowance) || 0));
  const safeBonus = Math.max(0, Math.round(Number(bonus) || 0));
  const safePf = Math.max(0, Math.round(Number(pfDeduction) || 0));
  const safeDeductions = Math.max(0, Math.round(Number(deductions) || 0));
  const safeUnpaid = Math.max(0, Math.round(Number(unpaidLeaveDeduction) || 0));
  const grossEarnings = safeBase + safeMedical + safeBonus;
  const totalDeductions = safePf + safeUnpaid + safeDeductions;
  return Math.max(0, grossEarnings - totalDeductions);
}

export function parsePayMonthParts(payMonth: string): { month: string; year: string } {
  const parts = (payMonth || DEFAULT_PAYROLL_MONTH).trim().split(/\s+/);
  const rawMonth = parts[0] || 'December';
  const rawYear = parts[1] || '2026';
  const matchedMonth =
    PAYROLL_MONTH_NAMES.find((m) => m.toLowerCase() === rawMonth.toLowerCase()) ?? 'December';
  const matchedYear = /^\d{4}$/.test(rawYear) ? rawYear : '2026';
  return { month: matchedMonth, year: matchedYear };
}

export function buildPayMonthLabel(month: string, year: string): string {
  return `${month.trim()} ${year.trim()}`;
}

/* ============================================================================
 * ASSOCIATE ADMINS (MODULAR PLATFORM ACCESS)
 * ========================================================================== */

export type AssociatePermissionKey =
  | 'overview'
  | 'schools_branches'
  | 'subscription_plans'
  | 'payment_approvals'
  | 'payment_accounts'
  | 'students'
  | 'classes'
  | 'attendance_students'
  | 'marks'
  | 'homework'
  | 'lesson_plans'
  | 'calendar'
  | 'fee_slips'
  | 'hr'
  | 'payroll'
  | 'attendance_employees'
  | 'leaves'
  | 'transport'
  | 'support';

export type AssociatePermissionGroup = 'Platform' | 'Academics' | 'Operations';

export interface AssociatePermissionModule {
  key: AssociatePermissionKey;
  label: string;
  description: string;
  group: AssociatePermissionGroup;
  route: string;
}

export const ASSOCIATE_PERMISSION_MODULES: readonly AssociatePermissionModule[] = [
  // Platform
  {
    key: 'overview',
    label: 'Overview',
    description: 'Platform dashboard summary & high-level metrics',
    group: 'Platform',
    route: '/dashboard',
  },
  {
    key: 'schools_branches',
    label: 'Schools & Branches',
    description: 'View & manage registered schools, trials, and branch campuses',
    group: 'Platform',
    route: '/dashboard/schools',
  },
  {
    key: 'subscription_plans',
    label: 'Subscription Plans',
    description: 'Configure PKR subscription plan tiers, pricing, and branch limits',
    group: 'Platform',
    route: '/dashboard/billing',
  },
  {
    key: 'payment_approvals',
    label: 'Payment Approvals',
    description: 'Review uploaded payment receipts and approve or reject renewals',
    group: 'Platform',
    route: '/dashboard/billing',
  },
  {
    key: 'payment_accounts',
    label: 'Payment Accounts',
    description: 'Manage bank, JazzCash, and EasyPaisa receiving account details',
    group: 'Platform',
    route: '/dashboard/billing',
  },
  {
    key: 'support',
    label: 'Support & Requests',
    description: 'Submit & manage platform support tickets',
    group: 'Platform',
    route: '/dashboard/support',
  },
  // Academics
  {
    key: 'students',
    label: 'Students',
    description: 'View and manage enrolled student directory & profiles',
    group: 'Academics',
    route: '/dashboard/students',
  },
  {
    key: 'classes',
    label: 'Classes & Sections',
    description: 'Manage grade levels and dynamic class sections',
    group: 'Academics',
    route: '/dashboard/classes',
  },
  {
    key: 'attendance_students',
    label: 'Student Attendance',
    description: 'Daily student roll calls and attendance registers',
    group: 'Academics',
    route: '/dashboard/attendance/students',
  },
  {
    key: 'marks',
    label: 'Marks',
    description: 'Exam gradebook, scores, and report card management',
    group: 'Academics',
    route: '/dashboard/marks',
  },
  {
    key: 'homework',
    label: 'Homework',
    description: 'Monitor and publish class homework assignments',
    group: 'Academics',
    route: '/dashboard/homework',
  },
  {
    key: 'lesson_plans',
    label: 'Lesson Plans',
    description: 'Review weekly lesson plans and syllabus pacing',
    group: 'Academics',
    route: '/dashboard/lesson-plans',
  },
  {
    key: 'calendar',
    label: 'Yearly Calendar',
    description: 'Academic year events, exams, and holiday schedules',
    group: 'Academics',
    route: '/dashboard/calendar',
  },
  // Operations
  {
    key: 'fee_slips',
    label: 'Fee Vouchers',
    description: 'Issue and manage PKR student fee vouchers',
    group: 'Operations',
    route: '/dashboard/fee-slips',
  },
  {
    key: 'hr',
    label: 'HR & Staff',
    description: 'Faculty directory, staff roles, and shift timings',
    group: 'Operations',
    route: '/dashboard/hr',
  },
  {
    key: 'payroll',
    label: 'Payroll & Salaries',
    description: 'Monthly PKR payroll register and printable payslips',
    group: 'Operations',
    route: '/dashboard/payroll',
  },
  {
    key: 'attendance_employees',
    label: 'Employee Attendance',
    description: 'Staff check-in/out logs and shift attendance tracking',
    group: 'Operations',
    route: '/dashboard/attendance/employees',
  },
  {
    key: 'leaves',
    label: 'Leave Approvals',
    description: 'Review staff and student leave requests',
    group: 'Operations',
    route: '/dashboard/leaves',
  },
  {
    key: 'transport',
    label: 'Transport & Drivers',
    description: 'School vans, routes, and driver directory',
    group: 'Operations',
    route: '/dashboard/transport',
  },
] as const;

export const ASSOCIATE_PERMISSION_KEY_SET: ReadonlySet<AssociatePermissionKey> = new Set(
  ASSOCIATE_PERMISSION_MODULES.map((m) => m.key)
);

export const ASSOCIATE_BILLING_PERMISSION_KEYS: readonly AssociatePermissionKey[] = [
  'subscription_plans',
  'payment_approvals',
  'payment_accounts',
] as const;

export const ASSOCIATE_CAMPUS_PERMISSION_KEYS: readonly AssociatePermissionKey[] = [
  'schools_branches',
  'students',
  'classes',
  'attendance_students',
  'marks',
  'homework',
  'lesson_plans',
  'calendar',
  'fee_slips',
  'hr',
  'payroll',
  'attendance_employees',
  'leaves',
  'transport',
] as const;

export function normalizeAssociatePermissions(raw: unknown): AssociatePermissionKey[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<AssociatePermissionKey>();
  const out: AssociatePermissionKey[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && ASSOCIATE_PERMISSION_KEY_SET.has(item as AssociatePermissionKey)) {
      const key = item as AssociatePermissionKey;
      if (!seen.has(key)) {
        seen.add(key);
        out.push(key);
      }
    }
  }
  return out;
}

export interface AssociateAdminRecord {
  id: string;
  name: string;
  email: string;
  password: string;
  permissions: AssociatePermissionKey[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdByUserId: string;
}

export interface CreateAssociateAdminInput {
  name: string;
  email: string;
  password: string;
  permissions: AssociatePermissionKey[];
  isActive?: boolean;
}

export interface UpdateAssociateAdminInput {
  name: string;
  email: string;
  password?: string;
  permissions: AssociatePermissionKey[];
  isActive?: boolean;
}

export interface AssociateAdminActionResult {
  ok: boolean;
  record?: AssociateAdminRecord;
  error?: string;
}

export function hasAssociatePermission(
  user: Pick<AuthUser, 'role' | 'associatePermissions' | 'isActive'> | null | undefined,
  moduleKey: AssociatePermissionKey
): boolean {
  if (!user) return false;
  if (user.role === 'SUPER_ADMIN') return true;
  if (user.role === 'ASSOCIATE_ADMIN') {
    if (user.isActive === false) return false;
    return Array.isArray(user.associatePermissions) && user.associatePermissions.includes(moduleKey);
  }
  return false;
}

export function hasAnyAssociateBillingPermission(
  user: Pick<AuthUser, 'role' | 'associatePermissions' | 'isActive'> | null | undefined
): boolean {
  return ASSOCIATE_BILLING_PERMISSION_KEYS.some((k) => hasAssociatePermission(user, k));
}

export function hasAnyAssociateCampusPermission(
  user: Pick<AuthUser, 'role' | 'associatePermissions' | 'isActive'> | null | undefined
): boolean {
  return ASSOCIATE_CAMPUS_PERMISSION_KEYS.some((k) => hasAssociatePermission(user, k));
}

export function getAssociateFirstAllowedRoute(
  permissions: AssociatePermissionKey[] | undefined | null
): string {
  if (!Array.isArray(permissions) || permissions.length === 0) return '/login';
  for (const mod of ASSOCIATE_PERMISSION_MODULES) {
    if (permissions.includes(mod.key)) return mod.route;
  }
  return '/login';
}

export type RoutePermissionRequirement = AssociatePermissionKey | 'BILLING_ANY' | 'SUPER_ADMIN_ONLY';

export function getRoutePermissionRequirement(pathname: string): RoutePermissionRequirement | null {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/dashboard') return 'overview';
  if (normalized.startsWith('/dashboard/associate-admins')) return 'SUPER_ADMIN_ONLY';
  if (normalized.startsWith('/dashboard/schools')) return 'schools_branches';
  if (
    normalized.startsWith('/dashboard/billing') ||
    normalized.startsWith('/dashboard/subscription')
  ) {
    return 'BILLING_ANY';
  }
  if (normalized.startsWith('/dashboard/students')) return 'students';
  if (normalized.startsWith('/dashboard/classes')) return 'classes';
  if (normalized.startsWith('/dashboard/attendance/students')) return 'attendance_students';
  if (normalized.startsWith('/dashboard/marks')) return 'marks';
  if (normalized.startsWith('/dashboard/homework')) return 'homework';
  if (normalized.startsWith('/dashboard/lesson-plans')) return 'lesson_plans';
  if (normalized.startsWith('/dashboard/calendar')) return 'calendar';
  if (normalized.startsWith('/dashboard/fee-slips') || normalized.startsWith('/dashboard/fees')) {
    return 'fee_slips';
  }
  if (normalized.startsWith('/dashboard/hr')) return 'hr';
  if (normalized.startsWith('/dashboard/payroll') || normalized.startsWith('/dashboard/salaries')) {
    return 'payroll';
  }
  if (normalized.startsWith('/dashboard/attendance/employees')) return 'attendance_employees';
  if (normalized.startsWith('/dashboard/leaves')) return 'leaves';
  if (normalized.startsWith('/dashboard/transport')) return 'transport';
  if (normalized.startsWith('/dashboard/expenses')) return 'SUPER_ADMIN_ONLY';
  if (normalized.startsWith('/dashboard/support')) return 'support';
  return null;
}

export function getAssociatePermissionLabel(key: AssociatePermissionKey): string {
  return ASSOCIATE_PERMISSION_MODULES.find((m) => m.key === key)?.label ?? key;
}

/* ============================================================================
 * SCHOOL ASSOCIATE ADMIN (PRINCIPAL-MANAGED, CAMPUS-SCOPED MODULAR ACCESS)
 * Completely separate from Platform Super Admin's ASSOCIATE_ADMIN system.
 * ========================================================================== */

export type SchoolAssociateModuleKey =
  | 'students'
  | 'classes'
  | 'attendance'
  | 'leaves'
  | 'hr'
  | 'academics'
  | 'transport'
  | 'calendar'
  | 'fees'
  | 'payroll'
  | 'expenses'
  | 'support';

export type SchoolAssociateModuleGroup = 'Academics' | 'Operations' | 'Financial';

export interface SchoolAssociateModuleMeta {
  key: SchoolAssociateModuleKey;
  label: string;
  description: string;
  group: SchoolAssociateModuleGroup;
  routes: string[];
  isFinancial?: boolean;
}

export const SCHOOL_ASSOCIATE_MODULES: readonly SchoolAssociateModuleMeta[] = [
  {
    key: 'students',
    label: 'Students',
    description: 'Student admissions, directory, profiles, and enrollment records',
    group: 'Academics',
    routes: ['/dashboard/students'],
  },
  {
    key: 'classes',
    label: 'Classes & Sections',
    description: 'Configure class levels and dynamic sections per campus',
    group: 'Academics',
    routes: ['/dashboard/classes'],
  },
  {
    key: 'academics',
    label: 'Marks, Homework & Lesson Plans',
    description: 'Campus marks gradebook, homework oversight, and lesson plan reviews',
    group: 'Academics',
    routes: ['/dashboard/marks', '/dashboard/homework', '/dashboard/lesson-plans'],
  },
  {
    key: 'calendar',
    label: 'Yearly Calendar',
    description: 'Academic year events, exams, holidays, and campus notices',
    group: 'Academics',
    routes: ['/dashboard/calendar'],
  },
  {
    key: 'attendance',
    label: 'Student & Employee Attendance',
    description: 'Full campus student roll-call and employee attendance registers',
    group: 'Operations',
    routes: ['/dashboard/attendance/students', '/dashboard/attendance/employees'],
  },
  {
    key: 'leaves',
    label: 'Leave Approvals',
    description: 'Review and approve campus staff and student leave requests',
    group: 'Operations',
    routes: ['/dashboard/leaves'],
  },
  {
    key: 'hr',
    label: 'HR & Staff Directory',
    description: 'Manage teachers, support staff, departments, and roles',
    group: 'Operations',
    routes: ['/dashboard/hr'],
  },
  {
    key: 'transport',
    label: 'Transport & Drivers',
    description: 'School vans, driver profiles, routes, and student transport assignments',
    group: 'Operations',
    routes: ['/dashboard/transport'],
  },
  {
    key: 'support',
    label: 'Support & Requests',
    description: 'Submit & manage platform support tickets',
    group: 'Operations',
    routes: ['/dashboard/support'],
  },
  {
    key: 'fees',
    label: 'Fee Vouchers',
    description: 'Generate, print, and manage student PKR fee vouchers & bank settings',
    group: 'Financial',
    routes: ['/dashboard/fee-slips', '/dashboard/fees'],
    isFinancial: true,
  },
  {
    key: 'payroll',
    label: 'Payroll & Salaries',
    description: 'Staff & driver PKR payroll, deductions, PF, and A4 salary slips',
    group: 'Financial',
    routes: ['/dashboard/payroll', '/dashboard/salaries'],
    isFinancial: true,
  },
  {
    key: 'expenses',
    label: 'Daily Expenses & Petty Cash',
    description: 'Record Cash-in-Hand deposits, daily school expenses, running balance & statements',
    group: 'Financial',
    routes: ['/dashboard/expenses'],
    isFinancial: true,
  },
] as const;

export const SCHOOL_ASSOCIATE_MODULE_KEY_SET: ReadonlySet<SchoolAssociateModuleKey> = new Set(
  SCHOOL_ASSOCIATE_MODULES.map((m) => m.key)
);

/** Non-financial default modules assigned when migrating legacy STAFF_ADMIN accounts. */
export const DEFAULT_SCHOOL_ASSOCIATE_MODULES: readonly SchoolAssociateModuleKey[] = [
  'students',
  'classes',
  'attendance',
  'leaves',
  'transport',
  'calendar',
] as const;

export function normalizeSchoolAssociatePermissions(raw: unknown): SchoolAssociateModuleKey[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<SchoolAssociateModuleKey>();
  const out: SchoolAssociateModuleKey[] = [];
  for (const item of raw) {
    if (
      typeof item === 'string' &&
      SCHOOL_ASSOCIATE_MODULE_KEY_SET.has(item as SchoolAssociateModuleKey)
    ) {
      const key = item as SchoolAssociateModuleKey;
      if (!seen.has(key)) {
        seen.add(key);
        out.push(key);
      }
    }
  }
  return out;
}

export interface SchoolAssociateAdminRecord {
  id: string;
  schoolId: string;
  staffId: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  designation: string;
  department: string;
  monthlySalary: number;
  joiningDate: string; // YYYY-MM-DD
  pfEnabled: boolean;
  pfRate: number; // percentage, e.g., 5 for 5%
  permissions: SchoolAssociateModuleKey[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdByUserId: string;
}

export interface CreateSchoolAssociateAdminInput {
  schoolId: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  designation: string;
  department?: string;
  monthlySalary: number;
  joiningDate: string;
  pfEnabled?: boolean;
  pfRate?: number;
  permissions: SchoolAssociateModuleKey[];
  isActive?: boolean;
}

export interface UpdateSchoolAssociateAdminInput {
  name: string;
  email: string;
  password?: string;
  phone: string;
  designation: string;
  department?: string;
  monthlySalary: number;
  joiningDate: string;
  pfEnabled?: boolean;
  pfRate?: number;
  permissions: SchoolAssociateModuleKey[];
  isActive?: boolean;
}

export interface SchoolAssociateAdminActionResult {
  ok: boolean;
  record?: SchoolAssociateAdminRecord;
  error?: string;
}

/**
 * Single source of truth for campus module access.
 * - `SUPER_ADMIN` & `SCHOOL_ADMIN` always return `true`
 * - `SCHOOL_ASSOCIATE_ADMIN` returns `true` ONLY when active AND `campusPermissions` includes `moduleKey`
 * - All other roles return `false`
 */
export function canAccessCampusModule(
  user: Pick<AuthUser, 'role' | 'campusPermissions' | 'isActive'> | null | undefined,
  moduleKey: SchoolAssociateModuleKey
): boolean {
  if (!user) return false;
  if (user.role === 'SUPER_ADMIN' || user.role === 'SCHOOL_ADMIN') return true;
  if (user.role === 'SCHOOL_ASSOCIATE_ADMIN') {
    if (user.isActive === false) return false;
    return Array.isArray(user.campusPermissions) && user.campusPermissions.includes(moduleKey);
  }
  return false;
}

export type SchoolAssociateRouteRequirement =
  | SchoolAssociateModuleKey
  | 'SELF_ATTENDANCE_ALLOWED'
  | 'SELF_LEAVE_ALLOWED'
  | 'PRINCIPAL_ONLY'
  | 'SUPER_ADMIN_ONLY';

/**
 * Maps any dashboard route to the required School Associate Admin permission.
 * Billing, Campus Associate Admins, Branches, and Platform Super Admin routes are strictly non-assignable.
 */
export function getSchoolAssociateRouteRequirement(
  pathname: string
): SchoolAssociateRouteRequirement | null {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/dashboard') return null; // Overview is always allowed
  if (normalized.startsWith('/dashboard/associate-admins')) return 'SUPER_ADMIN_ONLY';
  if (normalized.startsWith('/dashboard/campus-associates')) return 'PRINCIPAL_ONLY';
  if (
    normalized.startsWith('/dashboard/billing') ||
    normalized.startsWith('/dashboard/subscription')
  ) {
    return 'PRINCIPAL_ONLY';
  }
  if (normalized.startsWith('/dashboard/schools')) return 'PRINCIPAL_ONLY';
  if (normalized.startsWith('/dashboard/students')) return 'students';
  if (normalized.startsWith('/dashboard/classes')) return 'classes';
  if (normalized.startsWith('/dashboard/attendance/students')) return 'attendance';
  // Self-service attendance & leave pages stay accessible in personal mode when full module permission is unchecked
  if (normalized.startsWith('/dashboard/attendance/employees')) return 'SELF_ATTENDANCE_ALLOWED';
  if (normalized.startsWith('/dashboard/leaves')) return 'SELF_LEAVE_ALLOWED';
  if (normalized.startsWith('/dashboard/hr')) return 'hr';
  if (
    normalized.startsWith('/dashboard/marks') ||
    normalized.startsWith('/dashboard/homework') ||
    normalized.startsWith('/dashboard/lesson-plans')
  ) {
    return 'academics';
  }
  if (normalized.startsWith('/dashboard/transport')) return 'transport';
  if (normalized.startsWith('/dashboard/calendar')) return 'calendar';
  if (normalized.startsWith('/dashboard/fee-slips') || normalized.startsWith('/dashboard/fees')) {
    return 'fees';
  }
  if (normalized.startsWith('/dashboard/payroll') || normalized.startsWith('/dashboard/salaries')) {
    return 'payroll';
  }
  if (normalized.startsWith('/dashboard/expenses')) {
    return 'expenses';
  }
  if (normalized.startsWith('/dashboard/support')) {
    return 'support';
  }
  return null;
}

export function getSchoolAssociateModuleLabel(key: SchoolAssociateModuleKey): string {
  return SCHOOL_ASSOCIATE_MODULES.find((m) => m.key === key)?.label ?? key;
}

/* ============================================================================
 * DAILY EXPENSES & PETTY CASH LEDGER (CASH-IN-HAND)
 * ========================================================================== */

export type CashLedgerEntryType = 'CASH_IN' | 'EXPENSE';

export const CASH_IN_CATEGORIES = ['Cash in Hand', 'Cash Top-Up'] as const;

export const EXPENSE_CATEGORIES = [
  'Stationery',
  'Tea & Refreshments',
  'Utilities',
  'Maintenance',
  'Fuel & Generator',
  'Cleaning',
  'Photocopy & Printing',
  'Misc',
] as const;

export const ALL_CASH_LEDGER_CATEGORIES = [
  ...CASH_IN_CATEGORIES,
  ...EXPENSE_CATEGORIES,
] as const;

export interface CashLedgerCategoryItem {
  name: string;
  type: CashLedgerEntryType;
}

export type CashLedgerCategoriesBySchool = Record<string, CashLedgerCategoryItem[]>;

export interface CashLedgerCategoryActionResult {
  ok: boolean;
  category?: CashLedgerCategoryItem;
  oldName?: string;
  updatedEntriesCount?: number;
  error?: string;
}

export function normalizeCategoryLabel(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

export function getDefaultCashLedgerCategories(): CashLedgerCategoryItem[] {
  return [
    ...CASH_IN_CATEGORIES.map((name) => ({ name, type: 'CASH_IN' as const })),
    ...EXPENSE_CATEGORIES.map((name) => ({ name, type: 'EXPENSE' as const })),
  ];
}

export const LOW_CASH_THRESHOLD_PKR = 2000;

export interface CashLedgerEntry {
  id: string;
  tenantId: string;
  date: string; // YYYY-MM-DD (Asia/Karachi)
  type: CashLedgerEntryType;
  description: string;
  category: string;
  amountPkr: number; // strictly > 0
  note?: string;
  recordedByName: string;
  recordedByRole: UserRole;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateCashLedgerEntryInput {
  date: string;
  type: CashLedgerEntryType;
  description: string;
  category: string;
  amountPkr: number;
  note?: string;
}

export interface UpdateCashLedgerEntryInput {
  date: string;
  type: CashLedgerEntryType;
  description: string;
  category: string;
  amountPkr: number;
  note?: string;
}

export interface CashLedgerActionResult {
  ok: boolean;
  entry?: CashLedgerEntry;
  error?: string;
}

export interface CashLedgerComputedRow extends CashLedgerEntry {
  runningBalancePkr: number;
}

export interface CashLedgerFilterOptions {
  fromDate?: string;
  toDate?: string;
  type?: 'ALL' | CashLedgerEntryType;
  category?: string;
  search?: string;
}

export interface CashLedgerStatementSummary {
  /** All entries for the campus sorted chronologically with exact running balances. */
  allRows: CashLedgerComputedRow[];
  /** Filtered rows sorted chronologically (date asc, createdAt asc) with exact running balances. */
  rows: CashLedgerComputedRow[];
  /** Opening / Brought Forward Balance strictly before `fromDate` (0 if no `fromDate`). */
  openingBalancePkr: number;
  /** Total Cash In across `rows`. */
  totalCashInPkr: number;
  /** Total Expenses across `rows`. */
  totalExpensesPkr: number;
  /** Closing Cash in Hand for the filtered period (exact running balance at period end). */
  closingBalancePkr: number;
  /** Unfiltered all-time totals for the campus. */
  allTimeCashInPkr: number;
  allTimeExpensesPkr: number;
  allTimeBalancePkr: number;
  /** True when type, category, or search narrows within the date range. */
  hasAttributeFilters: boolean;
}

export function sortCashLedgerChronologically(
  entries: readonly CashLedgerEntry[]
): CashLedgerEntry[] {
  return [...entries].sort((a, b) => {
    const dateDiff = a.date.localeCompare(b.date);
    if (dateDiff !== 0) return dateDiff;
    const createdDiff = a.createdAt.localeCompare(b.createdAt);
    if (createdDiff !== 0) return createdDiff;
    return a.id.localeCompare(b.id);
  });
}

export function computeCashLedgerStatement(
  entries: readonly CashLedgerEntry[],
  filters: CashLedgerFilterOptions = {}
): CashLedgerStatementSummary {
  const sorted = sortCashLedgerChronologically(entries);
  const fromDate = (filters.fromDate || '').trim();
  const toDate = (filters.toDate || '').trim();
  const typeFilter = filters.type || 'ALL';
  const categoryFilter = (filters.category || 'ALL').trim();
  const searchQuery = (filters.search || '').trim().toLowerCase();

  let running = 0;
  let allTimeCashInPkr = 0;
  let allTimeExpensesPkr = 0;
  let openingBalancePkr = 0;

  const allRows: CashLedgerComputedRow[] = sorted.map((entry) => {
    const amt = Number.isFinite(entry.amountPkr) ? Math.max(0, Math.round(entry.amountPkr)) : 0;
    if (entry.type === 'CASH_IN') {
      running += amt;
      allTimeCashInPkr += amt;
    } else {
      running -= amt;
      allTimeExpensesPkr += amt;
    }
    if (fromDate && entry.date < fromDate) {
      openingBalancePkr += entry.type === 'CASH_IN' ? amt : -amt;
    }
    return {
      ...entry,
      amountPkr: amt,
      runningBalancePkr: running,
    };
  });

  const dateScopedRows = allRows.filter((row) => {
    if (fromDate && row.date < fromDate) return false;
    if (toDate && row.date > toDate) return false;
    return true;
  });

  const hasAttributeFilters =
    typeFilter !== 'ALL' ||
    (categoryFilter !== '' && categoryFilter !== 'ALL') ||
    searchQuery.length > 0;

  const rows = dateScopedRows.filter((row) => {
    if (typeFilter !== 'ALL' && row.type !== typeFilter) return false;
    if (categoryFilter && categoryFilter !== 'ALL' && row.category !== categoryFilter) {
      return false;
    }
    if (searchQuery) {
      const hay = `${row.description} ${row.category} ${row.note ?? ''} ${row.recordedByName}`.toLowerCase();
      if (!hay.includes(searchQuery)) return false;
    }
    return true;
  });

  let totalCashInPkr = 0;
  let totalExpensesPkr = 0;
  for (const row of rows) {
    if (row.type === 'CASH_IN') totalCashInPkr += row.amountPkr;
    else totalExpensesPkr += row.amountPkr;
  }

  let periodCashIn = 0;
  let periodExpenses = 0;
  for (const row of dateScopedRows) {
    if (row.type === 'CASH_IN') periodCashIn += row.amountPkr;
    else periodExpenses += row.amountPkr;
  }

  const closingBalancePkr = hasAttributeFilters
    ? openingBalancePkr + periodCashIn - periodExpenses
    : openingBalancePkr + totalCashInPkr - totalExpensesPkr;

  return {
    allRows,
    rows,
    openingBalancePkr,
    totalCashInPkr,
    totalExpensesPkr,
    closingBalancePkr,
    allTimeCashInPkr,
    allTimeExpensesPkr,
    allTimeBalancePkr: allTimeCashInPkr - allTimeExpensesPkr,
    hasAttributeFilters,
  };
}

/* ============================================================================
 * DIRECT SUPPORT & CUSTOM REQUESTS (STRICTLY SCHOOL_ADMIN & SUPER_ADMIN)
 * ========================================================================== */

export type SupportTicketCategory =
  | 'New Feature / Customization'
  | 'Technical Issue'
  | 'Data & Setup Help'
  | 'Billing & Subscription'
  | 'General Inquiry';

export const SUPPORT_TICKET_CATEGORIES: readonly SupportTicketCategory[] = [
  'New Feature / Customization',
  'Technical Issue',
  'Data & Setup Help',
  'Billing & Subscription',
  'General Inquiry',
] as const;

export type SupportTicketPriority = 'Normal' | 'Urgent';

export type SupportTicketStatus = 'Open' | 'In Progress' | 'Resolved';

export type SupportTicketAuthorRole =
  | 'SCHOOL_ADMIN'
  | 'SUPER_ADMIN'
  | 'SCHOOL_ASSOCIATE_ADMIN'
  | 'ASSOCIATE_ADMIN';

export interface SupportTicketReply {
  id: string;
  authorRole: SupportTicketAuthorRole;
  authorName: string;
  message: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  ticketCode: string;
  schoolId: string;
  schoolName: string;
  campusName: string;
  submittedById: string;
  submittedByName: string;
  submittedByEmail: string;
  submittedByRole?: SupportTicketAuthorRole;
  category: SupportTicketCategory;
  priority: SupportTicketPriority;
  subject: string;
  description: string;
  status: SupportTicketStatus;
  createdAt: string;
  updatedAt: string;
  replies: SupportTicketReply[];
}

/**
 * Single source of truth for Support & Requests access:
 * - `SUPER_ADMIN` & `SCHOOL_ADMIN` always return `true`
 * - `ASSOCIATE_ADMIN` returns `true` ONLY when active AND `associatePermissions` includes `'support'`
 * - `SCHOOL_ASSOCIATE_ADMIN` returns `true` ONLY when active AND `campusPermissions` includes `'support'`
 * - All other roles (`TEACHER`, `DRIVER`, `STUDENT_PARENT`) return `false`
 */
export function hasSupportPermission(
  user:
    | Pick<AuthUser, 'role' | 'associatePermissions' | 'campusPermissions' | 'isActive'>
    | null
    | undefined
): boolean {
  if (!user) return false;
  if (user.role === 'SUPER_ADMIN' || user.role === 'SCHOOL_ADMIN') return true;
  if (user.role === 'ASSOCIATE_ADMIN') {
    if (user.isActive === false) return false;
    return Array.isArray(user.associatePermissions) && user.associatePermissions.includes('support');
  }
  if (user.role === 'SCHOOL_ASSOCIATE_ADMIN') {
    if (user.isActive === false) return false;
    return Array.isArray(user.campusPermissions) && user.campusPermissions.includes('support');
  }
  return false;
}

export interface CreateSupportTicketInput {
  category: SupportTicketCategory;
  priority: SupportTicketPriority;
  subject: string;
  description: string;
}

export interface SupportTicketActionResult {
  ok: boolean;
  error?: string;
  ticket?: SupportTicket;
}

export const SUPPORT_DESK_EMAIL = 'support@identity.pk';
export const SUPPORT_DESK_HOURS = 'Mon–Sat · 09:00 AM – 07:00 PM PKT';

export function formatSupportTimestampPKT(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Karachi',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  }
}

export function suggestNextSupportTicketCode(tickets: readonly SupportTicket[]): string {
  let maxSeq = 1000;
  for (const t of tickets) {
    const match = (t.ticketCode || '').match(/SUP-(\d+)/i);
    if (match) {
      const parsed = parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > maxSeq) {
        maxSeq = parsed;
      }
    }
  }
  return `SUP-${maxSeq + 1}`;
}

export function isValidSupportTicketCategory(raw: unknown): raw is SupportTicketCategory {
  return (
    typeof raw === 'string' &&
    (SUPPORT_TICKET_CATEGORIES as readonly string[]).includes(raw)
  );
}

export function isValidSupportTicketStatus(raw: unknown): raw is SupportTicketStatus {
  return raw === 'Open' || raw === 'In Progress' || raw === 'Resolved';
}

export function isValidSupportTicketPriority(raw: unknown): raw is SupportTicketPriority {
  return raw === 'Normal' || raw === 'Urgent';
}



