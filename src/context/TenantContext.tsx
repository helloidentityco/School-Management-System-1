import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  INITIAL_AUTH_ACCOUNTS,
  INITIAL_CALENDAR_EVENTS,
  INITIAL_CASH_LEDGER_ENTRIES,
  INITIAL_CUSTOM_SUBJECTS_BY_SCHOOL,
  INITIAL_DRIVERS,
  INITIAL_EMPLOYEE_ATTENDANCE,
  INITIAL_EXAM_MARKS,
  INITIAL_FEE_SLIPS,
  INITIAL_HOMEWORK_ITEMS,
  INITIAL_LEAVE_REQUESTS,
  INITIAL_LESSON_PLANS,
  INITIAL_LINKED_CHILDREN,
  INITIAL_SCHOOLS,
  INITIAL_SCHOOL_ASSOCIATE_ADMINS,
  INITIAL_STAFF_MEMBERS,
  INITIAL_STUDENTS,
  INITIAL_STUDENT_ATTENDANCE,
  INITIAL_SUPPORT_TICKETS,
  INITIAL_TENANT_PAYMENTS,
} from '../lib/mock-data';
import {
  EmployeeCumulativePfLedger,
  buildLeaveDeductionKey,
  calculateEmployeeUnpaidLeaveDeduction,
  computeEmployeeCumulativePfLedger,
  getKarachiTodayIsoDate,
  payMonthToKey,
} from '../lib/payroll-utils';
import {
  DEFAULT_PLATFORM_PAYMENT_ACCOUNTS,
  computeExtendedSubscriptionExpiryIso,
  generateSubscriptionRef,
  hydratePlatformPaymentAccounts,
  normalizeTenantPaymentMethod,
  normalizeTenantPaymentStatus,
  validatePaymentProofDataUrl,
  validatePlatformPaymentAccounts,
} from '../lib/subscription-utils';
import {
  ALL_CLASS_OPTIONS,
  AddBranchInput,
  AddClassSectionResult,
  AddCustomSubjectResult,
  AddDriverInput,
  AddStaffInput,
  AddStaffRoleResult,
  AddStudentInput,
  AddStudentResult,
  ApplyLeaveInput,
  AuthAccount,
  AuthUser,
  BankAccountActiveMode,
  BankAccountSettings,
  BankAccountSettingsBySchool,
  BillingCycle,
  BulkCreateFeeVouchersInput,
  BulkCreateFeeVouchersResult,
  CalendarEvent,
  CashLedgerActionResult,
  CashLedgerCategoriesBySchool,
  CashLedgerCategoryActionResult,
  CashLedgerCategoryItem,
  CashLedgerEntry,
  CashLedgerEntryType,
  ClassSectionsBySchool,
  ClassSectionsMap,
  CreateCashLedgerEntryInput,
  getDefaultCashLedgerCategories,
  normalizeCategoryLabel,
  CreateCalendarEventInput,
  CreateFeeSlipInput,
  CreateHomeworkInput,
  CreateHomeworkResult,
  CreateLessonPlanInput,
  CreateLessonPlanResult,
  CustomSubjectsBySchool,
  DEFAULT_CLASS_SECTIONS,
  DEFAULT_DEMO_PASSWORD,
  DEFAULT_PAYROLL_MONTH,
  DEFAULT_STAFF_ROLES,
  DEFAULT_SUBJECTS,
  AttendanceGeofenceConfig,
  DriverPayslipRecord,
  DriverRecord,
  EmployeeAttendanceRecord,
  EmployeeAttendanceSource,
  EmployeeCheckoutSource,
  EmployeeAttendanceStatus,
  ExamMarkRecord,
  ExamName,
  FeeChargeItem,
  FeeSlip,
  FeeSlipPaymentMethod,
  FeeSlipStatus,
  HomeworkItem,
  LeaveDecision,
  LeavePayType,
  LeaveRequest,
  LeaveRequestStatus,
  LateFeePolicy,
  LateFeePolicyBySchool,
  LessonPlan,
  LessonPlanStatus,
  LinkChildInput,
  LinkedChild,
  ModuleOverrideState,
  PROTECTED_SYSTEM_STAFF_ROLES,
  PayslipPaymentStatus,
  PlanEditorInput,
  PlatformModuleId,
  PlatformPaymentAccounts,
  ROLE_META,
  RecordTenantPaymentInput,
  RegisterSchoolInput,
  RemoveClassSectionResult,
  RemoveStaffRoleResult,
  SUBSCRIPTION_PLANS,
  SaveExamMarkEntryInput,
  SaveStudentAttendanceResult,
  School,
  StaffMember,
  StaffPayslipRecord,
  StaffRolesBySchool,
  StudentAttendanceRecord,
  StudentAttendanceStatus,
  StudentHomeworkSubmission,
  StudentRecord,
  StudentSubmissionsMap,
  SubmitHomeworkPdfInput,
  SubmitHomeworkPdfResult,
  SubmitSubscriptionPaymentInput,
  SubscriptionActionResult,
  SubscriptionPlan,
  TenantPaymentRecord,
  ToastMessage,
  UpdateCashLedgerEntryInput,
  UpdateDriverInput,
  UpdateFeeSlipStatusInput,
  UpdateLessonPlanInput,
  UpdateLessonPlanResult,
  UpdateStaffInput,
  UpdateStudentDetailsInput,
  UpdateTenantControlsInput,
  UpsertDriverPayslipInput,
  UpsertStaffPayslipInput,
  BranchCreationResult,
  UserRole,
  calculateFeeSlipTotals,
  canCreateBranch,
  canCreateLessonPlans,
  canEditLessonPlan,
  AssociateAdminActionResult,
  AssociateAdminRecord,
  AssociatePermissionKey,
  CreateAssociateAdminInput,
  UpdateAssociateAdminInput,
  hasAssociatePermission,
  hasSupportPermission,
  SupportTicketAuthorRole,
  normalizeAssociatePermissions,
  SchoolAssociateAdminActionResult,
  SchoolAssociateAdminRecord,
  SchoolAssociateModuleKey,
  CreateSchoolAssociateAdminInput,
  UpdateSchoolAssociateAdminInput,
  DEFAULT_SCHOOL_ASSOCIATE_MODULES,
  canAccessCampusModule,
  isLegacyStaffAdminRole,
  normalizeSchoolAssociatePermissions,
  canManageLessonPlans,
  SchoolAccessBlockStatus,
  getSchoolAccessBlockStatus,
  getSchoolBranchAllowance,
  normalizePlanBranchLimits,
  canManageSections,
  canManageStaffRoles,
  canViewFinancials,
  computePayslipNetPayable,
  createDefaultBankAccountSettings,
  createDefaultLateFeePolicy,
  formatNumber,
  formatPKR,
  generateUniqueStudentRollNumber,
  getChildBranches,
  getDefaultStaffSalary,
  getDefaultStudentMonthlyFee,
  getMaxFeeSlipSequence,
  getParentSchool,
  getPlanStudentCap,
  getTodayIsoDate,
  getUserDisplayRoleLabel as resolveDisplayRoleFromTypes,
  isAdminRole,
  isDriverStaffRecord,
  isEligibleForDriverPayslip,
  isPrincipalOwnerStaffRecord,
  isProtectedStaffRole,
  isStudentAssignedToTeacher,
  normalizeAssignedClasses,
  normalizeAssignedSections,
  normalizeBankAccountSettings,
  normalizeClassLabel,
  normalizeDriverTransportType,
  normalizeExtraCharges,
  normalizeLateFeePolicy,
  normalizeLegacyGradeText,
  normalizeSectionName,
  normalizeStaffRoleName,
  resolveFeeSlipPaymentState,
  resolveLateFeeAmount,
  resolveLeavePayType,
  resolveSchoolPlan,
  slugifySchoolCode,
  sortSectionLabels,
  sortStaffRoleLabels,
  suggestNextFeeSlipNumber,
  suggestStudentLoginId,
  CreateSupportTicketInput,
  SupportTicket,
  SupportTicketActionResult,
  SupportTicketReply,
  SupportTicketStatus,
  formatSupportTimestampPKT,
  isValidSupportTicketCategory,
  isValidSupportTicketPriority,
  isValidSupportTicketStatus,
  suggestNextSupportTicketCode,
  toLegacyVanType,
} from '../lib/types';
import { MAX_HOMEWORK_PDF_BYTES, isValidPdfDataUrl } from '../lib/pdf-utils';
import { getScopedDriversForRole } from '../lib/transport-utils';
import {
  TEACHER_NO_CLASSES_MESSAGE,
  canAssignHomeworkToClass,
  resolveAssignableClassesForHomework,
  resolveTeacherAssignedSections,
} from '../lib/homework-access';
import {
  buildBulkClassVoucherPreview,
  getBillingMonthDefaultDates,
  mergeVoucherExtraCharges,
  parseBillingMonthParts,
} from '../lib/fee-voucher-utils';
import {
  AUTO_CHECKOUT_TIME_PKT,
  evaluateCheckInLateness,
  formatTime12PKT,
  getCurrentKarachiDateIso,
  getCurrentKarachiHHMM,
  normalizeGraceMinutes,
  normalizeShiftEndTime,
  normalizeShiftStartTime,
  parseTimeToMinutes,
  reconcileAutoCheckOutAt5PM,
} from '../lib/attendance-utils';
import {
  GeofenceFailureReason,
  isValidCoordinatePair,
  normalizeAttendanceGeofence,
  verifyCampusGeofence,
} from '../lib/geofence-utils';

const STORAGE_KEY = 'educore_saas_phase1_state_v1';

interface PersistedTenantState {
  // Auth Session & Accounts
  authAccounts: AuthAccount[];
  currentUser: AuthUser | null;
  // Delegated Associate Admins (Modular Access — strictly managed by SUPER_ADMIN)
  associateAdmins: AssociateAdminRecord[];
  // Principal-managed Campus Associate Admins (scoped per schoolId, auto-linked to HR)
  schoolAssociateAdmins: SchoolAssociateAdminRecord[];
  // Core Multi-Tenant State
  schools: School[];
  plans: SubscriptionPlan[];
  tenantPayments: TenantPaymentRecord[];
  platformPaymentAccounts: PlatformPaymentAccounts;
  activeSchoolId: string;
  activeRole: UserRole;
  linkedChildren: LinkedChild[];
  activeChildId: string;
  sidebarCollapsed: boolean;
  // Phase 3 Collections
  staffMembers: StaffMember[];
  students: StudentRecord[];
  employeeAttendance: EmployeeAttendanceRecord[];
  studentAttendance: StudentAttendanceRecord[];
  leaveRequests: LeaveRequest[];
  // Phase 4 Collections
  examMarks: ExamMarkRecord[];
  homeworkItems: HomeworkItem[];
  calendarEvents: CalendarEvent[];
  lessonPlans: LessonPlan[];
  // Transport & Drivers Collection
  drivers: DriverRecord[];
  // Principal-Only Monthly Payslips (Drivers & Staff)
  driverPayslips: DriverPayslipRecord[];
  staffPayslips: StaffPayslipRecord[];
  /** Explicit per-campus, per-month, per-employee leave deduction overrides in PKR (default 0). */
  leaveDeductionOverrides: Record<string, number>;
  // Campus-Scoped Fee Slips (PKR)
  feeSlips: FeeSlip[];
  // Campus-Scoped Dual Bank Account / IBAN Failover Settings
  bankAccountsBySchool: BankAccountSettingsBySchool;
  // Campus-Scoped Late Fee Policy (1st-10th grace period default)
  lateFeePolicyBySchool: LateFeePolicyBySchool;
  // Campus-Scoped Custom Subjects & Courses
  customSubjectsBySchool: CustomSubjectsBySchool;
  // Campus-Scoped Dynamic Class Sections (per schoolId -> per canonical className -> string[])
  classSectionsBySchool: ClassSectionsBySchool;
  // Campus-Scoped Dynamic HR Staff Roles (per schoolId -> string[])
  staffRolesBySchool: StaffRolesBySchool;
  // Campus-Scoped Daily Expenses & Petty Cash Ledger (Cash-in-Hand)
  cashLedgerEntries: CashLedgerEntry[];
  // Campus-Scoped Custom Expense & Cash-In Categories (per schoolId)
  cashLedgerCategoriesBySchool: CashLedgerCategoriesBySchool;
  // Student Homework PDF Submissions keyed by `${homeworkId}_${studentId}`
  studentSubmissions: StudentSubmissionsMap;
  // Direct Support & Custom Requests (strictly SCHOOL_ADMIN & SUPER_ADMIN)
  supportTickets: SupportTicket[];
}

interface RegisterOptions {
  switchToSchool?: boolean;
  switchToSchoolAdmin?: boolean;
  autoLogin?: boolean;
}

export interface LoginResult {
  ok: boolean;
  error?: string;
  user?: AuthUser;
}

interface EmployeeAttendanceEntryInput {
  staffId: string;
  status: EmployeeAttendanceStatus;
  remarks: string;
  checkInTime?: string;
  checkOutTime?: string;
  isLate?: boolean;
  lateMinutes?: number;
  manualOverride?: boolean;
  appliedShiftStartTime?: string;
  appliedShiftEndTime?: string;
  appliedGraceMinutes?: number;
}

export interface RecordSelfGpsAttendanceInput {
  action: 'CHECK_IN' | 'CHECK_OUT';
  latitude?: number;
  longitude?: number;
  accuracyMeters?: number | null | undefined;
}

export interface RecordSelfGpsAttendanceResult {
  ok: boolean;
  error?: string;
  reason?: GeofenceFailureReason | 'UNAUTHORIZED' | 'ALREADY_RECORDED';
  distanceMeters?: number;
  gpsExempt?: boolean;
  timePKT?: string;
  status?: EmployeeAttendanceStatus;
  date?: string;
}

interface StudentAttendanceEntryInput {
  studentId: string;
  className: string;
  section: string;
  status: StudentAttendanceStatus;
  remarks: string;
}

interface TenantContextValue {
  // Auth State
  currentUser: AuthUser | null;
  currentStudent: StudentRecord | null;
  currentStaffMember: StaffMember | null;
  /** Strictly self-scoped, read-only PF ledger for the currently logged-in employee/teacher only. */
  myOwnPfLedger: EmployeeCumulativePfLedger | null;
  activeDisplayRoleLabel: string;
  getUserDisplayRoleLabel: (
    user?: Pick<AuthUser, 'role' | 'staffId' | 'email' | 'name' | 'schoolId'> | null
  ) => string;
  authAccounts: AuthAccount[];
  associateAdmins: AssociateAdminRecord[];
  schoolAssociateAdmins: SchoolAssociateAdminRecord[];
  isSuperAdminSession: boolean;
  isDriverSession: boolean;
  isAssociateAccountDeactivated: boolean;
  isSchoolAssociateDeactivated: boolean;
  hasPermission: (moduleKey: AssociatePermissionKey) => boolean;
  hasCampusPermission: (moduleKey: SchoolAssociateModuleKey) => boolean;
  isImpersonating: boolean;
  loginWithCredentials: (email: string, password: string) => LoginResult;
  logout: () => void;
  exitSuperAdminPreview: () => void;
  // Core Multi-Tenant State
  schools: School[];
  plans: SubscriptionPlan[];
  activePlans: SubscriptionPlan[];
  tenantPayments: TenantPaymentRecord[];
  platformPaymentAccounts: PlatformPaymentAccounts;
  mainSchools: School[];
  activeSchool: School;
  parentSchool: School | null;
  activeBranches: School[];
  canActiveSchoolCreateBranch: boolean;
  isTenantLocked: boolean;
  tenantLockStatus: SchoolAccessBlockStatus;
  activeRole: UserRole;
  linkedChildren: LinkedChild[];
  activeChild: LinkedChild;
  sidebarCollapsed: boolean;
  toast: ToastMessage | null;
  billingModalOpen: boolean;
  addChildModalOpen: boolean;
  // Phase 3 datasets
  staffMembers: StaffMember[];
  activeStaffMembers: StaffMember[];
  students: StudentRecord[];
  activeStudents: StudentRecord[];
  employeeAttendance: EmployeeAttendanceRecord[];
  activeEmployeeAttendance: EmployeeAttendanceRecord[];
  studentAttendance: StudentAttendanceRecord[];
  activeStudentAttendance: StudentAttendanceRecord[];
  leaveRequests: LeaveRequest[];
  activeLeaveRequests: LeaveRequest[];
  // Phase 4 datasets
  examMarks: ExamMarkRecord[];
  activeExamMarks: ExamMarkRecord[];
  homeworkItems: HomeworkItem[];
  activeHomeworkItems: HomeworkItem[];
  calendarEvents: CalendarEvent[];
  activeCalendarEvents: CalendarEvent[];
  lessonPlans: LessonPlan[];
  activeLessonPlans: LessonPlan[];
  // Transport & Drivers dataset
  drivers: DriverRecord[];
  activeDrivers: DriverRecord[];
  // Principal-Only Payroll Payslips
  driverPayslips: DriverPayslipRecord[];
  activeDriverPayslips: DriverPayslipRecord[];
  staffPayslips: StaffPayslipRecord[];
  activeStaffPayslips: StaffPayslipRecord[];
  leaveDeductionOverrides: Record<string, number>;
  // Fee Slips dataset (PKR, campus-scoped)
  feeSlips: FeeSlip[];
  activeFeeSlips: FeeSlip[];
  // Daily Expenses & Petty Cash Ledger (PKR, campus-scoped)
  cashLedgerEntries: CashLedgerEntry[];
  activeCashLedgerEntries: CashLedgerEntry[];
  activeExpenseCategories: CashLedgerCategoryItem[];
  canAccessExpenses: boolean;
  // Campus-Scoped Dual Bank Account / IBAN Failover Settings (Principal / Super Admin only)
  activeBankSettings: BankAccountSettings;
  // Campus-Scoped Late Fee Policy (1st-10th grace period default)
  activeLateFeePolicy: LateFeePolicy;
  // Campus-Scoped Subjects & Courses
  customSubjectsBySchool: CustomSubjectsBySchool;
  activeCustomSubjects: string[];
  availableSubjects: string[];
  // Campus-Scoped Dynamic Class Sections
  classSectionsBySchool: ClassSectionsBySchool;
  classSectionsByCampus: ClassSectionsMap;
  allCampusSections: string[];
  getSectionsForClass: (className?: string | null) => string[];
  // Campus-Scoped Dynamic HR Staff Roles
  staffRolesBySchool: StaffRolesBySchool;
  campusStaffRoles: string[];
  // Student Homework PDF Submissions
  studentSubmissions: StudentSubmissionsMap;
  activeStudentSubmissions: StudentSubmissionsMap;
  // Phase 1-2 Actions
  openBillingModal: () => void;
  closeBillingModal: () => void;
  openAddChildModal: () => void;
  closeAddChildModal: () => void;
  setActiveSchoolId: (schoolId: string) => void;
  setActiveRole: (role: UserRole) => void;
  setActiveChildId: (childId: string, syncCampus?: boolean) => void;
  linkChild: (input: LinkChildInput) => LinkedChild | null;
  setSidebarCollapsed: (collapsed: boolean) => void;
  registerMainSchool: (input: RegisterSchoolInput, options?: RegisterOptions) => School;
  addBranchSchool: (input: AddBranchInput) => BranchCreationResult;
  toggleSchoolActiveStatus: (schoolId: string) => void;
  activateSubscriptionPlan: (
    schoolId: string,
    planId: string,
    billingCycle: BillingCycle
  ) => void;
  markTrialExpired: (schoolId: string, silent?: boolean) => void;
  resetSchoolTrial: (schoolId: string) => void;
  extendSchoolTrial: (schoolId: string, days?: number) => void;
  // Super Admin Plan & Tenant Billing Actions
  createPlan: (input: PlanEditorInput) => SubscriptionPlan | null;
  updatePlan: (planId: string, input: PlanEditorInput) => void;
  deletePlan: (planId: string) => SubscriptionActionResult;
  togglePlanPopular: (planId: string) => void;
  togglePlanArchived: (planId: string) => void;
  updateTenantControls: (schoolId: string, input: UpdateTenantControlsInput) => void;
  setTenantModuleOverride: (
    schoolId: string,
    moduleId: PlatformModuleId,
    override: ModuleOverrideState
  ) => void;
  recordTenantPayment: (input: RecordTenantPaymentInput) => TenantPaymentRecord | null;
  updatePlatformPaymentAccounts: (
    nextAccounts: PlatformPaymentAccounts
  ) => SubscriptionActionResult;
  submitSubscriptionPayment: (
    input: SubmitSubscriptionPaymentInput
  ) => SubscriptionActionResult;
  approveSubscriptionPayment: (
    paymentId: string,
    reviewNote?: string
  ) => SubscriptionActionResult;
  rejectSubscriptionPayment: (
    paymentId: string,
    rejectionReason: string
  ) => SubscriptionActionResult;
  // Strictly SUPER_ADMIN-only Associate Admin CRUD Actions
  createAssociateAdmin: (input: CreateAssociateAdminInput) => AssociateAdminActionResult;
  updateAssociateAdmin: (
    id: string,
    input: UpdateAssociateAdminInput
  ) => AssociateAdminActionResult;
  toggleAssociateAdminStatus: (id: string) => AssociateAdminActionResult;
  deleteAssociateAdmin: (id: string) => AssociateAdminActionResult;
  // Principal-managed Campus Associate Admin CRUD Actions (auto-linked to HR)
  createSchoolAssociateAdmin: (
    input: CreateSchoolAssociateAdminInput
  ) => SchoolAssociateAdminActionResult;
  updateSchoolAssociateAdmin: (
    id: string,
    input: UpdateSchoolAssociateAdminInput
  ) => SchoolAssociateAdminActionResult;
  toggleSchoolAssociateAdminStatus: (id: string) => SchoolAssociateAdminActionResult;
  deleteSchoolAssociateAdmin: (id: string) => SchoolAssociateAdminActionResult;
  // Daily Expenses & Petty Cash Ledger CRUD Actions
  addCashLedgerEntry: (input: CreateCashLedgerEntryInput) => CashLedgerActionResult;
  updateCashLedgerEntry: (
    id: string,
    input: UpdateCashLedgerEntryInput
  ) => CashLedgerActionResult;
  deleteCashLedgerEntry: (id: string) => CashLedgerActionResult;
  addExpenseCategory: (
    name: string,
    type: CashLedgerEntryType
  ) => CashLedgerCategoryActionResult;
  renameExpenseCategory: (
    oldName: string,
    newName: string,
    newType?: CashLedgerEntryType
  ) => CashLedgerCategoryActionResult;
  deleteExpenseCategory: (name: string) => CashLedgerCategoryActionResult;
  // Phase 3 Actions
  addStaffMember: (input: AddStaffInput) => StaffMember;
  updateStaffMember: (staffId: string, input: UpdateStaffInput) => boolean;
  updateStaffClassAssignments: (
    staffId: string,
    assignedClasses: string[],
    assignedSections?: string[]
  ) => boolean;
  addStudent: (input: AddStudentInput) => AddStudentResult;
  updateStudentDetails: (
    studentId: string,
    input: UpdateStudentDetailsInput
  ) => { ok: boolean; error?: string; student?: StudentRecord };
  resetStudentPassword: (
    studentId: string,
    newPassword: string
  ) => { ok: boolean; error?: string };
  saveEmployeeAttendance: (
    schoolId: string,
    date: string,
    entries: EmployeeAttendanceEntryInput[]
  ) => void;
  updateSchoolAttendanceGeofence: (
    schoolId: string,
    config: AttendanceGeofenceConfig
  ) => { ok: boolean; error?: string };
  recordSelfGpsAttendance: (
    input: RecordSelfGpsAttendanceInput
  ) => RecordSelfGpsAttendanceResult;
  saveStudentAttendance: (
    schoolId: string,
    date: string,
    entries: StudentAttendanceEntryInput[],
    options?: { silentToast?: boolean }
  ) => SaveStudentAttendanceResult;
  applyLeaveRequest: (input: ApplyLeaveInput) => LeaveRequest;
  decideLeaveRequest: (
    leaveId: string,
    decision: LeaveDecision,
    reviewNote?: string
  ) => void;
  approvePaidLeave: (leaveId: string, reviewNote?: string) => void;
  approveUnpaidLeave: (leaveId: string, reviewNote?: string) => void;
  approveStudentLeave: (leaveId: string, reviewNote?: string) => void;
  rejectLeaveRequest: (leaveId: string, reviewNote?: string) => void;
  reviewLeaveRequest: (
    requestId: string,
    decision: 'Approved' | 'Rejected',
    reviewNote: string
  ) => void;
  // Phase 4 Actions
  saveExamMarks: (
    schoolId: string,
    examName: ExamName,
    subject: string,
    totalMarks: number,
    entries: SaveExamMarkEntryInput[]
  ) => void;
  publishExamMarks: (
    schoolId: string,
    examName: ExamName,
    subject: string,
    totalMarks: number,
    entries: SaveExamMarkEntryInput[]
  ) => void;
  createHomework: (input: CreateHomeworkInput) => CreateHomeworkResult;
  toggleHomeworkComplete: (homeworkId: string, studentId: string) => void;
  submitStudentHomeworkPdf: (input: SubmitHomeworkPdfInput) => SubmitHomeworkPdfResult;
  removeStudentHomeworkPdf: (homeworkId: string, studentId: string) => void;
  addCalendarEvent: (input: CreateCalendarEventInput) => CalendarEvent;
  deleteCalendarEvent: (eventId: string) => void;
  createLessonPlan: (input: CreateLessonPlanInput) => CreateLessonPlanResult;
  updateLessonPlan: (planId: string, input: UpdateLessonPlanInput) => UpdateLessonPlanResult;
  updateLessonPlanStatus: (planId: string, status: LessonPlanStatus) => void;
  reviewLessonPlan: (planId: string, adminNote?: string) => void;
  // Transport & Drivers Actions
  addDriver: (input: AddDriverInput) => DriverRecord;
  updateDriver: (driverId: string, updates: UpdateDriverInput) => void;
  deleteDriver: (driverId: string) => void;
  assignStudentToDriver: (
    studentId: string,
    driverId: string | null
  ) => { ok: boolean; error?: string };
  // Fee Slips & Vouchers Actions
  createFeeSlip: (input: CreateFeeSlipInput) => FeeSlip | null;
  updateFeeSlipStatus: (slipId: string, updates: UpdateFeeSlipStatusInput) => void;
  updateFeeSlipExtraCharges: (slipId: string, extraCharges: FeeChargeItem[]) => void;
  updateFeeSlipLateFee: (
    slipId: string,
    lateFeeAmount: number,
    isManualOverride?: boolean
  ) => void;
  bulkCreateFeeVouchers: (input: BulkCreateFeeVouchersInput) => BulkCreateFeeVouchersResult;
  updateBankAccountSettings: (settings: BankAccountSettings) => boolean;
  setActiveBankIbanMode: (mode: BankAccountActiveMode) => boolean;
  updateLateFeePolicy: (policy: LateFeePolicy) => boolean;
  // Principal-Only Payroll & Payslip Actions
  upsertDriverPayslip: (
    input: UpsertDriverPayslipInput
  ) => { ok: boolean; error?: string; record?: DriverPayslipRecord };
  upsertStaffPayslip: (
    input: UpsertStaffPayslipInput
  ) => { ok: boolean; error?: string; record?: StaffPayslipRecord };
  getEmployeeLeaveDeduction: (staffId: string, monthKey: string) => number;
  setEmployeeLeaveDeduction: (input: {
    staffId: string;
    monthKey: string;
    amount: number;
    label?: string;
    silentToast?: boolean;
  }) => { ok: boolean; error?: string; amount?: number };
  // Campus-Scoped Subjects & Courses Actions
  addCustomSubject: (subjectName: string) => AddCustomSubjectResult;
  removeCustomSubject: (subjectName: string) => boolean;
  // Campus-Scoped Dynamic Class Sections Actions (SUPER_ADMIN / SCHOOL_ADMIN / STAFF_ADMIN)
  addClassSection: (className: string, sectionName: string) => AddClassSectionResult;
  addSectionToClasses: (classNames: string[], sectionName: string) => AddClassSectionResult;
  removeClassSection: (className: string, sectionName: string) => RemoveClassSectionResult;
  // Campus-Scoped Dynamic HR Staff Roles Actions (SUPER_ADMIN / SCHOOL_ADMIN / STAFF_ADMIN)
  addStaffRole: (roleName: string) => AddStaffRoleResult;
  removeStaffRole: (roleName: string) => RemoveStaffRoleResult;
  // Direct Support & Custom Requests Actions (strictly SCHOOL_ADMIN & SUPER_ADMIN)
  supportTickets: SupportTicket[];
  createSupportTicket: (input: CreateSupportTicketInput) => SupportTicketActionResult;
  replyToSupportTicket: (ticketId: string, message: string) => SupportTicketActionResult;
  updateSupportTicketStatus: (
    ticketId: string,
    status: SupportTicketStatus
  ) => SupportTicketActionResult;
  dismissToast: () => void;
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  resetDemoData: () => void;
}

function findStaffMemberForUser(
  user: Pick<AuthUser, 'role' | 'staffId' | 'email' | 'name' | 'schoolId'> | null | undefined,
  staffMembers: StaffMember[],
  preferredSchoolId?: string | null
): StaffMember | null {
  if (!user || user.role === 'SUPER_ADMIN' || user.role === 'STUDENT_PARENT') {
    return null;
  }

  const targetSchoolId = preferredSchoolId ?? user.schoolId ?? null;
  const scopedStaff = targetSchoolId
    ? staffMembers.filter((s) => s.schoolId === targetSchoolId)
    : staffMembers;

  if (user.staffId) {
    const byId = scopedStaff.find((s) => s.id === user.staffId);
    if (byId) return byId;
    if (!targetSchoolId) {
      const anyById = staffMembers.find((s) => s.id === user.staffId);
      if (anyById) return anyById;
    }
  }

  const emailLower = (user.email || '').trim().toLowerCase();
  if (emailLower) {
    const byEmail = scopedStaff.find(
      (s) => (s.email || '').trim().toLowerCase() === emailLower
    );
    if (byEmail) return byEmail;
    if (!targetSchoolId) {
      const anyByEmail = staffMembers.find(
        (s) => (s.email || '').trim().toLowerCase() === emailLower
      );
      if (anyByEmail) return anyByEmail;
    }
  }

  const nameLower = (user.name || '').trim().toLowerCase();
  if (nameLower && targetSchoolId) {
    const byName = scopedStaff.find((s) => (s.name || '').trim().toLowerCase() === nameLower);
    if (byName) return byName;
  }

  return null;
}

function buildSeededCampusSectionsMap(): ClassSectionsMap {
  const map: ClassSectionsMap = {};
  for (const cls of ALL_CLASS_OPTIONS) {
    map[cls] = [...DEFAULT_CLASS_SECTIONS];
  }
  return map;
}

function hydrateClassSectionsBySchool(params: {
  rawMap?: unknown;
  schools: School[];
  students: StudentRecord[];
  staffMembers: StaffMember[];
  studentAttendance: StudentAttendanceRecord[];
  examMarks: ExamMarkRecord[];
  homeworkItems: HomeworkItem[];
  lessonPlans: LessonPlan[];
  feeSlips: FeeSlip[];
}): ClassSectionsBySchool {
  const {
    rawMap,
    schools,
    students,
    staffMembers,
    studentAttendance,
    examMarks,
    homeworkItems,
    lessonPlans,
    feeSlips,
  } = params;

  const rawBySchool =
    rawMap && typeof rawMap === 'object' && !Array.isArray(rawMap)
      ? (rawMap as Record<string, unknown>)
      : {};

  const schoolIds = new Set<string>(schools.map((s) => s.id));
  for (const key of Object.keys(rawBySchool)) {
    if (key) schoolIds.add(key);
  }

  // Collect sections already referenced in active/legacy records per school & class
  const discoveredBySchoolClass = new Map<string, Map<string, string[]>>();
  const recordSection = (schoolId: string, rawClass: string, rawSection?: string | null) => {
    if (!schoolId || !rawSection) return;
    const normalizedSec = normalizeSectionName(rawSection);
    if (!normalizedSec) return;
    const cls = normalizeClassLabel(rawClass);
    if (!discoveredBySchoolClass.has(schoolId)) {
      discoveredBySchoolClass.set(schoolId, new Map());
    }
    const clsMap = discoveredBySchoolClass.get(schoolId)!;
    const list = clsMap.get(cls) ?? [];
    list.push(normalizedSec);
    clsMap.set(cls, list);
  };

  for (const stu of students) {
    recordSection(stu.schoolId, stu.className, stu.section);
  }
  for (const rec of studentAttendance) {
    recordSection(rec.schoolId, rec.className, rec.section);
  }
  for (const mark of examMarks) {
    recordSection(mark.schoolId, mark.className, mark.section);
  }
  for (const hw of homeworkItems) {
    recordSection(hw.schoolId, hw.className, hw.section);
  }
  for (const lp of lessonPlans) {
    recordSection(lp.schoolId, lp.className, lp.section);
  }
  for (const slip of feeSlips) {
    recordSection(slip.schoolId, slip.className, slip.section);
  }
  for (const stf of staffMembers) {
    if (stf.roleTitle !== 'Teacher') continue;
    const classes = normalizeAssignedClasses(stf.assignedClasses);
    const secs = normalizeAssignedSections(stf.assignedSections);
    for (const cls of classes) {
      for (const sec of secs) {
        recordSection(stf.schoolId, cls, sec);
      }
    }
  }

  const result: ClassSectionsBySchool = {};
  for (const schoolId of schoolIds) {
    const rawSchoolObj = rawBySchool[schoolId];
    const rawSchoolMap =
      rawSchoolObj && typeof rawSchoolObj === 'object' && !Array.isArray(rawSchoolObj)
        ? (rawSchoolObj as Record<string, unknown>)
        : null;
    const schoolDiscovered = discoveredBySchoolClass.get(schoolId);
    const campusMap: ClassSectionsMap = {};

    for (const cls of ALL_CLASS_OPTIONS) {
      const persistedList =
        rawSchoolMap && Array.isArray(rawSchoolMap[cls])
          ? (rawSchoolMap[cls] as unknown[]).filter((x): x is string => typeof x === 'string')
          : null;
      const baseSections =
        persistedList && persistedList.length > 0
          ? persistedList
          : [...DEFAULT_CLASS_SECTIONS];
      const discovered = schoolDiscovered?.get(cls) ?? [];
      const sorted = sortSectionLabels([...baseSections, ...discovered]);
      campusMap[cls] = sorted.length > 0 ? sorted : [...DEFAULT_CLASS_SECTIONS];
    }

    result[schoolId] = campusMap;
  }

  return result;
}

const INITIAL_CLASS_SECTIONS_BY_SCHOOL: ClassSectionsBySchool = hydrateClassSectionsBySchool({
  schools: INITIAL_SCHOOLS,
  students: INITIAL_STUDENTS,
  staffMembers: INITIAL_STAFF_MEMBERS,
  studentAttendance: INITIAL_STUDENT_ATTENDANCE,
  examMarks: INITIAL_EXAM_MARKS,
  homeworkItems: INITIAL_HOMEWORK_ITEMS,
  lessonPlans: INITIAL_LESSON_PLANS,
  feeSlips: INITIAL_FEE_SLIPS,
});

function hydrateStaffRolesBySchool(params: {
  rawMap?: unknown;
  schools: School[];
  staffMembers: StaffMember[];
}): StaffRolesBySchool {
  const { rawMap, schools, staffMembers } = params;

  const rawBySchool =
    rawMap && typeof rawMap === 'object' && !Array.isArray(rawMap)
      ? (rawMap as Record<string, unknown>)
      : {};

  const schoolIds = new Set<string>(schools.map((s) => s.id));
  for (const key of Object.keys(rawBySchool)) {
    if (key) schoolIds.add(key);
  }
  for (const stf of staffMembers) {
    if (stf.schoolId) schoolIds.add(stf.schoolId);
  }

  const discoveredBySchool = new Map<string, string[]>();
  for (const stf of staffMembers) {
    if (!stf.schoolId || !stf.roleTitle) continue;
    const normalized = normalizeStaffRoleName(stf.roleTitle);
    if (!normalized) continue;
    const list = discoveredBySchool.get(stf.schoolId) ?? [];
    list.push(normalized);
    discoveredBySchool.set(stf.schoolId, list);
  }

  const result: StaffRolesBySchool = {};
  for (const schoolId of schoolIds) {
    const rawList = rawBySchool[schoolId];
    const persistedList = Array.isArray(rawList)
      ? rawList.filter((item): item is string => typeof item === 'string')
      : null;

    const baseList =
      persistedList && persistedList.length > 0 ? persistedList : [...DEFAULT_STAFF_ROLES];
    const discovered = discoveredBySchool.get(schoolId) ?? [];
    const sorted = sortStaffRoleLabels([
      ...PROTECTED_SYSTEM_STAFF_ROLES,
      ...baseList,
      ...discovered,
    ]);
    result[schoolId] = sorted.length > 0 ? sorted : [...DEFAULT_STAFF_ROLES];
  }

  return result;
}

const INITIAL_STAFF_ROLES_BY_SCHOOL: StaffRolesBySchool = hydrateStaffRolesBySchool({
  schools: INITIAL_SCHOOLS,
  staffMembers: INITIAL_STAFF_MEMBERS,
});

function hydrateBankAccountsBySchool(
  rawMap: unknown,
  schools: School[]
): BankAccountSettingsBySchool {
  const rawBySchool =
    rawMap && typeof rawMap === 'object' && !Array.isArray(rawMap)
      ? (rawMap as Record<string, Partial<BankAccountSettings>>)
      : {};
  const result: BankAccountSettingsBySchool = {};
  for (const school of schools) {
    result[school.id] = normalizeBankAccountSettings(rawBySchool[school.id], school.name);
  }
  for (const [schoolId, val] of Object.entries(rawBySchool)) {
    if (!result[schoolId] && val && typeof val === 'object') {
      result[schoolId] = normalizeBankAccountSettings(val, 'School Campus');
    }
  }
  return result;
}

const INITIAL_BANK_ACCOUNTS_BY_SCHOOL: BankAccountSettingsBySchool =
  hydrateBankAccountsBySchool({}, INITIAL_SCHOOLS);

function hydrateLateFeePolicyBySchool(
  rawMap: unknown,
  schools: School[]
): LateFeePolicyBySchool {
  const rawBySchool =
    rawMap && typeof rawMap === 'object' && !Array.isArray(rawMap)
      ? (rawMap as Record<string, Partial<LateFeePolicy>>)
      : {};
  const result: LateFeePolicyBySchool = {};
  for (const school of schools) {
    result[school.id] = normalizeLateFeePolicy(rawBySchool[school.id]);
  }
  for (const [schoolId, val] of Object.entries(rawBySchool)) {
    if (!result[schoolId] && val && typeof val === 'object') {
      result[schoolId] = normalizeLateFeePolicy(val);
    }
  }
  return result;
}

const INITIAL_LATE_FEE_POLICY_BY_SCHOOL: LateFeePolicyBySchool =
  hydrateLateFeePolicyBySchool({}, INITIAL_SCHOOLS);

const DEFAULT_STATE: PersistedTenantState = {
  authAccounts: INITIAL_AUTH_ACCOUNTS,
  currentUser: null,
  associateAdmins: [],
  schoolAssociateAdmins: INITIAL_SCHOOL_ASSOCIATE_ADMINS,
  schools: INITIAL_SCHOOLS,
  plans: SUBSCRIPTION_PLANS,
  tenantPayments: INITIAL_TENANT_PAYMENTS,
  platformPaymentAccounts: DEFAULT_PLATFORM_PAYMENT_ACCOUNTS,
  activeSchoolId: INITIAL_SCHOOLS[0].id,
  activeRole: 'SCHOOL_ADMIN',
  linkedChildren: INITIAL_LINKED_CHILDREN,
  activeChildId: INITIAL_LINKED_CHILDREN[0].id,
  sidebarCollapsed: false,
  staffMembers: INITIAL_STAFF_MEMBERS,
  students: INITIAL_STUDENTS,
  employeeAttendance: INITIAL_EMPLOYEE_ATTENDANCE,
  studentAttendance: INITIAL_STUDENT_ATTENDANCE,
  leaveRequests: INITIAL_LEAVE_REQUESTS,
  examMarks: INITIAL_EXAM_MARKS,
  homeworkItems: INITIAL_HOMEWORK_ITEMS,
  calendarEvents: INITIAL_CALENDAR_EVENTS,
  lessonPlans: INITIAL_LESSON_PLANS,
  drivers: INITIAL_DRIVERS,
  driverPayslips: [],
  staffPayslips: [],
  leaveDeductionOverrides: {},
  feeSlips: INITIAL_FEE_SLIPS,
  bankAccountsBySchool: INITIAL_BANK_ACCOUNTS_BY_SCHOOL,
  lateFeePolicyBySchool: INITIAL_LATE_FEE_POLICY_BY_SCHOOL,
  customSubjectsBySchool: INITIAL_CUSTOM_SUBJECTS_BY_SCHOOL,
  classSectionsBySchool: INITIAL_CLASS_SECTIONS_BY_SCHOOL,
  staffRolesBySchool: INITIAL_STAFF_ROLES_BY_SCHOOL,
  cashLedgerEntries: INITIAL_CASH_LEDGER_ENTRIES,
  cashLedgerCategoriesBySchool: {},
  studentSubmissions: {},
  supportTickets: INITIAL_SUPPORT_TICKETS,
};

function syncExpiredStatuses(schools: School[]): School[] {
  const now = Date.now();
  return schools.map((school) => {
    if (
      school.subscriptionStatus === 'trial' &&
      now >= new Date(school.trialEndsAt).getTime()
    ) {
      return { ...school, subscriptionStatus: 'expired' };
    }
    return school;
  });
}

function loadInitialState(): PersistedTenantState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedTenantState>;
    const rawSchools =
      Array.isArray(parsed.schools) && parsed.schools.length > 0
        ? parsed.schools
        : INITIAL_SCHOOLS;
    const plans: SubscriptionPlan[] =
      Array.isArray(parsed.plans) && parsed.plans.length > 0
        ? parsed.plans.map((p) => {
            const fallback = SUBSCRIPTION_PLANS.find((sp) => sp.id === p.id);
            const needsPkrMigration =
              typeof p.monthlyPrice !== 'number' ||
              (p.monthlyPrice > 0 && p.monthlyPrice < 1000);
            const monthlyPrice = needsPkrMigration
              ? fallback?.monthlyPrice ?? Math.max(5000, Math.round((p.monthlyPrice || 100) * 200))
              : p.monthlyPrice;
            const yearlyMonthlyPrice = needsPkrMigration
              ? fallback?.yearlyMonthlyPrice ?? Math.round(monthlyPrice * 0.8)
              : typeof p.yearlyMonthlyPrice === 'number' && p.yearlyMonthlyPrice >= 1000
              ? p.yearlyMonthlyPrice
              : Math.round(monthlyPrice * 0.8);

            return normalizePlanBranchLimits({
              ...fallback,
              ...p,
              monthlyPrice,
              yearlyMonthlyPrice,
              code: p.code || fallback?.code || p.id.toUpperCase(),
              trialDays: typeof p.trialDays === 'number' ? p.trialDays : fallback?.trialDays ?? 7,
              maxStudents:
                p.maxStudents !== undefined ? p.maxStudents : fallback?.maxStudents ?? null,
              maxStaff: p.maxStaff !== undefined ? p.maxStaff : fallback?.maxStaff ?? null,
              maxBranches:
                p.maxBranches !== undefined ? p.maxBranches : fallback?.maxBranches ?? 0,
              multiBranchEnabled:
                typeof p.multiBranchEnabled === 'boolean'
                  ? p.multiBranchEnabled
                  : fallback?.multiBranchEnabled ?? false,
              allowBranches:
                typeof p.allowBranches === 'boolean'
                  ? p.allowBranches
                  : typeof p.multiBranchEnabled === 'boolean'
                  ? p.multiBranchEnabled
                  : fallback?.allowBranches ?? fallback?.multiBranchEnabled ?? false,
              fullWebsiteAccess:
                typeof p.fullWebsiteAccess === 'boolean'
                  ? p.fullWebsiteAccess
                  : fallback?.fullWebsiteAccess ?? false,
              isActive: typeof p.isActive === 'boolean' ? p.isActive : true,
              includedModules:
                Array.isArray(p.includedModules) && p.includedModules.length > 0
                  ? p.includedModules
                  : fallback?.includedModules ?? ['students', 'student-attendance', 'hr'],
              features:
                Array.isArray(p.features) && p.features.length > 0
                  ? p.features
                  : fallback?.features ?? [],
            });
          })
        : SUBSCRIPTION_PLANS.map(normalizePlanBranchLimits);

    const schools = syncExpiredStatuses(rawSchools).map((s) => {
      const migratedCustomFee =
        typeof s.customMonthlyFee === 'number' &&
        s.customMonthlyFee > 0 &&
        s.customMonthlyFee < 1000
          ? s.customMonthlyFee * 200
          : s.customMonthlyFee;
      const hydratedGeofence = normalizeAttendanceGeofence(s.attendanceGeofence);
      const baseSchool: School = {
        ...s,
        ...(migratedCustomFee !== s.customMonthlyFee
          ? { customMonthlyFee: migratedCustomFee }
          : {}),
        ...(hydratedGeofence ? { attendanceGeofence: hydratedGeofence } : {}),
      };
      if (baseSchool.planId) return baseSchool;
      const resolved = resolveSchoolPlan(baseSchool, plans);
      return resolved ? { ...baseSchool, planId: resolved.id } : baseSchool;
    });

    const tenantPayments: TenantPaymentRecord[] = Array.isArray(parsed.tenantPayments)
      ? parsed.tenantPayments.map((pay) => {
          const normalizedStatus = normalizeTenantPaymentStatus(pay.status);
          const normalizedMethod = normalizeTenantPaymentMethod(pay.method);
          if (pay.amount > 0 && pay.amount < 1000) {
            const seeded = INITIAL_TENANT_PAYMENTS.find((sp) => sp.id === pay.id);
            const migratedAmount =
              seeded?.amount ??
              (pay.amount === 349
                ? 75000
                : pay.amount === 169
                ? 35000
                : pay.amount === 79
                ? 15000
                : Math.round(pay.amount * 215));
            return {
              ...pay,
              amount: migratedAmount,
              status: normalizedStatus,
              method: normalizedMethod,
            };
          }
          return {
            ...pay,
            status: normalizedStatus,
            method: normalizedMethod,
          };
        })
      : INITIAL_TENANT_PAYMENTS;

    const platformPaymentAccounts = hydratePlatformPaymentAccounts(
      parsed.platformPaymentAccounts
    );
    const activeSchoolId = schools.some((s) => s.id === parsed.activeSchoolId)
      ? (parsed.activeSchoolId as string)
      : schools[0].id;
    const validRoles: UserRole[] = [
      'SUPER_ADMIN',
      'ASSOCIATE_ADMIN',
      'SCHOOL_ADMIN',
      'SCHOOL_ASSOCIATE_ADMIN',
      'TEACHER',
      'STUDENT_PARENT',
    ];
    const rawParsedRole = parsed.activeRole as string | undefined;
    const activeRole: UserRole = isLegacyStaffAdminRole(rawParsedRole)
      ? 'SCHOOL_ASSOCIATE_ADMIN'
      : validRoles.includes(rawParsedRole as UserRole)
      ? (rawParsedRole as UserRole)
      : 'SCHOOL_ADMIN';
    const linkedChildren =
      Array.isArray(parsed.linkedChildren) && parsed.linkedChildren.length > 0
        ? parsed.linkedChildren.map((c) => ({
            ...c,
            grade: normalizeClassLabel(c.grade),
          }))
        : INITIAL_LINKED_CHILDREN;
    const activeChildId = linkedChildren.some((c) => c.id === parsed.activeChildId)
      ? (parsed.activeChildId as string)
      : linkedChildren[0].id;

    // Backward-compatible seeding & migration for Auth, Phase 3 & Phase 4 collections
    const rawStudents =
      Array.isArray(parsed.students) && parsed.students.length > 0
        ? parsed.students
        : INITIAL_STUDENTS;

    const initialStudentById = new Map(INITIAL_STUDENTS.map((s) => [s.id, s]));
    const usedLoginIds: string[] = [];
    const students: StudentRecord[] = rawStudents.map((stu) => {
      const seeded = initialStudentById.get(stu.id);
      const school = schools.find((s) => s.id === stu.schoolId) ?? schools[0];
      const loginId =
        typeof stu.loginId === 'string' && stu.loginId.trim()
          ? stu.loginId.trim().toLowerCase()
          : seeded?.loginId ??
            suggestStudentLoginId(stu.name, stu.admissionNo, school, usedLoginIds);
      usedLoginIds.push(loginId);
      const password =
        typeof stu.password === 'string' && stu.password.trim()
          ? stu.password
          : seeded?.password ?? DEFAULT_DEMO_PASSWORD;
      const normalizedClass = normalizeClassLabel(stu.className);
      const monthlyFee =
        typeof stu.monthlyFee === 'number' && Number.isFinite(stu.monthlyFee) && stu.monthlyFee >= 0
          ? Math.round(stu.monthlyFee)
          : seeded?.monthlyFee ?? getDefaultStudentMonthlyFee(normalizedClass);
      const resolvedFatherName =
        (typeof stu.fatherName === 'string' && stu.fatherName.trim()) ||
        (typeof stu.parentName === 'string' && stu.parentName.trim()) ||
        seeded?.parentName ||
        '';
      const resolvedMotherName =
        typeof stu.motherName === 'string' && stu.motherName.trim()
          ? stu.motherName.trim()
          : undefined;
      const resolvedGuardianName =
        typeof stu.guardianName === 'string' && stu.guardianName.trim()
          ? stu.guardianName.trim()
          : undefined;
      const resolvedGuardianEmail =
        typeof stu.guardianEmail === 'string' && stu.guardianEmail.trim()
          ? stu.guardianEmail.trim().toLowerCase()
          : undefined;
      const resolvedPhone =
        (typeof stu.contactPhone === 'string' && stu.contactPhone.trim()) ||
        (typeof stu.phone === 'string' && stu.phone.trim()) ||
        seeded?.phone ||
        undefined;
      const resolvedAssignedDriverId =
        typeof stu.assignedDriverId === 'string' && stu.assignedDriverId.trim()
          ? stu.assignedDriverId.trim()
          : stu.assignedDriverId === null
          ? null
          : seeded?.assignedDriverId ?? null;
      return {
        ...stu,
        className: normalizedClass,
        fatherName: resolvedFatherName,
        motherName: resolvedMotherName,
        guardianName: resolvedGuardianName,
        guardianEmail: resolvedGuardianEmail,
        parentName: resolvedFatherName || resolvedGuardianName || stu.parentName || '',
        parentEmail: resolvedGuardianEmail ?? stu.parentEmail ?? '',
        phone: resolvedPhone,
        contactPhone: resolvedPhone,
        assignedDriverId: resolvedAssignedDriverId,
        loginId,
        password,
        monthlyFee,
      };
    });

    // Hydrate staff first so we can migrate legacy hired Admin Staff auth accounts to SCHOOL_ASSOCIATE_ADMIN
    const seededStaffMap = new Map(INITIAL_STAFF_MEMBERS.map((s) => [s.id, s]));
    const rawHydratedStaff: StaffMember[] =
      Array.isArray(parsed.staffMembers)
        ? parsed.staffMembers.map((raw) => {
            const seeded = seededStaffMap.get(raw.id);
            const rawNormalizedRoleTitle =
              normalizeStaffRoleName(raw.roleTitle || seeded?.roleTitle || 'Teacher') || 'Teacher';
            const normalizedRoleTitle =
              rawNormalizedRoleTitle.toLowerCase() === 'admin staff'
                ? 'Associate Admin'
                : rawNormalizedRoleTitle;
            const normalizedClasses = Array.isArray(raw.assignedClasses)
              ? normalizeAssignedClasses(raw.assignedClasses)
              : normalizedRoleTitle === 'Teacher'
              ? normalizeAssignedClasses(seeded?.assignedClasses)
              : [];
            const normalizedSections = Array.isArray(raw.assignedSections)
              ? normalizeAssignedSections(raw.assignedSections)
              : undefined;
            const monthlySalary =
              typeof raw.monthlySalary === 'number' &&
              Number.isFinite(raw.monthlySalary) &&
              raw.monthlySalary >= 0
                ? Math.round(raw.monthlySalary)
                : seeded?.monthlySalary ?? getDefaultStaffSalary(normalizedRoleTitle);
            return {
              ...raw,
              roleTitle: normalizedRoleTitle,
              monthlySalary,
              shiftStartTime: normalizeShiftStartTime(raw.shiftStartTime ?? seeded?.shiftStartTime),
              shiftEndTime: normalizeShiftEndTime(raw.shiftEndTime ?? seeded?.shiftEndTime),
              graceMinutes: normalizeGraceMinutes(raw.graceMinutes ?? seeded?.graceMinutes),
              assignedClasses: normalizedClasses,
              assignedSections:
                normalizedSections && normalizedSections.length > 0
                  ? normalizedSections
                  : undefined,
              pfEnabled:
                typeof raw.pfEnabled === 'boolean' ? raw.pfEnabled : seeded?.pfEnabled,
              pfRate:
                typeof raw.pfRate === 'number' && Number.isFinite(raw.pfRate)
                  ? raw.pfRate
                  : seeded?.pfRate,
            };
          })
        : INITIAL_STAFF_MEMBERS;

    const schoolOwnerEmails = new Set(
      schools.map((s) => (s.adminEmail || '').trim().toLowerCase()).filter(Boolean)
    );
    const hiredAdminStaffEmails = new Set(
      rawHydratedStaff
        .filter(
          (stf) =>
            stf.roleTitle === 'Associate Admin' ||
            stf.roleTitle.toLowerCase() === 'admin staff'
        )
        .map((stf) => (stf.email || '').trim().toLowerCase())
        .filter((em) => em && !schoolOwnerEmails.has(em))
    );

    const rawAuthAccounts =
      Array.isArray(parsed.authAccounts) && parsed.authAccounts.length > 0
        ? parsed.authAccounts
        : INITIAL_AUTH_ACCOUNTS;

    const migratedSchoolAssocEmails = new Set<string>();
    const migratedAccountsMap = new Map<string, AuthAccount>();
    for (const acc of rawAuthAccounts) {
      const lowerEmail = acc.email.toLowerCase();
      if (
        acc.id === 'usr-alhuda-parent' ||
        lowerEmail === 'parent@alhuda.edu.pk' ||
        lowerEmail === 'student@alhuda.edu.pk'
      ) {
        const zainabAcc = INITIAL_AUTH_ACCOUNTS.find((a) => a.id === 'usr-stu-zainab');
        if (zainabAcc) {
          migratedAccountsMap.set(zainabAcc.email.toLowerCase(), zainabAcc);
          continue;
        }
      }

      // Backward-compatible migration: legacy STAFF_ADMIN / ADMIN_STAFF or hired Admin Staff -> SCHOOL_ASSOCIATE_ADMIN
      const isLegacyRole = isLegacyStaffAdminRole(acc.role as string);
      const isHiredAdminStaffAccount =
        !schoolOwnerEmails.has(lowerEmail) &&
        acc.role === 'SCHOOL_ADMIN' &&
        (acc.id.startsWith('usr-stf-') || hiredAdminStaffEmails.has(lowerEmail));
      const migratedRole: UserRole =
        isLegacyRole || isHiredAdminStaffAccount
          ? 'SCHOOL_ASSOCIATE_ADMIN'
          : (acc.role as UserRole);
      if (isLegacyRole || isHiredAdminStaffAccount) {
        migratedSchoolAssocEmails.add(lowerEmail);
      }

      const matchedStaffForAcc =
        migratedRole === 'TEACHER' || migratedRole === 'SCHOOL_ASSOCIATE_ADMIN'
          ? findStaffMemberForUser(
              {
                role: migratedRole,
                staffId: acc.staffId,
                email: acc.email,
                name: acc.name,
                schoolId: acc.schoolId,
              },
              rawHydratedStaff,
              acc.schoolId
            )
          : null;

      if (lowerEmail === 'superadmin@educore.io') {
        migratedAccountsMap.set('superadmin@identity.pk', {
          ...acc,
          email: 'superadmin@identity.pk',
          role: 'SUPER_ADMIN',
        });
        continue;
      }

      migratedAccountsMap.set(lowerEmail, {
        ...acc,
        role: migratedRole,
        staffId: matchedStaffForAcc?.id ?? acc.staffId,
        ...(migratedRole === 'SCHOOL_ASSOCIATE_ADMIN'
          ? {
              campusPermissions:
                Array.isArray(acc.campusPermissions) && acc.campusPermissions.length > 0
                  ? normalizeSchoolAssociatePermissions(acc.campusPermissions)
                  : [...DEFAULT_SCHOOL_ASSOCIATE_MODULES],
              designation: acc.designation || matchedStaffForAcc?.roleTitle || 'Associate Admin',
              isActive: acc.isActive !== false,
            }
          : {}),
        demoLabel:
          matchedStaffForAcc && !acc.isDemoMaster
            ? `${matchedStaffForAcc.name} (${matchedStaffForAcc.roleTitle})`
            : acc.demoLabel
            ? normalizeLegacyGradeText(acc.demoLabel)
            : acc.demoLabel,
      });
    }
    // Ensure all initial pre-seeded accounts (including individual student accounts) exist
    for (const seedAcc of INITIAL_AUTH_ACCOUNTS) {
      if (!migratedAccountsMap.has(seedAcc.email.toLowerCase())) {
        const matchedSeedStaff =
          seedAcc.role === 'TEACHER' || seedAcc.role === 'SCHOOL_ASSOCIATE_ADMIN'
            ? findStaffMemberForUser(seedAcc, rawHydratedStaff, seedAcc.schoolId)
            : null;
        migratedAccountsMap.set(seedAcc.email.toLowerCase(), {
          ...seedAcc,
          staffId: matchedSeedStaff?.id ?? seedAcc.staffId,
        });
      }
    }
    // Ensure every student record has an individual AuthAccount
    for (const stu of students) {
      const key = stu.loginId.toLowerCase();
      if (!migratedAccountsMap.has(key)) {
        const campus = schools.find((s) => s.id === stu.schoolId);
        migratedAccountsMap.set(key, {
          id: `usr-stu-${stu.id}`,
          name: stu.name,
          email: stu.loginId,
          password: stu.password,
          role: 'STUDENT_PARENT',
          schoolId: stu.schoolId,
          studentId: stu.id,
          demoLabel: `Student · ${stu.name} (${stu.className})`,
          demoDescription: `${campus?.name ?? 'Campus'} · ${stu.admissionNo}`,
        });
      }
    }
    // Hydrate Platform Associate Admin records (backward compatible — defaults to [])
    const associateAdmins: AssociateAdminRecord[] = Array.isArray(parsed.associateAdmins)
      ? parsed.associateAdmins
          .filter(
            (rec): rec is AssociateAdminRecord =>
              Boolean(rec) &&
              typeof rec.id === 'string' &&
              typeof rec.email === 'string' &&
              rec.email.trim().length > 0 &&
              typeof rec.name === 'string' &&
              rec.name.trim().length > 0
          )
          .map((rec) => ({
            id: rec.id,
            name: rec.name.trim(),
            email: rec.email.trim().toLowerCase(),
            password:
              typeof rec.password === 'string' && rec.password.length > 0
                ? rec.password
                : DEFAULT_DEMO_PASSWORD,
            permissions: normalizeAssociatePermissions(rec.permissions),
            isActive: rec.isActive !== false,
            createdAt: typeof rec.createdAt === 'string' ? rec.createdAt : new Date().toISOString(),
            updatedAt: typeof rec.updatedAt === 'string' ? rec.updatedAt : new Date().toISOString(),
            createdByUserId:
              typeof rec.createdByUserId === 'string' ? rec.createdByUserId : 'usr-super-admin',
          }))
      : [];

    for (const assoc of associateAdmins) {
      migratedAccountsMap.set(assoc.email.toLowerCase(), {
        id: assoc.id,
        name: assoc.name,
        email: assoc.email,
        password: assoc.password,
        role: 'ASSOCIATE_ADMIN',
        schoolId: null,
        associatePermissions: assoc.permissions,
        isActive: assoc.isActive,
        demoLabel: `Associate Admin · ${assoc.name}`,
        demoDescription: `${assoc.permissions.length} assigned module(s)`,
      });
    }

    // Hydrate Principal-managed School Associate Admin records (with safe migration for legacy STAFF_ADMIN accounts)
    const schoolAssocMap = new Map<string, SchoolAssociateAdminRecord>();
    const rawSchoolAssocs = Array.isArray(parsed.schoolAssociateAdmins)
      ? parsed.schoolAssociateAdmins
      : INITIAL_SCHOOL_ASSOCIATE_ADMINS;
    for (const rec of rawSchoolAssocs) {
      if (
        !rec ||
        typeof rec.id !== 'string' ||
        typeof rec.email !== 'string' ||
        !rec.email.trim() ||
        typeof rec.name !== 'string' ||
        !rec.name.trim() ||
        typeof rec.schoolId !== 'string' ||
        !rec.schoolId.trim()
      ) {
        continue;
      }
      const lowerEmail = rec.email.trim().toLowerCase();
      schoolAssocMap.set(lowerEmail, {
        id: rec.id,
        schoolId: rec.schoolId,
        staffId: typeof rec.staffId === 'string' ? rec.staffId : '',
        name: rec.name.trim(),
        email: lowerEmail,
        password:
          typeof rec.password === 'string' && rec.password.length > 0
            ? rec.password
            : DEFAULT_DEMO_PASSWORD,
        phone: typeof rec.phone === 'string' ? rec.phone : '',
        designation:
          typeof rec.designation === 'string' && rec.designation.trim()
            ? rec.designation.trim()
            : 'Associate Admin',
        department:
          typeof rec.department === 'string' && rec.department.trim()
            ? rec.department.trim()
            : 'Office Operations',
        monthlySalary:
          typeof rec.monthlySalary === 'number' && Number.isFinite(rec.monthlySalary) && rec.monthlySalary >= 0
            ? Math.round(rec.monthlySalary)
            : 45000,
        joiningDate:
          typeof rec.joiningDate === 'string' && rec.joiningDate
            ? rec.joiningDate
            : getTodayIsoDate(),
        pfEnabled: Boolean(rec.pfEnabled),
        pfRate:
          typeof rec.pfRate === 'number' && Number.isFinite(rec.pfRate)
            ? Math.min(25, Math.max(0, rec.pfRate))
            : 0,
        permissions: normalizeSchoolAssociatePermissions(rec.permissions),
        isActive: rec.isActive !== false,
        createdAt: typeof rec.createdAt === 'string' ? rec.createdAt : new Date().toISOString(),
        updatedAt: typeof rec.updatedAt === 'string' ? rec.updatedAt : new Date().toISOString(),
        createdByUserId:
          typeof rec.createdByUserId === 'string' ? rec.createdByUserId : 'usr-school-admin',
      });
    }

    // Backfill migrated legacy STAFF_ADMIN / ADMIN_STAFF accounts into schoolAssociateAdmins
    for (const acc of migratedAccountsMap.values()) {
      if (acc.role !== 'SCHOOL_ASSOCIATE_ADMIN') continue;
      const lowerEmail = acc.email.toLowerCase();
      if (schoolAssocMap.has(lowerEmail)) continue;
      const resolvedSchoolId = acc.schoolId ?? schools[0]?.id ?? 'sch-al-huda-main';
      const matchedStaff = findStaffMemberForUser(acc, rawHydratedStaff, resolvedSchoolId);
      const perms =
        Array.isArray(acc.campusPermissions) && acc.campusPermissions.length > 0
          ? normalizeSchoolAssociatePermissions(acc.campusPermissions)
          : [...DEFAULT_SCHOOL_ASSOCIATE_MODULES];
      schoolAssocMap.set(lowerEmail, {
        id: acc.id,
        schoolId: resolvedSchoolId,
        staffId: matchedStaff?.id ?? acc.staffId ?? '',
        name: matchedStaff?.name ?? acc.name,
        email: lowerEmail,
        password: acc.password || DEFAULT_DEMO_PASSWORD,
        phone: matchedStaff?.phone ?? '',
        designation: acc.designation || matchedStaff?.roleTitle || 'Associate Admin',
        department: matchedStaff?.department || 'Office Operations',
        monthlySalary: matchedStaff?.monthlySalary ?? 45000,
        joiningDate: matchedStaff?.joiningDate ?? getTodayIsoDate(),
        pfEnabled: Boolean(matchedStaff?.pfEnabled),
        pfRate: matchedStaff?.pfRate ?? 0,
        permissions: perms,
        isActive: acc.isActive !== false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdByUserId: 'usr-migration',
      });
    }

    const schoolAssociateAdmins = Array.from(schoolAssocMap.values());

    // Keep authAccounts strictly synced with schoolAssociateAdmins
    for (const campusAssoc of schoolAssociateAdmins) {
      const campus = schools.find((s) => s.id === campusAssoc.schoolId);
      migratedAccountsMap.set(campusAssoc.email.toLowerCase(), {
        id: campusAssoc.id,
        name: campusAssoc.name,
        email: campusAssoc.email,
        password: campusAssoc.password,
        role: 'SCHOOL_ASSOCIATE_ADMIN',
        schoolId: campusAssoc.schoolId,
        staffId: campusAssoc.staffId || undefined,
        designation: campusAssoc.designation,
        campusPermissions: campusAssoc.permissions,
        isActive: campusAssoc.isActive,
        demoLabel: `School Associate Admin · ${campusAssoc.name}`,
        demoDescription: `${campus?.name ?? 'Campus'} (${campusAssoc.permissions.length} module(s))`,
        featuredOnLogin: campusAssoc.email === 'noman.siddiqui@alhuda.edu.pk',
      });
    }

    const authAccounts = Array.from(migratedAccountsMap.values());

    const rawCurrentUser =
      parsed.currentUser &&
      typeof parsed.currentUser.email === 'string' &&
      (validRoles.includes(parsed.currentUser.role) ||
        isLegacyStaffAdminRole(parsed.currentUser.role as string))
        ? parsed.currentUser
        : null;

    const currentUserMigratedRole =
      rawCurrentUser &&
      (isLegacyStaffAdminRole(rawCurrentUser.role as string) ||
        (rawCurrentUser.role === 'SCHOOL_ADMIN' &&
          !schoolOwnerEmails.has(rawCurrentUser.email.toLowerCase()) &&
          (rawCurrentUser.id.startsWith('usr-stf-') ||
            migratedSchoolAssocEmails.has(rawCurrentUser.email.toLowerCase()) ||
            hiredAdminStaffEmails.has(rawCurrentUser.email.toLowerCase()))))
        ? ({ ...rawCurrentUser, role: 'SCHOOL_ASSOCIATE_ADMIN' as UserRole } as AuthUser)
        : rawCurrentUser;

    const currentUserWithStudent: AuthUser | null =
      currentUserMigratedRole &&
      currentUserMigratedRole.email.toLowerCase() === 'superadmin@educore.io'
        ? {
            ...currentUserMigratedRole,
            email: 'superadmin@identity.pk',
          }
        : currentUserMigratedRole &&
          (currentUserMigratedRole.email.toLowerCase() === 'parent@alhuda.edu.pk' ||
            currentUserMigratedRole.email.toLowerCase() === 'student@alhuda.edu.pk')
        ? {
            ...currentUserMigratedRole,
            id: 'usr-stu-zainab',
            name: 'Zainab Tariq',
            email: 'zainab@alhuda.edu.pk',
            studentId: 'child-zainab',
            schoolId: 'sch-al-huda-main',
          }
        : currentUserMigratedRole?.role === 'STUDENT_PARENT' && !currentUserMigratedRole.studentId
        ? {
            ...currentUserMigratedRole,
            studentId:
              authAccounts.find(
                (a) => a.email.toLowerCase() === currentUserMigratedRole.email.toLowerCase()
              )?.studentId ??
              students.find(
                (s) => s.loginId.toLowerCase() === currentUserMigratedRole.email.toLowerCase()
              )?.id ??
              students[0]?.id,
          }
        : currentUserMigratedRole;

    const currentUser: AuthUser | null =
      currentUserWithStudent && currentUserWithStudent.role === 'ASSOCIATE_ADMIN'
        ? (() => {
            const matchedAssoc = associateAdmins.find(
              (a) =>
                a.id === currentUserWithStudent.id ||
                a.email.toLowerCase() === currentUserWithStudent.email.toLowerCase()
            );
            if (matchedAssoc) {
              return {
                ...currentUserWithStudent,
                name: matchedAssoc.name,
                email: matchedAssoc.email,
                role: 'ASSOCIATE_ADMIN' as const,
                schoolId: null,
                associatePermissions: matchedAssoc.permissions,
                isActive: matchedAssoc.isActive,
              };
            }
            return {
              ...currentUserWithStudent,
              schoolId: null,
              associatePermissions: normalizeAssociatePermissions(
                currentUserWithStudent.associatePermissions
              ),
              isActive: currentUserWithStudent.isActive !== false,
            };
          })()
        : currentUserWithStudent && currentUserWithStudent.role === 'SCHOOL_ASSOCIATE_ADMIN'
        ? (() => {
            const matchedCampusAssoc = schoolAssociateAdmins.find(
              (a) =>
                a.id === currentUserWithStudent.id ||
                a.email.toLowerCase() === currentUserWithStudent.email.toLowerCase()
            );
            if (matchedCampusAssoc) {
              return {
                ...currentUserWithStudent,
                id: matchedCampusAssoc.id,
                name: matchedCampusAssoc.name,
                email: matchedCampusAssoc.email,
                role: 'SCHOOL_ASSOCIATE_ADMIN' as const,
                schoolId: matchedCampusAssoc.schoolId,
                staffId: matchedCampusAssoc.staffId || currentUserWithStudent.staffId,
                designation: matchedCampusAssoc.designation,
                campusPermissions: matchedCampusAssoc.permissions,
                isActive: matchedCampusAssoc.isActive,
              };
            }
            return {
              ...currentUserWithStudent,
              campusPermissions: normalizeSchoolAssociatePermissions(
                currentUserWithStudent.campusPermissions
              ),
              isActive: currentUserWithStudent.isActive !== false,
            };
          })()
        : currentUserWithStudent && currentUserWithStudent.role === 'TEACHER'
        ? (() => {
            const matchedStaff = findStaffMemberForUser(
              currentUserWithStudent,
              rawHydratedStaff,
              currentUserWithStudent.schoolId
            );
            const matchedAcc = authAccounts.find(
              (a) => a.email.toLowerCase() === currentUserWithStudent.email.toLowerCase()
            );
            const resolvedStaffId = matchedStaff?.id ?? currentUserWithStudent.staffId ?? matchedAcc?.staffId;
            return resolvedStaffId
              ? { ...currentUserWithStudent, staffId: resolvedStaffId }
              : currentUserWithStudent;
          })()
        : currentUserWithStudent;

    // Strict Super Admin isolation: never allow persisted impersonation role
    const enforcedActiveRole =
      currentUser?.role === 'SUPER_ADMIN'
        ? 'SUPER_ADMIN'
        : currentUser
        ? currentUser.role
        : activeRole;

    const enforcedActiveSchoolId =
      (currentUser?.role === 'STUDENT_PARENT' || currentUser?.role === 'SCHOOL_ASSOCIATE_ADMIN') &&
      currentUser.schoolId &&
      schools.some((s) => s.id === currentUser.schoolId)
        ? currentUser.schoolId
        : activeSchoolId;

    // Legacy migration: Strip any auto-generated Principal / School Owner records from staffMembers
    const removedOwnerStaffIds = new Set<string>();
    const removedOwnerCountBySchool = new Map<string, number>();
    const staffMembers: StaffMember[] = rawHydratedStaff.filter((member) => {
      if (isPrincipalOwnerStaffRecord(member, schools, authAccounts)) {
        removedOwnerStaffIds.add(member.id);
        removedOwnerCountBySchool.set(
          member.schoolId,
          (removedOwnerCountBySchool.get(member.schoolId) ?? 0) + 1
        );
        return false;
      }
      return true;
    });

    // Adjust persisted school stats.staffCount if legacy auto-created Principal records were stripped
    const cleanedSchools: School[] =
      removedOwnerCountBySchool.size > 0
        ? schools.map((sch) => {
            const removed = removedOwnerCountBySchool.get(sch.id) ?? 0;
            if (removed === 0) return sch;
            const campusStaffCount = staffMembers.filter((stf) => stf.schoolId === sch.id).length;
            return {
              ...sch,
              stats: {
                ...sch.stats,
                staffCount: Math.max(campusStaffCount, sch.stats.staffCount - removed),
              },
            };
          })
        : schools;

    const staffShiftLookup = new Map(
      staffMembers.map((s) => [
        s.id,
        {
          shiftStartTime: normalizeShiftStartTime(s.shiftStartTime),
          shiftEndTime: normalizeShiftEndTime(s.shiftEndTime),
          graceMinutes: normalizeGraceMinutes(s.graceMinutes),
        },
      ])
    );

    const employeeAttendance: EmployeeAttendanceRecord[] = (
      Array.isArray(parsed.employeeAttendance)
        ? parsed.employeeAttendance
        : INITIAL_EMPLOYEE_ATTENDANCE
    )
      .filter((rec) => !removedOwnerStaffIds.has(rec.staffId))
      .map((rec) => {
        const shiftInfo = staffShiftLookup.get(rec.staffId);
        const appliedShiftStartTime = rec.appliedShiftStartTime
          ? normalizeShiftStartTime(rec.appliedShiftStartTime)
          : shiftInfo?.shiftStartTime;
        const appliedShiftEndTime = rec.appliedShiftEndTime
          ? normalizeShiftEndTime(rec.appliedShiftEndTime)
          : shiftInfo?.shiftEndTime;
        const appliedGraceMinutes =
          rec.appliedGraceMinutes !== undefined
            ? normalizeGraceMinutes(rec.appliedGraceMinutes)
            : shiftInfo?.graceMinutes;
        const hasValidCheckIn = parseTimeToMinutes(rec.checkInTime) !== null;
        const checkInTime = hasValidCheckIn
          ? normalizeShiftStartTime(rec.checkInTime)
          : undefined;
        const hasValidCheckOut = parseTimeToMinutes(rec.checkOutTime) !== null;
        const checkOutTime = hasValidCheckOut
          ? normalizeShiftEndTime(rec.checkOutTime)
          : undefined;
        const safeLateMinutes =
          typeof rec.lateMinutes === 'number' && Number.isFinite(rec.lateMinutes)
            ? Math.max(0, Math.round(rec.lateMinutes))
            : undefined;
        const validStatus: EmployeeAttendanceStatus =
          rec.status === 'Present' ||
          rec.status === 'Late' ||
          rec.status === 'Absent' ||
          rec.status === 'Half Day' ||
          rec.status === 'On Leave'
            ? rec.status
            : 'Present';
        const safeSource: EmployeeAttendanceSource | undefined =
          rec.source === 'MOBILE_GPS' || rec.source === 'ADMIN' ? rec.source : undefined;
        const safeCheckoutSource: EmployeeCheckoutSource | undefined =
          rec.checkoutSource === 'ADMIN' ||
          rec.checkoutSource === 'MOBILE_GPS' ||
          rec.checkoutSource === 'SYSTEM_AUTO_5PM'
            ? rec.checkoutSource
            : undefined;
        const safeAutoCheckedOut = Boolean(rec.autoCheckedOut && checkOutTime);
        const safeDistance =
          typeof rec.distanceMeters === 'number' && Number.isFinite(rec.distanceMeters)
            ? Math.max(0, Math.round(rec.distanceMeters))
            : undefined;
        const safeAccuracy =
          typeof rec.accuracyMeters === 'number' && Number.isFinite(rec.accuracyMeters)
            ? Math.max(0, Math.round(rec.accuracyMeters))
            : undefined;
        const hasValidCapturedCoords = isValidCoordinatePair(rec.capturedLat, rec.capturedLng);
        return {
          ...rec,
          status: validStatus,
          ...(checkInTime ? { checkInTime } : { checkInTime: undefined }),
          ...(checkOutTime ? { checkOutTime } : { checkOutTime: undefined }),
          ...(safeAutoCheckedOut ? { autoCheckedOut: true } : {}),
          ...(safeCheckoutSource && checkOutTime ? { checkoutSource: safeCheckoutSource } : {}),
          ...(typeof rec.isLate === 'boolean'
            ? { isLate: rec.isLate }
            : validStatus === 'Late'
            ? { isLate: true }
            : {}),
          ...(safeLateMinutes !== undefined ? { lateMinutes: safeLateMinutes } : {}),
          ...(rec.manualOverride ? { manualOverride: true } : {}),
          ...(appliedShiftStartTime ? { appliedShiftStartTime } : {}),
          ...(appliedShiftEndTime ? { appliedShiftEndTime } : {}),
          ...(appliedGraceMinutes !== undefined ? { appliedGraceMinutes } : {}),
          ...(safeSource ? { source: safeSource } : {}),
          ...(typeof rec.locationVerified === 'boolean'
            ? { locationVerified: rec.locationVerified }
            : {}),
          ...(safeDistance !== undefined ? { distanceMeters: safeDistance } : {}),
          ...(safeAccuracy !== undefined ? { accuracyMeters: safeAccuracy } : {}),
          ...(hasValidCapturedCoords
            ? {
                capturedLat: Number(Number(rec.capturedLat).toFixed(6)),
                capturedLng: Number(Number(rec.capturedLng).toFixed(6)),
              }
            : {}),
        };
      });
    const reconciledEmployeeAttendance =
      reconcileAutoCheckOutAt5PM(employeeAttendance).records;
    const studentAttendance = Array.isArray(parsed.studentAttendance)
      ? parsed.studentAttendance.map((rec) => ({
          ...rec,
          className: normalizeClassLabel(rec.className),
        }))
      : INITIAL_STUDENT_ATTENDANCE;
    const leaveRequests: LeaveRequest[] = (
      Array.isArray(parsed.leaveRequests) ? parsed.leaveRequests : INITIAL_LEAVE_REQUESTS
    )
      .filter(
        (raw) =>
          !(raw.applicantType === 'EMPLOYEE' && removedOwnerStaffIds.has(raw.applicantId))
      )
      .map((raw): LeaveRequest => {
        const rawStatus = String(raw.status ?? 'Pending').trim().toUpperCase();
        const isStudentApplicant = raw.applicantType === 'STUDENT';
        const normalizedStatus: LeaveRequestStatus =
          rawStatus === 'APPROVED'
            ? isStudentApplicant
              ? 'APPROVED'
              : 'Approved'
            : rawStatus === 'REJECTED'
            ? 'Rejected'
            : 'Pending';
        const rawPayType =
          raw.payType === 'PAID' || raw.payType === 'UNPAID'
            ? (raw.payType as LeavePayType)
            : undefined;
        const payType = resolveLeavePayType(normalizedStatus, rawPayType, raw.applicantType);
        return {
          ...raw,
          applicantMeta:
            typeof raw.applicantMeta === 'string'
              ? normalizeLegacyGradeText(raw.applicantMeta)
              : '',
          status: normalizedStatus,
          payType,
          reviewNote:
            typeof raw.reviewNote === 'string'
              ? normalizeLegacyGradeText(raw.reviewNote)
              : '',
          reviewedAt: typeof raw.reviewedAt === 'string' ? raw.reviewedAt : null,
          reviewedBy: typeof raw.reviewedBy === 'string' ? raw.reviewedBy : null,
        };
      });
    const examMarks = Array.isArray(parsed.examMarks)
      ? parsed.examMarks.map((rec) => ({
          ...rec,
          className: normalizeClassLabel(rec.className),
        }))
      : INITIAL_EXAM_MARKS;
    const homeworkItems = Array.isArray(parsed.homeworkItems)
      ? parsed.homeworkItems.map((hw) => ({
          ...hw,
          className: normalizeClassLabel(hw.className),
        }))
      : INITIAL_HOMEWORK_ITEMS;
    const calendarEvents = Array.isArray(parsed.calendarEvents)
      ? parsed.calendarEvents
      : INITIAL_CALENDAR_EVENTS;
    const lessonPlans = Array.isArray(parsed.lessonPlans)
      ? parsed.lessonPlans.map((lp) => ({
          ...lp,
          className: normalizeClassLabel(lp.className),
        }))
      : INITIAL_LESSON_PLANS;
    const seededDriverMap = new Map(INITIAL_DRIVERS.map((d) => [d.id, d]));
    const rawDrivers = Array.isArray(parsed.drivers) ? parsed.drivers : INITIAL_DRIVERS;
    const drivers: DriverRecord[] = rawDrivers.map((raw) => {
      const seeded = seededDriverMap.get(raw.id);
      const transportType = normalizeDriverTransportType(raw.transportType, raw.vanType);
      const vanType = toLegacyVanType(transportType);
      const rawSalary =
        typeof raw.monthlySalary === 'number' && Number.isFinite(raw.monthlySalary)
          ? Math.max(0, Math.round(raw.monthlySalary))
          : seeded?.monthlySalary;
      const monthlySalary =
        transportType === 'OUTSOURCED'
          ? 0
          : typeof rawSalary === 'number'
          ? rawSalary
          : 0;
      return {
        ...raw,
        transportType,
        vanType,
        monthlySalary,
      };
    });
    const feeSlips: FeeSlip[] = Array.isArray(parsed.feeSlips)
      ? parsed.feeSlips.map((raw): FeeSlip => {
          const campus = schools.find((s) => s.id === raw.schoolId);
          const extraCharges = normalizeExtraCharges(raw.extraCharges);
          const lateFeeAmount = Math.max(0, Math.round(Number(raw.lateFeeAmount) || 0));
          const isLateFeeManualOverride = Boolean(raw.isLateFeeManualOverride);
          const totals = calculateFeeSlipTotals({
            tuitionFee: raw.tuitionFee,
            transportFee: raw.transportFee,
            otherCharges: raw.otherCharges,
            extraCharges,
            lateFeeAmount,
            discount: raw.discount,
            paidAmount: raw.paidAmount,
          });
          const rawStatus = String(raw.status ?? 'UNPAID').toUpperCase();
          const requestedStatus: FeeSlipStatus =
            rawStatus === 'PAID' ? 'PAID' : rawStatus === 'PARTIAL' ? 'PARTIAL' : 'UNPAID';
          const resolved = resolveFeeSlipPaymentState(
            totals.netPayable,
            totals.paidAmount,
            requestedStatus
          );
          return {
            ...raw,
            campusName: raw.campusName || campus?.name || 'School Campus',
            className: normalizeClassLabel(raw.className),
            tuitionFee: Math.max(0, Math.round(Number(raw.tuitionFee) || 0)),
            transportFee: Math.max(0, Math.round(Number(raw.transportFee) || 0)),
            otherCharges: Math.max(0, Math.round(Number(raw.otherCharges) || 0)),
            extraCharges: extraCharges.length > 0 ? extraCharges : undefined,
            lateFeeAmount,
            isLateFeeManualOverride: isLateFeeManualOverride ? true : undefined,
            discount: totals.discountAmount,
            paidAmount: resolved.paidAmount,
            status: resolved.status,
            paymentMethod: raw.paymentMethod as FeeSlipPaymentMethod | undefined,
          };
        })
      : INITIAL_FEE_SLIPS;
    const rawCustomSubjects = parsed.customSubjectsBySchool;
    const customSubjectsBySchool: CustomSubjectsBySchool = {};
    if (rawCustomSubjects && typeof rawCustomSubjects === 'object' && !Array.isArray(rawCustomSubjects)) {
      for (const [schoolId, list] of Object.entries(rawCustomSubjects)) {
        if (Array.isArray(list)) {
          const cleaned: string[] = [];
          const seen = new Set<string>();
          for (const item of list) {
            if (typeof item !== 'string') continue;
            const trimmed = item.trim().replace(/\s+/g, ' ');
            const key = trimmed.toLowerCase();
            if (trimmed && !seen.has(key)) {
              seen.add(key);
              cleaned.push(trimmed);
            }
          }
          if (cleaned.length > 0) {
            customSubjectsBySchool[schoolId] = cleaned;
          }
        }
      }
    }

    const rawSubmissions = parsed.studentSubmissions;
    const studentSubmissions: StudentSubmissionsMap = {};
    if (rawSubmissions && typeof rawSubmissions === 'object' && !Array.isArray(rawSubmissions)) {
      for (const [key, item] of Object.entries(rawSubmissions)) {
        if (
          item &&
          typeof item === 'object' &&
          typeof item.homeworkId === 'string' &&
          typeof item.studentId === 'string' &&
          typeof item.schoolId === 'string' &&
          typeof item.fileName === 'string' &&
          typeof item.dataUrl === 'string' &&
          isValidPdfDataUrl(item.dataUrl)
        ) {
          studentSubmissions[key] = item as StudentHomeworkSubmission;
        }
      }
    }

    const driverPayslips: DriverPayslipRecord[] = Array.isArray(parsed.driverPayslips)
      ? parsed.driverPayslips
          .filter(
            (p): p is DriverPayslipRecord =>
              Boolean(
                p &&
                  typeof p.id === 'string' &&
                  typeof p.schoolId === 'string' &&
                  typeof p.driverId === 'string' &&
                  typeof p.payMonth === 'string'
              )
          )
          .map((p) => {
            const baseSalary = Math.max(0, Math.round(Number(p.baseSalary) || 0));
            const medicalAllowance = Math.max(0, Math.round(Number(p.medicalAllowance) || 0));
            const bonus = Math.max(0, Math.round(Number(p.bonus) || 0));
            const pfDeduction = Math.max(0, Math.round(Number(p.pfDeduction) || 0));
            const deductions = Math.max(0, Math.round(Number(p.deductions) || 0));
            const unpaidLeaveDeduction =
              p.unpaidLeaveDeduction !== undefined
                ? Math.max(0, Math.round(Number(p.unpaidLeaveDeduction) || 0))
                : undefined;
            return {
              ...p,
              baseSalary,
              medicalAllowance,
              bonus,
              pfDeduction,
              deductions,
              unpaidLeaveDays:
                p.unpaidLeaveDays !== undefined
                  ? Math.max(0, Math.round(Number(p.unpaidLeaveDays) || 0))
                  : undefined,
              unpaidLeaveDeduction,
              netSalary: computePayslipNetPayable(
                baseSalary,
                bonus,
                deductions,
                unpaidLeaveDeduction ?? 0,
                medicalAllowance,
                pfDeduction
              ),
              perDayRate:
                p.perDayRate !== undefined
                  ? Math.max(0, Math.round(Number(p.perDayRate) || 0))
                  : undefined,
              daysInMonth:
                p.daysInMonth !== undefined
                  ? Math.max(1, Math.round(Number(p.daysInMonth) || 30))
                  : undefined,
              unpaidLeaveNote:
                typeof p.unpaidLeaveNote === 'string' && p.unpaidLeaveNote.trim()
                  ? p.unpaidLeaveNote.trim()
                  : undefined,
              status: p.status === 'PAID' ? 'PAID' : 'PENDING',
            };
          })
      : [];

    const staffPayslips: StaffPayslipRecord[] = Array.isArray(parsed.staffPayslips)
      ? parsed.staffPayslips
          .filter(
            (p): p is StaffPayslipRecord =>
              Boolean(
                p &&
                  typeof p.id === 'string' &&
                  typeof p.schoolId === 'string' &&
                  typeof p.staffId === 'string' &&
                  typeof p.payMonth === 'string'
              )
          )
          .map((p) => {
            const baseSalary = Math.max(0, Math.round(Number(p.baseSalary) || 0));
            const medicalAllowance = Math.max(0, Math.round(Number(p.medicalAllowance) || 0));
            const bonus = Math.max(0, Math.round(Number(p.bonus) || 0));
            const pfDeduction = Math.max(0, Math.round(Number(p.pfDeduction) || 0));
            const deductions = Math.max(0, Math.round(Number(p.deductions) || 0));
            const unpaidLeaveDeduction =
              p.unpaidLeaveDeduction !== undefined
                ? Math.max(0, Math.round(Number(p.unpaidLeaveDeduction) || 0))
                : undefined;
            return {
              ...p,
              baseSalary,
              medicalAllowance,
              bonus,
              pfDeduction,
              deductions,
              unpaidLeaveDays:
                p.unpaidLeaveDays !== undefined
                  ? Math.max(0, Math.round(Number(p.unpaidLeaveDays) || 0))
                  : undefined,
              unpaidLeaveDeduction,
              netSalary: computePayslipNetPayable(
                baseSalary,
                bonus,
                deductions,
                unpaidLeaveDeduction ?? 0,
                medicalAllowance,
                pfDeduction
              ),
              perDayRate:
                p.perDayRate !== undefined
                  ? Math.max(0, Math.round(Number(p.perDayRate) || 0))
                  : undefined,
              daysInMonth:
                p.daysInMonth !== undefined
                  ? Math.max(1, Math.round(Number(p.daysInMonth) || 30))
                  : undefined,
              unpaidLeaveNote:
                typeof p.unpaidLeaveNote === 'string' && p.unpaidLeaveNote.trim()
                  ? p.unpaidLeaveNote.trim()
                  : undefined,
              status: p.status === 'PAID' ? 'PAID' : 'PENDING',
            };
          })
      : [];

    const classSectionsBySchool = hydrateClassSectionsBySchool({
      rawMap: parsed.classSectionsBySchool,
      schools: cleanedSchools,
      students,
      staffMembers,
      studentAttendance,
      examMarks,
      homeworkItems,
      lessonPlans,
      feeSlips,
    });

    const staffRolesBySchool = hydrateStaffRolesBySchool({
      rawMap: parsed.staffRolesBySchool,
      schools: cleanedSchools,
      staffMembers,
    });

    const bankAccountsBySchool = hydrateBankAccountsBySchool(
      parsed.bankAccountsBySchool,
      cleanedSchools
    );

    const lateFeePolicyBySchool = hydrateLateFeePolicyBySchool(
      parsed.lateFeePolicyBySchool,
      cleanedSchools
    );

    const leaveDeductionOverrides: Record<string, number> = {};
    if (
      parsed.leaveDeductionOverrides &&
      typeof parsed.leaveDeductionOverrides === 'object' &&
      !Array.isArray(parsed.leaveDeductionOverrides)
    ) {
      for (const [k, v] of Object.entries(
        parsed.leaveDeductionOverrides as Record<string, unknown>
      )) {
        const num = Number(v);
        if (typeof k === 'string' && k.includes(':') && Number.isFinite(num) && num >= 0) {
          leaveDeductionOverrides[k] = Math.round(num);
        }
      }
    }

    const cashLedgerEntries: CashLedgerEntry[] = Array.isArray(parsed.cashLedgerEntries)
      ? parsed.cashLedgerEntries
          .filter(
            (raw): raw is CashLedgerEntry =>
              Boolean(raw) &&
              typeof raw === 'object' &&
              typeof (raw as CashLedgerEntry).id === 'string' &&
              typeof (raw as CashLedgerEntry).tenantId === 'string'
          )
          .map((raw) => {
            const safeType: CashLedgerEntryType =
              raw.type === 'CASH_IN' ? 'CASH_IN' : 'EXPENSE';
            const safeAmount = Number(raw.amountPkr);
            return {
              id: raw.id,
              tenantId: raw.tenantId,
              date:
                typeof raw.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.date)
                  ? raw.date
                  : getKarachiTodayIsoDate(),
              type: safeType,
              description: typeof raw.description === 'string' ? raw.description.trim() : 'Entry',
              category:
                typeof raw.category === 'string' && raw.category.trim()
                  ? raw.category.trim()
                  : safeType === 'CASH_IN'
                  ? 'Cash in Hand'
                  : 'Misc',
              amountPkr: Number.isFinite(safeAmount) && safeAmount > 0 ? Math.round(safeAmount) : 0,
              note: typeof raw.note === 'string' && raw.note.trim() ? raw.note.trim() : undefined,
              recordedByName:
                typeof raw.recordedByName === 'string' && raw.recordedByName.trim()
                  ? raw.recordedByName.trim()
                  : 'Campus Admin',
              recordedByRole: raw.recordedByRole ?? 'SCHOOL_ADMIN',
              createdAt:
                typeof raw.createdAt === 'string' && raw.createdAt.trim()
                  ? raw.createdAt
                  : new Date().toISOString(),
              updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
            };
          })
          .filter((entry) => entry.amountPkr > 0)
      : INITIAL_CASH_LEDGER_ENTRIES;

    const cashLedgerCategoriesBySchool: CashLedgerCategoriesBySchool = {};
    if (
      parsed.cashLedgerCategoriesBySchool &&
      typeof parsed.cashLedgerCategoriesBySchool === 'object' &&
      !Array.isArray(parsed.cashLedgerCategoriesBySchool)
    ) {
      for (const [schoolKey, rawList] of Object.entries(
        parsed.cashLedgerCategoriesBySchool as Record<string, unknown>
      )) {
        if (!Array.isArray(rawList)) continue;
        const seenLower = new Set<string>();
        const cleaned: CashLedgerCategoryItem[] = [];
        for (const item of rawList) {
          if (!item || typeof item !== 'object') continue;
          const obj = item as Partial<CashLedgerCategoryItem>;
          const cleanName = typeof obj.name === 'string' ? normalizeCategoryLabel(obj.name) : '';
          if (!cleanName) continue;
          const lower = cleanName.toLowerCase();
          if (seenLower.has(lower)) continue;
          seenLower.add(lower);
          cleaned.push({
            name: cleanName,
            type: obj.type === 'CASH_IN' ? 'CASH_IN' : 'EXPENSE',
          });
        }
        const hasCashIn = cleaned.some((c) => c.type === 'CASH_IN');
        const hasExpense = cleaned.some((c) => c.type === 'EXPENSE');
        if (cleaned.length > 0 && hasCashIn && hasExpense) {
          cashLedgerCategoriesBySchool[schoolKey] = cleaned;
        }
      }
    }

    return {
      authAccounts,
      currentUser,
      associateAdmins,
      schoolAssociateAdmins,
      schools: cleanedSchools,
      plans,
      tenantPayments,
      platformPaymentAccounts,
      activeSchoolId: enforcedActiveSchoolId,
      activeRole: enforcedActiveRole,
      linkedChildren,
      activeChildId,
      sidebarCollapsed: Boolean(parsed.sidebarCollapsed),
      staffMembers,
      students,
      employeeAttendance: reconciledEmployeeAttendance,
      studentAttendance,
      leaveRequests,
      examMarks,
      homeworkItems,
      calendarEvents,
      lessonPlans,
      drivers,
      driverPayslips,
      staffPayslips,
      leaveDeductionOverrides,
      feeSlips,
      bankAccountsBySchool,
      lateFeePolicyBySchool,
      customSubjectsBySchool,
      classSectionsBySchool,
      staffRolesBySchool,
      cashLedgerEntries,
      cashLedgerCategoriesBySchool,
      studentSubmissions,
      supportTickets: Array.isArray(parsed.supportTickets)
        ? parsed.supportTickets
            .filter(
              (item): item is SupportTicket =>
                Boolean(
                  item &&
                    typeof item === 'object' &&
                    typeof (item as SupportTicket).id === 'string' &&
                    typeof (item as SupportTicket).schoolId === 'string' &&
                    typeof (item as SupportTicket).subject === 'string'
                )
            )
            .map((raw): SupportTicket => {
              const replies: SupportTicketReply[] = Array.isArray(raw.replies)
                ? raw.replies
                    .filter(
                      (r): r is SupportTicketReply =>
                        Boolean(
                          r &&
                            typeof r === 'object' &&
                            typeof r.id === 'string' &&
                            typeof r.message === 'string' &&
                            (r.authorRole === 'SCHOOL_ADMIN' ||
                              r.authorRole === 'SUPER_ADMIN' ||
                              r.authorRole === 'SCHOOL_ASSOCIATE_ADMIN' ||
                              r.authorRole === 'ASSOCIATE_ADMIN')
                        )
                    )
                    .map((r) => ({
                      id: r.id,
                      authorRole: r.authorRole,
                      authorName: typeof r.authorName === 'string' ? r.authorName : 'Support Team',
                      message: r.message,
                      createdAt:
                        typeof r.createdAt === 'string' && r.createdAt.trim()
                          ? r.createdAt
                          : formatSupportTimestampPKT(),
                    }))
                : [];
              const hydratedSubmittedByRole: SupportTicketAuthorRole | undefined =
                raw.submittedByRole === 'SCHOOL_ADMIN' ||
                raw.submittedByRole === 'SUPER_ADMIN' ||
                raw.submittedByRole === 'SCHOOL_ASSOCIATE_ADMIN' ||
                raw.submittedByRole === 'ASSOCIATE_ADMIN'
                  ? raw.submittedByRole
                  : undefined;
              return {
                id: raw.id,
                ticketCode:
                  typeof raw.ticketCode === 'string' && raw.ticketCode.trim()
                    ? raw.ticketCode
                    : 'SUP-1000',
                schoolId: raw.schoolId,
                schoolName:
                  typeof raw.schoolName === 'string' && raw.schoolName.trim()
                    ? raw.schoolName
                    : 'Campus',
                campusName:
                  typeof raw.campusName === 'string' && raw.campusName.trim()
                    ? raw.campusName
                    : typeof raw.schoolName === 'string'
                    ? raw.schoolName
                    : 'Campus',
                submittedById:
                  typeof raw.submittedById === 'string' ? raw.submittedById : 'principal',
                submittedByName:
                  typeof raw.submittedByName === 'string' && raw.submittedByName.trim()
                    ? raw.submittedByName
                    : 'Principal',
                submittedByEmail:
                  typeof raw.submittedByEmail === 'string' ? raw.submittedByEmail : '',
                ...(hydratedSubmittedByRole ? { submittedByRole: hydratedSubmittedByRole } : {}),
                category: isValidSupportTicketCategory(raw.category)
                  ? raw.category
                  : 'General Inquiry',
                priority: isValidSupportTicketPriority(raw.priority) ? raw.priority : 'Normal',
                subject: raw.subject,
                description: typeof raw.description === 'string' ? raw.description : '',
                status: isValidSupportTicketStatus(raw.status) ? raw.status : 'Open',
                createdAt:
                  typeof raw.createdAt === 'string' && raw.createdAt.trim()
                    ? raw.createdAt
                    : formatSupportTimestampPKT(),
                updatedAt:
                  typeof raw.updatedAt === 'string' && raw.updatedAt.trim()
                    ? raw.updatedAt
                    : formatSupportTimestampPKT(),
                replies,
              };
            })
        : INITIAL_SUPPORT_TICKETS,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

const TenantContext = createContext<TenantContextValue | undefined>(undefined);

export function TenantProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedTenantState>(loadInitialState);
  const stateRef = useRef<PersistedTenantState>(state);
  stateRef.current = state;
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [billingModalOpen, setBillingModalOpen] = useState(false);
  const [addChildModalOpen, setAddChildModalOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted iframe environments
    }
  }, [state]);

  // Idempotently reconcile open employee check-ins at 17:00 PKT and on date rollover
  useEffect(() => {
    const runReconcile = () => {
      setState((prev) => {
        const { records, updatedCount } = reconcileAutoCheckOutAt5PM(prev.employeeAttendance);
        return updatedCount > 0 ? { ...prev, employeeAttendance: records } : prev;
      });
    };
    runReconcile();
    const timer = window.setInterval(runReconcile, 60000);
    const onVisibilityOrFocus = () => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        runReconcile();
      }
    };
    window.addEventListener('focus', onVisibilityOrFocus);
    document.addEventListener('visibilitychange', onVisibilityOrFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', onVisibilityOrFocus);
      document.removeEventListener('visibilitychange', onVisibilityOrFocus);
    };
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const showToast = useCallback((message: Omit<ToastMessage, 'id'>) => {
    setToast({ ...message, id: `toast-${Date.now()}` });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast(null);
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const openBillingModal = useCallback(() => setBillingModalOpen(true), []);
  const closeBillingModal = useCallback(() => setBillingModalOpen(false), []);
  const openAddChildModal = useCallback(() => setAddChildModalOpen(true), []);
  const closeAddChildModal = useCallback(() => setAddChildModalOpen(false), []);

  const loginWithCredentials = useCallback(
    (email: string, password: string): LoginResult => {
      const normalizedEmail = email.trim().toLowerCase();
      const resolvedEmail =
        normalizedEmail === 'parent@alhuda.edu.pk' || normalizedEmail === 'student@alhuda.edu.pk'
          ? 'zainab@alhuda.edu.pk'
          : normalizedEmail === 'superadmin@educore.io'
          ? 'superadmin@identity.pk'
          : normalizedEmail;
      const account = state.authAccounts.find(
        (acc) => acc.email.toLowerCase() === resolvedEmail
      );

      if (!account || account.password !== password) {
        return {
          ok: false,
          error:
            'Invalid Login ID / email or password. Verify your credentials or use one of the demo accounts.',
        };
      }

      const matchedAssociate =
        account.role === 'ASSOCIATE_ADMIN'
          ? state.associateAdmins.find(
              (a) =>
                a.id === account.id || a.email.toLowerCase() === account.email.toLowerCase()
            )
          : undefined;

      if (account.role === 'ASSOCIATE_ADMIN') {
        const effectiveActive = matchedAssociate
          ? matchedAssociate.isActive
          : account.isActive !== false;
        if (!effectiveActive) {
          return {
            ok: false,
            error:
              'Account deactivated: Your Associate Admin account has been deactivated by the Super Admin. Contact your platform owner to restore access.',
          };
        }
      }

      const matchedSchoolAssociate =
        account.role === 'SCHOOL_ASSOCIATE_ADMIN'
          ? state.schoolAssociateAdmins.find(
              (a) =>
                a.id === account.id || a.email.toLowerCase() === account.email.toLowerCase()
            )
          : undefined;

      if (account.role === 'SCHOOL_ASSOCIATE_ADMIN') {
        const effectiveActive = matchedSchoolAssociate
          ? matchedSchoolAssociate.isActive
          : account.isActive !== false;
        if (!effectiveActive) {
          return {
            ok: false,
            error:
              'Account deactivated: Your School Associate Admin account has been deactivated by the Principal. Contact your campus administrator to restore access.',
          };
        }
      }

      const matchedStudent =
        account.role === 'STUDENT_PARENT'
          ? state.students.find((s) => s.id === account.studentId) ??
            state.students.find(
              (s) => s.loginId.toLowerCase() === account.email.toLowerCase()
            )
          : undefined;

      const resolvedSchoolId =
        account.role === 'ASSOCIATE_ADMIN' || account.role === 'SUPER_ADMIN'
          ? null
          : account.role === 'SCHOOL_ASSOCIATE_ADMIN'
          ? matchedSchoolAssociate?.schoolId ?? account.schoolId
          : account.role === 'STUDENT_PARENT'
          ? matchedStudent?.schoolId ?? account.schoolId
          : account.schoolId;

      // Check suspended school guard for non-Super Admin / non-Associate Admin users
      if (account.role !== 'SUPER_ADMIN' && account.role !== 'ASSOCIATE_ADMIN' && resolvedSchoolId) {
        const assignedCampus = state.schools.find((s) => s.id === resolvedSchoolId);
        if (assignedCampus && !assignedCampus.isActive) {
          return {
            ok: false,
            error: `Access suspended: ${assignedCampus.name} is currently marked Suspended. Contact your Super Admin to restore access.`,
          };
        }
        if (assignedCampus?.parentSchoolId) {
          const parentCampus = state.schools.find(
            (s) => s.id === assignedCampus.parentSchoolId
          );
          if (parentCampus && !parentCampus.isActive) {
            return {
              ok: false,
              error: `Access suspended: Main school ${parentCampus.name} is currently suspended. Contact your Super Admin.`,
            };
          }
        }
      }

      const matchedStaff =
        account.role === 'TEACHER' || account.role === 'SCHOOL_ASSOCIATE_ADMIN'
          ? findStaffMemberForUser(
              {
                ...account,
                staffId: matchedSchoolAssociate?.staffId ?? account.staffId,
              },
              state.staffMembers,
              resolvedSchoolId
            )
          : null;

      const sessionUser: AuthUser = {
        id: matchedAssociate?.id ?? matchedSchoolAssociate?.id ?? account.id,
        name:
          matchedAssociate?.name ??
          matchedSchoolAssociate?.name ??
          matchedStaff?.name ??
          matchedStudent?.name ??
          account.name,
        email: matchedAssociate?.email ?? matchedSchoolAssociate?.email ?? account.email,
        role: account.role,
        schoolId: resolvedSchoolId,
        staffId: matchedSchoolAssociate?.staffId || matchedStaff?.id || account.staffId,
        studentId: account.role === 'STUDENT_PARENT' ? matchedStudent?.id ?? account.studentId : undefined,
        ...(account.role === 'ASSOCIATE_ADMIN'
          ? {
              associatePermissions: normalizeAssociatePermissions(
                matchedAssociate?.permissions ?? account.associatePermissions
              ),
              isActive: true,
            }
          : {}),
        ...(account.role === 'SCHOOL_ASSOCIATE_ADMIN'
          ? {
              campusPermissions: normalizeSchoolAssociatePermissions(
                matchedSchoolAssociate?.permissions ?? account.campusPermissions
              ),
              designation:
                matchedSchoolAssociate?.designation ?? account.designation ?? 'Associate Admin',
              isActive: true,
            }
          : {}),
        isDemoMaster: account.isDemoMaster,
      };

      setState((prev) => {
        let nextSchoolId = prev.activeSchoolId;
        if (sessionUser.role === 'STUDENT_PARENT') {
          nextSchoolId =
            sessionUser.schoolId && prev.schools.some((s) => s.id === sessionUser.schoolId)
              ? sessionUser.schoolId
              : prev.schools[0].id;
        } else if (
          sessionUser.schoolId &&
          prev.schools.some((s) => s.id === sessionUser.schoolId)
        ) {
          nextSchoolId = sessionUser.schoolId;
        }

        return {
          ...prev,
          currentUser: sessionUser,
          activeRole: sessionUser.role,
          activeSchoolId: nextSchoolId,
        };
      });

      const assignedCampusName = sessionUser.schoolId
        ? state.schools.find((s) => s.id === sessionUser.schoolId)?.name ?? 'Campus'
        : 'All Platform Tenants';

      const displayRoleLabel = resolveDisplayRoleFromTypes({
        role: sessionUser.role,
        staffMember: matchedStaff,
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `Welcome back, ${sessionUser.name}`,
        description: `Signed in as ${displayRoleLabel} · ${assignedCampusName}.`,
        variant: 'success',
      });

      return { ok: true, user: sessionUser };
    },
    [state.authAccounts, state.schools, state.staffMembers, state.students]
  );

  const logout = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentUser: null,
      activeRole: 'SCHOOL_ADMIN',
    }));
    setBillingModalOpen(false);
    setAddChildModalOpen(false);
    setToast({
      id: `toast-${Date.now()}`,
      title: 'Signed out',
      description: 'Your session has been closed. Sign in with another role account anytime.',
      variant: 'info',
    });
  }, []);

  const exitSuperAdminPreview = useCallback(() => {
    setState((prev) => {
      if (prev.currentUser?.role !== 'SUPER_ADMIN') return prev;
      return {
        ...prev,
        activeRole: 'SUPER_ADMIN',
      };
    });
    setToast({
      id: `toast-${Date.now()}`,
      title: 'Returned to Super Admin view',
      description: 'Preview mode ended. Full platform governance restored.',
      variant: 'info',
    });
  }, []);

  const setActiveSchoolId = useCallback((schoolId: string) => {
    setState((prev) => {
      const target = prev.schools.find((s) => s.id === schoolId);
      if (!target) return prev;

      const user = prev.currentUser;
      // Strict campus isolation for authenticated non-Super Admin users
      if (user && user.role !== 'SUPER_ADMIN') {
        if (user.role === 'STUDENT_PARENT') {
          // Individual student session is strictly locked to their enrolled school
          if (user.schoolId && schoolId !== user.schoolId) return prev;
        } else if (user.role === 'SCHOOL_ADMIN' && user.schoolId) {
          const assigned = prev.schools.find((s) => s.id === user.schoolId);
          // Main School Admin may inspect their own Main School or their own Level 2 Branches;
          // Branch Admin is strictly locked to their own Branch campus.
          const isAllowed =
            schoolId === user.schoolId ||
            (assigned && assigned.parentSchoolId === null && target.parentSchoolId === assigned.id);
          if (!isAllowed) return prev;
        } else if (user.schoolId && schoolId !== user.schoolId) {
          return prev;
        }
      }

      return { ...prev, activeSchoolId: schoolId };
    });
  }, []);

  const setActiveRole = useCallback((role: UserRole) => {
    setState((prev) => {
      // Role switching / impersonation is disabled for authenticated sessions (including SUPER_ADMIN)
      if (prev.currentUser) {
        return prev;
      }
      return { ...prev, activeRole: role };
    });
  }, []);

  const setActiveChildId = useCallback((childId: string, syncCampus = false) => {
    setState((prev) => {
      const target = prev.linkedChildren.find((c) => c.id === childId);
      if (!target) return prev;
      const nextSchoolId =
        syncCampus && prev.schools.some((s) => s.id === target.schoolId)
          ? target.schoolId
          : prev.activeSchoolId;
      return {
        ...prev,
        activeChildId: childId,
        activeSchoolId: nextSchoolId,
      };
    });
  }, []);

  const linkChild = useCallback((input: LinkChildInput): LinkedChild | null => {
    const trimmedName = input.fullName.trim();
    const trimmedRoll = input.rollNumber.trim().toUpperCase();
    const trimmedParent = input.parentName.trim();
    if (!trimmedName || !trimmedRoll || !input.schoolId) return null;

    let linkedResult: LinkedChild | null = null;
    let duplicateFound = false;
    let campusName = '';

    setState((prev) => {
      const campus = prev.schools.find((s) => s.id === input.schoolId);
      campusName = campus?.name ?? 'Selected Campus';

      const alreadyLinked = prev.linkedChildren.some(
        (c) =>
          (input.existingStudentId && c.id === input.existingStudentId) ||
          (c.rollNumber.toLowerCase() === trimmedRoll.toLowerCase() &&
            c.schoolId === input.schoolId)
      );
      if (alreadyLinked) {
        duplicateFound = true;
        return prev;
      }

      const matchedStudent = input.existingStudentId
        ? prev.students.find((s) => s.id === input.existingStudentId)
        : prev.students.find(
            (s) =>
              s.schoolId === input.schoolId &&
              s.admissionNo.toLowerCase() === trimmedRoll.toLowerCase()
          );

      const childId = matchedStudent?.id ?? `child-${Date.now()}`;
      const campusTeacher =
        prev.staffMembers.find(
          (stf) => stf.schoolId === input.schoolId && stf.roleTitle === 'Teacher'
        )?.name ??
        campus?.adminName ??
        'Class Faculty';

      const nextChild: LinkedChild = {
        id: childId,
        fullName: matchedStudent?.name ?? trimmedName,
        rollNumber: matchedStudent?.admissionNo ?? trimmedRoll,
        grade: matchedStudent?.className ?? input.grade,
        section: matchedStudent?.section ?? input.section,
        schoolId: input.schoolId,
        parentName: trimmedParent || matchedStudent?.parentName || 'Tariq Javed',
        attendanceRate: 96.0,
        averageGrade: '—',
        pendingHomeworkCount: 0,
        upcomingExam: 'Upcoming Term Assessment',
        classTeacher: campusTeacher,
      };

      const nextStudents = matchedStudent
        ? prev.students
        : [
            {
              id: childId,
              schoolId: input.schoolId,
              admissionNo: trimmedRoll,
              name: trimmedName,
              className: normalizeClassLabel(input.grade),
              section: input.section,
              parentName: trimmedParent || 'Tariq Javed',
              parentEmail: 'tariq.javed@parent.edu',
              monthlyFee: getDefaultStudentMonthlyFee(normalizeClassLabel(input.grade)),
              loginId: suggestStudentLoginId(
                trimmedName,
                trimmedRoll,
                campus,
                prev.students.map((s) => s.loginId)
              ),
              password: DEFAULT_DEMO_PASSWORD,
              status: 'Active' as const,
            },
            ...prev.students,
          ];

      const nextSchools = matchedStudent
        ? prev.schools
        : prev.schools.map((s) =>
            s.id === input.schoolId
              ? { ...s, stats: { ...s.stats, studentsCount: s.stats.studentsCount + 1 } }
              : s
          );

      linkedResult = nextChild;
      return {
        ...prev,
        schools: nextSchools,
        students: nextStudents,
        linkedChildren: [...prev.linkedChildren, nextChild],
        activeChildId: nextChild.id,
        activeSchoolId: nextChild.schoolId,
      };
    });

    if (duplicateFound) {
      setToast({
        id: `toast-${Date.now()}`,
        title: 'Student profile already linked',
        description: `${trimmedName} (${trimmedRoll}) is already linked to this Student portal.`,
        variant: 'warning',
      });
      return null;
    }

    if (linkedResult) {
      setToast({
        id: `toast-${Date.now()}`,
        title: `${trimmedName} linked to portal`,
        description: `Switched active view to ${trimmedName} (${input.grade} · ${input.section}) at ${campusName}.`,
        variant: 'success',
      });
    }

    return linkedResult;
  }, []);

  const setSidebarCollapsed = useCallback((collapsed: boolean) => {
    setState((prev) => ({ ...prev, sidebarCollapsed: collapsed }));
  }, []);

  const registerMainSchool = useCallback(
    (input: RegisterSchoolInput, options?: RegisterOptions): School => {
      const switchToSchool = options?.switchToSchool ?? true;
      const switchToSchoolAdmin = options?.switchToSchoolAdmin ?? true;
      const autoLogin = options?.autoLogin ?? switchToSchoolAdmin;
      const now = new Date();
      const trialEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      const normalizedCode = slugifySchoolCode(input.code || input.name) || `school-${Date.now()}`;
      const normalizedEmail = input.adminEmail.trim().toLowerCase();
      const assignedPassword = input.password?.trim() || DEFAULT_DEMO_PASSWORD;

      const newSchool: School = {
        id: `sch-${Date.now()}`,
        name: input.name.trim(),
        code: normalizedCode,
        city: input.city.trim(),
        parentSchoolId: null,
        adminName: input.adminName.trim(),
        adminEmail: normalizedEmail,
        phone: input.phone.trim(),
        trialStartsAt: now.toISOString(),
        trialEndsAt: trialEnd.toISOString(),
        subscriptionStatus: 'trial',
        planName: '7-Day Free Trial',
        isActive: true,
        stats: {
          studentsCount: 0,
          staffCount: 0,
          classesCount: 0,
        },
      };

      // School creator is strictly a Principal / School Owner (SCHOOL_ADMIN), NOT an HR employee.
      const newAdminAccount: AuthAccount = {
        id: `usr-${Date.now()}`,
        name: newSchool.adminName,
        email: normalizedEmail,
        password: assignedPassword,
        role: 'SCHOOL_ADMIN',
        schoolId: newSchool.id,
        demoLabel: `${newSchool.name} Principal`,
        demoDescription: `${newSchool.city} · Principal / School Owner (7-Day Trial)`,
      };

      const newSessionUser: AuthUser = {
        id: newAdminAccount.id,
        name: newAdminAccount.name,
        email: newAdminAccount.email,
        role: newAdminAccount.role,
        schoolId: newAdminAccount.schoolId,
      };

      setState((prev) => ({
        ...prev,
        schools: [newSchool, ...prev.schools],
        authAccounts: [
          newAdminAccount,
          ...prev.authAccounts.filter((acc) => acc.email.toLowerCase() !== normalizedEmail),
        ],
        staffRolesBySchool: {
          ...prev.staffRolesBySchool,
          [newSchool.id]: [...DEFAULT_STAFF_ROLES],
        },
        currentUser: autoLogin ? newSessionUser : prev.currentUser,
        activeSchoolId: switchToSchool ? newSchool.id : prev.activeSchoolId,
        activeRole: switchToSchoolAdmin ? 'SCHOOL_ADMIN' : prev.activeRole,
      }));

      setToast({
        id: `toast-${Date.now()}`,
        title: `${newSchool.name} is live on a 7-day free trial`,
        description: `Principal / School Owner login saved (${normalizedEmail}). Starts fresh with 0 staff and 0 students.`,
        variant: 'success',
      });

      return newSchool;
    },
    []
  );

  const addBranchSchool = useCallback((input: AddBranchInput): BranchCreationResult => {
    const current = stateRef.current;
    const parent = current.schools.find((s) => s.id === input.parentSchoolId);
    if (!parent) {
      const error = 'Parent Main School not found.';
      setToast({
        id: `toast-${Date.now()}`,
        title: 'Cannot create branch',
        description: error,
        variant: 'warning',
      });
      return { ok: false, error };
    }

    if (!canCreateBranch(parent)) {
      const error = 'Branch campuses cannot create sub-branches under the 2-level hierarchy policy.';
      setToast({
        id: `toast-${Date.now()}`,
        title: 'Branch creation locked',
        description: error,
        variant: 'warning',
      });
      return { ok: false, error };
    }

    // Strict subscription-plan branch limit guard (0 branches on Single & Growth Campus)
    const allowance = getSchoolBranchAllowance(parent, current.plans, current.schools);
    if (!allowance.allowed) {
      const error = allowance.errorMessage || 'Branch creation requires the Premium Multi-Branch plan.';
      setToast({
        id: `toast-${Date.now()}`,
        title: 'Upgrade required to add branches',
        description: error,
        variant: 'warning',
      });
      return { ok: false, error };
    }

    const normalizedEmail = input.adminEmail.trim().toLowerCase();
    const branchPassword = input.adminPassword?.trim() || DEFAULT_DEMO_PASSWORD;
    const nowTs = Date.now();
    const normalizedCode =
      slugifySchoolCode(input.code || `${parent.code}-${input.name}`) ||
      `branch-${nowTs}`;

    const newBranch: School = {
      id: `br-${nowTs}`,
      name: input.name.trim(),
      code: normalizedCode,
      city: input.city.trim(),
      parentSchoolId: parent.id,
      adminName: input.adminName.trim(),
      adminEmail: normalizedEmail,
      phone: input.phone.trim(),
      trialStartsAt: parent.trialStartsAt,
      trialEndsAt: parent.trialEndsAt,
      subscriptionStatus: parent.subscriptionStatus,
      planId: parent.planId,
      planName: parent.planName,
      billingCycle: parent.billingCycle,
      isActive: true,
      stats: {
        studentsCount: 0,
        staffCount: 0,
        classesCount: 0,
      },
    };

    // Branch creator/principal is strictly a SCHOOL_ADMIN account, NOT an HR employee.
    const branchAdminAccount: AuthAccount = {
      id: `usr-br-${nowTs}`,
      name: newBranch.adminName,
      email: normalizedEmail,
      password: branchPassword,
      role: 'SCHOOL_ADMIN',
      schoolId: newBranch.id,
      demoLabel: `${newBranch.name} Principal`,
      demoDescription: `Branch Principal · Level 2 Branch of ${parent.name}`,
    };

    let blockedError: string | null = null;
    setState((prev) => {
      const liveParent = prev.schools.find((s) => s.id === input.parentSchoolId);
      if (!liveParent || !canCreateBranch(liveParent)) {
        blockedError = 'Branch campuses cannot create sub-branches under the 2-level hierarchy policy.';
        return prev;
      }
      const liveAllowance = getSchoolBranchAllowance(liveParent, prev.plans, prev.schools);
      if (!liveAllowance.allowed) {
        blockedError =
          liveAllowance.errorMessage || 'Branch creation requires the Premium Multi-Branch plan.';
        return prev;
      }
      return {
        ...prev,
        schools: [...prev.schools, newBranch],
        authAccounts: [
          branchAdminAccount,
          ...prev.authAccounts.filter((acc) => acc.email.toLowerCase() !== normalizedEmail),
        ],
        staffRolesBySchool: {
          ...prev.staffRolesBySchool,
          [newBranch.id]: [...DEFAULT_STAFF_ROLES],
        },
      };
    });

    if (blockedError) {
      setToast({
        id: `toast-${Date.now()}`,
        title: 'Upgrade required to add branches',
        description: blockedError,
        variant: 'warning',
      });
      return { ok: false, error: blockedError };
    }

    setToast({
      id: `toast-${Date.now()}`,
      title: `Branch "${input.name.trim()}" created under ${parent.name}`,
      description: `Branch Principal login provisioned: ${normalizedEmail} / ${branchPassword}. Starts fresh with 0 staff and 0 students.`,
      variant: 'success',
    });

    return { ok: true, branch: newBranch };
  }, []);

  const toggleSchoolActiveStatus = useCallback((schoolId: string) => {
    let targetName = '';
    let nextActive = true;

    setState((prev) => {
      const target = prev.schools.find((s) => s.id === schoolId);
      if (!target) return prev;
      targetName = target.name;
      nextActive = !target.isActive;
      return {
        ...prev,
        schools: prev.schools.map((s) =>
          s.id === schoolId ? { ...s, isActive: nextActive } : s
        ),
      };
    });

    if (targetName) {
      setToast({
        id: `toast-${Date.now()}`,
        title: `${targetName} ${nextActive ? 'activated' : 'suspended'}`,
        description: nextActive
          ? 'Campus workspace access has been restored.'
          : 'Campus status is now marked as Suspended in the platform directory.',
        variant: nextActive ? 'success' : 'warning',
      });
    }
  }, []);

  const requireSuperAdmin = useCallback(
    (actionLabel: string): boolean => {
      if (state.activeRole === 'SUPER_ADMIN' && state.currentUser?.role === 'SUPER_ADMIN') {
        return true;
      }
      setToast({
        id: `toast-${Date.now()}`,
        title: 'Super Admin access required',
        description: `Only Platform Super Admin can ${actionLabel}.`,
        variant: 'warning',
      });
      return false;
    },
    [state.activeRole, state.currentUser?.role]
  );

  const requireSuperAdminOrPermission = useCallback(
    (permissionKey: AssociatePermissionKey, actionLabel: string): boolean => {
      if (state.activeRole === 'SUPER_ADMIN' && state.currentUser?.role === 'SUPER_ADMIN') {
        return true;
      }
      if (
        state.activeRole === 'ASSOCIATE_ADMIN' &&
        hasAssociatePermission(state.currentUser, permissionKey)
      ) {
        return true;
      }
      setToast({
        id: `toast-${Date.now()}`,
        title: 'Permission required',
        description: `You do not have access to ${actionLabel}.`,
        variant: 'warning',
      });
      return false;
    },
    [state.activeRole, state.currentUser]
  );

  const canRoleOrPermission = useCallback(
    (
      prev: PersistedTenantState,
      permissionKey: AssociatePermissionKey
    ): boolean => {
      if (prev.activeRole === 'SUPER_ADMIN' && prev.currentUser?.role === 'SUPER_ADMIN') {
        return true;
      }
      if (prev.activeRole === 'ASSOCIATE_ADMIN') {
        const assoc = prev.associateAdmins.find(
          (a) => a.id === prev.currentUser?.id || a.email.toLowerCase() === prev.currentUser?.email.toLowerCase()
        );
        if (assoc) {
          return assoc.isActive && assoc.permissions.includes(permissionKey);
        }
        return hasAssociatePermission(prev.currentUser, permissionKey);
      }
      return false;
    },
    []
  );

  const activateSubscriptionPlan = useCallback(
    (schoolId: string, planId: string, billingCycle: BillingCycle) => {
      if (!requireSuperAdmin('directly activate or override a subscription plan')) return;
      let activatedPlanName = '';
      let targetName = '';

      setState((prev) => {
        if (prev.activeRole !== 'SUPER_ADMIN') return prev;
        const plan = prev.plans.find((p) => p.id === planId);
        const target = prev.schools.find((s) => s.id === schoolId);
        if (!plan || !target) return prev;
        activatedPlanName = plan.name;
        targetName = target.name;
        const rootMainId = target.parentSchoolId === null ? target.id : target.parentSchoolId;

        return {
          ...prev,
          schools: prev.schools.map((s) => {
            if (s.id === target.id || s.id === rootMainId || s.parentSchoolId === rootMainId) {
              return {
                ...s,
                subscriptionStatus: 'active',
                planId: plan.id,
                planName: plan.name,
                billingCycle,
                subscriptionExpiresAt: computeExtendedSubscriptionExpiryIso(
                  s.subscriptionExpiresAt,
                  billingCycle
                ),
                customMonthlyFee: null,
                isActive: true,
              };
            }
            return s;
          }),
        };
      });

      if (activatedPlanName) {
        setToast({
          id: `toast-${Date.now()}`,
          title: `${activatedPlanName} plan activated`,
          description: `${targetName || 'Campus'} is now on the ${activatedPlanName} (${
            billingCycle === 'yearly' ? 'Yearly · 20% off' : 'Monthly'
          }) subscription.`,
          variant: 'success',
        });
      }
    },
    [requireSuperAdmin]
  );

  const markTrialExpired = useCallback(
    (schoolId: string, silent = false) => {
      if (state.activeRole !== 'SUPER_ADMIN') {
        if (!silent) {
          requireSuperAdmin('expire a campus trial');
        }
        return;
      }
      const expiredIso = new Date(Date.now() - 1000).toISOString();
      let targetName = '';

      setState((prev) => {
        if (prev.activeRole !== 'SUPER_ADMIN') return prev;
        const target = prev.schools.find((s) => s.id === schoolId);
        if (!target) return prev;
        if (target.subscriptionStatus === 'expired' && silent) return prev;
        targetName = target.name;
        const rootMainId = target.parentSchoolId === null ? target.id : target.parentSchoolId;

        return {
          ...prev,
          schools: prev.schools.map((s) => {
            if (s.id === target.id || s.id === rootMainId || s.parentSchoolId === rootMainId) {
              return {
                ...s,
                subscriptionStatus: 'expired',
                trialEndsAt: expiredIso,
                planName: '7-Day Free Trial (Expired)',
              };
            }
            return s;
          }),
        };
      });

      if (!silent && targetName) {
        setToast({
          id: `toast-${Date.now()}`,
          title: `Trial expired for ${targetName}`,
          description: 'Select a Subscription Plan to restore full campus operations.',
          variant: 'warning',
        });
      }
    },
    [state.activeRole, requireSuperAdmin]
  );

  const resetSchoolTrial = useCallback(
    (schoolId: string) => {
      if (!requireSuperAdmin('reset a campus 7-day trial')) return;
      const now = new Date();
      const trialEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      let targetName = '';

      setState((prev) => {
        if (prev.activeRole !== 'SUPER_ADMIN') return prev;
        const target = prev.schools.find((s) => s.id === schoolId);
        if (!target) return prev;
        targetName = target.name;
        const rootMainId = target.parentSchoolId === null ? target.id : target.parentSchoolId;

        return {
          ...prev,
          schools: prev.schools.map((s) => {
            if (s.id === target.id || s.id === rootMainId || s.parentSchoolId === rootMainId) {
              return {
                ...s,
                subscriptionStatus: 'trial',
                trialStartsAt: now.toISOString(),
                trialEndsAt: trialEnd.toISOString(),
                planName: '7-Day Free Trial',
                billingCycle: undefined,
              };
            }
            return s;
          }),
        };
      });

      if (targetName) {
        setToast({
          id: `toast-${Date.now()}`,
          title: `7-day trial reset for ${targetName}`,
          description: 'Live countdown timer restarted with 7 full days remaining.',
          variant: 'info',
        });
      }
    },
    [requireSuperAdmin]
  );

  const extendSchoolTrial = useCallback(
    (schoolId: string, days = 7) => {
      if (!requireSuperAdmin('extend a campus trial')) return;
      const extensionDays = Math.max(1, Math.round(days));
      let targetName = '';
      let nextEndIso = '';

      setState((prev) => {
        if (prev.activeRole !== 'SUPER_ADMIN') return prev;
        const target = prev.schools.find((s) => s.id === schoolId);
        if (!target) return prev;
        targetName = target.name;
        const baseMs = Math.max(Date.now(), new Date(target.trialEndsAt).getTime());
        nextEndIso = new Date(baseMs + extensionDays * 24 * 60 * 60 * 1000).toISOString();

        return {
          ...prev,
          schools: prev.schools.map((s) =>
            s.id === schoolId
              ? {
                  ...s,
                  subscriptionStatus: 'trial',
                  trialEndsAt: nextEndIso,
                  isActive: true,
                  planName: s.planName.includes('Expired') ? '7-Day Free Trial' : s.planName,
                }
              : s
          ),
        };
      });

      if (targetName) {
        setToast({
          id: `toast-${Date.now()}`,
          title: `Extended trial (+${extensionDays} days)`,
          description: `${targetName} trial window extended through ${nextEndIso.slice(0, 10)}.`,
          variant: 'success',
        });
      }
    },
    [requireSuperAdmin]
  );

  const buildPlanRecord = (
    id: string,
    input: PlanEditorInput
  ): SubscriptionPlan => {
    const monthlyPrice = Math.max(0, Math.round(Number(input.monthlyPrice) || 0));
    const yearlyMonthlyPrice = Math.max(0, Math.round(monthlyPrice * 0.8));
    const maxStudents =
      input.maxStudents === null ? null : Math.max(1, Math.round(input.maxStudents));
    const maxStaff =
      input.maxStaff === null ? null : Math.max(1, Math.round(input.maxStaff));
    const maxBranches = input.multiBranchEnabled
      ? input.maxBranches === null
        ? null
        : Math.max(1, Math.round(input.maxBranches))
      : 0;

    return normalizePlanBranchLimits({
      id,
      code:
        input.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '-') ||
        `PLAN-${Date.now()}`,
      name: input.name.trim(),
      audience: input.audience.trim() || 'For modern educational campuses',
      description: input.description.trim(),
      monthlyPrice,
      yearlyMonthlyPrice,
      trialDays: Math.max(0, Math.round(Number(input.trialDays) || 0)),
      maxStudents,
      maxStaff,
      maxBranches,
      maxStudentsLabel:
        maxStudents === null ? 'Unlimited' : `Up to ${formatNumber(maxStudents)}`,
      maxStaffLabel:
        maxStaff === null ? 'Unlimited' : `Up to ${formatNumber(maxStaff)}`,
      branchAllowanceLabel: !input.multiBranchEnabled
        ? 'Single Campus Only — 0 Branches'
        : maxBranches === null
        ? 'Multi-Branch Enabled (Unlimited Branches)'
        : `Multi-Branch Enabled (Up to ${formatNumber(maxBranches)} Branches)`,
      multiBranchEnabled: input.multiBranchEnabled,
      allowBranches: input.multiBranchEnabled,
      fullWebsiteAccess: input.fullWebsiteAccess,
      isActive: input.isActive,
      recommended: input.recommended,
      includedModules: Array.from(new Set(input.includedModules)),
      features: input.features.map((f) => f.trim()).filter(Boolean),
    });
  };

  const createPlan = useCallback(
    (input: PlanEditorInput): SubscriptionPlan | null => {
      if (!requireSuperAdminOrPermission('subscription_plans', 'create subscription plans')) return null;
      const slugBase = slugifySchoolCode(input.code || input.name) || 'custom-plan';
      const newId = `${slugBase}-${Date.now().toString().slice(-4)}`;
      const newPlan = buildPlanRecord(newId, input);

      setState((prev) => {
        if (!canRoleOrPermission(prev, 'subscription_plans')) return prev;
        return {
          ...prev,
          plans: [
            ...(newPlan.recommended
              ? prev.plans.map((p) => ({ ...p, recommended: false }))
              : prev.plans),
            newPlan,
          ],
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `Created plan "${newPlan.name}"`,
        description: `${formatPKR(newPlan.monthlyPrice)}/mo · ${newPlan.includedModules.length} modules · Persisted to platform catalog.`,
        variant: 'success',
      });

      return newPlan;
    },
    [requireSuperAdminOrPermission, canRoleOrPermission]
  );

  const updatePlan = useCallback(
    (planId: string, input: PlanEditorInput) => {
      if (!requireSuperAdminOrPermission('subscription_plans', 'edit subscription plans')) return;
      const updatedPlan = buildPlanRecord(planId, input);
      let found = false;

      setState((prev) => {
        if (!canRoleOrPermission(prev, 'subscription_plans')) return prev;
        if (!prev.plans.some((p) => p.id === planId)) return prev;
        found = true;
        return {
          ...prev,
          plans: prev.plans.map((p) => {
            if (p.id === planId) return updatedPlan;
            return updatedPlan.recommended ? { ...p, recommended: false } : p;
          }),
          schools: prev.schools.map((s) =>
            s.planId === planId ? { ...s, planName: updatedPlan.name } : s
          ),
        };
      });

      if (found) {
        setToast({
          id: `toast-${Date.now()}`,
          title: `Updated "${updatedPlan.name}" plan`,
          description: `Pricing (${formatPKR(updatedPlan.monthlyPrice)}/mo), capacity quotas, and module entitlements saved.`,
          variant: 'success',
        });
      }
    },
    [requireSuperAdminOrPermission, canRoleOrPermission]
  );

  const deletePlan = useCallback(
    (planId: string): SubscriptionActionResult => {
      if (!requireSuperAdminOrPermission('subscription_plans', 'delete subscription plans')) {
        return { ok: false, error: 'You do not have permission to delete subscription plans.' };
      }
      const target = state.plans.find((p) => p.id === planId);
      if (!target) {
        return { ok: false, error: 'Selected subscription plan was not found.' };
      }
      if (state.plans.length <= 1) {
        const error = 'At least one subscription plan must remain in the platform catalog.';
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Cannot delete last plan',
          description: error,
          variant: 'warning',
        });
        return { ok: false, error };
      }
      const campusesUsingPlan = state.schools.filter(
        (s) => s.planId === planId || resolveSchoolPlan(s, state.plans)?.id === planId
      );
      if (campusesUsingPlan.length > 0) {
        const error = `Cannot delete "${target.name}" while ${campusesUsingPlan.length} campus(es) reference it. Archive the plan instead.`;
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Plan is currently in use',
          description: error,
          variant: 'warning',
        });
        return { ok: false, error };
      }

      setState((prev) => {
        if (!canRoleOrPermission(prev, 'subscription_plans')) return prev;
        return {
          ...prev,
          plans: prev.plans.filter((p) => p.id !== planId),
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `Deleted plan "${target.name}"`,
        description: 'Plan permanently removed from the platform catalog.',
        variant: 'info',
      });

      return { ok: true };
    },
    [requireSuperAdminOrPermission, canRoleOrPermission, state.plans, state.schools]
  );

  const togglePlanPopular = useCallback(
    (planId: string) => {
      if (!requireSuperAdminOrPermission('subscription_plans', 'change featured subscription plans')) return;
      let targetName = '';
      let nextPopular = false;

      setState((prev) => {
        if (!canRoleOrPermission(prev, 'subscription_plans')) return prev;
        const target = prev.plans.find((p) => p.id === planId);
        if (!target) return prev;
        targetName = target.name;
        nextPopular = !target.recommended;
        return {
          ...prev,
          plans: prev.plans.map((p) => {
            if (p.id === planId) return { ...p, recommended: nextPopular };
            return nextPopular ? { ...p, recommended: false } : p;
          }),
        };
      });

      if (targetName) {
        setToast({
          id: `toast-${Date.now()}`,
          title: nextPopular
            ? `"${targetName}" marked as Most Popular`
            : `Removed Popular badge from "${targetName}"`,
          description: 'Plan spotlight badge updated immediately across billing screens.',
          variant: 'info',
        });
      }
    },
    [requireSuperAdminOrPermission, canRoleOrPermission]
  );

  const togglePlanArchived = useCallback(
    (planId: string) => {
      if (!requireSuperAdminOrPermission('subscription_plans', 'archive or restore subscription plans')) return;
      let targetName = '';
      let nextActive = true;

      setState((prev) => {
        if (!canRoleOrPermission(prev, 'subscription_plans')) return prev;
        const target = prev.plans.find((p) => p.id === planId);
        if (!target) return prev;
        targetName = target.name;
        nextActive = !target.isActive;
        return {
          ...prev,
          plans: prev.plans.map((p) =>
            p.id === planId
              ? {
                  ...p,
                  isActive: nextActive,
                  recommended: nextActive ? p.recommended : false,
                }
              : p
          ),
        };
      });

      if (targetName) {
        setToast({
          id: `toast-${Date.now()}`,
          title: nextActive ? `Restored "${targetName}"` : `Archived "${targetName}"`,
          description: nextActive
            ? 'Plan is now active and selectable by schools.'
            : 'Plan archived from new signups while preserving existing tenant references.',
          variant: nextActive ? 'success' : 'warning',
        });
      }
    },
    [requireSuperAdminOrPermission, canRoleOrPermission]
  );

  const updateTenantControls = useCallback(
    (schoolId: string, input: UpdateTenantControlsInput) => {
      if (!requireSuperAdmin('update tenant subscription controls')) return;
      let targetName = '';
      let planLabel = '';

      setState((prev) => {
        if (prev.activeRole !== 'SUPER_ADMIN') return prev;
        const target = prev.schools.find((s) => s.id === schoolId);
        const plan = prev.plans.find((p) => p.id === input.planId);
        if (!target) return prev;
        targetName = target.name;
        planLabel = plan?.name ?? target.planName;

        return {
          ...prev,
          schools: prev.schools.map((s) =>
            s.id === schoolId
              ? {
                  ...s,
                  planId: plan ? plan.id : s.planId,
                  planName:
                    input.subscriptionStatus === 'trial' && !plan
                      ? '7-Day Free Trial'
                      : planLabel,
                  subscriptionStatus: input.subscriptionStatus,
                  isActive: input.isActive,
                  customMonthlyFee: input.customMonthlyFee,
                  auditNote: input.auditNote?.trim() || undefined,
                }
              : s
          ),
        };
      });

      if (targetName) {
        setToast({
          id: `toast-${Date.now()}`,
          title: `Saved subscription controls for ${targetName}`,
          description: `Plan: ${planLabel} · Status: ${input.subscriptionStatus.toUpperCase()}${
            input.customMonthlyFee !== null
              ? ` · Custom Fee: ${formatPKR(input.customMonthlyFee)}/mo`
              : ''
          }`,
          variant: 'success',
        });
      }
    },
    [requireSuperAdmin]
  );

  const setTenantModuleOverride = useCallback(
    (
      schoolId: string,
      moduleId: PlatformModuleId,
      override: ModuleOverrideState
    ) => {
      if (!requireSuperAdmin('modify tenant module overrides')) return;
      setState((prev) => {
        if (prev.activeRole !== 'SUPER_ADMIN') return prev;
        return {
          ...prev,
          schools: prev.schools.map((s) => {
            if (s.id !== schoolId) return s;
            const nextOverrides = { ...(s.moduleOverrides ?? {}) };
            if (override === 'default') {
              delete nextOverrides[moduleId];
            } else {
              nextOverrides[moduleId] = override;
            }
            return {
              ...s,
              moduleOverrides: nextOverrides,
            };
          }),
        };
      });
    },
    [requireSuperAdmin]
  );

  const recordTenantPayment = useCallback(
    (input: RecordTenantPaymentInput): TenantPaymentRecord | null => {
      if (!requireSuperAdmin('manually record a paid tenant settlement')) return null;
      const amount = Math.max(0, Math.round(Number(input.amount) || 0));
      if (amount <= 0) return null;

      let targetName = '';
      const paidDate = input.paidDate || getTodayIsoDate();
      const payment: TenantPaymentRecord = {
        id: `pay-${Date.now()}`,
        schoolId: input.schoolId,
        paidDate,
        paymentDate: paidDate,
        periodLabel: input.periodLabel.trim() || 'Monthly Renewal',
        amount,
        method: normalizeTenantPaymentMethod(input.method),
        referenceNo: input.referenceNo.trim() || `TXN-${Date.now().toString().slice(-5)}`,
        referenceCode: generateSubscriptionRef(state.tenantPayments, paidDate),
        notes: input.notes.trim() || 'Fee settlement verified by Super Admin.',
        status: 'Paid',
        reviewedAt: new Date().toISOString(),
        reviewedBy: state.currentUser?.name ?? ROLE_META.SUPER_ADMIN.personaName,
      };

      setState((prev) => {
        if (prev.activeRole !== 'SUPER_ADMIN') return prev;
        const target = prev.schools.find((s) => s.id === input.schoolId);
        if (!target) return prev;
        targetName = target.name;
        const matchedPlan = resolveSchoolPlan(target, prev.plans) ?? prev.plans[0];

        return {
          ...prev,
          tenantPayments: [payment, ...prev.tenantPayments],
          schools: prev.schools.map((s) =>
            s.id === input.schoolId
              ? {
                  ...s,
                  subscriptionStatus: 'active',
                  isActive: true,
                  planId: s.planId ?? matchedPlan?.id,
                  planName:
                    s.planName.includes('Trial') && matchedPlan
                      ? matchedPlan.name
                      : s.planName,
                }
              : s
          ),
        };
      });

      if (targetName) {
        setToast({
          id: `toast-${Date.now()}`,
          title: `Recorded ${formatPKR(payment.amount)} settlement`,
          description: `${targetName} activated & marked Paid (${payment.method} · ${payment.referenceNo}).`,
          variant: 'success',
        });
      }

      return payment;
    },
    [requireSuperAdmin, state.currentUser?.name, state.tenantPayments]
  );

  const updatePlatformPaymentAccounts = useCallback(
    (nextAccounts: PlatformPaymentAccounts): SubscriptionActionResult => {
      if (!requireSuperAdminOrPermission('payment_accounts', 'edit platform receiving payment accounts')) {
        return {
          ok: false,
          error: 'You do not have permission to update receiving payment accounts.',
        };
      }

      const validation = validatePlatformPaymentAccounts(nextAccounts);
      if (!validation.ok) {
        const firstError =
          validation.errors.general ||
          validation.errors.bank ||
          validation.errors.jazzCash ||
          validation.errors.easyPaisa ||
          'Please complete all required fields for enabled payment methods.';
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Payment account validation failed',
          description: firstError,
          variant: 'warning',
        });
        return { ok: false, error: firstError };
      }

      setState((prev) => {
        if (!canRoleOrPermission(prev, 'payment_accounts')) return prev;
        return {
          ...prev,
          platformPaymentAccounts: validation.normalized,
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: 'Receiving payment accounts updated',
        description:
          'Bank Transfer / IBAN, JazzCash, and EasyPaisa settings are saved and persisted.',
        variant: 'success',
      });

      return { ok: true };
    },
    [requireSuperAdminOrPermission, canRoleOrPermission]
  );

  const submitSubscriptionPayment = useCallback(
    (input: SubmitSubscriptionPaymentInput): SubscriptionActionResult => {
      if (state.activeRole !== 'SCHOOL_ADMIN' && state.activeRole !== 'SUPER_ADMIN') {
        const error = 'Only School Principals or Super Admin can submit subscription payments.';
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Access restricted',
          description: error,
          variant: 'warning',
        });
        return { ok: false, error };
      }

      const targetSchool = state.schools.find((s) => s.id === input.schoolId);
      if (!targetSchool) {
        return { ok: false, error: 'Target campus not found.' };
      }

      if (state.activeRole === 'SCHOOL_ADMIN') {
        const userSchoolId = state.currentUser?.schoolId;
        if (userSchoolId) {
          const userSchool = state.schools.find((s) => s.id === userSchoolId);
          const allowedCampus =
            targetSchool.id === userSchoolId ||
            (userSchool &&
              userSchool.parentSchoolId === null &&
              targetSchool.parentSchoolId === userSchool.id);
          if (!allowedCampus) {
            const error = 'You can only submit subscription payments for your own campus.';
            setToast({
              id: `toast-${Date.now()}`,
              title: 'Campus access restricted',
              description: error,
              variant: 'warning',
            });
            return { ok: false, error };
          }
        }
      }

      const hasPending = state.tenantPayments.some(
        (p) => p.schoolId === targetSchool.id && p.status === 'Pending'
      );
      if (hasPending) {
        const error =
          'A subscription payment request is already pending review for this campus. Please wait for Super Admin approval or rejection before submitting another.';
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Pending request already exists',
          description: error,
          variant: 'warning',
        });
        return { ok: false, error };
      }

      const selectedPlan = state.plans.find((p) => p.id === input.planId);
      if (!selectedPlan) {
        return { ok: false, error: 'Selected subscription plan was not found.' };
      }

      const amount = Math.max(0, Math.round(Number(input.amount) || 0));
      if (amount <= 0) {
        return { ok: false, error: 'Payment amount must be greater than PKR 0.' };
      }

      const transactionRef = input.transactionRef.trim();
      if (!transactionRef) {
        return { ok: false, error: 'Enter the bank / wallet Transaction ID (TID) or reference.' };
      }

      const trimmedProofDataUrl = input.proofDataUrl?.trim() ?? '';
      if (!trimmedProofDataUrl) {
        const error = 'Payment receipt upload is required to submit a subscription payment.';
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Payment receipt required',
          description: error,
          variant: 'warning',
        });
        return { ok: false, error };
      }

      const proofCheck = validatePaymentProofDataUrl(trimmedProofDataUrl);
      if (!proofCheck.ok) {
        const error =
          proofCheck.error ?? 'Upload a valid receipt image or PDF under 1.5 MB.';
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Invalid payment proof',
          description: error,
          variant: 'warning',
        });
        return { ok: false, error };
      }

      const paymentDate = input.paymentDate.trim() || getTodayIsoDate();
      const referenceCode = generateSubscriptionRef(state.tenantPayments, paymentDate);
      const billingCycleLabel = input.billingCycle === 'yearly' ? 'Yearly (12 Months)' : 'Monthly';
      const payment: TenantPaymentRecord = {
        id: `pay-${Date.now()}`,
        schoolId: targetSchool.id,
        paidDate: paymentDate,
        paymentDate,
        periodLabel:
          input.periodLabel?.trim() || `${selectedPlan.name} · ${billingCycleLabel}`,
        amount,
        method: normalizeTenantPaymentMethod(input.method),
        referenceNo: transactionRef,
        referenceCode,
        transactionRef,
        billingCycle: input.billingCycle,
        planId: selectedPlan.id,
        planName: selectedPlan.name,
        proofFileName: input.proofFileName?.trim() || 'payment-receipt',
        proofDataUrl: trimmedProofDataUrl,
        proofNote: input.proofNote?.trim() || undefined,
        notes:
          input.proofNote?.trim() ||
          `Submitted by ${state.currentUser?.name ?? ROLE_META[state.activeRole].personaName} for Super Admin verification.`,
        status: 'Pending',
        submittedAt: new Date().toISOString(),
      };

      setState((prev) => {
        if (prev.activeRole !== 'SCHOOL_ADMIN' && prev.activeRole !== 'SUPER_ADMIN') {
          return prev;
        }
        if (!payment.proofDataUrl || !payment.proofDataUrl.trim()) {
          return prev;
        }
        if (prev.tenantPayments.some((p) => p.schoolId === targetSchool.id && p.status === 'Pending')) {
          return prev;
        }
        return {
          ...prev,
          tenantPayments: [payment, ...prev.tenantPayments],
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `Payment submitted (${referenceCode})`,
        description: `${formatPKR(amount)} via ${payment.method} for ${selectedPlan.name} is now pending Super Admin approval.`,
        variant: 'success',
      });

      return { ok: true, payment };
    },
    [state.activeRole, state.currentUser, state.plans, state.schools, state.tenantPayments]
  );

  const approveSubscriptionPayment = useCallback(
    (paymentId: string, reviewNote?: string): SubscriptionActionResult => {
      if (!requireSuperAdminOrPermission('payment_approvals', 'approve subscription payment requests')) {
        return {
          ok: false,
          error: 'You do not have permission to approve subscription payments.',
        };
      }

      const existing = state.tenantPayments.find((p) => p.id === paymentId);
      if (!existing) {
        return { ok: false, error: 'Payment request not found.' };
      }
      if (existing.status !== 'Pending') {
        const error = `Only Pending requests can be approved (current status: ${existing.status}).`;
        return { ok: false, error };
      }

      const targetSchool = state.schools.find((s) => s.id === existing.schoolId);
      if (!targetSchool) {
        return { ok: false, error: 'Associated campus record not found.' };
      }

      const matchedPlan =
        (existing.planId ? state.plans.find((p) => p.id === existing.planId) : undefined) ??
        resolveSchoolPlan(targetSchool, state.plans) ??
        state.plans[0];
      const nextBillingCycle: BillingCycle =
        existing.billingCycle ?? targetSchool.billingCycle ?? 'monthly';
      const reviewedAt = new Date().toISOString();
      const reviewedBy = state.currentUser?.name ?? ROLE_META.SUPER_ADMIN.personaName;
      const trimmedNote = reviewNote?.trim();

      const updatedPayment: TenantPaymentRecord = {
        ...existing,
        status: 'Paid',
        planId: matchedPlan?.id ?? existing.planId,
        planName: matchedPlan?.name ?? existing.planName,
        billingCycle: nextBillingCycle,
        notes: trimmedNote || existing.notes || 'Approved and verified by Super Admin.',
        rejectionReason: undefined,
        reviewedAt,
        reviewedBy,
      };

      const rootMainId =
        targetSchool.parentSchoolId === null ? targetSchool.id : targetSchool.parentSchoolId;

      setState((prev) => {
        if (!canRoleOrPermission(prev, 'payment_approvals')) return prev;
        return {
          ...prev,
          tenantPayments: prev.tenantPayments.map((p) =>
            p.id === paymentId ? updatedPayment : p
          ),
          schools: prev.schools.map((s) => {
            if (
              s.id === targetSchool.id ||
              s.id === rootMainId ||
              s.parentSchoolId === rootMainId
            ) {
              return {
                ...s,
                subscriptionStatus: 'active',
                isActive: true,
                planId: matchedPlan?.id ?? s.planId,
                planName: matchedPlan?.name ?? s.planName,
                billingCycle: nextBillingCycle,
                subscriptionExpiresAt: computeExtendedSubscriptionExpiryIso(
                  s.subscriptionExpiresAt,
                  nextBillingCycle
                ),
              };
            }
            return s;
          }),
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `Approved ${updatedPayment.referenceCode || updatedPayment.referenceNo}`,
        description: `${targetSchool.name} activated on ${
          matchedPlan?.name ?? targetSchool.planName
        } (${nextBillingCycle === 'yearly' ? '+1 year' : '+1 month'}).`,
        variant: 'success',
      });

      return { ok: true, payment: updatedPayment };
    },
    [requireSuperAdminOrPermission, canRoleOrPermission, state.currentUser?.name, state.plans, state.schools, state.tenantPayments]
  );

  const rejectSubscriptionPayment = useCallback(
    (paymentId: string, rejectionReason: string): SubscriptionActionResult => {
      if (!requireSuperAdminOrPermission('payment_approvals', 'reject subscription payment requests')) {
        return {
          ok: false,
          error: 'You do not have permission to reject subscription payments.',
        };
      }

      const trimmedReason = rejectionReason.trim();
      if (!trimmedReason) {
        const error = 'A rejection reason is required.';
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Rejection reason required',
          description: error,
          variant: 'warning',
        });
        return { ok: false, error };
      }

      const existing = state.tenantPayments.find((p) => p.id === paymentId);
      if (!existing) {
        return { ok: false, error: 'Payment request not found.' };
      }
      if (existing.status !== 'Pending') {
        return {
          ok: false,
          error: `Only Pending requests can be rejected (current status: ${existing.status}).`,
        };
      }

      const targetSchool = state.schools.find((s) => s.id === existing.schoolId);
      const reviewedAt = new Date().toISOString();
      const reviewedBy = state.currentUser?.name ?? ROLE_META.SUPER_ADMIN.personaName;

      const updatedPayment: TenantPaymentRecord = {
        ...existing,
        status: 'Rejected',
        rejectionReason: trimmedReason,
        reviewedAt,
        reviewedBy,
      };

      setState((prev) => {
        if (!canRoleOrPermission(prev, 'payment_approvals')) return prev;
        return {
          ...prev,
          tenantPayments: prev.tenantPayments.map((p) =>
            p.id === paymentId ? updatedPayment : p
          ),
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `Rejected ${updatedPayment.referenceCode || updatedPayment.referenceNo}`,
        description: `${
          targetSchool?.name ?? 'Campus'
        } submission was rejected without activating the subscription.`,
        variant: 'info',
      });

      return { ok: true, payment: updatedPayment };
    },
    [requireSuperAdminOrPermission, canRoleOrPermission, state.currentUser?.name, state.schools, state.tenantPayments]
  );

  /* ---------------- STRICTLY SUPER_ADMIN-ONLY ASSOCIATE ADMINS CRUD ---------------- */

  const createAssociateAdmin = useCallback(
    (input: CreateAssociateAdminInput): AssociateAdminActionResult => {
      if (!requireSuperAdmin('create Associate Admin accounts')) {
        return { ok: false, error: 'Only Platform Super Admin can create Associate Admins.' };
      }

      const name = input.name.trim();
      const email = input.email.trim().toLowerCase();
      const password = input.password;
      const permissions = normalizeAssociatePermissions(input.permissions);
      const isActive = input.isActive !== false;

      if (!name) return { ok: false, error: 'Full name is required.' };
      if (!email || !email.includes('@')) return { ok: false, error: 'A valid email address is required.' };
      if (!password || password.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters long.' };
      }
      if (permissions.length === 0) {
        return { ok: false, error: 'Select at least one module permission before saving.' };
      }

      const emailConflict = stateRef.current.authAccounts.some(
        (acc) => acc.email.toLowerCase() === email
      );
      if (emailConflict) {
        return { ok: false, error: `An account with email "${email}" already exists.` };
      }

      const now = new Date().toISOString();
      const newRecord: AssociateAdminRecord = {
        id: `usr-assoc-${Date.now()}`,
        name,
        email,
        password,
        permissions,
        isActive,
        createdAt: now,
        updatedAt: now,
        createdByUserId: stateRef.current.currentUser?.id ?? 'usr-super-admin',
      };

      const newAuthAccount: AuthAccount = {
        id: newRecord.id,
        name: newRecord.name,
        email: newRecord.email,
        password: newRecord.password,
        role: 'ASSOCIATE_ADMIN',
        schoolId: null,
        associatePermissions: newRecord.permissions,
        isActive: newRecord.isActive,
        demoLabel: `Associate Admin · ${newRecord.name}`,
        demoDescription: `${newRecord.permissions.length} assigned module(s)`,
      };

      setState((prev) => {
        if (prev.activeRole !== 'SUPER_ADMIN' || prev.currentUser?.role !== 'SUPER_ADMIN') {
          return prev;
        }
        return {
          ...prev,
          associateAdmins: [newRecord, ...prev.associateAdmins],
          authAccounts: [...prev.authAccounts, newAuthAccount],
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `Created Associate Admin "${newRecord.name}"`,
        description: `Assigned ${permissions.length} module permission(s).`,
        variant: 'success',
      });

      return { ok: true, record: newRecord };
    },
    [requireSuperAdmin]
  );

  const updateAssociateAdmin = useCallback(
    (id: string, input: UpdateAssociateAdminInput): AssociateAdminActionResult => {
      if (!requireSuperAdmin('edit Associate Admin accounts')) {
        return { ok: false, error: 'Only Platform Super Admin can edit Associate Admins.' };
      }

      const existing = stateRef.current.associateAdmins.find((a) => a.id === id);
      if (!existing) {
        return { ok: false, error: 'Associate Admin account not found.' };
      }

      const name = input.name.trim();
      const email = input.email.trim().toLowerCase();
      const permissions = normalizeAssociatePermissions(input.permissions);
      const nextPassword =
        input.password && input.password.length > 0 ? input.password : existing.password;
      const isActive = input.isActive !== undefined ? input.isActive : existing.isActive;

      if (!name) return { ok: false, error: 'Full name is required.' };
      if (!email || !email.includes('@')) return { ok: false, error: 'A valid email address is required.' };
      if (nextPassword.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters long.' };
      }
      if (permissions.length === 0) {
        return { ok: false, error: 'Select at least one module permission before saving.' };
      }

      const emailConflict = stateRef.current.authAccounts.some(
        (acc) =>
          acc.email.toLowerCase() === email &&
          acc.id !== existing.id &&
          acc.email.toLowerCase() !== existing.email.toLowerCase()
      );
      if (emailConflict) {
        return { ok: false, error: `Another account already uses "${email}".` };
      }

      const updated: AssociateAdminRecord = {
        ...existing,
        name,
        email,
        password: nextPassword,
        permissions,
        isActive,
        updatedAt: new Date().toISOString(),
      };

      setState((prev) => {
        if (prev.activeRole !== 'SUPER_ADMIN' || prev.currentUser?.role !== 'SUPER_ADMIN') {
          return prev;
        }
        const filteredAccounts = prev.authAccounts.filter(
          (acc) => acc.id !== existing.id && acc.email.toLowerCase() !== existing.email.toLowerCase()
        );
        const syncedAccount: AuthAccount = {
          id: updated.id,
          name: updated.name,
          email: updated.email,
          password: updated.password,
          role: 'ASSOCIATE_ADMIN',
          schoolId: null,
          associatePermissions: updated.permissions,
          isActive: updated.isActive,
          demoLabel: `Associate Admin · ${updated.name}`,
          demoDescription: `${updated.permissions.length} assigned module(s)`,
        };
        return {
          ...prev,
          associateAdmins: prev.associateAdmins.map((a) => (a.id === id ? updated : a)),
          authAccounts: [...filteredAccounts, syncedAccount],
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `Updated "${updated.name}"`,
        description: `${updated.permissions.length} module permission(s) · ${updated.isActive ? 'Active' : 'Deactivated'}.`,
        variant: 'success',
      });

      return { ok: true, record: updated };
    },
    [requireSuperAdmin]
  );

  const toggleAssociateAdminStatus = useCallback(
    (id: string): AssociateAdminActionResult => {
      if (!requireSuperAdmin('deactivate or reactivate Associate Admin accounts')) {
        return { ok: false, error: 'Only Platform Super Admin can change Associate Admin status.' };
      }

      const existing = stateRef.current.associateAdmins.find((a) => a.id === id);
      if (!existing) {
        return { ok: false, error: 'Associate Admin account not found.' };
      }

      const nextActive = !existing.isActive;
      const updated: AssociateAdminRecord = {
        ...existing,
        isActive: nextActive,
        updatedAt: new Date().toISOString(),
      };

      setState((prev) => {
        if (prev.activeRole !== 'SUPER_ADMIN' || prev.currentUser?.role !== 'SUPER_ADMIN') {
          return prev;
        }
        return {
          ...prev,
          associateAdmins: prev.associateAdmins.map((a) => (a.id === id ? updated : a)),
          authAccounts: prev.authAccounts.map((acc) =>
            acc.id === existing.id || acc.email.toLowerCase() === existing.email.toLowerCase()
              ? { ...acc, isActive: nextActive }
              : acc
          ),
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: nextActive ? `Reactivated "${updated.name}"` : `Deactivated "${updated.name}"`,
        description: nextActive
          ? 'This Associate Admin can sign in and access their assigned modules again.'
          : 'Login and dashboard access are blocked until reactivated.',
        variant: nextActive ? 'success' : 'warning',
      });

      return { ok: true, record: updated };
    },
    [requireSuperAdmin]
  );

  const deleteAssociateAdmin = useCallback(
    (id: string): AssociateAdminActionResult => {
      if (!requireSuperAdmin('delete Associate Admin accounts')) {
        return { ok: false, error: 'Only Platform Super Admin can delete Associate Admins.' };
      }

      const existing = stateRef.current.associateAdmins.find((a) => a.id === id);
      if (!existing) {
        return { ok: false, error: 'Associate Admin account not found.' };
      }

      setState((prev) => {
        if (prev.activeRole !== 'SUPER_ADMIN' || prev.currentUser?.role !== 'SUPER_ADMIN') {
          return prev;
        }
        return {
          ...prev,
          associateAdmins: prev.associateAdmins.filter((a) => a.id !== id),
          authAccounts: prev.authAccounts.filter(
            (acc) => acc.id !== existing.id && acc.email.toLowerCase() !== existing.email.toLowerCase()
          ),
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `Removed "${existing.name}"`,
        description: 'Associate Admin account permanently deleted.',
        variant: 'info',
      });

      return { ok: true, record: existing };
    },
    [requireSuperAdmin]
  );

  /* ---------------- PRINCIPAL-MANAGED SCHOOL ASSOCIATE ADMINS CRUD (AUTO-LINKED TO HR) ---------------- */

  const createSchoolAssociateAdmin = useCallback(
    (input: CreateSchoolAssociateAdminInput): SchoolAssociateAdminActionResult => {
      if (!isAdminRole(stateRef.current.activeRole)) {
        return {
          ok: false,
          error: 'Only School Principals or Super Admins can create Campus Associate Admins.',
        };
      }

      const targetSchoolId = input.schoolId || stateRef.current.activeSchoolId;
      const targetCampus = stateRef.current.schools.find((s) => s.id === targetSchoolId);
      if (!targetCampus) {
        return { ok: false, error: 'Target campus not found.' };
      }

      const name = input.name.trim();
      const email = input.email.trim().toLowerCase();
      const password = input.password;
      const phone = input.phone.trim();
      const designation = input.designation.trim() || 'Associate Admin';
      const department = (input.department ?? '').trim() || 'Office Operations';
      const monthlySalary = Math.round(Number(input.monthlySalary));
      const joiningDate = input.joiningDate || getTodayIsoDate();
      const pfEnabled = Boolean(input.pfEnabled);
      const pfRate = pfEnabled
        ? Math.min(25, Math.max(0, Number(input.pfRate) || 0))
        : 0;
      const permissions = normalizeSchoolAssociatePermissions(input.permissions);
      const isActive = input.isActive !== false;

      if (!name) return { ok: false, error: 'Full name is required.' };
      if (!email || !email.includes('@')) {
        return { ok: false, error: 'A valid email address is required.' };
      }
      if (!password || password.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters long.' };
      }
      if (!Number.isFinite(monthlySalary) || monthlySalary < 0) {
        return { ok: false, error: 'Monthly basic salary must be PKR 0 or higher.' };
      }
      if (permissions.length === 0) {
        return { ok: false, error: 'Select at least one campus module permission before saving.' };
      }

      const emailConflict = stateRef.current.authAccounts.some(
        (acc) => acc.email.toLowerCase() === email
      );
      if (emailConflict) {
        return { ok: false, error: `An account with email "${email}" already exists.` };
      }

      const stamp = Date.now();
      const nowIso = new Date().toISOString();
      const staffId = `stf-assoc-${stamp}`;
      const assocId = `usr-stf-assoc-${stamp}`;

      const linkedStaff: StaffMember = {
        id: staffId,
        schoolId: targetSchoolId,
        name,
        email,
        phone,
        roleTitle: designation,
        department,
        joiningDate,
        status: isActive ? 'Active' : 'On Leave',
        monthlySalary,
        shiftStartTime: '08:00',
        shiftEndTime: '14:00',
        graceMinutes: 10,
        leaveBalance: { casual: 10, sick: 10, annual: 14 },
        assignedClasses: [],
        pfEnabled,
        pfRate,
      };

      const newRecord: SchoolAssociateAdminRecord = {
        id: assocId,
        schoolId: targetSchoolId,
        staffId,
        name,
        email,
        password,
        phone,
        designation,
        department,
        monthlySalary,
        joiningDate,
        pfEnabled,
        pfRate,
        permissions,
        isActive,
        createdAt: nowIso,
        updatedAt: nowIso,
        createdByUserId: stateRef.current.currentUser?.id ?? 'usr-school-admin',
      };

      const newAuthAccount: AuthAccount = {
        id: assocId,
        name,
        email,
        password,
        role: 'SCHOOL_ASSOCIATE_ADMIN',
        schoolId: targetSchoolId,
        staffId,
        designation,
        campusPermissions: permissions,
        isActive,
        demoLabel: `School Associate Admin · ${name}`,
        demoDescription: `${targetCampus.name} (${permissions.length} module(s))`,
      };

      setState((prev) => {
        if (!isAdminRole(prev.activeRole)) return prev;
        const existingCampusRoles =
          prev.staffRolesBySchool[targetSchoolId] ?? [...DEFAULT_STAFF_ROLES];
        const nextCampusRoles = sortStaffRoleLabels([
          ...PROTECTED_SYSTEM_STAFF_ROLES,
          ...existingCampusRoles,
          designation,
        ]);

        return {
          ...prev,
          schoolAssociateAdmins: [newRecord, ...prev.schoolAssociateAdmins],
          staffMembers: [linkedStaff, ...prev.staffMembers],
          authAccounts: [newAuthAccount, ...prev.authAccounts],
          staffRolesBySchool: {
            ...prev.staffRolesBySchool,
            [targetSchoolId]: nextCampusRoles,
          },
          schools: prev.schools.map((s) =>
            s.id === targetSchoolId
              ? { ...s, stats: { ...s.stats, staffCount: s.stats.staffCount + 1 } }
              : s
          ),
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `Created Associate Admin "${newRecord.name}"`,
        description: `Linked to HR & Payroll (${formatPKR(monthlySalary)}/mo) with ${permissions.length} module(s).`,
        variant: 'success',
      });

      return { ok: true, record: newRecord };
    },
    []
  );

  const updateSchoolAssociateAdmin = useCallback(
    (id: string, input: UpdateSchoolAssociateAdminInput): SchoolAssociateAdminActionResult => {
      if (!isAdminRole(stateRef.current.activeRole)) {
        return {
          ok: false,
          error: 'Only School Principals or Super Admins can edit Campus Associate Admins.',
        };
      }

      const existing = stateRef.current.schoolAssociateAdmins.find((a) => a.id === id);
      if (!existing) {
        return { ok: false, error: 'School Associate Admin record not found.' };
      }

      const name = input.name.trim();
      const email = input.email.trim().toLowerCase();
      const phone = input.phone.trim();
      const designation = input.designation.trim() || 'Associate Admin';
      const department = (input.department ?? '').trim() || existing.department || 'Office Operations';
      const monthlySalary = Math.round(Number(input.monthlySalary));
      const joiningDate = input.joiningDate || existing.joiningDate;
      const pfEnabled = input.pfEnabled !== undefined ? Boolean(input.pfEnabled) : existing.pfEnabled;
      const pfRate = pfEnabled
        ? Math.min(25, Math.max(0, Number(input.pfRate ?? existing.pfRate) || 0))
        : 0;
      const nextPassword =
        input.password && input.password.length > 0 ? input.password : existing.password;
      const isActive = input.isActive !== undefined ? input.isActive : existing.isActive;
      const permissions = normalizeSchoolAssociatePermissions(input.permissions);

      if (!name) return { ok: false, error: 'Full name is required.' };
      if (!email || !email.includes('@')) {
        return { ok: false, error: 'A valid email address is required.' };
      }
      if (nextPassword.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters long.' };
      }
      if (!Number.isFinite(monthlySalary) || monthlySalary < 0) {
        return { ok: false, error: 'Monthly basic salary must be PKR 0 or higher.' };
      }
      if (permissions.length === 0) {
        return { ok: false, error: 'Select at least one campus module permission before saving.' };
      }

      const emailConflict = stateRef.current.authAccounts.some(
        (acc) =>
          acc.email.toLowerCase() === email &&
          acc.id !== existing.id &&
          acc.email.toLowerCase() !== existing.email.toLowerCase()
      );
      if (emailConflict) {
        return { ok: false, error: `Another account already uses "${email}".` };
      }

      const updated: SchoolAssociateAdminRecord = {
        ...existing,
        name,
        email,
        password: nextPassword,
        phone,
        designation,
        department,
        monthlySalary,
        joiningDate,
        pfEnabled,
        pfRate,
        permissions,
        isActive,
        updatedAt: new Date().toISOString(),
      };

      setState((prev) => {
        if (!isAdminRole(prev.activeRole)) return prev;
        const targetCampus = prev.schools.find((s) => s.id === existing.schoolId);
        const hasLinkedStaff =
          Boolean(existing.staffId) && prev.staffMembers.some((s) => s.id === existing.staffId);
        const resolvedStaffId = hasLinkedStaff ? existing.staffId : `stf-assoc-${Date.now()}`;

        const nextStaffMembers = hasLinkedStaff
          ? prev.staffMembers.map((stf) =>
              stf.id === existing.staffId
                ? {
                    ...stf,
                    name,
                    email,
                    phone,
                    roleTitle: designation,
                    department,
                    joiningDate,
                    monthlySalary,
                    status: isActive ? ('Active' as const) : ('On Leave' as const),
                    pfEnabled,
                    pfRate,
                  }
                : stf
            )
          : [
              {
                id: resolvedStaffId,
                schoolId: existing.schoolId,
                name,
                email,
                phone,
                roleTitle: designation,
                department,
                joiningDate,
                status: isActive ? ('Active' as const) : ('On Leave' as const),
                monthlySalary,
                shiftStartTime: '08:00',
                shiftEndTime: '14:00',
                graceMinutes: 10,
                leaveBalance: { casual: 10, sick: 10, annual: 14 },
                assignedClasses: [],
                pfEnabled,
                pfRate,
              },
              ...prev.staffMembers,
            ];

        const syncedRecord: SchoolAssociateAdminRecord = {
          ...updated,
          staffId: resolvedStaffId,
        };

        const filteredAccounts = prev.authAccounts.filter(
          (acc) => acc.id !== existing.id && acc.email.toLowerCase() !== existing.email.toLowerCase()
        );
        const syncedAccount: AuthAccount = {
          id: syncedRecord.id,
          name: syncedRecord.name,
          email: syncedRecord.email,
          password: syncedRecord.password,
          role: 'SCHOOL_ASSOCIATE_ADMIN',
          schoolId: syncedRecord.schoolId,
          staffId: resolvedStaffId,
          designation: syncedRecord.designation,
          campusPermissions: syncedRecord.permissions,
          isActive: syncedRecord.isActive,
          demoLabel: `School Associate Admin · ${syncedRecord.name}`,
          demoDescription: `${targetCampus?.name ?? 'Campus'} (${syncedRecord.permissions.length} module(s))`,
          featuredOnLogin: syncedRecord.email === 'noman.siddiqui@alhuda.edu.pk',
        };

        const existingCampusRoles =
          prev.staffRolesBySchool[existing.schoolId] ?? [...DEFAULT_STAFF_ROLES];
        const nextCampusRoles = sortStaffRoleLabels([
          ...PROTECTED_SYSTEM_STAFF_ROLES,
          ...existingCampusRoles,
          designation,
        ]);

        return {
          ...prev,
          schoolAssociateAdmins: prev.schoolAssociateAdmins.map((a) =>
            a.id === id ? syncedRecord : a
          ),
          staffMembers: nextStaffMembers,
          authAccounts: [...filteredAccounts, syncedAccount],
          staffRolesBySchool: {
            ...prev.staffRolesBySchool,
            [existing.schoolId]: nextCampusRoles,
          },
          currentUser:
            prev.currentUser && prev.currentUser.id === existing.id
              ? {
                  ...prev.currentUser,
                  name: syncedRecord.name,
                  email: syncedRecord.email,
                  staffId: resolvedStaffId,
                  designation: syncedRecord.designation,
                  campusPermissions: syncedRecord.permissions,
                  isActive: syncedRecord.isActive,
                }
              : prev.currentUser,
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `Updated "${updated.name}"`,
        description: `Synced HR profile (${formatPKR(monthlySalary)}/mo) & ${permissions.length} module(s).`,
        variant: 'success',
      });

      return { ok: true, record: updated };
    },
    []
  );

  const toggleSchoolAssociateAdminStatus = useCallback(
    (id: string): SchoolAssociateAdminActionResult => {
      if (!isAdminRole(stateRef.current.activeRole)) {
        return {
          ok: false,
          error: 'Only School Principals or Super Admins can change Associate Admin status.',
        };
      }

      const existing = stateRef.current.schoolAssociateAdmins.find((a) => a.id === id);
      if (!existing) {
        return { ok: false, error: 'School Associate Admin record not found.' };
      }

      const nextActive = !existing.isActive;
      const updated: SchoolAssociateAdminRecord = {
        ...existing,
        isActive: nextActive,
        updatedAt: new Date().toISOString(),
      };

      setState((prev) => {
        if (!isAdminRole(prev.activeRole)) return prev;
        return {
          ...prev,
          schoolAssociateAdmins: prev.schoolAssociateAdmins.map((a) =>
            a.id === id ? updated : a
          ),
          authAccounts: prev.authAccounts.map((acc) =>
            acc.id === existing.id || acc.email.toLowerCase() === existing.email.toLowerCase()
              ? { ...acc, isActive: nextActive }
              : acc
          ),
          staffMembers: prev.staffMembers.map((stf) =>
            stf.id === existing.staffId
              ? { ...stf, status: nextActive ? ('Active' as const) : ('On Leave' as const) }
              : stf
          ),
          currentUser:
            prev.currentUser && prev.currentUser.id === existing.id
              ? { ...prev.currentUser, isActive: nextActive }
              : prev.currentUser,
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: nextActive ? `Reactivated "${updated.name}"` : `Deactivated "${updated.name}"`,
        description: nextActive
          ? 'This Associate Admin can sign in and access their assigned campus modules again.'
          : 'Login and dashboard access are blocked until reactivated.',
        variant: nextActive ? 'success' : 'warning',
      });

      return { ok: true, record: updated };
    },
    []
  );

  const deleteSchoolAssociateAdmin = useCallback(
    (id: string): SchoolAssociateAdminActionResult => {
      if (!isAdminRole(stateRef.current.activeRole)) {
        return {
          ok: false,
          error: 'Only School Principals or Super Admins can remove Campus Associate Admins.',
        };
      }

      const existing = stateRef.current.schoolAssociateAdmins.find((a) => a.id === id);
      if (!existing) {
        return { ok: false, error: 'School Associate Admin record not found.' };
      }

      setState((prev) => {
        if (!isAdminRole(prev.activeRole)) return prev;
        return {
          ...prev,
          schoolAssociateAdmins: prev.schoolAssociateAdmins.filter((a) => a.id !== id),
          authAccounts: prev.authAccounts.filter(
            (acc) => acc.id !== existing.id && acc.email.toLowerCase() !== existing.email.toLowerCase()
          ),
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `Removed "${existing.name}"`,
        description:
          'Portal login removed. Their HR & payroll history remains preserved in the directory.',
        variant: 'info',
      });

      return { ok: true, record: existing };
    },
    []
  );

  const addCashLedgerEntry = useCallback(
    (input: CreateCashLedgerEntryInput): CashLedgerActionResult => {
      const current = stateRef.current;
      const allowed =
        isAdminRole(current.activeRole) ||
        (current.activeRole === 'SCHOOL_ASSOCIATE_ADMIN' &&
          canAccessCampusModule(current.currentUser, 'expenses'));
      if (!allowed) {
        return {
          ok: false,
          error: 'You do not have permission to record Daily Expenses or Cash-in-Hand entries.',
        };
      }

      const description = String(input.description ?? '').trim();
      if (!description) {
        return { ok: false, error: 'Description is required.' };
      }

      const amountPkr = Math.round(Number(input.amountPkr));
      if (!Number.isFinite(amountPkr) || amountPkr <= 0) {
        return { ok: false, error: 'Amount must be greater than PKR 0.' };
      }

      const type: CashLedgerEntryType = input.type === 'CASH_IN' ? 'CASH_IN' : 'EXPENSE';
      const date = /^\d{4}-\d{2}-\d{2}$/.test(String(input.date ?? '').trim())
        ? String(input.date).trim()
        : getKarachiTodayIsoDate();
      const category =
        String(input.category ?? '').trim() || (type === 'CASH_IN' ? 'Cash in Hand' : 'Misc');
      const note = String(input.note ?? '').trim() || undefined;
      const newEntry: CashLedgerEntry = {
        id: `cl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        tenantId: current.activeSchoolId,
        date,
        type,
        description,
        category,
        amountPkr,
        note,
        recordedByName: current.currentUser?.name || 'Campus Admin',
        recordedByRole: current.activeRole,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        cashLedgerEntries: [...prev.cashLedgerEntries, newEntry],
      }));

      setToast({
        id: `toast-${Date.now()}`,
        title: type === 'CASH_IN' ? 'Cash in Hand Added' : 'Expense Recorded',
        description: `${description} · ${formatPKR(amountPkr)} saved to campus ledger.`,
        variant: 'success',
      });

      return { ok: true, entry: newEntry };
    },
    []
  );

  const updateCashLedgerEntry = useCallback(
    (id: string, input: UpdateCashLedgerEntryInput): CashLedgerActionResult => {
      const current = stateRef.current;
      const allowed =
        isAdminRole(current.activeRole) ||
        (current.activeRole === 'SCHOOL_ASSOCIATE_ADMIN' &&
          canAccessCampusModule(current.currentUser, 'expenses'));
      if (!allowed) {
        return {
          ok: false,
          error: 'You do not have permission to edit Daily Expenses or Cash-in-Hand entries.',
        };
      }

      const existing = current.cashLedgerEntries.find(
        (e) => e.id === id && e.tenantId === current.activeSchoolId
      );
      if (!existing) {
        return { ok: false, error: 'Ledger entry not found for the active campus.' };
      }

      const description = String(input.description ?? '').trim();
      if (!description) {
        return { ok: false, error: 'Description is required.' };
      }

      const amountPkr = Math.round(Number(input.amountPkr));
      if (!Number.isFinite(amountPkr) || amountPkr <= 0) {
        return { ok: false, error: 'Amount must be greater than PKR 0.' };
      }

      const type: CashLedgerEntryType = input.type === 'CASH_IN' ? 'CASH_IN' : 'EXPENSE';
      const date = /^\d{4}-\d{2}-\d{2}$/.test(String(input.date ?? '').trim())
        ? String(input.date).trim()
        : existing.date;
      const category =
        String(input.category ?? '').trim() || (type === 'CASH_IN' ? 'Cash in Hand' : 'Misc');
      const note = String(input.note ?? '').trim() || undefined;

      const updated: CashLedgerEntry = {
        ...existing,
        date,
        type,
        description,
        category,
        amountPkr,
        note,
        updatedAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        cashLedgerEntries: prev.cashLedgerEntries.map((e) =>
          e.id === id && e.tenantId === prev.activeSchoolId ? updated : e
        ),
      }));

      setToast({
        id: `toast-${Date.now()}`,
        title: 'Ledger Entry Updated',
        description: `${description} · ${formatPKR(amountPkr)} updated and balance recalculated.`,
        variant: 'success',
      });

      return { ok: true, entry: updated };
    },
    []
  );

  const deleteCashLedgerEntry = useCallback((id: string): CashLedgerActionResult => {
    const current = stateRef.current;
    const allowed =
      isAdminRole(current.activeRole) ||
      (current.activeRole === 'SCHOOL_ASSOCIATE_ADMIN' &&
        canAccessCampusModule(current.currentUser, 'expenses'));
    if (!allowed) {
      return {
        ok: false,
        error: 'You do not have permission to delete Daily Expenses or Cash-in-Hand entries.',
      };
    }

    const existing = current.cashLedgerEntries.find(
      (e) => e.id === id && e.tenantId === current.activeSchoolId
    );
    if (!existing) {
      return { ok: false, error: 'Ledger entry not found for the active campus.' };
    }

    setState((prev) => ({
      ...prev,
      cashLedgerEntries: prev.cashLedgerEntries.filter(
        (e) => !(e.id === id && e.tenantId === prev.activeSchoolId)
      ),
    }));

    setToast({
      id: `toast-${Date.now()}`,
      title: 'Ledger Entry Deleted',
      description: `Removed "${existing.description}" (${formatPKR(existing.amountPkr)}). Running balance recalculated.`,
      variant: 'info',
    });

    return { ok: true, entry: existing };
  }, []);

  const addExpenseCategory = useCallback(
    (name: string, type: CashLedgerEntryType): CashLedgerCategoryActionResult => {
      const current = stateRef.current;
      const allowed =
        isAdminRole(current.activeRole) ||
        (current.activeRole === 'SCHOOL_ASSOCIATE_ADMIN' &&
          canAccessCampusModule(current.currentUser, 'expenses'));
      if (!allowed) {
        return {
          ok: false,
          error: 'You do not have permission to manage expense categories.',
        };
      }

      const cleanName = normalizeCategoryLabel(name);
      if (!cleanName) {
        return { ok: false, error: 'Category name is required.' };
      }
      if (cleanName.length > 48) {
        return { ok: false, error: 'Category name must be 48 characters or fewer.' };
      }

      const schoolId = current.activeSchoolId;
      const existingList =
        current.cashLedgerCategoriesBySchool[schoolId] ?? getDefaultCashLedgerCategories();
      const duplicate = existingList.some(
        (item) => item.name.toLowerCase() === cleanName.toLowerCase()
      );
      if (duplicate) {
        return {
          ok: false,
          error: `"${cleanName}" already exists for this school.`,
        };
      }

      const nextType: CashLedgerEntryType = type === 'CASH_IN' ? 'CASH_IN' : 'EXPENSE';
      const newCategory: CashLedgerCategoryItem = { name: cleanName, type: nextType };

      setState((prev) => {
        const list =
          prev.cashLedgerCategoriesBySchool[schoolId] ?? getDefaultCashLedgerCategories();
        return {
          ...prev,
          cashLedgerCategoriesBySchool: {
            ...prev.cashLedgerCategoriesBySchool,
            [schoolId]: [...list, newCategory],
          },
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: 'Category Added',
        description: `Added "${cleanName}" (${nextType === 'CASH_IN' ? 'Cash In' : 'Expense'}).`,
        variant: 'success',
      });

      return { ok: true, category: newCategory };
    },
    []
  );

  const renameExpenseCategory = useCallback(
    (
      oldName: string,
      newName: string,
      newType?: CashLedgerEntryType
    ): CashLedgerCategoryActionResult => {
      const current = stateRef.current;
      const allowed =
        isAdminRole(current.activeRole) ||
        (current.activeRole === 'SCHOOL_ASSOCIATE_ADMIN' &&
          canAccessCampusModule(current.currentUser, 'expenses'));
      if (!allowed) {
        return {
          ok: false,
          error: 'You do not have permission to edit expense categories.',
        };
      }

      const cleanOld = normalizeCategoryLabel(oldName);
      const cleanNew = normalizeCategoryLabel(newName);
      if (!cleanNew) {
        return { ok: false, error: 'Category name cannot be empty.' };
      }
      if (cleanNew.length > 48) {
        return { ok: false, error: 'Category name must be 48 characters or fewer.' };
      }

      const schoolId = current.activeSchoolId;
      const existingList =
        current.cashLedgerCategoriesBySchool[schoolId] ?? getDefaultCashLedgerCategories();
      const targetIndex = existingList.findIndex(
        (item) => item.name.toLowerCase() === cleanOld.toLowerCase()
      );
      if (targetIndex === -1) {
        return { ok: false, error: 'Category not found for this school.' };
      }

      const target = existingList[targetIndex];
      const finalType: CashLedgerEntryType =
        newType === 'CASH_IN' || newType === 'EXPENSE' ? newType : target.type;

      // Prevent switching type if it would leave zero categories in the old type
      if (finalType !== target.type) {
        const remainingInOldType = existingList.filter(
          (item, idx) => idx !== targetIndex && item.type === target.type
        ).length;
        if (remainingInOldType < 1) {
          return {
            ok: false,
            error: `At least one ${
              target.type === 'CASH_IN' ? 'Cash In' : 'Expense'
            } category is required.`,
          };
        }
      }

      const duplicate = existingList.some(
        (item, idx) =>
          idx !== targetIndex && item.name.toLowerCase() === cleanNew.toLowerCase()
      );
      if (duplicate) {
        return {
          ok: false,
          error: `"${cleanNew}" already exists for this school.`,
        };
      }

      let updatedEntriesCount = 0;
      for (const entry of current.cashLedgerEntries) {
        if (
          entry.tenantId === schoolId &&
          entry.category.trim().toLowerCase() === target.name.toLowerCase()
        ) {
          updatedEntriesCount += 1;
        }
      }

      const updatedCategory: CashLedgerCategoryItem = {
        name: cleanNew,
        type: finalType,
      };

      setState((prev) => {
        const list =
          prev.cashLedgerCategoriesBySchool[schoolId] ?? getDefaultCashLedgerCategories();
        const nextList = list.map((item) =>
          item.name.toLowerCase() === target.name.toLowerCase() ? updatedCategory : item
        );
        const nextEntries = prev.cashLedgerEntries.map((entry) => {
          if (
            entry.tenantId === schoolId &&
            entry.category.trim().toLowerCase() === target.name.toLowerCase()
          ) {
            return {
              ...entry,
              category: cleanNew,
              updatedAt: new Date().toISOString(),
            };
          }
          return entry;
        });

        return {
          ...prev,
          cashLedgerCategoriesBySchool: {
            ...prev.cashLedgerCategoriesBySchool,
            [schoolId]: nextList,
          },
          cashLedgerEntries: nextEntries,
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: 'Category Updated',
        description:
          updatedEntriesCount > 0
            ? `Renamed "${target.name}" to "${cleanNew}" and synced ${updatedEntriesCount} ledger entr${
                updatedEntriesCount === 1 ? 'y' : 'ies'
              }.`
            : `Updated "${cleanNew}" (${finalType === 'CASH_IN' ? 'Cash In' : 'Expense'}).`,
        variant: 'success',
      });

      return {
        ok: true,
        category: updatedCategory,
        oldName: target.name,
        updatedEntriesCount,
      };
    },
    []
  );

  const deleteExpenseCategory = useCallback(
    (name: string): CashLedgerCategoryActionResult => {
      const current = stateRef.current;
      const allowed =
        isAdminRole(current.activeRole) ||
        (current.activeRole === 'SCHOOL_ASSOCIATE_ADMIN' &&
          canAccessCampusModule(current.currentUser, 'expenses'));
      if (!allowed) {
        return {
          ok: false,
          error: 'You do not have permission to delete expense categories.',
        };
      }

      const cleanTarget = normalizeCategoryLabel(name);
      const schoolId = current.activeSchoolId;
      const existingList =
        current.cashLedgerCategoriesBySchool[schoolId] ?? getDefaultCashLedgerCategories();
      const target = existingList.find(
        (item) => item.name.toLowerCase() === cleanTarget.toLowerCase()
      );
      if (!target) {
        return { ok: false, error: 'Category not found for this school.' };
      }

      const sameTypeCount = existingList.filter((item) => item.type === target.type).length;
      if (sameTypeCount <= 1) {
        return {
          ok: false,
          error: `You must keep at least one ${
            target.type === 'CASH_IN' ? 'Cash In' : 'Expense'
          } category.`,
        };
      }

      const nextList = existingList.filter(
        (item) => item.name.toLowerCase() !== target.name.toLowerCase()
      );

      setState((prev) => ({
        ...prev,
        cashLedgerCategoriesBySchool: {
          ...prev.cashLedgerCategoriesBySchool,
          [schoolId]: nextList,
        },
      }));

      setToast({
        id: `toast-${Date.now()}`,
        title: 'Category Removed',
        description: `Removed "${target.name}" from active choices. Existing ledger history stays intact.`,
        variant: 'info',
      });

      return { ok: true, category: target, oldName: target.name };
    },
    []
  );

  /* ---------------- PHASE 3 MUTATIONS ---------------- */

  const addStaffMember = useCallback(
    (input: AddStaffInput): StaffMember => {
      const normalizedEmail = input.email.trim().toLowerCase();
      const normalizedRoleTitle = normalizeStaffRoleName(input.roleTitle) || 'Teacher';
      const assignedPassword = input.password?.trim() || DEFAULT_DEMO_PASSWORD;
      const assignedClasses =
        normalizedRoleTitle === 'Teacher' ? normalizeAssignedClasses(input.assignedClasses) : [];
      const normalizedSections =
        normalizedRoleTitle === 'Teacher' ? normalizeAssignedSections(input.assignedSections) : [];

      const allowSalary =
        canViewFinancials(state.activeRole) ||
        canAccessCampusModule(state.currentUser, 'payroll');
      const monthlySalary = allowSalary
        ? Number.isFinite(Number(input.monthlySalary)) && Number(input.monthlySalary) > 0
          ? Math.round(Number(input.monthlySalary))
          : getDefaultStaffSalary(normalizedRoleTitle)
        : 0;

      const shiftStartTime = normalizeShiftStartTime(input.shiftStartTime);
      const shiftEndTime = normalizeShiftEndTime(input.shiftEndTime);
      const graceMinutes = normalizeGraceMinutes(input.graceMinutes);

      const newStaff: StaffMember = {
        id: `stf-${Date.now()}`,
        schoolId: input.schoolId,
        name: input.name.trim(),
        email: normalizedEmail,
        phone: input.phone.trim(),
        roleTitle: normalizedRoleTitle,
        department: input.department.trim(),
        joiningDate: input.joiningDate || getTodayIsoDate(),
        status: 'Active',
        monthlySalary,
        shiftStartTime,
        shiftEndTime,
        graceMinutes,
        leaveBalance: {
          casual: Math.max(0, Number(input.leaveBalance.casual) || 0),
          sick: Math.max(0, Number(input.leaveBalance.sick) || 0),
          annual: Math.max(0, Number(input.leaveBalance.annual) || 0),
        },
        assignedClasses,
        assignedSections: normalizedSections.length > 0 ? normalizedSections : undefined,
      };

      let provisionedLogin = false;

      setState((prev) => {
        const targetCampus = prev.schools.find((s) => s.id === input.schoolId);
        const emailTaken = prev.authAccounts.some(
          (acc) => acc.email.toLowerCase() === normalizedEmail
        );
        const isAssociateTitle =
          normalizedRoleTitle === 'Associate Admin' ||
          normalizedRoleTitle.toLowerCase() === 'admin staff';
        const portalRole: UserRole = isAssociateTitle ? 'SCHOOL_ASSOCIATE_ADMIN' : 'TEACHER';

        const nextAuthAccounts = emailTaken
          ? prev.authAccounts
          : [
              {
                id: `usr-stf-${Date.now()}`,
                name: newStaff.name,
                email: normalizedEmail,
                password: assignedPassword,
                role: portalRole,
                schoolId: input.schoolId,
                staffId: newStaff.id,
                ...(isAssociateTitle
                  ? {
                      designation: normalizedRoleTitle,
                      campusPermissions: [...DEFAULT_SCHOOL_ASSOCIATE_MODULES],
                      isActive: true,
                    }
                  : {}),
                demoLabel: `${newStaff.name} (${newStaff.roleTitle})`,
                demoDescription: `${targetCampus?.name ?? 'Campus'} · ${newStaff.department}`,
              },
              ...prev.authAccounts,
            ];

        const existingCampusRoles =
          prev.staffRolesBySchool[input.schoolId] ?? [...DEFAULT_STAFF_ROLES];
        const nextCampusRoles = sortStaffRoleLabels([
          ...PROTECTED_SYSTEM_STAFF_ROLES,
          ...existingCampusRoles,
          normalizedRoleTitle,
        ]);

        provisionedLogin = !emailTaken;

        return {
          ...prev,
          staffMembers: [newStaff, ...prev.staffMembers],
          authAccounts: nextAuthAccounts,
          staffRolesBySchool: {
            ...prev.staffRolesBySchool,
            [input.schoolId]: nextCampusRoles,
          },
          schools: prev.schools.map((s) =>
            s.id === input.schoolId
              ? { ...s, stats: { ...s.stats, staffCount: s.stats.staffCount + 1 } }
              : s
          ),
        };
      });

      const assignedSummary =
        newStaff.roleTitle === 'Teacher' && assignedClasses.length > 0
          ? ` · ${assignedClasses.length} ${
              assignedClasses.length === 1 ? 'class' : 'classes'
            } assigned`
          : '';

      setToast({
        id: `toast-${Date.now()}`,
        title: `${newStaff.name} added to HR directory`,
        description: provisionedLogin
          ? `${newStaff.roleTitle} · ${newStaff.department}${assignedSummary}. Login: ${normalizedEmail} / ${assignedPassword}.`
          : `${newStaff.roleTitle} · ${newStaff.department}${assignedSummary} with ${newStaff.leaveBalance.casual}C / ${newStaff.leaveBalance.sick}S / ${newStaff.leaveBalance.annual}A leave quotas.`,
        variant: 'success',
      });

      return newStaff;
    },
    [state.activeRole, state.currentUser]
  );

  const updateStaffMember = useCallback(
    (staffId: string, input: UpdateStaffInput): boolean => {
      if (!isAdminRole(state.activeRole) && !canAccessCampusModule(state.currentUser, 'hr')) {
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Action restricted to Admins',
          description: 'Only Campus Admins and permitted Associate Admins can edit staff profiles.',
          variant: 'warning',
        });
        return false;
      }

      const target = state.staffMembers.find((s) => s.id === staffId);
      if (!target) return false;

      const trimmedName = input.name.trim();
      const trimmedPhone = input.phone.trim();
      const trimmedDepartment = input.department.trim();
      const normalizedRoleTitle = normalizeStaffRoleName(input.roleTitle) || 'Teacher';
      if (!trimmedName || !trimmedDepartment) return false;

      const allowSalary =
        canViewFinancials(state.activeRole) ||
        canAccessCampusModule(state.currentUser, 'payroll');
      let resolvedSalary = target.monthlySalary;
      if (allowSalary && input.monthlySalary !== undefined) {
        const numericMonthlySalary = Math.round(Number(input.monthlySalary));
        if (!Number.isFinite(numericMonthlySalary) || numericMonthlySalary <= 0) return false;
        resolvedSalary = numericMonthlySalary;
      }

      const isExistingSchoolAssoc = state.schoolAssociateAdmins.some((a) => a.staffId === staffId);
      const syncedPortalRole: UserRole =
        isExistingSchoolAssoc ||
        normalizedRoleTitle === 'Associate Admin' ||
        normalizedRoleTitle.toLowerCase() === 'admin staff'
          ? 'SCHOOL_ASSOCIATE_ADMIN'
          : 'TEACHER';

      setState((prev) => {
        const existingCampusRoles =
          prev.staffRolesBySchool[target.schoolId] ?? [...DEFAULT_STAFF_ROLES];
        const nextCampusRoles = sortStaffRoleLabels([
          ...PROTECTED_SYSTEM_STAFF_ROLES,
          ...existingCampusRoles,
          normalizedRoleTitle,
        ]);

        return {
          ...prev,
          staffMembers: prev.staffMembers.map((stf) =>
            stf.id === staffId
              ? {
                  ...stf,
                  name: trimmedName,
                  phone: trimmedPhone,
                  roleTitle: normalizedRoleTitle,
                  department: trimmedDepartment,
                  status: input.status,
                  monthlySalary: allowSalary ? resolvedSalary : stf.monthlySalary,
                  shiftStartTime:
                    input.shiftStartTime !== undefined
                      ? normalizeShiftStartTime(input.shiftStartTime)
                      : normalizeShiftStartTime(stf.shiftStartTime),
                  shiftEndTime:
                    input.shiftEndTime !== undefined
                      ? normalizeShiftEndTime(input.shiftEndTime)
                      : normalizeShiftEndTime(stf.shiftEndTime),
                  graceMinutes:
                    input.graceMinutes !== undefined
                      ? normalizeGraceMinutes(input.graceMinutes)
                      : normalizeGraceMinutes(stf.graceMinutes),
                  leaveBalance: {
                    casual: Math.max(0, Number(input.leaveBalance.casual) || 0),
                    sick: Math.max(0, Number(input.leaveBalance.sick) || 0),
                    annual: Math.max(0, Number(input.leaveBalance.annual) || 0),
                  },
                  assignedClasses:
                    normalizedRoleTitle === 'Teacher' ? stf.assignedClasses : [],
                  assignedSections:
                    normalizedRoleTitle === 'Teacher' ? stf.assignedSections : undefined,
                }
              : stf
          ),
          staffRolesBySchool: {
            ...prev.staffRolesBySchool,
            [target.schoolId]: nextCampusRoles,
          },
          authAccounts: prev.authAccounts.map((acc) =>
            acc.staffId === staffId ||
            (acc.email.toLowerCase() === target.email.toLowerCase() && acc.id.startsWith('usr-stf-'))
              ? {
                  ...acc,
                  name: trimmedName,
                  role: syncedPortalRole,
                  staffId,
                  demoLabel: `${trimmedName} (${normalizedRoleTitle})`,
                }
              : acc
          ),
          schoolAssociateAdmins: prev.schoolAssociateAdmins.map((assoc) =>
            assoc.staffId === staffId
              ? {
                  ...assoc,
                  name: trimmedName,
                  phone: trimmedPhone,
                  designation: normalizedRoleTitle,
                  department: trimmedDepartment,
                  monthlySalary: allowSalary ? resolvedSalary : assoc.monthlySalary,
                  updatedAt: new Date().toISOString(),
                }
              : assoc
          ),
          currentUser:
            prev.currentUser &&
            (prev.currentUser.staffId === staffId ||
              prev.currentUser.email.toLowerCase() === target.email.toLowerCase())
              ? {
                  ...prev.currentUser,
                  name: trimmedName,
                  staffId,
                }
              : prev.currentUser,
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `Updated ${trimmedName}`,
        description: `${normalizedRoleTitle} · ${trimmedDepartment} (${input.status}) saved to HR directory.`,
        variant: 'success',
      });

      return true;
    },
    [state.activeRole, state.currentUser, state.staffMembers, state.schoolAssociateAdmins]
  );

  const updateStaffClassAssignments = useCallback(
    (
      staffId: string,
      assignedClasses: string[],
      assignedSections?: string[]
    ): boolean => {
      if (!isAdminRole(state.activeRole) && !canAccessCampusModule(state.currentUser, 'hr')) {
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Action restricted to Admins',
          description: 'Only Super Admins and School/Branch Admins can assign classes to teachers.',
          variant: 'warning',
        });
        return false;
      }

      const target = state.staffMembers.find((s) => s.id === staffId);
      if (!target || target.schoolId !== state.activeSchoolId) {
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Staff member not found in active campus',
          description: 'Teacher class assignments are strictly scoped to the active campus.',
          variant: 'warning',
        });
        return false;
      }

      const normalizedClasses = normalizeAssignedClasses(assignedClasses);
      const normalizedSections = normalizeAssignedSections(assignedSections);

      setState((prev) => ({
        ...prev,
        staffMembers: prev.staffMembers.map((stf) =>
          stf.id === staffId && stf.schoolId === prev.activeSchoolId
            ? {
                ...stf,
                assignedClasses: normalizedClasses,
                assignedSections:
                  normalizedSections.length > 0 ? normalizedSections : undefined,
              }
            : stf
        ),
      }));

      const classSummary =
        normalizedClasses.length === 0
          ? 'Unassigned (0 classes)'
          : normalizedClasses.length === 1
          ? `1 Class Assigned · ${normalizedClasses[0]}`
          : `${normalizedClasses.length} Classes Assigned · ${normalizedClasses.join(', ')}`;

      setToast({
        id: `toast-${Date.now()}`,
        title: `Updated classes for ${target.name}`,
        description:
          normalizedSections.length > 0
            ? `${classSummary} (${normalizedSections.join(', ')})`
            : classSummary,
        variant: 'success',
      });

      return true;
    },
    [state.activeRole, state.activeSchoolId, state.staffMembers]
  );

  const addStudent = useCallback(
    (input: AddStudentInput): AddStudentResult => {
      const trimmedName = input.name.trim();
      const requestedAdmissionNo = (input.admissionNo ?? '').trim().toUpperCase();
      const trimmedFatherName = (input.fatherName ?? '').trim();
      const trimmedMotherName = (input.motherName ?? '').trim();
      const trimmedGuardianName = (input.guardianName ?? '').trim();
      const trimmedGuardianEmail = (input.guardianEmail ?? input.email ?? '').trim().toLowerCase();
      const trimmedLoginId = input.loginId.trim().toLowerCase();
      const assignedPassword = input.password.trim();
      const trimmedPhone = (input.contactPhone ?? input.phone ?? '').trim();
      const selectedGender = input.gender;
      const className = input.className.trim();
      const section = input.section.trim();

      if (
        !trimmedName ||
        !className ||
        !section ||
        !trimmedFatherName ||
        !trimmedMotherName ||
        !trimmedLoginId ||
        !assignedPassword
      ) {
        return {
          ok: false,
          error:
            'Please complete all required student enrollment fields (Full Name, Father Name, Mother Name, Class, Section, Contact Phone, Gender, and Student Portal Login Credentials).',
        };
      }

      if (!trimmedPhone || trimmedPhone.replace(/\D/g, '').length < 7) {
        return {
          ok: false,
          error: 'Please enter a valid Contact Phone number (at least 7 digits).',
        };
      }

      if (selectedGender !== 'Male' && selectedGender !== 'Female' && selectedGender !== 'Other') {
        return {
          ok: false,
          error: 'Please select the student gender.',
        };
      }

      if (trimmedGuardianEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedGuardianEmail)) {
        return {
          ok: false,
          error: 'Please enter a valid Guardian Email address or leave it blank.',
        };
      }

      if (/\s/.test(trimmedLoginId) || trimmedLoginId.length < 3) {
        return {
          ok: false,
          error: 'Student Login ID must be at least 3 characters with no spaces.',
        };
      }

      if (assignedPassword.length < 4) {
        return {
          ok: false,
          error: 'Student portal password must be at least 4 characters.',
        };
      }

      const allowFee =
        canViewFinancials(state.activeRole) ||
        canAccessCampusModule(state.currentUser, 'fees');
      const numericMonthlyFee = allowFee ? Math.round(Number(input.monthlyFee)) : 0;
      if (allowFee && (!Number.isFinite(numericMonthlyFee) || numericMonthlyFee <= 0)) {
        return {
          ok: false,
          error: 'Please enter a valid Monthly Tuition Fee greater than PKR 0.',
        };
      }

      const targetSchool = state.schools.find((s) => s.id === input.schoolId);
      if (!targetSchool) {
        return {
          ok: false,
          error: 'Selected campus could not be found.',
        };
      }

      const campusStudents = state.students.filter((s) => s.schoolId === input.schoolId);

      // Guaranteed platform-wide unique Student ID: auto-regenerate if empty or colliding anywhere
      const existingRollSet = new Set<string>();
      for (const s of state.students) {
        if (s.admissionNo) existingRollSet.add(s.admissionNo.trim().toLowerCase());
      }
      for (const c of state.linkedChildren) {
        if (c.rollNumber) existingRollSet.add(c.rollNumber.trim().toLowerCase());
      }

      const finalAdmissionNo =
        requestedAdmissionNo && !existingRollSet.has(requestedAdmissionNo.toLowerCase())
          ? requestedAdmissionNo
          : generateUniqueStudentRollNumber(state.students, state.linkedChildren, input.schoolId);

      const duplicateLoginId =
        state.authAccounts.some((acc) => acc.email.toLowerCase() === trimmedLoginId) ||
        state.students.some((s) => s.loginId.trim().toLowerCase() === trimmedLoginId);
      if (duplicateLoginId) {
        return {
          ok: false,
          error: `Student Login ID "${trimmedLoginId}" is already in use. Please choose a unique Login ID.`,
        };
      }

      const cap = getPlanStudentCap(targetSchool, state.plans);
      const currentCount = Math.max(targetSchool.stats.studentsCount, campusStudents.length);
      if (cap.limit !== null && currentCount >= cap.limit) {
        const errorMsg = `${targetSchool.name} has reached its ${cap.planLabel} limit (${formatNumber(
          currentCount
        )} / ${formatNumber(cap.limit)} students). Upgrade your subscription plan to enroll more students.`;
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Student plan capacity reached',
          description: errorMsg,
          variant: 'warning',
        });
        return {
          ok: false,
          error: errorMsg,
          capReached: true,
          planLimit: cap.limit,
          currentCount,
        };
      }

      const newStudentId = `stu-${Date.now()}`;
      const normalizedClass = normalizeClassLabel(className);
      const normalizedSection = normalizeSectionName(section) || DEFAULT_CLASS_SECTIONS[0];
      const newStudent: StudentRecord = {
        id: newStudentId,
        schoolId: input.schoolId,
        admissionNo: finalAdmissionNo,
        name: trimmedName,
        className: normalizedClass,
        section: normalizedSection,
        fatherName: trimmedFatherName,
        motherName: trimmedMotherName,
        guardianName: trimmedGuardianName || undefined,
        guardianEmail: trimmedGuardianEmail || undefined,
        parentName: trimmedFatherName,
        parentEmail: trimmedGuardianEmail || '',
        loginId: trimmedLoginId,
        password: assignedPassword,
        phone: trimmedPhone,
        contactPhone: trimmedPhone,
        gender: selectedGender,
        photoUrl: input.photoUrl || undefined,
        monthlyFee: numericMonthlyFee,
        assignedDriverId: input.assignedDriverId || null,
        admissionDate: input.admissionDate || getTodayIsoDate(),
        status: 'Active',
      };

      const newStudentAuthAccount: AuthAccount = {
        id: `usr-stu-${Date.now()}`,
        name: trimmedName,
        email: trimmedLoginId,
        password: assignedPassword,
        role: 'STUDENT_PARENT',
        schoolId: input.schoolId,
        studentId: newStudentId,
        demoLabel: `Student · ${trimmedName} (${normalizedClass})`,
        demoDescription: `${targetSchool.name} · ${finalAdmissionNo}`,
      };

      const isNewClassSection = !campusStudents.some(
        (s) =>
          normalizeClassLabel(s.className) === normalizedClass &&
          normalizeSectionName(s.section).toLowerCase() === normalizedSection.toLowerCase()
      );

      setState((prev) => {
        const existingSchoolSections =
          prev.classSectionsBySchool[input.schoolId] ?? buildSeededCampusSectionsMap();
        const existingClassSections =
          existingSchoolSections[normalizedClass] ?? [...DEFAULT_CLASS_SECTIONS];
        const nextClassSections = sortSectionLabels([
          ...existingClassSections,
          normalizedSection,
        ]);

        return {
          ...prev,
          students: [newStudent, ...prev.students],
          authAccounts: [newStudentAuthAccount, ...prev.authAccounts],
          classSectionsBySchool: {
            ...prev.classSectionsBySchool,
            [input.schoolId]: {
              ...existingSchoolSections,
              [normalizedClass]: nextClassSections,
            },
          },
          schools: prev.schools.map((s) =>
            s.id === input.schoolId
              ? {
                  ...s,
                  stats: {
                    ...s.stats,
                    studentsCount: s.stats.studentsCount + 1,
                    classesCount: isNewClassSection
                      ? Math.max(1, s.stats.classesCount + 1)
                      : s.stats.classesCount,
                  },
                }
              : s
          ),
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `${newStudent.name} enrolled (${newStudent.admissionNo})`,
        description: `Login ID: ${newStudent.loginId} · Password: ${newStudent.password} · Ready for Student ID Card.`,
        variant: 'success',
      });

      return { ok: true, student: newStudent };
    },
    [state.activeRole, state.schools, state.students, state.linkedChildren, state.authAccounts, state.plans]
  );

  const updateStudentDetails = useCallback(
    (
      studentId: string,
      input: UpdateStudentDetailsInput
    ): { ok: boolean; error?: string; student?: StudentRecord } => {
      if (!isAdminRole(state.activeRole) && !canAccessCampusModule(state.currentUser, 'students')) {
        return {
          ok: false,
          error: 'Only Principal / School Admins, Super Admins, and permitted Associate Admins can update student details.',
        };
      }

      const targetStudent = state.students.find((s) => s.id === studentId);
      if (!targetStudent) {
        return { ok: false, error: 'Student record not found.' };
      }

      if (input.fatherName !== undefined && !input.fatherName.trim()) {
        return {
          ok: false,
          error: 'Father Name is required.',
        };
      }

      if (input.motherName !== undefined && !input.motherName.trim()) {
        return {
          ok: false,
          error: 'Mother Name is required.',
        };
      }

      if (input.guardianEmail !== undefined) {
        const cleanedGuardianEmail = input.guardianEmail.trim().toLowerCase();
        if (cleanedGuardianEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedGuardianEmail)) {
          return {
            ok: false,
            error: 'Please enter a valid Guardian Email address or leave it blank.',
          };
        }
      }

      const incomingPhone = input.contactPhone !== undefined ? input.contactPhone : input.phone;
      if (incomingPhone !== undefined) {
        const cleanedPhone = incomingPhone.trim();
        if (!cleanedPhone || cleanedPhone.replace(/\D/g, '').length < 7) {
          return {
            ok: false,
            error: 'Please enter a valid Contact Phone number (at least 7 digits).',
          };
        }
      }

      if (
        input.gender !== undefined &&
        input.gender !== 'Male' &&
        input.gender !== 'Female' &&
        input.gender !== 'Other'
      ) {
        return { ok: false, error: 'Please select a valid gender.' };
      }

      const allowFee =
        canViewFinancials(state.activeRole) ||
        canAccessCampusModule(state.currentUser, 'fees');
      if (allowFee && input.monthlyFee !== undefined) {
        const numericFee = Math.round(Number(input.monthlyFee));
        if (!Number.isFinite(numericFee) || numericFee <= 0) {
          return {
            ok: false,
            error: 'Please enter a valid Monthly Tuition Fee greater than PKR 0.',
          };
        }
      }

      const nextFatherName =
        input.fatherName !== undefined
          ? input.fatherName.trim()
          : targetStudent.fatherName ?? targetStudent.parentName;
      const nextMotherName =
        input.motherName !== undefined ? input.motherName.trim() : targetStudent.motherName;
      const nextGuardianName =
        input.guardianName !== undefined
          ? input.guardianName.trim() || undefined
          : targetStudent.guardianName;
      const nextGuardianEmail =
        input.guardianEmail !== undefined
          ? input.guardianEmail.trim().toLowerCase() || undefined
          : targetStudent.guardianEmail;
      const nextPhone =
        incomingPhone !== undefined
          ? incomingPhone.trim()
          : targetStudent.contactPhone ?? targetStudent.phone;

      const nextClassName =
        input.className !== undefined
          ? normalizeClassLabel(input.className)
          : normalizeClassLabel(targetStudent.className);
      const nextSection =
        input.section !== undefined && input.section.trim()
          ? normalizeSectionName(input.section)
          : targetStudent.section;

      const updatedStudent: StudentRecord = {
        ...targetStudent,
        className: nextClassName,
        section: nextSection,
        fatherName: nextFatherName,
        motherName: nextMotherName,
        guardianName: nextGuardianName,
        guardianEmail: nextGuardianEmail,
        parentName: nextFatherName || targetStudent.parentName,
        parentEmail:
          input.guardianEmail !== undefined
            ? nextGuardianEmail ?? ''
            : targetStudent.parentEmail,
        phone: nextPhone,
        contactPhone: nextPhone,
        gender: input.gender !== undefined ? input.gender : targetStudent.gender,
        monthlyFee:
          allowFee && input.monthlyFee !== undefined
            ? Math.round(Number(input.monthlyFee))
            : targetStudent.monthlyFee,
        assignedDriverId:
          input.assignedDriverId !== undefined
            ? input.assignedDriverId || null
            : targetStudent.assignedDriverId,
        photoUrl:
          input.photoUrl === null
            ? undefined
            : input.photoUrl !== undefined
            ? input.photoUrl
            : targetStudent.photoUrl,
      };

      setState((prev) => {
        const existingSchoolSections =
          prev.classSectionsBySchool[targetStudent.schoolId] ?? buildSeededCampusSectionsMap();
        const existingClassSections =
          existingSchoolSections[nextClassName] ?? [...DEFAULT_CLASS_SECTIONS];
        const nextClassSections = sortSectionLabels([...existingClassSections, nextSection]);

        return {
          ...prev,
          students: prev.students.map((s) => (s.id === studentId ? updatedStudent : s)),
          classSectionsBySchool: {
            ...prev.classSectionsBySchool,
            [targetStudent.schoolId]: {
              ...existingSchoolSections,
              [nextClassName]: nextClassSections,
            },
          },
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `Updated ${updatedStudent.name}'s profile`,
        description:
          input.photoUrl !== undefined
            ? input.photoUrl === null
              ? 'Student passport photo removed.'
              : 'Student passport photo saved and synced to ID Card.'
            : 'Student family, contact, and profile details updated and saved.',
        variant: 'success',
      });

      return { ok: true, student: updatedStudent };
    },
    [state.activeRole, state.students]
  );

  const resetStudentPassword = useCallback(
    (studentId: string, newPassword: string): { ok: boolean; error?: string } => {
      const trimmedPassword = newPassword.trim();
      if (trimmedPassword.length < 4) {
        return { ok: false, error: 'Password must be at least 4 characters.' };
      }

      const targetStudent = state.students.find((s) => s.id === studentId);
      if (!targetStudent) {
        return { ok: false, error: 'Student record not found.' };
      }

      const campus = state.schools.find((s) => s.id === targetStudent.schoolId);

      setState((prev) => {
        const updatedStudents = prev.students.map((s) =>
          s.id === studentId ? { ...s, password: trimmedPassword } : s
        );

        const hasMatchingAuth = prev.authAccounts.some(
          (acc) =>
            acc.studentId === studentId ||
            acc.email.toLowerCase() === targetStudent.loginId.toLowerCase()
        );

        const updatedAuthAccounts = hasMatchingAuth
          ? prev.authAccounts.map((acc) =>
              acc.studentId === studentId ||
              acc.email.toLowerCase() === targetStudent.loginId.toLowerCase()
                ? {
                    ...acc,
                    password: trimmedPassword,
                    studentId,
                    schoolId: targetStudent.schoolId,
                  }
                : acc
            )
          : [
              {
                id: `usr-stu-${Date.now()}`,
                name: targetStudent.name,
                email: targetStudent.loginId,
                password: trimmedPassword,
                role: 'STUDENT_PARENT' as const,
                schoolId: targetStudent.schoolId,
                studentId,
                demoLabel: `Student · ${targetStudent.name} (${targetStudent.className})`,
                demoDescription: `${campus?.name ?? 'Campus'} · ${targetStudent.admissionNo}`,
              },
              ...prev.authAccounts,
            ];

        return {
          ...prev,
          students: updatedStudents,
          authAccounts: updatedAuthAccounts,
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `Password reset for ${targetStudent.name}`,
        description: `Login ID: ${targetStudent.loginId} · New Password: ${trimmedPassword}`,
        variant: 'success',
      });

      return { ok: true };
    },
    [state.students, state.schools]
  );

  const saveEmployeeAttendance = useCallback(
    (schoolId: string, date: string, entries: EmployeeAttendanceEntryInput[]) => {
      const today = getTodayIsoDate();
      setState((prev) => {
        const entryMap = new Map(entries.map((e) => [e.staffId, e]));
        const previousByStaffId = new Map(
          prev.employeeAttendance
            .filter((rec) => rec.schoolId === schoolId && rec.date === date && entryMap.has(rec.staffId))
            .map((rec) => [rec.staffId, rec])
        );
        const retained = prev.employeeAttendance.filter(
          (rec) => !(rec.schoolId === schoolId && rec.date === date && entryMap.has(rec.staffId))
        );
        const staffById = new Map(prev.staffMembers.map((s) => [s.id, s]));
        const upserted: EmployeeAttendanceRecord[] = entries.map((entry) => {
          const prevRec = previousByStaffId.get(entry.staffId);
          const staff = staffById.get(entry.staffId);
          const appliedShiftStartTime = normalizeShiftStartTime(
            entry.appliedShiftStartTime ?? staff?.shiftStartTime
          );
          const appliedShiftEndTime = normalizeShiftEndTime(
            entry.appliedShiftEndTime ?? staff?.shiftEndTime
          );
          const appliedGraceMinutes = normalizeGraceMinutes(
            entry.appliedGraceMinutes ?? staff?.graceMinutes
          );
          const hasValidCheckIn = parseTimeToMinutes(entry.checkInTime) !== null;
          const checkInTime = hasValidCheckIn
            ? normalizeShiftStartTime(entry.checkInTime)
            : undefined;
          const hasValidCheckOut = parseTimeToMinutes(entry.checkOutTime) !== null;
          const checkOutTime = hasValidCheckOut
            ? normalizeShiftEndTime(entry.checkOutTime)
            : undefined;
          const evalRes = checkInTime
            ? evaluateCheckInLateness(checkInTime, appliedShiftStartTime, appliedGraceMinutes)
            : null;
          const isNonArrival =
            entry.status === 'Absent' ||
            entry.status === 'Half Day' ||
            entry.status === 'On Leave';
          const resolvedStatus: EmployeeAttendanceStatus =
            !entry.manualOverride && !isNonArrival && evalRes
              ? evalRes.isLate
                ? 'Late'
                : 'Present'
              : entry.status;
          const resolvedIsLate =
            resolvedStatus === 'Late' ||
            (!isNonArrival && !entry.manualOverride && Boolean(evalRes?.isLate));
          const resolvedLateMinutes = resolvedIsLate
            ? entry.lateMinutes !== undefined && Number.isFinite(entry.lateMinutes)
              ? Math.max(0, Math.round(entry.lateMinutes))
              : evalRes?.lateMinutes ?? 0
            : 0;

          const keptAutoCheckout = Boolean(
            checkOutTime && prevRec?.autoCheckedOut && checkOutTime === prevRec.checkOutTime
          );
          const resolvedCheckoutSource: EmployeeCheckoutSource | undefined = !checkOutTime
            ? undefined
            : keptAutoCheckout
            ? 'SYSTEM_AUTO_5PM'
            : prevRec?.checkOutTime === checkOutTime && prevRec?.checkoutSource
            ? prevRec.checkoutSource
            : 'ADMIN';

          return {
            id: `ea-${schoolId}-${entry.staffId}-${date}`,
            schoolId,
            staffId: entry.staffId,
            date,
            status: resolvedStatus,
            remarks: entry.remarks.trim(),
            ...(checkInTime ? { checkInTime } : {}),
            ...(checkOutTime ? { checkOutTime } : {}),
            ...(keptAutoCheckout ? { autoCheckedOut: true } : {}),
            ...(resolvedCheckoutSource ? { checkoutSource: resolvedCheckoutSource } : {}),
            isLate: resolvedIsLate,
            lateMinutes: resolvedLateMinutes,
            ...(entry.manualOverride ? { manualOverride: true } : {}),
            appliedShiftStartTime,
            appliedShiftEndTime,
            appliedGraceMinutes,
            source: prevRec?.source ?? 'ADMIN',
            ...(prevRec?.locationVerified !== undefined
              ? { locationVerified: prevRec.locationVerified }
              : {}),
            ...(prevRec?.distanceMeters !== undefined
              ? { distanceMeters: prevRec.distanceMeters }
              : {}),
            ...(prevRec?.accuracyMeters !== undefined
              ? { accuracyMeters: prevRec.accuracyMeters }
              : {}),
            ...(prevRec?.capturedLat !== undefined ? { capturedLat: prevRec.capturedLat } : {}),
            ...(prevRec?.capturedLng !== undefined ? { capturedLng: prevRec.capturedLng } : {}),
          };
        });

        const updatedStaff =
          date === today
            ? prev.staffMembers.map((stf) => {
                if (stf.schoolId !== schoolId) return stf;
                const matched = entryMap.get(stf.id);
                if (!matched) return stf;
                return {
                  ...stf,
                  status: matched.status === 'On Leave' ? ('On Leave' as const) : ('Active' as const),
                };
              })
            : prev.staffMembers;

        return {
          ...prev,
          staffMembers: updatedStaff,
          employeeAttendance: [...upserted, ...retained],
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: 'Employee attendance saved',
        description: `Recorded ${entries.length} staff attendance ${
          entries.length === 1 ? 'entry' : 'entries'
        } for ${date}.`,
        variant: 'success',
      });
    },
    []
  );

  const updateSchoolAttendanceGeofence = useCallback(
    (schoolId: string, config: AttendanceGeofenceConfig): { ok: boolean; error?: string } => {
      if (!isAdminRole(state.activeRole) && !canAccessCampusModule(state.currentUser, 'attendance')) {
        return {
          ok: false,
          error: 'Only School/Branch Admins or permitted Associate Admins can update campus GPS attendance settings.',
        };
      }

      if (config.enabled && !isValidCoordinatePair(config.latitude, config.longitude)) {
        return {
          ok: false,
          error: 'Enter valid campus latitude and longitude coordinates before enabling GPS attendance.',
        };
      }

      const normalized = normalizeAttendanceGeofence({
        ...config,
        updatedAt: new Date().toISOString(),
      });
      if (!normalized) {
        return { ok: false, error: 'Invalid campus geofence settings.' };
      }

      setState((prev) => ({
        ...prev,
        schools: prev.schools.map((school) =>
          school.id === schoolId ? { ...school, attendanceGeofence: normalized } : school
        ),
      }));

      setToast({
        id: `toast-${Date.now()}`,
        title: normalized.enabled ? 'Campus GPS attendance enabled' : 'Campus GPS settings saved',
        description: normalized.enabled
          ? `Verified radius set to ${normalized.radiusMeters}m${
              normalized.label ? ` (${normalized.label})` : ''
            }.`
          : 'Mobile GPS self check-in is currently paused for this campus.',
        variant: 'success',
      });
      return { ok: true };
    },
    [state.activeRole]
  );

  const saveStudentAttendance = useCallback(
    (
      schoolId: string,
      date: string,
      entries: StudentAttendanceEntryInput[],
      options?: { silentToast?: boolean }
    ): SaveStudentAttendanceResult => {
      // Strict role guard: Students cannot save student attendance (Admins & Teachers allowed)
      if (
        !isAdminRole(state.activeRole) &&
        state.activeRole !== 'TEACHER' &&
        !canAccessCampusModule(state.currentUser, 'attendance')
      ) {
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Attendance marking not permitted',
          description: 'Only Admins, permitted Associate Admins, and assigned Teachers can mark student attendance.',
          variant: 'warning',
        });
        return {
          ok: false,
          savedCount: 0,
          blockedCount: entries.length,
          error: 'Only Admins, permitted Associate Admins, and assigned Teachers can mark student attendance.',
        };
      }

      // Strict multi-tenant campus scoping
      if (schoolId !== state.activeSchoolId) {
        return {
          ok: false,
          savedCount: 0,
          blockedCount: entries.length,
          error: 'Cannot mark attendance for students outside the active campus.',
        };
      }

      // Resolve teacher profile for Teacher role enforcement
      let activeTeacherRecord: StaffMember | null = null;
      if (state.activeRole === 'TEACHER') {
        const campusStaff = state.staffMembers.filter((s) => s.schoolId === schoolId);
        activeTeacherRecord =
          campusStaff.find(
            (s) => s.email.toLowerCase() === state.currentUser?.email.toLowerCase()
          ) ??
          campusStaff.find(
            (s) => s.name.toLowerCase() === state.currentUser?.name.toLowerCase()
          ) ??
          campusStaff.find((s) => s.roleTitle === 'Teacher') ??
          campusStaff[0] ??
          null;

        const assignedClasses = normalizeAssignedClasses(activeTeacherRecord?.assignedClasses);
        if (!activeTeacherRecord || assignedClasses.length === 0) {
          const errorMsg =
            'No classes assigned yet. Please ask School Admin to assign your class(es).';
          setToast({
            id: `toast-${Date.now()}`,
            title: 'Attendance blocked · No assigned classes',
            description: errorMsg,
            variant: 'warning',
          });
          return {
            ok: false,
            savedCount: 0,
            blockedCount: entries.length,
            error: errorMsg,
          };
        }
      }

      const campusStudentsMap = new Map(
        state.students
          .filter((stu) => stu.schoolId === schoolId)
          .map((stu) => [stu.id, stu])
      );

      const authorizedEntries: StudentAttendanceEntryInput[] = [];
      let blockedCount = 0;

      for (const entry of entries) {
        const stu = campusStudentsMap.get(entry.studentId);
        if (!stu) {
          blockedCount += 1;
          continue;
        }
        if (
          state.activeRole === 'TEACHER' &&
          !isStudentAssignedToTeacher(stu, activeTeacherRecord)
        ) {
          blockedCount += 1;
          continue;
        }
        authorizedEntries.push({
          ...entry,
          className: normalizeClassLabel(stu.className),
          section: stu.section,
        });
      }

      if (authorizedEntries.length === 0) {
        if (blockedCount > 0) {
          const errorMsg =
            'You can only mark attendance for students belonging to your assigned class(es).';
          setToast({
            id: `toast-${Date.now()}`,
            title: 'Unassigned class attendance blocked',
            description: errorMsg,
            variant: 'warning',
          });
          return {
            ok: false,
            savedCount: 0,
            blockedCount,
            error: errorMsg,
          };
        }
        return { ok: true, savedCount: 0, blockedCount: 0 };
      }

      setState((prev) => {
        const entryMap = new Map(authorizedEntries.map((e) => [e.studentId, e]));
        const retained = prev.studentAttendance.filter(
          (rec) =>
            !(rec.schoolId === schoolId && rec.date === date && entryMap.has(rec.studentId))
        );
        const upserted: StudentAttendanceRecord[] = authorizedEntries.map((entry) => ({
          id: `sa-${schoolId}-${entry.studentId}-${date}`,
          schoolId,
          studentId: entry.studentId,
          className: entry.className,
          section: entry.section,
          date,
          status: entry.status,
          remarks: entry.remarks.trim(),
        }));

        return {
          ...prev,
          studentAttendance: [...upserted, ...retained],
        };
      });

      if (blockedCount > 0) {
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Saved assigned class attendance',
          description: `Saved ${authorizedEntries.length} assigned ${
            authorizedEntries.length === 1 ? 'student' : 'students'
          }; blocked ${blockedCount} unassigned ${
            blockedCount === 1 ? 'entry' : 'entries'
          }.`,
          variant: 'warning',
        });
      } else if (!options?.silentToast) {
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Student attendance saved',
          description: `Saved roll call for ${authorizedEntries.length} ${
            authorizedEntries.length === 1 ? 'student' : 'students'
          } on ${date}.`,
          variant: 'success',
        });
      }

      return {
        ok: true,
        savedCount: authorizedEntries.length,
        blockedCount,
      };
    },
    [state.activeRole, state.activeSchoolId, state.currentUser, state.staffMembers, state.students]
  );

  const applyLeaveRequest = useCallback((input: ApplyLeaveInput): LeaveRequest => {
    const created: LeaveRequest = {
      id: `lr-${Date.now()}`,
      schoolId: input.schoolId,
      applicantType: input.applicantType,
      applicantId: input.applicantId,
      applicantName: input.applicantName,
      applicantMeta: input.applicantMeta,
      leaveType: input.leaveType,
      fromDate: input.fromDate,
      toDate: input.toDate,
      daysCount: input.daysCount,
      reason: input.reason.trim(),
      status: 'Pending',
      payType: null,
      reviewNote: '',
      reviewedAt: null,
      reviewedBy: null,
    };

    setState((prev) => ({
      ...prev,
      leaveRequests: [created, ...prev.leaveRequests],
    }));

    setToast({
      id: `toast-${Date.now()}`,
      title: 'Leave request submitted',
      description: `${created.leaveType} leave for ${created.applicantName} (${created.daysCount} ${
        created.daysCount === 1 ? 'day' : 'days'
      }) is now pending approval.`,
      variant: 'success',
    });

    return created;
  }, []);

  const decideLeaveRequest = useCallback(
    (leaveId: string, decision: LeaveDecision, reviewNote = '') => {
      let outcome:
        | {
            req: LeaveRequest;
            quotaChanged: 'deducted' | 'restored' | 'none';
          }
        | null = null;
      let blockedReason: string | null = null;

      setState((prev) => {
        if (!isAdminRole(prev.activeRole) && !canAccessCampusModule(prev.currentUser, 'leaves')) {
          blockedReason = 'Only Super Admins, School Principals, and permitted Associate Admins can decide leave requests.';
          return prev;
        }

        const targetReq = prev.leaveRequests.find((r) => r.id === leaveId);
        if (!targetReq) return prev;

        // Enforce strict campus scoping
        if (targetReq.schoolId !== prev.activeSchoolId) {
          blockedReason = 'Cannot review a leave request belonging to another campus.';
          return prev;
        }

        const isStudentLeave = targetReq.applicantType === 'STUDENT';
        const nextStatus: LeaveRequestStatus =
          decision === 'REJECTED'
            ? 'Rejected'
            : isStudentLeave
            ? 'APPROVED'
            : 'Approved';
        const nextPayType: LeavePayType = isStudentLeave
          ? null
          : decision === 'PAID'
          ? 'PAID'
          : decision === 'UNPAID'
          ? 'UNPAID'
          : decision === 'APPROVED'
          ? 'PAID'
          : null;

        const reviewedAt = new Date().toISOString();
        const reviewerName =
          prev.currentUser?.name ?? ROLE_META[prev.activeRole].personaName;
        const cleanedNote = reviewNote.trim();

        const updatedRequests = prev.leaveRequests.map((r) =>
          r.id === leaveId
            ? {
                ...r,
                status: nextStatus,
                payType: nextPayType,
                reviewNote: cleanedNote,
                reviewedAt,
                reviewedBy: reviewerName,
              }
            : r
        );

        const wasPaidApproved =
          targetReq.applicantType === 'EMPLOYEE' &&
          targetReq.status === 'Approved' &&
          resolveLeavePayType(targetReq.status, targetReq.payType, targetReq.applicantType) ===
            'PAID';
        const willBePaidApproved =
          targetReq.applicantType === 'EMPLOYEE' &&
          (decision === 'PAID' || decision === 'APPROVED');

        let updatedStaff = prev.staffMembers;
        let quotaChanged: 'deducted' | 'restored' | 'none' = 'none';

        if (targetReq.applicantType === 'EMPLOYEE') {
          if (!wasPaidApproved && willBePaidApproved) {
            quotaChanged = 'deducted';
            updatedStaff = prev.staffMembers.map((stf) => {
              if (stf.id !== targetReq.applicantId) return stf;
              const bal = { ...stf.leaveBalance };
              if (targetReq.leaveType === 'Sick') {
                bal.sick = Math.max(0, bal.sick - targetReq.daysCount);
              } else if (targetReq.leaveType === 'Annual') {
                bal.annual = Math.max(0, bal.annual - targetReq.daysCount);
              } else {
                bal.casual = Math.max(0, bal.casual - targetReq.daysCount);
              }
              return { ...stf, leaveBalance: bal };
            });
          } else if (wasPaidApproved && !willBePaidApproved) {
            quotaChanged = 'restored';
            updatedStaff = prev.staffMembers.map((stf) => {
              if (stf.id !== targetReq.applicantId) return stf;
              const bal = { ...stf.leaveBalance };
              if (targetReq.leaveType === 'Sick') {
                bal.sick = bal.sick + targetReq.daysCount;
              } else if (targetReq.leaveType === 'Annual') {
                bal.annual = bal.annual + targetReq.daysCount;
              } else {
                bal.casual = bal.casual + targetReq.daysCount;
              }
              return { ...stf, leaveBalance: bal };
            });
          }
        }

        outcome = { req: targetReq, quotaChanged };

        return {
          ...prev,
          leaveRequests: updatedRequests,
          staffMembers: updatedStaff,
        };
      });

      if (blockedReason) {
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Action not permitted',
          description: blockedReason,
          variant: 'warning',
        });
        return;
      }

      if (outcome) {
        const { req, quotaChanged } = outcome as {
          req: LeaveRequest;
          quotaChanged: 'deducted' | 'restored' | 'none';
        };
        const quotaMsg =
          quotaChanged === 'deducted'
            ? ` Deducted ${req.daysCount}d from ${req.leaveType.toLowerCase()} leave balance.`
            : quotaChanged === 'restored'
            ? ` Restored ${req.daysCount}d back to ${req.leaveType.toLowerCase()} leave balance.`
            : '';

        if (decision === 'REJECTED') {
          setToast({
            id: `toast-${Date.now()}`,
            title: 'Leave request rejected',
            description: `${req.applicantName}'s ${req.leaveType} leave has been rejected.${quotaMsg}`,
            variant: 'warning',
          });
        } else if (req.applicantType === 'STUDENT' || decision === 'APPROVED') {
          setToast({
            id: `toast-${Date.now()}`,
            title: 'Student leave approved',
            description: `${req.applicantName}'s ${req.leaveType} leave (${req.daysCount}d) has been marked Approved.`,
            variant: 'success',
          });
        } else if (decision === 'PAID') {
          setToast({
            id: `toast-${Date.now()}`,
            title: 'Leave approved as Paid',
            description: `${req.applicantName}'s ${req.leaveType} leave (${req.daysCount}d) is marked Paid Approved.${quotaMsg}`,
            variant: 'success',
          });
        } else {
          setToast({
            id: `toast-${Date.now()}`,
            title: 'Leave approved as Unpaid',
            description: `${req.applicantName}'s ${req.leaveType} leave (${req.daysCount}d) is marked Unpaid Approved.${quotaMsg}`,
            variant: 'info',
          });
        }
      }
    },
    []
  );

  const approvePaidLeave = useCallback(
    (leaveId: string, reviewNote = '') => {
      decideLeaveRequest(leaveId, 'PAID', reviewNote);
    },
    [decideLeaveRequest]
  );

  const approveUnpaidLeave = useCallback(
    (leaveId: string, reviewNote = '') => {
      decideLeaveRequest(leaveId, 'UNPAID', reviewNote);
    },
    [decideLeaveRequest]
  );

  const approveStudentLeave = useCallback(
    (leaveId: string, reviewNote = '') => {
      decideLeaveRequest(leaveId, 'APPROVED', reviewNote);
    },
    [decideLeaveRequest]
  );

  const rejectLeaveRequest = useCallback(
    (leaveId: string, reviewNote = '') => {
      decideLeaveRequest(leaveId, 'REJECTED', reviewNote);
    },
    [decideLeaveRequest]
  );

  const reviewLeaveRequest = useCallback(
    (requestId: string, decision: 'Approved' | 'Rejected', reviewNote: string) => {
      decideLeaveRequest(
        requestId,
        decision === 'Approved' ? 'APPROVED' : 'REJECTED',
        reviewNote
      );
    },
    [decideLeaveRequest]
  );

  /* ---------------- PHASE 4 MUTATIONS ---------------- */

  const upsertExamMarks = useCallback(
    (
      schoolId: string,
      examName: ExamName,
      subject: string,
      totalMarks: number,
      entries: SaveExamMarkEntryInput[],
      status: 'Draft' | 'Published'
    ) => {
      const updatedAt = new Date().toISOString();
      setState((prev) => {
        const entryMap = new Map(entries.map((e) => [e.studentId, e]));
        const retained = prev.examMarks.filter(
          (rec) =>
            !(
              rec.schoolId === schoolId &&
              rec.examName === examName &&
              rec.subject === subject &&
              entryMap.has(rec.studentId)
            )
        );
        const upserted: ExamMarkRecord[] = entries.map((entry) => ({
          id: `mk-${schoolId}-${examName}-${subject}-${entry.studentId}`,
          schoolId,
          studentId: entry.studentId,
          studentName: entry.studentName,
          admissionNo: entry.admissionNo,
          className: entry.className,
          section: entry.section,
          examName,
          subject,
          obtainedMarks: entry.obtainedMarks,
          totalMarks,
          status,
          updatedAt,
        }));
        return {
          ...prev,
          examMarks: [...upserted, ...retained],
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: status === 'Published' ? 'Exam marks published' : 'Exam marks saved as draft',
        description:
          status === 'Published'
            ? `${subject} (${examName}) results for ${entries.length} students are now live in Student report cards.`
            : `${subject} (${examName}) draft saved for ${entries.length} students. Publish when ready for students.`,
        variant: status === 'Published' ? 'success' : 'info',
      });
    },
    []
  );

  const saveExamMarks = useCallback(
    (
      schoolId: string,
      examName: ExamName,
      subject: string,
      totalMarks: number,
      entries: SaveExamMarkEntryInput[]
    ) => {
      upsertExamMarks(schoolId, examName, subject, totalMarks, entries, 'Draft');
    },
    [upsertExamMarks]
  );

  const publishExamMarks = useCallback(
    (
      schoolId: string,
      examName: ExamName,
      subject: string,
      totalMarks: number,
      entries: SaveExamMarkEntryInput[]
    ) => {
      upsertExamMarks(schoolId, examName, subject, totalMarks, entries, 'Published');
    },
    [upsertExamMarks]
  );

  const createHomework = useCallback(
    (input: CreateHomeworkInput): CreateHomeworkResult => {
      if (
        !isAdminRole(state.activeRole) &&
        state.activeRole !== 'TEACHER' &&
        !canAccessCampusModule(state.currentUser, 'academics')
      ) {
        return {
          ok: false,
          error: 'Only Teachers, Admins, and permitted Associate Admins can publish homework.',
        };
      }

      if (input.schoolId !== state.activeSchoolId) {
        return {
          ok: false,
          error: 'Homework can only be published for the active campus.',
        };
      }

      const actorStaff = state.currentUser
        ? findStaffMemberForUser(state.currentUser, state.staffMembers, state.activeSchoolId)
        : state.activeRole === 'TEACHER'
        ? state.staffMembers.find(
            (s) => s.schoolId === state.activeSchoolId && s.roleTitle === 'Teacher'
          ) ??
          state.staffMembers.find((s) => s.schoolId === state.activeSchoolId) ??
          null
        : null;

      const campusMap = state.classSectionsBySchool[state.activeSchoolId];
      const campusClasses = campusMap ? Object.keys(campusMap) : undefined;
      const allowedClasses = resolveAssignableClassesForHomework({
        role: state.activeRole,
        schoolId: state.activeSchoolId,
        staffMember: actorStaff,
        staffMembers: state.staffMembers,
        currentUser: state.currentUser,
        campusClasses,
        allowCampusAssociate: canAccessCampusModule(state.currentUser, 'academics'),
      });

      if (state.activeRole === 'TEACHER' && allowedClasses.length === 0) {
        return {
          ok: false,
          error: TEACHER_NO_CLASSES_MESSAGE,
        };
      }

      const normalizedClass = normalizeClassLabel(input.className);
      if (!canAssignHomeworkToClass(state.activeRole, input.className, allowedClasses)) {
        return {
          ok: false,
          error:
            state.activeRole === 'TEACHER'
              ? 'You can only assign homework to your assigned class(es).'
              : 'Selected class is not available in the active campus.',
        };
      }

      const normalizedSection = normalizeSectionName(input.section) || input.section.trim();
      if (state.activeRole === 'TEACHER') {
        const assignedSections = resolveTeacherAssignedSections(
          state.activeRole,
          state.activeSchoolId,
          actorStaff
        );
        if (
          assignedSections.length > 0 &&
          !assignedSections.some((sec) => sec.toLowerCase() === normalizedSection.toLowerCase())
        ) {
          return {
            ok: false,
            error: 'You can only assign homework to your assigned section(s).',
          };
        }
      }

      const todayIso = getTodayIsoDate();
      if (input.dueDate !== todayIso) {
        return {
          ok: false,
          error: `Homework can only be published for today's date (${todayIso}). Past or future dates are not allowed.`,
        };
      }

      if (input.attachmentDataUrl) {
        if (!isValidPdfDataUrl(input.attachmentDataUrl)) {
          return {
            ok: false,
            error: 'Attached worksheet must be a valid PDF (.pdf) document.',
          };
        }
        if (
          typeof input.attachmentFileSize === 'number' &&
          input.attachmentFileSize > MAX_HOMEWORK_PDF_BYTES
        ) {
          return {
            ok: false,
            error: 'Attached PDF worksheet exceeds the 2 MB limit.',
          };
        }
      }

      const resolvedAttachmentFileName = input.attachmentFileName?.trim() || undefined;
      const resolvedAttachmentLabel =
        input.attachmentName?.trim() || resolvedAttachmentFileName || undefined;

      const created: HomeworkItem = {
        id: `hw-item-${Date.now()}`,
        schoolId: state.activeSchoolId,
        className: normalizedClass,
        section: normalizedSection,
        subject: input.subject,
        title: input.title.trim(),
        instructions: input.instructions.trim(),
        dueDate: todayIso,
        attachmentName: resolvedAttachmentLabel,
        attachmentFileName: resolvedAttachmentFileName,
        attachmentFileSize:
          typeof input.attachmentFileSize === 'number' ? input.attachmentFileSize : undefined,
        attachmentDataUrl: input.attachmentDataUrl || undefined,
        assignedBy: input.assignedBy.trim(),
        createdAt: new Date().toISOString(),
        completedStudentIds: [],
      };

      setState((prev) => ({
        ...prev,
        homeworkItems: [created, ...prev.homeworkItems],
      }));

      setToast({
        id: `toast-${Date.now()}`,
        title: 'Homework assigned for today',
        description: `"${created.title}" published to ${created.className} · ${created.section} (${created.subject})${
          created.attachmentFileName ? ` with ${created.attachmentFileName}` : ''
        }.`,
        variant: 'success',
      });

      return { ok: true, homework: created };
    },
    [
      state.activeRole,
      state.activeSchoolId,
      state.currentUser,
      state.staffMembers,
      state.classSectionsBySchool,
    ]
  );

  const toggleHomeworkComplete = useCallback((homeworkId: string, studentId: string) => {
    let isNowCompleted = false;
    let hwTitle = '';

    setState((prev) => ({
      ...prev,
      homeworkItems: prev.homeworkItems.map((item) => {
        if (item.id !== homeworkId) return item;
        hwTitle = item.title;
        const alreadyDone = item.completedStudentIds.includes(studentId);
        isNowCompleted = !alreadyDone;
        return {
          ...item,
          completedStudentIds: alreadyDone
            ? item.completedStudentIds.filter((id) => id !== studentId)
            : [...item.completedStudentIds, studentId],
        };
      }),
    }));

    if (hwTitle) {
      setToast({
        id: `toast-${Date.now()}`,
        title: isNowCompleted ? 'Homework marked completed' : 'Homework marked pending',
        description: `"${hwTitle}" status updated and saved.`,
        variant: isNowCompleted ? 'success' : 'info',
      });
    }
  }, []);

  const submitStudentHomeworkPdf = useCallback(
    (input: SubmitHomeworkPdfInput): SubmitHomeworkPdfResult => {
      if (!isValidPdfDataUrl(input.dataUrl)) {
        return { ok: false, error: 'Only valid PDF (.pdf) documents can be uploaded.' };
      }
      if (input.fileSize <= 0 || input.fileSize > MAX_HOMEWORK_PDF_BYTES) {
        return { ok: false, error: 'PDF file must be non-empty and under 2 MB.' };
      }

      const key = `${input.homeworkId}_${input.studentId}`;
      const submission: StudentHomeworkSubmission = {
        key,
        homeworkId: input.homeworkId,
        studentId: input.studentId,
        schoolId: input.schoolId,
        studentName: input.studentName.trim(),
        admissionNo: input.admissionNo.trim(),
        fileName: input.fileName.trim(),
        fileSize: input.fileSize,
        dataUrl: input.dataUrl,
        submittedAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        studentSubmissions: {
          ...prev.studentSubmissions,
          [key]: submission,
        },
        homeworkItems: prev.homeworkItems.map((hw) => {
          if (hw.id !== input.homeworkId) return hw;
          if (hw.completedStudentIds.includes(input.studentId)) return hw;
          return {
            ...hw,
            completedStudentIds: [...hw.completedStudentIds, input.studentId],
          };
        }),
      }));

      setToast({
        id: `toast-${Date.now()}`,
        title: 'Homework PDF uploaded',
        description: `${submission.fileName} saved and marked completed for your assignment.`,
        variant: 'success',
      });

      return { ok: true, submission };
    },
    [state.activeRole]
  );

  const removeStudentHomeworkPdf = useCallback((homeworkId: string, studentId: string) => {
    const key = `${homeworkId}_${studentId}`;
    let removedFile = '';

    setState((prev) => {
      const existing = prev.studentSubmissions[key];
      if (!existing) return prev;
      removedFile = existing.fileName;
      const nextSubmissions = { ...prev.studentSubmissions };
      delete nextSubmissions[key];
      return {
        ...prev,
        studentSubmissions: nextSubmissions,
      };
    });

    if (removedFile) {
      setToast({
        id: `toast-${Date.now()}`,
        title: 'Uploaded PDF removed',
        description: `${removedFile} was removed from your homework submission.`,
        variant: 'info',
      });
    }
  }, []);

  const addCalendarEvent = useCallback((input: CreateCalendarEventInput): CalendarEvent => {
    const created: CalendarEvent = {
      id: `cal-${Date.now()}`,
      schoolId: input.schoolId,
      title: input.title.trim(),
      category: input.category,
      startDate: input.startDate,
      endDate: input.endDate || input.startDate,
      description: input.description.trim(),
    };

    setState((prev) => ({
      ...prev,
      calendarEvents: [...prev.calendarEvents, created],
    }));

    setToast({
      id: `toast-${Date.now()}`,
      title: 'Calendar event added',
      description: `"${created.title}" (${created.category}) scheduled on the yearly calendar.`,
      variant: 'success',
    });

    return created;
  }, []);

  const deleteCalendarEvent = useCallback((eventId: string) => {
    let removedTitle = '';
    setState((prev) => {
      const target = prev.calendarEvents.find((e) => e.id === eventId);
      if (target) removedTitle = target.title;
      return {
        ...prev,
        calendarEvents: prev.calendarEvents.filter((e) => e.id !== eventId),
      };
    });

    if (removedTitle) {
      setToast({
        id: `toast-${Date.now()}`,
        title: 'Calendar event removed',
        description: `"${removedTitle}" was deleted from the campus calendar.`,
        variant: 'info',
      });
    }
  }, []);

  const createLessonPlan = useCallback(
    (input: CreateLessonPlanInput): CreateLessonPlanResult => {
      if (!canCreateLessonPlans(state.activeRole)) {
        return {
          ok: false,
          error: 'Only Teachers, Principals, and Super Admins can create lesson plans.',
        };
      }

      if (input.attachmentDataUrl) {
        if (!isValidPdfDataUrl(input.attachmentDataUrl)) {
          return {
            ok: false,
            error: 'Attached lesson plan document must be a valid PDF (.pdf) file.',
          };
        }
        if (
          typeof input.attachmentFileSize === 'number' &&
          input.attachmentFileSize > MAX_HOMEWORK_PDF_BYTES
        ) {
          return {
            ok: false,
            error: 'Attached lesson plan PDF exceeds the 2 MB limit.',
          };
        }
      }

      const resolvedFileName = input.attachmentFileName?.trim() || undefined;
      const actorStaff = state.currentUser
        ? findStaffMemberForUser(state.currentUser, state.staffMembers, state.activeSchoolId)
        : state.activeRole === 'TEACHER'
        ? state.staffMembers.find(
            (s) => s.schoolId === state.activeSchoolId && s.roleTitle === 'Teacher'
          ) ?? null
        : null;
      const nowIso = new Date().toISOString();
      const isManager = canManageLessonPlans(state.activeRole);

      const created: LessonPlan = {
        id: `lp-${Date.now()}`,
        schoolId: input.schoolId,
        teacherName: input.teacherName.trim(),
        teacherId: input.teacherId ?? actorStaff?.id ?? state.currentUser?.staffId,
        authorEmail: input.authorEmail ?? state.currentUser?.email ?? actorStaff?.email,
        createdBy: input.createdBy ?? state.currentUser?.id,
        className: normalizeClassLabel(input.className),
        section: normalizeSectionName(input.section) || input.section.trim(),
        subject: input.subject.trim(),
        weekLabel: input.weekLabel.trim(),
        targetDate: input.targetDate,
        topic: input.topic.trim(),
        objectives: input.objectives.trim(),
        teachingMethod: input.teachingMethod.trim(),
        resources: input.resources?.trim() || undefined,
        attachmentFileName: resolvedFileName,
        attachmentFileSize:
          typeof input.attachmentFileSize === 'number' ? input.attachmentFileSize : undefined,
        attachmentDataUrl: input.attachmentDataUrl || undefined,
        status: 'Planned',
        adminReviewed: isManager,
        adminNote: isManager ? 'Created and approved by Admin.' : undefined,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      setState((prev) => ({
        ...prev,
        lessonPlans: [created, ...prev.lessonPlans],
      }));

      setToast({
        id: `toast-${Date.now()}`,
        title: 'Lesson plan created',
        description: `"${created.topic}" added for ${created.className} · ${created.section} (${created.subject})${
          created.attachmentFileName ? ` with ${created.attachmentFileName}` : ''
        }.`,
        variant: 'success',
      });

      return { ok: true, lessonPlan: created };
    },
    [state.activeRole, state.activeSchoolId, state.currentUser, state.staffMembers]
  );

  const updateLessonPlan = useCallback(
    (planId: string, input: UpdateLessonPlanInput): UpdateLessonPlanResult => {
      if (!canCreateLessonPlans(state.activeRole)) {
        return {
          ok: false,
          error: 'Only Teachers, Principals, and Super Admins can edit lesson plans.',
        };
      }

      const existingPlan = state.lessonPlans.find((plan) => plan.id === planId);
      if (!existingPlan) {
        return {
          ok: false,
          error: 'Lesson plan not found.',
        };
      }

      const actorStaff = state.currentUser
        ? findStaffMemberForUser(state.currentUser, state.staffMembers, state.activeSchoolId)
        : state.activeRole === 'TEACHER'
        ? state.staffMembers.find(
            (s) => s.schoolId === state.activeSchoolId && s.roleTitle === 'Teacher'
          ) ??
          state.staffMembers.find((s) => s.schoolId === state.activeSchoolId) ??
          null
        : null;

      if (
        !canEditLessonPlan(existingPlan, {
          role: state.activeRole,
          activeSchoolId: state.activeSchoolId,
          currentUser: state.currentUser,
          currentStaffMember: actorStaff,
        })
      ) {
        return {
          ok: false,
          error: 'You do not have permission to edit this lesson plan.',
        };
      }

      const normalizedClass = normalizeClassLabel(input.className);
      const normalizedSection = normalizeSectionName(input.section) || input.section.trim();

      if (state.activeRole === 'TEACHER') {
        const assignedClasses = normalizeAssignedClasses(actorStaff?.assignedClasses);
        if (assignedClasses.length === 0) {
          return {
            ok: false,
            error: 'No classes are assigned to your profile yet.',
          };
        }
        if (!assignedClasses.includes(normalizedClass)) {
          return {
            ok: false,
            error: 'You can only update lesson plans within your assigned class(es).',
          };
        }
        const assignedSections = normalizeAssignedSections(actorStaff?.assignedSections);
        if (
          assignedSections.length > 0 &&
          !assignedSections.some((sec) => sec.toLowerCase() === normalizedSection.toLowerCase())
        ) {
          return {
            ok: false,
            error: 'You can only update lesson plans within your assigned section(s).',
          };
        }
      }

      if (input.weekLabel.trim().length < 2) {
        return { ok: false, error: 'Specify a week label (e.g., Week 15).' };
      }
      if (!input.targetDate) {
        return { ok: false, error: 'Select a target delivery date.' };
      }
      if (input.topic.trim().length < 3) {
        return { ok: false, error: 'Enter a lesson topic (at least 3 characters).' };
      }
      if (input.objectives.trim().length < 8) {
        return { ok: false, error: 'Describe the learning objectives (at least 8 characters).' };
      }
      if (input.teachingMethod.trim().length < 5) {
        return {
          ok: false,
          error: 'Enter the planned teaching method or classroom activity.',
        };
      }

      let nextAttachmentFileName = existingPlan.attachmentFileName;
      let nextAttachmentFileSize = existingPlan.attachmentFileSize;
      let nextAttachmentDataUrl = existingPlan.attachmentDataUrl;

      if (input.removeAttachment || input.attachmentDataUrl === null) {
        nextAttachmentFileName = undefined;
        nextAttachmentFileSize = undefined;
        nextAttachmentDataUrl = undefined;
      } else if (typeof input.attachmentDataUrl === 'string' && input.attachmentDataUrl.length > 0) {
        if (!isValidPdfDataUrl(input.attachmentDataUrl)) {
          return {
            ok: false,
            error: 'Attached lesson plan document must be a valid PDF (.pdf) file.',
          };
        }
        if (
          typeof input.attachmentFileSize === 'number' &&
          input.attachmentFileSize > MAX_HOMEWORK_PDF_BYTES
        ) {
          return {
            ok: false,
            error: 'Attached lesson plan PDF exceeds the 2 MB limit.',
          };
        }
        nextAttachmentFileName = input.attachmentFileName?.trim() || existingPlan.attachmentFileName;
        nextAttachmentFileSize =
          typeof input.attachmentFileSize === 'number'
            ? input.attachmentFileSize
            : existingPlan.attachmentFileSize;
        nextAttachmentDataUrl = input.attachmentDataUrl;
      }

      const nowIso = new Date().toISOString();
      const campusName =
        state.schools.find((s) => s.id === state.activeSchoolId)?.adminName ?? 'Campus Admin';
      const editorName =
        state.currentUser?.name ??
        actorStaff?.name ??
        (canManageLessonPlans(state.activeRole) ? campusName : ROLE_META[state.activeRole].personaName);

      const updatedPlan: LessonPlan = {
        ...existingPlan,
        className: normalizedClass,
        section: normalizedSection,
        subject: input.subject.trim() || existingPlan.subject,
        weekLabel: input.weekLabel.trim(),
        targetDate: input.targetDate,
        topic: input.topic.trim(),
        objectives: input.objectives.trim(),
        teachingMethod: input.teachingMethod.trim(),
        resources: input.resources?.trim() || undefined,
        status: input.status ?? existingPlan.status,
        attachmentFileName: nextAttachmentFileName,
        attachmentFileSize: nextAttachmentFileSize,
        attachmentDataUrl: nextAttachmentDataUrl,
        updatedAt: nowIso,
        lastEditedAt: nowIso,
        lastEditedBy: editorName,
      };

      setState((prev) => ({
        ...prev,
        lessonPlans: prev.lessonPlans.map((plan) =>
          plan.id === planId ? updatedPlan : plan
        ),
      }));

      setToast({
        id: `toast-${Date.now()}`,
        title: 'Lesson plan updated',
        description: `"${updatedPlan.topic}" saved for ${updatedPlan.className} · ${updatedPlan.section} (${updatedPlan.subject}).`,
        variant: 'success',
      });

      return { ok: true, lessonPlan: updatedPlan };
    },
    [state.activeRole, state.activeSchoolId, state.currentUser, state.lessonPlans, state.schools, state.staffMembers]
  );

  const updateLessonPlanStatus = useCallback(
    (planId: string, status: LessonPlanStatus) => {
      if (!canCreateLessonPlans(state.activeRole)) return;
      const targetPlan = state.lessonPlans.find((plan) => plan.id === planId);
      if (!targetPlan) return;

      const actorStaff = state.currentUser
        ? findStaffMemberForUser(state.currentUser, state.staffMembers, state.activeSchoolId)
        : state.activeRole === 'TEACHER'
        ? state.staffMembers.find(
            (s) => s.schoolId === state.activeSchoolId && s.roleTitle === 'Teacher'
          ) ??
          state.staffMembers.find((s) => s.schoolId === state.activeSchoolId) ??
          null
        : null;

      if (
        !canEditLessonPlan(targetPlan, {
          role: state.activeRole,
          activeSchoolId: state.activeSchoolId,
          currentUser: state.currentUser,
          currentStaffMember: actorStaff,
        })
      ) {
        return;
      }

      const nowIso = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        lessonPlans: prev.lessonPlans.map((plan) =>
          plan.id === planId ? { ...plan, status, updatedAt: nowIso, lastEditedAt: nowIso } : plan
        ),
      }));

      setToast({
        id: `toast-${Date.now()}`,
        title: `Lesson plan marked ${status}`,
        description: `"${targetPlan.topic}" progress updated.`,
        variant: 'info',
      });
    },
    [state.activeRole, state.activeSchoolId, state.currentUser, state.lessonPlans, state.staffMembers]
  );

  const reviewLessonPlan = useCallback(
    (planId: string, adminNote?: string) => {
      if (!canManageLessonPlans(state.activeRole)) return;
      const targetPlan = state.lessonPlans.find(
        (plan) => plan.id === planId && plan.schoolId === state.activeSchoolId
      );
      if (!targetPlan) return;

      setState((prev) => ({
        ...prev,
        lessonPlans: prev.lessonPlans.map((plan) => {
          if (plan.id !== planId) return plan;
          return {
            ...plan,
            adminReviewed: true,
            adminNote:
              adminNote?.trim() || plan.adminNote || 'Reviewed and approved by Campus Admin.',
          };
        }),
      }));

      setToast({
        id: `toast-${Date.now()}`,
        title: 'Lesson plan marked reviewed',
        description: `Feedback recorded for "${targetPlan.topic}".`,
        variant: 'success',
      });
    },
    [state.activeRole, state.activeSchoolId, state.lessonPlans]
  );

  /* ---------------- TRANSPORT & DRIVERS MUTATIONS ---------------- */

  const addDriver = useCallback(
    (input: AddDriverInput): DriverRecord => {
      const transportType = normalizeDriverTransportType(input.transportType, input.vanType);
      const vanType = toLegacyVanType(transportType);
      const allowSalary =
        canViewFinancials(state.activeRole) ||
        canAccessCampusModule(state.currentUser, 'payroll');
      const monthlySalary =
        transportType === 'OUTSOURCED'
          ? 0
          : allowSalary
          ? Math.max(0, Math.round(Number(input.monthlySalary) || 0))
          : 0;

      const newDriver: DriverRecord = {
        id: `drv-${Date.now()}`,
        schoolId: input.schoolId,
        driverName: input.driverName.trim(),
        contactNo: input.contactNo.trim(),
        transportType,
        vanType,
        vanName: input.vanName.trim(),
        vehicleNumber: input.vehicleNumber.trim().toUpperCase(),
        routeArea: input.routeArea?.trim() || undefined,
        monthlySalary,
        assignedStudentsCount:
          typeof input.assignedStudentsCount === 'number' &&
          Number.isFinite(input.assignedStudentsCount)
            ? Math.max(0, Math.round(input.assignedStudentsCount))
            : undefined,
        status: input.status ?? 'ACTIVE',
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        drivers: [newDriver, ...prev.drivers],
      }));

      const vanLabel = transportType === 'SCHOOL_VAN' ? 'School Van' : 'Outsourced (Parent-Managed)';
      setToast({
        id: `toast-${Date.now()}`,
        title: `Driver ${newDriver.driverName} added`,
        description: `${vanLabel} · ${newDriver.vanName} (${newDriver.vehicleNumber}) saved to campus transport roster.`,
        variant: 'success',
      });

      return newDriver;
    },
    [state.activeRole]
  );

  const updateDriver = useCallback(
    (driverId: string, updates: UpdateDriverInput) => {
      let updatedName = '';
      let updatedPlate = '';
      const allowSalary =
        canViewFinancials(state.activeRole) ||
        canAccessCampusModule(state.currentUser, 'payroll');

      setState((prev) => ({
        ...prev,
        drivers: prev.drivers.map((drv) => {
          if (drv.id !== driverId) return drv;
          const nextTransportType =
            updates.transportType !== undefined || updates.vanType !== undefined
              ? normalizeDriverTransportType(updates.transportType, updates.vanType)
              : drv.transportType;
          const nextVanType = toLegacyVanType(nextTransportType);
          const nextMonthlySalary =
            nextTransportType === 'OUTSOURCED'
              ? 0
              : allowSalary && updates.monthlySalary !== undefined
              ? Math.max(0, Math.round(Number(updates.monthlySalary) || 0))
              : drv.monthlySalary ?? 0;

          const next: DriverRecord = {
            ...drv,
            driverName:
              updates.driverName !== undefined ? updates.driverName.trim() : drv.driverName,
            contactNo: updates.contactNo !== undefined ? updates.contactNo.trim() : drv.contactNo,
            transportType: nextTransportType,
            vanType: nextVanType,
            vanName: updates.vanName !== undefined ? updates.vanName.trim() : drv.vanName,
            vehicleNumber:
              updates.vehicleNumber !== undefined
                ? updates.vehicleNumber.trim().toUpperCase()
                : drv.vehicleNumber,
            routeArea:
              updates.routeArea !== undefined
                ? updates.routeArea.trim() || undefined
                : drv.routeArea,
            monthlySalary: nextMonthlySalary,
            assignedStudentsCount:
              updates.assignedStudentsCount !== undefined
                ? Math.max(0, Math.round(updates.assignedStudentsCount))
                : drv.assignedStudentsCount,
            status: updates.status ?? drv.status,
          };
          updatedName = next.driverName;
          updatedPlate = next.vehicleNumber;
          return next;
        }),
      }));

      if (updatedName) {
        setToast({
          id: `toast-${Date.now()}`,
          title: `Driver ${updatedName} updated`,
          description: `Vehicle ${updatedPlate} details saved to local workspace.`,
          variant: 'success',
        });
      }
    },
    [state.activeRole]
  );

  const deleteDriver = useCallback((driverId: string) => {
    let removedName = '';
    let removedPlate = '';

    setState((prev) => {
      const target = prev.drivers.find((d) => d.id === driverId);
      if (target) {
        removedName = target.driverName;
        removedPlate = target.vehicleNumber;
      }
      return {
        ...prev,
        drivers: prev.drivers.filter((d) => d.id !== driverId),
        driverPayslips: prev.driverPayslips.filter((p) => p.driverId !== driverId),
        students: prev.students.map((stu) =>
          stu.assignedDriverId === driverId ? { ...stu, assignedDriverId: null } : stu
        ),
      };
    });

    if (removedName) {
      setToast({
        id: `toast-${Date.now()}`,
        title: `Driver ${removedName} removed`,
        description: `Vehicle ${removedPlate} was removed from campus transport directory.`,
        variant: 'info',
      });
    }
  }, []);

  const assignStudentToDriver = useCallback(
    (studentId: string, driverId: string | null): { ok: boolean; error?: string } => {
      if (!isAdminRole(state.activeRole) && !canAccessCampusModule(state.currentUser, 'transport')) {
        return {
          ok: false,
          error: 'Only Campus Administration or permitted Associate Admins can assign or remove student transport.',
        };
      }

      const targetStudent = state.students.find((s) => s.id === studentId);
      if (!targetStudent) {
        return { ok: false, error: 'Student record not found.' };
      }

      const targetDriver =
        driverId && driverId.trim()
          ? state.drivers.find(
              (d) => d.id === driverId.trim() && d.schoolId === targetStudent.schoolId
            )
          : null;

      if (driverId && driverId.trim() && !targetDriver) {
        return { ok: false, error: 'Selected driver/van was not found in this campus.' };
      }

      const nextDriverId = targetDriver ? targetDriver.id : null;

      setState((prev) => ({
        ...prev,
        students: prev.students.map((s) =>
          s.id === studentId ? { ...s, assignedDriverId: nextDriverId } : s
        ),
      }));

      setToast({
        id: `toast-${Date.now()}`,
        title: nextDriverId
          ? `Assigned ${targetStudent.name} to ${targetDriver?.vehicleNumber}`
          : `Removed transport assignment for ${targetStudent.name}`,
        description: nextDriverId
          ? `${targetDriver?.driverName} (${targetDriver?.vanName}) updated for ${targetStudent.className} · ${targetStudent.section}.`
          : 'Student marked as Self Pick-up / No School Transport.',
        variant: 'success',
      });

      return { ok: true };
    },
    [state.activeRole, state.students, state.drivers]
  );

  /* ---------------- CAMPUS-SCOPED SUBJECTS & COURSES MUTATIONS ---------------- */

  const addCustomSubject = useCallback(
    (subjectName: string): AddCustomSubjectResult => {
      if (state.activeRole === 'STUDENT_PARENT') {
        return {
          ok: false,
          error: 'Only Admins and Teachers can add subjects.',
        };
      }

      const cleaned = subjectName.trim().replace(/\s+/g, ' ');
      if (cleaned.length < 2) {
        return { ok: false, error: 'Enter a subject or course name (at least 2 characters).' };
      }
      if (cleaned.length > 60) {
        return { ok: false, error: 'Subject name must be 60 characters or fewer.' };
      }

      const school =
        state.schools.find((s) => s.id === state.activeSchoolId) ?? state.schools[0];
      const schoolId = school.id;
      const existingCustom = state.customSubjectsBySchool[schoolId] ?? [];
      const lower = cleaned.toLowerCase();

      const existingDefault = DEFAULT_SUBJECTS.find((s) => s.toLowerCase() === lower);
      if (existingDefault) {
        return {
          ok: false,
          error: `"${existingDefault}" is already included in the core subjects list.`,
        };
      }

      const existingAdded = existingCustom.find((s) => s.toLowerCase() === lower);
      if (existingAdded) {
        return {
          ok: false,
          error: `"${existingAdded}" has already been added for ${school.name}.`,
        };
      }

      setState((prev) => {
        const currentList = prev.customSubjectsBySchool[schoolId] ?? [];
        if (currentList.some((s) => s.toLowerCase() === lower)) {
          return prev;
        }
        return {
          ...prev,
          customSubjectsBySchool: {
            ...prev.customSubjectsBySchool,
            [schoolId]: [...currentList, cleaned],
          },
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `Subject "${cleaned}" added`,
        description: `Saved for ${school.name} and immediately selectable across all modules.`,
        variant: 'success',
      });

      return { ok: true, subject: cleaned };
    },
    [state.activeRole, state.activeSchoolId, state.customSubjectsBySchool, state.schools]
  );

  const removeCustomSubject = useCallback(
    (subjectName: string): boolean => {
      if (!isAdminRole(state.activeRole) && !canAccessCampusModule(state.currentUser, 'academics')) {
        return false;
      }

      const targetLower = subjectName.trim().toLowerCase();
      if (DEFAULT_SUBJECTS.some((s) => s.toLowerCase() === targetLower)) {
        return false;
      }

      const school =
        state.schools.find((s) => s.id === state.activeSchoolId) ?? state.schools[0];
      const schoolId = school.id;
      const currentList = state.customSubjectsBySchool[schoolId] ?? [];
      const match = currentList.find((s) => s.toLowerCase() === targetLower);
      if (!match) return false;

      setState((prev) => {
        const list = prev.customSubjectsBySchool[schoolId] ?? [];
        const filtered = list.filter((s) => s.toLowerCase() !== targetLower);
        const nextMap = { ...prev.customSubjectsBySchool };
        if (filtered.length > 0) {
          nextMap[schoolId] = filtered;
        } else {
          delete nextMap[schoolId];
        }
        return {
          ...prev,
          customSubjectsBySchool: nextMap,
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `Custom subject "${match}" removed`,
        description: `Removed from ${school.name} custom courses list.`,
        variant: 'info',
      });

      return true;
    },
    [state.activeRole, state.activeSchoolId, state.customSubjectsBySchool, state.schools]
  );

  /* ---------------- CAMPUS-SCOPED DYNAMIC CLASS SECTIONS MUTATIONS ---------------- */

  const addClassSection = useCallback(
    (className: string, sectionName: string): AddClassSectionResult => {
      if (!canManageSections(state.activeRole) && !canAccessCampusModule(state.currentUser, 'classes')) {
        return {
          ok: false,
          error: 'Only Principals and permitted Associate Admins can add new class sections.',
        };
      }

      const normalizedName = normalizeSectionName(sectionName);
      if (!normalizedName) {
        return { ok: false, error: 'Enter a section name (e.g., D or Section Blue).' };
      }
      if (normalizedName.length > 40) {
        return { ok: false, error: 'Section name must be 40 characters or fewer.' };
      }

      const school =
        state.schools.find((s) => s.id === state.activeSchoolId) ?? state.schools[0];
      const schoolId = school.id;
      const targetClass = normalizeClassLabel(className);
      const currentSchoolMap =
        state.classSectionsBySchool[schoolId] ?? buildSeededCampusSectionsMap();
      const existingList = currentSchoolMap[targetClass] ?? [...DEFAULT_CLASS_SECTIONS];

      const duplicate = existingList.find(
        (sec) => sec.toLowerCase() === normalizedName.toLowerCase()
      );
      if (duplicate) {
        return {
          ok: false,
          error: `"${duplicate}" already exists in ${targetClass} for ${school.name}.`,
        };
      }

      setState((prev) => {
        const prevSchoolMap =
          prev.classSectionsBySchool[schoolId] ?? buildSeededCampusSectionsMap();
        const prevList = prevSchoolMap[targetClass] ?? [...DEFAULT_CLASS_SECTIONS];
        if (prevList.some((sec) => sec.toLowerCase() === normalizedName.toLowerCase())) {
          return prev;
        }
        return {
          ...prev,
          classSectionsBySchool: {
            ...prev.classSectionsBySchool,
            [schoolId]: {
              ...prevSchoolMap,
              [targetClass]: sortSectionLabels([...prevList, normalizedName]),
            },
          },
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `${normalizedName} added to ${targetClass}`,
        description: `Saved for ${school.name} and immediately selectable across all modules.`,
        variant: 'success',
      });

      return { ok: true, normalizedName };
    },
    [state.activeRole, state.activeSchoolId, state.classSectionsBySchool, state.schools]
  );

  const addSectionToClasses = useCallback(
    (classNames: string[], sectionName: string): AddClassSectionResult => {
      if (!canManageSections(state.activeRole) && !canAccessCampusModule(state.currentUser, 'classes')) {
        return {
          ok: false,
          error: 'Only Principals and permitted Associate Admins can add new class sections.',
        };
      }

      const normalizedName = normalizeSectionName(sectionName);
      if (!normalizedName) {
        return { ok: false, error: 'Enter a section name (e.g., D or Section Blue).' };
      }
      if (normalizedName.length > 40) {
        return { ok: false, error: 'Section name must be 40 characters or fewer.' };
      }

      const targets =
        classNames.length > 0
          ? Array.from(new Set(classNames.map((c) => normalizeClassLabel(c))))
          : [...ALL_CLASS_OPTIONS];

      const school =
        state.schools.find((s) => s.id === state.activeSchoolId) ?? state.schools[0];
      const schoolId = school.id;
      const currentSchoolMap =
        state.classSectionsBySchool[schoolId] ?? buildSeededCampusSectionsMap();

      const classesToAdd = targets.filter((cls) => {
        const list = currentSchoolMap[cls] ?? [...DEFAULT_CLASS_SECTIONS];
        return !list.some((sec) => sec.toLowerCase() === normalizedName.toLowerCase());
      });

      if (classesToAdd.length === 0) {
        return {
          ok: false,
          error:
            targets.length === 1
              ? `"${normalizedName}" already exists in ${targets[0]}.`
              : `"${normalizedName}" already exists in all selected classes.`,
        };
      }

      setState((prev) => {
        const prevSchoolMap =
          prev.classSectionsBySchool[schoolId] ?? buildSeededCampusSectionsMap();
        const updatedSchoolMap: ClassSectionsMap = { ...prevSchoolMap };
        for (const cls of classesToAdd) {
          const prevList = updatedSchoolMap[cls] ?? [...DEFAULT_CLASS_SECTIONS];
          updatedSchoolMap[cls] = sortSectionLabels([...prevList, normalizedName]);
        }
        return {
          ...prev,
          classSectionsBySchool: {
            ...prev.classSectionsBySchool,
            [schoolId]: updatedSchoolMap,
          },
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `${normalizedName} added`,
        description:
          classesToAdd.length === 1
            ? `Added to ${classesToAdd[0]} in ${school.name}.`
            : `Added to ${classesToAdd.length} classes in ${school.name}.`,
        variant: 'success',
      });

      return { ok: true, normalizedName };
    },
    [state.activeRole, state.activeSchoolId, state.classSectionsBySchool, state.schools]
  );

  const removeClassSection = useCallback(
    (className: string, sectionName: string): RemoveClassSectionResult => {
      if (!canManageSections(state.activeRole) && !canAccessCampusModule(state.currentUser, 'classes')) {
        return {
          ok: false,
          error: 'Only Principals and permitted Associate Admins can manage class sections.',
        };
      }

      const school =
        state.schools.find((s) => s.id === state.activeSchoolId) ?? state.schools[0];
      const schoolId = school.id;
      const targetClass = normalizeClassLabel(className);
      const targetNormalized = normalizeSectionName(sectionName);
      const targetLower = targetNormalized.toLowerCase();

      const currentSchoolMap =
        state.classSectionsBySchool[schoolId] ?? buildSeededCampusSectionsMap();
      const existingList = currentSchoolMap[targetClass] ?? [...DEFAULT_CLASS_SECTIONS];
      const matched = existingList.find((sec) => sec.toLowerCase() === targetLower);
      if (!matched) {
        return { ok: false, error: 'Section not found in this class.' };
      }

      if (existingList.length <= 1) {
        return {
          ok: false,
          error: `${targetClass} must keep at least one active section.`,
        };
      }

      const enrolledCount = state.students.filter(
        (stu) =>
          stu.schoolId === schoolId &&
          normalizeClassLabel(stu.className) === targetClass &&
          normalizeSectionName(stu.section).toLowerCase() === targetLower
      ).length;

      if (enrolledCount > 0) {
        return {
          ok: false,
          error: `Cannot remove "${matched}" while ${enrolledCount} student${
            enrolledCount === 1 ? ' is' : 's are'
          } enrolled in ${targetClass} · ${matched}.`,
        };
      }

      const assignedTeacher = state.staffMembers.find(
        (stf) =>
          stf.schoolId === schoolId &&
          stf.roleTitle === 'Teacher' &&
          normalizeAssignedClasses(stf.assignedClasses).includes(targetClass) &&
          normalizeAssignedSections(stf.assignedSections).some(
            (sec) => sec.toLowerCase() === targetLower
          )
      );

      if (assignedTeacher) {
        return {
          ok: false,
          error: `Cannot remove "${matched}" while assigned to ${assignedTeacher.name} for ${targetClass}.`,
        };
      }

      setState((prev) => {
        const prevSchoolMap =
          prev.classSectionsBySchool[schoolId] ?? buildSeededCampusSectionsMap();
        const prevList = prevSchoolMap[targetClass] ?? [...DEFAULT_CLASS_SECTIONS];
        const filtered = prevList.filter((sec) => sec.toLowerCase() !== targetLower);
        if (filtered.length === 0) return prev;
        return {
          ...prev,
          classSectionsBySchool: {
            ...prev.classSectionsBySchool,
            [schoolId]: {
              ...prevSchoolMap,
              [targetClass]: filtered,
            },
          },
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `${matched} removed from ${targetClass}`,
        description: `Removed unused section from ${school.name}.`,
        variant: 'info',
      });

      return { ok: true };
    },
    [
      state.activeRole,
      state.activeSchoolId,
      state.classSectionsBySchool,
      state.schools,
      state.students,
      state.staffMembers,
    ]
  );

  /* ---------------- CAMPUS-SCOPED DYNAMIC HR STAFF ROLES MUTATIONS ---------------- */

  const addStaffRole = useCallback(
    (roleName: string): AddStaffRoleResult => {
      if (!canManageStaffRoles(state.activeRole) && !canAccessCampusModule(state.currentUser, 'hr')) {
        return {
          ok: false,
          error: 'Only Principals and permitted Associate Admins can add new HR staff roles.',
        };
      }

      const normalized = normalizeStaffRoleName(roleName);
      if (!normalized) {
        return {
          ok: false,
          error: 'Enter a role name (e.g., Office Boy, Clerk, Watchman, Guard).',
        };
      }
      if (normalized.length > 40) {
        return { ok: false, error: 'Role name must be 40 characters or fewer.' };
      }
      if (normalized.toLowerCase() === 'all' || normalized.toLowerCase() === 'all roles') {
        return { ok: false, error: 'Please enter a specific staff role title.' };
      }

      const school =
        state.schools.find((s) => s.id === state.activeSchoolId) ?? state.schools[0];
      const schoolId = school.id;

      const existingRoles = sortStaffRoleLabels([
        ...PROTECTED_SYSTEM_STAFF_ROLES,
        ...(state.staffRolesBySchool[schoolId] ?? DEFAULT_STAFF_ROLES),
        ...state.staffMembers
          .filter((stf) => stf.schoolId === schoolId)
          .map((stf) => stf.roleTitle),
      ]);

      const duplicate = existingRoles.find(
        (role) => role.toLowerCase() === normalized.toLowerCase()
      );
      if (duplicate) {
        return {
          ok: false,
          error: `"${duplicate}" already exists in ${school.name}.`,
        };
      }

      setState((prev) => {
        const prevRoles = prev.staffRolesBySchool[schoolId] ?? [...DEFAULT_STAFF_ROLES];
        if (prevRoles.some((r) => r.toLowerCase() === normalized.toLowerCase())) {
          return prev;
        }
        return {
          ...prev,
          staffRolesBySchool: {
            ...prev.staffRolesBySchool,
            [schoolId]: sortStaffRoleLabels([
              ...PROTECTED_SYSTEM_STAFF_ROLES,
              ...prevRoles,
              normalized,
            ]),
          },
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `Role "${normalized}" added`,
        description: `Saved for ${school.name} and immediately selectable across HR, Staff, and Payroll.`,
        variant: 'success',
      });

      return { ok: true, roleName: normalized };
    },
    [state.activeRole, state.activeSchoolId, state.schools, state.staffMembers, state.staffRolesBySchool]
  );

  const removeStaffRole = useCallback(
    (roleName: string): RemoveStaffRoleResult => {
      if (!canManageStaffRoles(state.activeRole) && !canAccessCampusModule(state.currentUser, 'hr')) {
        return {
          ok: false,
          error: 'Only Principals and permitted Associate Admins can manage HR staff roles.',
        };
      }

      const school =
        state.schools.find((s) => s.id === state.activeSchoolId) ?? state.schools[0];
      const schoolId = school.id;
      const normalizedTarget = normalizeStaffRoleName(roleName);
      const targetLower = normalizedTarget.toLowerCase();

      const existingList = sortStaffRoleLabels([
        ...PROTECTED_SYSTEM_STAFF_ROLES,
        ...(state.staffRolesBySchool[schoolId] ?? DEFAULT_STAFF_ROLES),
      ]);

      const matched = existingList.find((role) => role.toLowerCase() === targetLower);
      if (!matched) {
        return { ok: false, error: 'Role not found in this campus.' };
      }

      if (isProtectedStaffRole(matched)) {
        return {
          ok: false,
          error: `"${matched}" is a protected core role and cannot be removed.`,
        };
      }

      if (existingList.length <= 1) {
        return {
          ok: false,
          error: 'Each campus must keep at least one active HR role.',
        };
      }

      const assignedCount = state.staffMembers.filter(
        (stf) =>
          stf.schoolId === schoolId &&
          normalizeStaffRoleName(stf.roleTitle).toLowerCase() === targetLower
      ).length;

      if (assignedCount > 0) {
        return {
          ok: false,
          error: `Cannot remove "${matched}" while assigned to ${assignedCount} existing staff member${
            assignedCount === 1 ? '' : 's'
          } in ${school.name}.`,
        };
      }

      setState((prev) => {
        const prevList = prev.staffRolesBySchool[schoolId] ?? [...DEFAULT_STAFF_ROLES];
        const filtered = prevList.filter((role) => role.toLowerCase() !== targetLower);
        if (filtered.length === 0) return prev;
        return {
          ...prev,
          staffRolesBySchool: {
            ...prev.staffRolesBySchool,
            [schoolId]: filtered,
          },
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: `Role "${matched}" removed`,
        description: `Removed unused role from ${school.name}.`,
        variant: 'info',
      });

      return { ok: true };
    },
    [state.activeRole, state.activeSchoolId, state.schools, state.staffMembers, state.staffRolesBySchool]
  );

  const createFeeSlip = useCallback(
    (input: CreateFeeSlipInput): FeeSlip | null => {
      // Strict RBAC guard: Only SUPER_ADMIN, SCHOOL_ADMIN, or delegated Fee Vouchers Associate Admin can generate fee slips
      if (
        !canViewFinancials(state.activeRole) &&
        !hasAssociatePermission(state.currentUser, 'fee_slips') &&
        !canAccessCampusModule(state.currentUser, 'fees')
      ) {
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Action restricted to Principal / Super Admin',
          description: 'Only Super Admins, Principals, and authorized Fee Vouchers associates can generate fee vouchers.',
          variant: 'warning',
        });
        return null;
      }

      // Strict multi-tenant campus scoping
      if (input.schoolId && input.schoolId !== state.activeSchoolId) {
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Campus mismatch blocked',
          description: 'Fee vouchers can only be generated for your active campus.',
          variant: 'warning',
        });
        return null;
      }

      const targetSchool =
        state.schools.find((s) => s.id === state.activeSchoolId) ?? state.schools[0];

      const tuitionFee = Math.max(0, Math.round(Number(input.tuitionFee) || 0));
      const transportFee = Math.max(0, Math.round(Number(input.transportFee) || 0));
      const otherCharges = Math.max(0, Math.round(Number(input.otherCharges) || 0));
      const extraCharges = normalizeExtraCharges(input.extraCharges);
      const rawDiscount = Math.max(0, Math.round(Number(input.discount) || 0));
      const campusLatePolicy =
        state.lateFeePolicyBySchool[targetSchool.id] ?? createDefaultLateFeePolicy();
      const billingMonthLabel = input.billingMonth.trim();
      const defaultMonthDates = getBillingMonthDefaultDates(
        billingMonthLabel,
        campusLatePolicy.graceDay
      );
      const resolvedIssueDate = input.issueDate?.trim() || defaultMonthDates.issueDate;
      const resolvedDueDate = input.dueDate?.trim() || defaultMonthDates.dueDate;
      const scheduledLateFee =
        input.lateFeeAfterDueDate !== undefined
          ? Math.max(0, Math.round(Number(input.lateFeeAfterDueDate) || 0))
          : input.isLateFeeManualOverride && input.lateFeeAmount !== undefined
          ? Math.max(0, Math.round(Number(input.lateFeeAmount) || 0))
          : campusLatePolicy.defaultLateFeeAmount;
      // Do NOT pre-add late fee into the base payable total unless explicitly charged (> 0)
      const chargedLateFee =
        input.lateFeeAmount !== undefined
          ? Math.max(0, Math.round(Number(input.lateFeeAmount) || 0))
          : 0;

      const baseTotals = calculateFeeSlipTotals({
        tuitionFee,
        transportFee,
        otherCharges,
        extraCharges,
        lateFeeAmount: chargedLateFee,
        discount: rawDiscount,
        paidAmount: input.paidAmount ?? 0,
      });

      const resolved = resolveFeeSlipPaymentState(
        baseTotals.netPayable,
        input.paidAmount ?? 0,
        input.status
      );

      const slipNumber = suggestNextFeeSlipNumber(state.feeSlips);
      const newSlip: FeeSlip = {
        id: `slip-${Date.now()}`,
        slipNumber,
        schoolId: targetSchool.id,
        campusName: input.campusName?.trim() || targetSchool.name,
        studentId: input.studentId || undefined,
        studentName: input.studentName.trim(),
        rollNumber: input.rollNumber?.trim() || undefined,
        className: normalizeClassLabel(input.className),
        section: input.section?.trim() || undefined,
        billingMonth: billingMonthLabel,
        issueDate: resolvedIssueDate,
        dueDate: resolvedDueDate,
        tuitionFee,
        transportFee,
        otherCharges,
        extraCharges: extraCharges.length > 0 ? extraCharges : undefined,
        lateFeeAmount: chargedLateFee,
        lateFeeAfterDueDate: scheduledLateFee,
        isLateFeeManualOverride: input.isLateFeeManualOverride ? true : undefined,
        discount: baseTotals.discountAmount,
        paidAmount: resolved.paidAmount,
        status: resolved.status,
        paymentMethod: input.paymentMethod ?? 'Cash',
        remarks: input.remarks?.trim() || undefined,
      };

      setState((prev) => ({
        ...prev,
        feeSlips: [newSlip, ...prev.feeSlips],
      }));

      setToast({
        id: `toast-${Date.now()}`,
        title: `Fee voucher ${newSlip.slipNumber} generated`,
        description: `${newSlip.studentName} · ${newSlip.billingMonth} · Net Payable ${formatPKR(
          baseTotals.netPayable
        )} (${newSlip.status}).`,
        variant: 'success',
      });

      return newSlip;
    },
    [state.activeRole, state.schools, state.activeSchoolId, state.feeSlips, state.lateFeePolicyBySchool]
  );

  const updateFeeSlipStatus = useCallback(
    (slipId: string, updates: UpdateFeeSlipStatusInput) => {
      // Strict RBAC guard: Only SUPER_ADMIN & SCHOOL_ADMIN (Principal) can modify fee slip payment statuses
      if (
        !canViewFinancials(state.activeRole) &&
        !hasAssociatePermission(state.currentUser, 'fee_slips') &&
        !canAccessCampusModule(state.currentUser, 'fees')
      ) {
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Action restricted to Principal / Super Admin',
          description: 'Only Super Admins, Principals, and authorized Fee Vouchers associates can update fee vouchers.',
          variant: 'warning',
        });
        return;
      }

      let updatedSlip: FeeSlip | null = null;
      let netPayable = 0;

      setState((prev) => {
        if (
          !canViewFinancials(prev.activeRole) &&
          !hasAssociatePermission(prev.currentUser, 'fee_slips') &&
          !canAccessCampusModule(prev.currentUser, 'fees')
        ) return prev;
        const target = prev.feeSlips.find((s) => s.id === slipId);
        if (!target || target.schoolId !== prev.activeSchoolId) return prev;

        const nextExtraCharges =
          updates.extraCharges !== undefined
            ? normalizeExtraCharges(updates.extraCharges)
            : normalizeExtraCharges(target.extraCharges);

        const nextLateFee =
          updates.lateFeeAmount !== undefined
            ? Math.max(0, Math.round(Number(updates.lateFeeAmount) || 0))
            : Math.max(0, Math.round(Number(target.lateFeeAmount) || 0));
        const nextLateFeeManual =
          updates.isLateFeeManualOverride !== undefined
            ? updates.isLateFeeManualOverride
            : updates.lateFeeAmount !== undefined
            ? true
            : target.isLateFeeManualOverride;

        const totals = calculateFeeSlipTotals({
          tuitionFee: target.tuitionFee,
          transportFee: target.transportFee,
          otherCharges: target.otherCharges,
          extraCharges: nextExtraCharges,
          lateFeeAmount: nextLateFee,
          discount: target.discount,
          paidAmount:
            updates.paidAmount !== undefined ? updates.paidAmount : target.paidAmount,
        });
        netPayable = totals.netPayable;
        const resolved = resolveFeeSlipPaymentState(
          totals.netPayable,
          updates.paidAmount !== undefined ? updates.paidAmount : target.paidAmount,
          updates.status
        );

        const nextLateFeeAfterDue =
          updates.lateFeeAfterDueDate !== undefined
            ? Math.max(0, Math.round(Number(updates.lateFeeAfterDueDate) || 0))
            : target.lateFeeAfterDueDate;

        const nextSlip: FeeSlip = {
          ...target,
          extraCharges: nextExtraCharges.length > 0 ? nextExtraCharges : undefined,
          lateFeeAmount: nextLateFee,
          lateFeeAfterDueDate: nextLateFeeAfterDue,
          isLateFeeManualOverride: nextLateFeeManual ? true : undefined,
          discount: totals.discountAmount,
          status: resolved.status,
          paidAmount: resolved.paidAmount,
          paymentMethod: updates.paymentMethod ?? target.paymentMethod,
          remarks: updates.remarks !== undefined ? updates.remarks.trim() || undefined : target.remarks,
        };
        updatedSlip = nextSlip;

        return {
          ...prev,
          feeSlips: prev.feeSlips.map((s) => (s.id === slipId ? nextSlip : s)),
        };
      });

      if (updatedSlip) {
        const slip = updatedSlip as FeeSlip;
        const balance = Math.max(0, netPayable - slip.paidAmount);
        const methodLabel = slip.paymentMethod ?? 'Cash';
        setToast({
          id: `toast-${Date.now()}`,
          title: `Updated ${slip.slipNumber} to ${slip.status}`,
          description:
            slip.status === 'PAID'
              ? `${slip.studentName} settled ${formatPKR(slip.paidAmount)} in full via ${methodLabel}.`
              : slip.status === 'PARTIAL'
              ? `Paid ${formatPKR(slip.paidAmount)} via ${methodLabel} · Remaining balance ${formatPKR(balance)}.`
              : `${slip.studentName} marked Unpaid (${methodLabel}) · Balance due ${formatPKR(netPayable)}.`,
          variant: slip.status === 'PAID' ? 'success' : 'info',
        });
      }
    },
    [state.activeRole]
  );

  const updateFeeSlipExtraCharges = useCallback(
    (slipId: string, extraCharges: FeeChargeItem[]) => {
      if (
        !canViewFinancials(state.activeRole) &&
        !hasAssociatePermission(state.currentUser, 'fee_slips') &&
        !canAccessCampusModule(state.currentUser, 'fees')
      ) {
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Action restricted to Principal / Super Admin',
          description: 'Only Super Admins, Principals, and authorized Fee Vouchers associates can edit fee voucher charges.',
          variant: 'warning',
        });
        return;
      }

      const cleaned = normalizeExtraCharges(extraCharges);
      let updatedSlip: FeeSlip | null = null;
      let nextNet = 0;

      setState((prev) => {
        if (
          !canViewFinancials(prev.activeRole) &&
          !hasAssociatePermission(prev.currentUser, 'fee_slips') &&
          !canAccessCampusModule(prev.currentUser, 'fees')
        ) return prev;
        const target = prev.feeSlips.find((s) => s.id === slipId);
        if (!target || target.schoolId !== prev.activeSchoolId) return prev;

        const totals = calculateFeeSlipTotals({
          tuitionFee: target.tuitionFee,
          transportFee: target.transportFee,
          otherCharges: target.otherCharges,
          extraCharges: cleaned,
          lateFeeAmount: target.lateFeeAmount,
          discount: target.discount,
          paidAmount: target.paidAmount,
        });
        nextNet = totals.netPayable;
        const resolved = resolveFeeSlipPaymentState(
          totals.netPayable,
          target.paidAmount,
          target.status === 'PAID' && target.paidAmount < totals.netPayable
            ? 'PARTIAL'
            : undefined
        );
        const nextSlip: FeeSlip = {
          ...target,
          extraCharges: cleaned.length > 0 ? cleaned : undefined,
          discount: totals.discountAmount,
          paidAmount: resolved.paidAmount,
          status: resolved.status,
        };
        updatedSlip = nextSlip;
        return {
          ...prev,
          feeSlips: prev.feeSlips.map((s) => (s.id === slipId ? nextSlip : s)),
        };
      });

      if (updatedSlip) {
        const slip = updatedSlip as FeeSlip;
        setToast({
          id: `toast-${Date.now()}`,
          title: `Updated charges on ${slip.slipNumber}`,
          description: `${slip.studentName} · New Net Payable ${formatPKR(nextNet)} (${slip.status}).`,
          variant: 'success',
        });
      }
    },
    [state.activeRole]
  );

  const updateFeeSlipLateFee = useCallback(
    (slipId: string, lateFeeAmount: number, isManualOverride = true) => {
      if (
        !canViewFinancials(state.activeRole) &&
        !hasAssociatePermission(state.currentUser, 'fee_slips') &&
        !canAccessCampusModule(state.currentUser, 'fees')
      ) {
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Action restricted to Principal / Super Admin',
          description: 'Only Super Admins, Principals, and authorized Fee Vouchers associates can edit voucher late fees.',
          variant: 'warning',
        });
        return;
      }

      const safeAmount = Math.max(0, Math.round(Number(lateFeeAmount) || 0));
      let updatedSlip: FeeSlip | null = null;
      let nextNet = 0;

      setState((prev) => {
        if (
          !canViewFinancials(prev.activeRole) &&
          !hasAssociatePermission(prev.currentUser, 'fee_slips') &&
          !canAccessCampusModule(prev.currentUser, 'fees')
        ) return prev;
        const target = prev.feeSlips.find((s) => s.id === slipId);
        if (!target || target.schoolId !== prev.activeSchoolId) return prev;

        const totals = calculateFeeSlipTotals({
          tuitionFee: target.tuitionFee,
          transportFee: target.transportFee,
          otherCharges: target.otherCharges,
          extraCharges: target.extraCharges,
          lateFeeAmount: safeAmount,
          discount: target.discount,
          paidAmount: target.paidAmount,
        });
        nextNet = totals.netPayable;
        const resolved = resolveFeeSlipPaymentState(
          totals.netPayable,
          target.paidAmount,
          target.status === 'PAID' && target.paidAmount < totals.netPayable
            ? 'PARTIAL'
            : undefined
        );
        const nextSlip: FeeSlip = {
          ...target,
          lateFeeAmount: safeAmount,
          isLateFeeManualOverride: isManualOverride ? true : undefined,
          discount: totals.discountAmount,
          paidAmount: resolved.paidAmount,
          status: resolved.status,
        };
        updatedSlip = nextSlip;
        return {
          ...prev,
          feeSlips: prev.feeSlips.map((s) => (s.id === slipId ? nextSlip : s)),
        };
      });

      if (updatedSlip) {
        const slip = updatedSlip as FeeSlip;
        setToast({
          id: `toast-${Date.now()}`,
          title:
            safeAmount === 0
              ? `Late fee waived on ${slip.slipNumber}`
              : `Late fee updated on ${slip.slipNumber}`,
          description: `${slip.studentName} · Late Fee: ${formatPKR(safeAmount)} · Net Payable ${formatPKR(
            nextNet
          )}.`,
          variant: 'success',
        });
      }
    },
    [state.activeRole]
  );

  const bulkCreateFeeVouchers = useCallback(
    (input: BulkCreateFeeVouchersInput): BulkCreateFeeVouchersResult => {
      if (
        !canViewFinancials(state.activeRole) &&
        !hasAssociatePermission(state.currentUser, 'fee_slips') &&
        !canAccessCampusModule(state.currentUser, 'fees')
      ) {
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Action restricted to Principal / Super Admin',
          description: 'Only Super Admins, Principals, and authorized Fee Vouchers associates can bulk generate fee vouchers.',
          variant: 'warning',
        });
        return {
          ok: false,
          error: 'Permission denied.',
          createdCount: 0,
          skippedCount: 0,
          vouchers: [],
        };
      }

      const targetSchool =
        state.schools.find((s) => s.id === state.activeSchoolId) ?? state.schools[0];
      const canonicalClass = normalizeClassLabel(input.className);
      const sectionKey = input.section.trim().toLowerCase();
      const parsedMonth = parseBillingMonthParts(input.billingMonth);
      const billingMonth = parsedMonth?.canonicalLabel ?? input.billingMonth.trim();

      if (!billingMonth) {
        return {
          ok: false,
          error: 'Please select a billing month and year.',
          createdCount: 0,
          skippedCount: 0,
          totalActiveStudents: 0,
          existingUnpaidCount: 0,
          paidThisMonthCount: 0,
          skippedPaidCount: 0,
          vouchers: [],
        };
      }

      const includePaidForMonth = input.includePaidForMonth === true;
      const preview = buildBulkClassVoucherPreview({
        schoolId: targetSchool.id,
        className: canonicalClass,
        section: input.section,
        billingMonth,
        students: state.students,
        feeSlips: state.feeSlips,
        extraCharges: input.extraCharges,
        lateFeeAmount: input.lateFeeAmount,
        includePaidForMonth,
      });

      if (preview.totalActiveStudents === 0) {
        return {
          ok: false,
          error: `No active enrolled students found in ${canonicalClass}${
            sectionKey === 'all' ? ' (all sections)' : ` · ${input.section}`
          }.`,
          createdCount: 0,
          skippedCount: 0,
          totalActiveStudents: 0,
          existingUnpaidCount: 0,
          paidThisMonthCount: 0,
          skippedPaidCount: 0,
          vouchers: [],
        };
      }

      const cleanedExtras = normalizeExtraCharges(input.extraCharges);
      const slipYear = parsedMonth?.year ?? new Date().getFullYear();
      let nextSeq = getMaxFeeSlipSequence(state.feeSlips) + 1;
      const createdVouchers: FeeSlip[] = [];
      const nowStamp = Date.now();
      const campusPolicy =
        state.lateFeePolicyBySchool[targetSchool.id] ?? createDefaultLateFeePolicy();
      const defaultMonthDates = getBillingMonthDefaultDates(billingMonth, campusPolicy.graceDay);
      const resolvedIssueDate = input.issueDate?.trim() || defaultMonthDates.issueDate;
      const resolvedDueDate = input.dueDate?.trim() || defaultMonthDates.dueDate;
      // Dynamic scheduled late fee shown under "After Due Date" — NEVER pre-added into base payable total!
      const scheduledLateFee =
        input.lateFeeAfterDueDate !== undefined
          ? Math.max(0, Math.round(Number(input.lateFeeAfterDueDate) || 0))
          : input.isLateFeeManualOverride && input.lateFeeAmount !== undefined
          ? Math.max(0, Math.round(Number(input.lateFeeAmount) || 0))
          : campusPolicy.defaultLateFeeAmount;
      const shouldSyncScheduledLateFee =
        input.lateFeeAfterDueDate !== undefined || Boolean(input.isLateFeeManualOverride);

      // Strictly idempotent: create fresh UNPAID vouchers ONLY for active students with NO voucher in this exact month/year
      for (let i = 0; i < preview.newToPrepareStudents.length; i += 1) {
        const stu = preview.newToPrepareStudents[i];
        const tuitionFee =
          stu.monthlyFee > 0 ? Math.round(stu.monthlyFee) : getDefaultStudentMonthlyFee(stu.className);
        const slipNumber = `SLIP-${slipYear}-${nextSeq}`;
        nextSeq += 1;

        const newSlip: FeeSlip = {
          id: `slip-${nowStamp}-${i}`,
          slipNumber,
          schoolId: targetSchool.id,
          campusName: targetSchool.name,
          studentId: stu.id,
          studentName: stu.name,
          rollNumber: stu.admissionNo || undefined,
          className: canonicalClass,
          section: stu.section || 'Section A',
          billingMonth,
          issueDate: resolvedIssueDate,
          dueDate: resolvedDueDate,
          tuitionFee,
          transportFee: 0,
          otherCharges: 0,
          extraCharges:
            cleanedExtras.length > 0
              ? cleanedExtras.map((c, idx) => ({ ...c, id: `chg-${nowStamp}-${i}-${idx}` }))
              : undefined,
          lateFeeAmount: 0, // Never pre-add late fee into the base payable total on a fresh voucher
          lateFeeAfterDueDate: scheduledLateFee,
          isLateFeeManualOverride: input.isLateFeeManualOverride ? true : undefined,
          discount: 0,
          paidAmount: 0,
          status: 'UNPAID',
          paymentMethod: input.paymentMethod ?? 'Bank Transfer',
          remarks: input.remarks?.trim() || undefined,
        };

        createdVouchers.push(newSlip);
      }

      // Sync exact selected Issue Date, Due Date, (if customized) Late Fee schedule, AND merged month-specific
      // extraCharges onto existing UNPAID/PARTIAL vouchers for this exact billing month so printed/PDF sheets
      // always include newly checked heads (e.g., Exam Fee, Picnic Fee, custom charges) without double-counting.
      // PAID vouchers and other months are never altered.
      const syncedExistingMap = new Map<string, FeeSlip>();
      const syncedExistingForBatch = preview.toPrintExistingVouchers.map((existing) => {
        if (existing.status === 'PAID') return existing;
        const needsDateSync =
          existing.issueDate !== resolvedIssueDate || existing.dueDate !== resolvedDueDate;
        const needsLateFeeSync =
          shouldSyncScheduledLateFee &&
          (existing.lateFeeAfterDueDate !== scheduledLateFee ||
            Boolean(existing.isLateFeeManualOverride) !== Boolean(input.isLateFeeManualOverride));
        const { merged: mergedExtras, changed: extrasChanged } = mergeVoucherExtraCharges(
          existing.extraCharges,
          cleanedExtras,
          `chg-${nowStamp}-${existing.id}`
        );
        if (!needsDateSync && !needsLateFeeSync && !extrasChanged) return existing;

        const nextExtras = mergedExtras.length > 0 ? mergedExtras : undefined;
        const nextTotals = calculateFeeSlipTotals({
          ...existing,
          extraCharges: nextExtras,
        });
        const resolvedPayment = resolveFeeSlipPaymentState(
          nextTotals.netPayable,
          existing.paidAmount,
          existing.status === 'PARTIAL' ? 'PARTIAL' : undefined
        );

        const updated: FeeSlip = {
          ...existing,
          issueDate: resolvedIssueDate,
          dueDate: resolvedDueDate,
          extraCharges: nextExtras,
          discount: nextTotals.discountAmount,
          paidAmount: resolvedPayment.paidAmount,
          status: resolvedPayment.status,
          ...(shouldSyncScheduledLateFee
            ? {
                lateFeeAfterDueDate: scheduledLateFee,
                isLateFeeManualOverride: input.isLateFeeManualOverride ? true : undefined,
              }
            : {}),
        };
        syncedExistingMap.set(updated.id, updated);
        return updated;
      });

      if (createdVouchers.length > 0 || syncedExistingMap.size > 0) {
        setState((prev) => ({
          ...prev,
          feeSlips: [
            ...createdVouchers,
            ...prev.feeSlips.map((s) => syncedExistingMap.get(s.id) ?? s),
          ],
        }));
      }

      // Final print queue contains strictly THIS month/year:
      // Existing unpaid/partial (date-synced) + newly prepared unpaid (+ paid ONLY if toggle is explicitly enabled)
      const batchVouchers = [...syncedExistingForBatch, ...createdVouchers].sort((a, b) =>
        a.studentName.localeCompare(b.studentName)
      );

      setToast({
        id: `toast-${Date.now()}`,
        title:
          createdVouchers.length > 0
            ? `Prepared ${createdVouchers.length} new voucher${
                createdVouchers.length === 1 ? '' : 's'
              } for ${billingMonth}`
            : batchVouchers.length > 0
            ? `Ready to print ${batchVouchers.length} voucher${
                batchVouchers.length === 1 ? '' : 's'
              } for ${billingMonth}`
            : `All students already paid for ${billingMonth}`,
        description: `${canonicalClass}${
          sectionKey === 'all' ? ' · All Sections' : ` · ${input.section}`
        } · ${batchVouchers.length} to print${
          preview.skippedPaidCount > 0
            ? ` | ${preview.skippedPaidCount} already paid this month (skipped)`
            : ''
        }.`,
        variant: batchVouchers.length > 0 ? 'success' : 'info',
      });

      return {
        ok: true,
        createdCount: createdVouchers.length,
        skippedCount: preview.existingUnpaidCount + preview.skippedPaidCount,
        totalActiveStudents: preview.totalActiveStudents,
        existingUnpaidCount: preview.existingUnpaidCount,
        paidThisMonthCount: preview.paidThisMonthCount,
        skippedPaidCount: preview.skippedPaidCount,
        vouchers: batchVouchers,
      };
    },
    [state.activeRole, state.schools, state.activeSchoolId, state.students, state.feeSlips, state.lateFeePolicyBySchool]
  );

  const updateBankAccountSettings = useCallback(
    (settings: BankAccountSettings): boolean => {
      if (
        !canViewFinancials(state.activeRole) &&
        !hasAssociatePermission(state.currentUser, 'fee_slips') &&
        !canAccessCampusModule(state.currentUser, 'fees')
      ) {
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Action restricted to Principal / Super Admin',
          description: 'Only Super Admins, Principals, and authorized Fee Vouchers associates can update bank IBAN settings.',
          variant: 'warning',
        });
        return false;
      }

      const targetSchool =
        state.schools.find((s) => s.id === state.activeSchoolId) ?? state.schools[0];
      const normalized = normalizeBankAccountSettings(settings, targetSchool.name);

      setState((prev) => ({
        ...prev,
        bankAccountsBySchool: {
          ...prev.bankAccountsBySchool,
          [targetSchool.id]: normalized,
        },
      }));

      const modeLabel =
        normalized.activeMode === 'BOTH'
          ? 'Primary + Backup IBANs'
          : normalized.activeMode === 'SECONDARY'
          ? `Backup (${normalized.secondary.bankName || 'Secondary'})`
          : `Primary (${normalized.primary.bankName || 'Primary'})`;

      setToast({
        id: `toast-${Date.now()}`,
        title: 'Bank & IBAN settings saved',
        description: `Active voucher payout mode: ${modeLabel} for ${targetSchool.name}.`,
        variant: 'success',
      });

      return true;
    },
    [state.activeRole, state.schools, state.activeSchoolId]
  );

  const setActiveBankIbanMode = useCallback(
    (mode: BankAccountActiveMode): boolean => {
      if (
        !canViewFinancials(state.activeRole) &&
        !hasAssociatePermission(state.currentUser, 'fee_slips') &&
        !canAccessCampusModule(state.currentUser, 'fees')
      ) return false;
      const targetSchool =
        state.schools.find((s) => s.id === state.activeSchoolId) ?? state.schools[0];
      const current =
        state.bankAccountsBySchool[targetSchool.id] ??
        createDefaultBankAccountSettings(targetSchool.name);
      const next: BankAccountSettings = {
        ...current,
        activeMode: mode,
      };
      setState((prev) => ({
        ...prev,
        bankAccountsBySchool: {
          ...prev.bankAccountsBySchool,
          [targetSchool.id]: next,
        },
      }));
      setToast({
        id: `toast-${Date.now()}`,
        title:
          mode === 'PRIMARY'
            ? 'Switched to Primary IBAN'
            : mode === 'SECONDARY'
            ? 'Switched to Secondary / Backup IBAN'
            : 'Showing Both Primary & Backup IBANs',
        description: `All 3-copy fee vouchers for ${targetSchool.name} now reflect this change immediately.`,
        variant: 'info',
      });
      return true;
    },
    [state.activeRole, state.schools, state.activeSchoolId, state.bankAccountsBySchool]
  );

  const updateLateFeePolicy = useCallback(
    (policy: LateFeePolicy): boolean => {
      if (
        !canViewFinancials(state.activeRole) &&
        !hasAssociatePermission(state.currentUser, 'fee_slips') &&
        !canAccessCampusModule(state.currentUser, 'fees')
      ) {
        setToast({
          id: `toast-${Date.now()}`,
          title: 'Action restricted to Principal / Super Admin',
          description: 'Only Super Admins, Principals, and authorized Fee Vouchers associates can update the late fee policy.',
          variant: 'warning',
        });
        return false;
      }

      const targetSchool =
        state.schools.find((s) => s.id === state.activeSchoolId) ?? state.schools[0];
      const normalized = normalizeLateFeePolicy(policy);

      setState((prev) => ({
        ...prev,
        lateFeePolicyBySchool: {
          ...prev.lateFeePolicyBySchool,
          [targetSchool.id]: normalized,
        },
      }));

      setToast({
        id: `toast-${Date.now()}`,
        title: 'Late fee policy saved',
        description: `Grace: 1st–${normalized.graceDay}th · After day ${normalized.graceDay}: ${
          normalized.autoApplyAfterGrace
            ? `Auto-apply ${formatPKR(normalized.defaultLateFeeAmount)}`
            : 'Auto-apply disabled'
        }.`,
        variant: 'success',
      });
      return true;
    },
    [state.activeRole, state.schools, state.activeSchoolId]
  );

  const upsertDriverPayslip = useCallback(
    (
      input: UpsertDriverPayslipInput
    ): { ok: boolean; error?: string; record?: DriverPayslipRecord } => {
      if (
        !canViewFinancials(state.activeRole) &&
        !hasAssociatePermission(state.currentUser, 'payroll') &&
        !canAccessCampusModule(state.currentUser, 'payroll')
      ) {
        return {
          ok: false,
          error: 'Driver payslips are restricted to Principal, Super Admin, and Payroll associates.',
        };
      }

      const targetDriver = state.drivers.find(
        (d) => d.id === input.driverId && d.schoolId === state.activeSchoolId
      );
      if (!targetDriver) {
        return { ok: false, error: 'Driver record was not found in this campus.' };
      }

      if (!isEligibleForDriverPayslip(targetDriver)) {
        return {
          ok: false,
          error: 'Outsourced (Parent-Managed) drivers have zero school salary and do not receive payslips.',
        };
      }

      const payMonth = (input.payMonth || DEFAULT_PAYROLL_MONTH).trim();
      const monthKey = payMonth.toLowerCase().replace(/\s+/g, '-');
      const existing = state.driverPayslips.find(
        (p) =>
          p.schoolId === state.activeSchoolId &&
          p.driverId === targetDriver.id &&
          p.payMonth.toLowerCase() === payMonth.toLowerCase()
      );

      const baseSalary = Math.max(0, Math.round(Number(targetDriver.monthlySalary) || 0));
      const medicalAllowance =
        input.medicalAllowance !== undefined
          ? Math.max(0, Math.round(Number(input.medicalAllowance) || 0))
          : existing?.medicalAllowance ?? 0;
      const bonus =
        input.bonus !== undefined
          ? Math.max(0, Math.round(Number(input.bonus) || 0))
          : existing?.bonus ?? 0;
      const pfDeduction =
        input.pfDeduction !== undefined
          ? Math.max(0, Math.round(Number(input.pfDeduction) || 0))
          : existing?.pfDeduction ?? 0;
      const deductions =
        input.deductions !== undefined
          ? Math.max(0, Math.round(Number(input.deductions) || 0))
          : existing?.deductions ?? 0;

      const canonicalMonthKey = payMonthToKey(payMonth);
      const overrideKey = buildLeaveDeductionKey(
        state.activeSchoolId,
        canonicalMonthKey,
        targetDriver.id
      );
      const appliedLeaveDeduction =
        input.unpaidLeaveDeduction !== undefined
          ? Math.max(0, Math.round(Number(input.unpaidLeaveDeduction) || 0))
          : state.leaveDeductionOverrides[overrideKey] ?? 0;

      // Compute suggested reference amount separately; apply ONLY the explicit override (default 0)
      const leaveCalc = calculateEmployeeUnpaidLeaveDeduction({
        employeeId: targetDriver.id,
        employeeName: targetDriver.driverName,
        schoolId: state.activeSchoolId,
        baseSalary,
        medicalAllowance,
        bonus,
        pfDeduction,
        otherDeductions: deductions,
        appliedLeaveDeduction,
        leaveRequests: state.leaveRequests,
        payMonth,
      });

      const status: PayslipPaymentStatus = input.status ?? existing?.status ?? 'PENDING';
      const nowIso = new Date().toISOString();

      const nextRecord: DriverPayslipRecord = {
        id: existing?.id ?? `dpay-${state.activeSchoolId}-${targetDriver.id}-${monthKey}`,
        schoolId: state.activeSchoolId,
        driverId: targetDriver.id,
        payMonth,
        baseSalary,
        medicalAllowance,
        bonus,
        pfDeduction,
        deductions,
        unpaidLeaveDays: leaveCalc.unpaidLeaveDays,
        unpaidLeaveDeduction: appliedLeaveDeduction,
        unpaidLeaveNote: leaveCalc.unpaidLeaveNote || undefined,
        perDayRate: leaveCalc.perDayRate,
        daysInMonth: leaveCalc.daysInMonth,
        netSalary: leaveCalc.netPayableSalary,
        status,
        paidAt:
          status === 'PAID'
            ? existing?.status === 'PAID' && existing.paidAt
              ? existing.paidAt
              : getTodayIsoDate()
            : undefined,
        remarks:
          input.remarks !== undefined
            ? input.remarks.trim() || undefined
            : existing?.remarks,
        updatedAt: nowIso,
      };

      setState((prev) => {
        if (
          !canViewFinancials(prev.activeRole) &&
          !hasAssociatePermission(prev.currentUser, 'payroll') &&
          !canAccessCampusModule(prev.currentUser, 'payroll')
        ) return prev;
        const found = prev.driverPayslips.some((p) => p.id === nextRecord.id);
        const nextOverrides =
          input.unpaidLeaveDeduction !== undefined
            ? {
                ...prev.leaveDeductionOverrides,
                [overrideKey]: appliedLeaveDeduction,
              }
            : prev.leaveDeductionOverrides;
        return {
          ...prev,
          leaveDeductionOverrides: nextOverrides,
          driverPayslips: found
            ? prev.driverPayslips.map((p) => (p.id === nextRecord.id ? nextRecord : p))
            : [nextRecord, ...prev.driverPayslips],
        };
      });

      if (!input.silentToast) {
        const unpaidSuffix =
          appliedLeaveDeduction > 0
            ? ` (incl. -${formatPKR(appliedLeaveDeduction)} leave deduction)`
            : '';
        setToast({
          id: `toast-${Date.now()}`,
          title:
            status === 'PAID'
              ? `Driver payslip marked Paid (${targetDriver.driverName})`
              : `Saved driver payslip (${targetDriver.driverName})`,
          description: `${payMonth} · ${targetDriver.vehicleNumber} · Net Payable ${formatPKR(
            leaveCalc.netPayableSalary
          )}${unpaidSuffix}.`,
          variant: 'success',
        });
      }

      return { ok: true, record: nextRecord };
    },
    [
      state.activeRole,
      state.activeSchoolId,
      state.drivers,
      state.driverPayslips,
      state.leaveRequests,
      state.leaveDeductionOverrides,
    ]
  );

  const upsertStaffPayslip = useCallback(
    (
      input: UpsertStaffPayslipInput
    ): { ok: boolean; error?: string; record?: StaffPayslipRecord } => {
      if (
        !canViewFinancials(state.activeRole) &&
        !hasAssociatePermission(state.currentUser, 'payroll') &&
        !canAccessCampusModule(state.currentUser, 'payroll')
      ) {
        return {
          ok: false,
          error: 'Payroll records are restricted to Principal, Super Admin, and Payroll associates.',
        };
      }

      const targetStaff = state.staffMembers.find(
        (s) => s.id === input.staffId && s.schoolId === state.activeSchoolId
      );
      if (!targetStaff) {
        return { ok: false, error: 'Employee record was not found in this campus.' };
      }

      const payMonth = (input.payMonth || DEFAULT_PAYROLL_MONTH).trim();
      const monthKey = payMonth.toLowerCase().replace(/\s+/g, '-');
      const existing = state.staffPayslips.find(
        (p) =>
          p.schoolId === state.activeSchoolId &&
          p.staffId === targetStaff.id &&
          p.payMonth.toLowerCase() === payMonth.toLowerCase()
      );

      const baseSalary = Math.max(0, Math.round(Number(targetStaff.monthlySalary) || 0));
      const medicalAllowance =
        input.medicalAllowance !== undefined
          ? Math.max(0, Math.round(Number(input.medicalAllowance) || 0))
          : existing?.medicalAllowance ?? 0;
      const bonus =
        input.bonus !== undefined
          ? Math.max(0, Math.round(Number(input.bonus) || 0))
          : existing?.bonus ?? 0;
      const pfDeduction =
        input.pfDeduction !== undefined
          ? Math.max(0, Math.round(Number(input.pfDeduction) || 0))
          : existing?.pfDeduction ?? 0;
      const deductions =
        input.deductions !== undefined
          ? Math.max(0, Math.round(Number(input.deductions) || 0))
          : existing?.deductions ?? 0;

      const canonicalMonthKey = payMonthToKey(payMonth);
      const overrideKey = buildLeaveDeductionKey(
        state.activeSchoolId,
        canonicalMonthKey,
        targetStaff.id
      );
      const appliedLeaveDeduction =
        input.unpaidLeaveDeduction !== undefined
          ? Math.max(0, Math.round(Number(input.unpaidLeaveDeduction) || 0))
          : state.leaveDeductionOverrides[overrideKey] ?? 0;

      // Compute suggested reference amount separately; apply ONLY the explicit override (default 0)
      const leaveCalc = calculateEmployeeUnpaidLeaveDeduction({
        employeeId: targetStaff.id,
        employeeName: targetStaff.name,
        schoolId: state.activeSchoolId,
        baseSalary,
        medicalAllowance,
        bonus,
        pfDeduction,
        otherDeductions: deductions,
        appliedLeaveDeduction,
        leaveRequests: state.leaveRequests,
        payMonth,
      });

      const status: PayslipPaymentStatus = input.status ?? existing?.status ?? 'PENDING';
      const nowIso = new Date().toISOString();

      const nextRecord: StaffPayslipRecord = {
        id: existing?.id ?? `spay-${state.activeSchoolId}-${targetStaff.id}-${monthKey}`,
        schoolId: state.activeSchoolId,
        staffId: targetStaff.id,
        payMonth,
        baseSalary,
        medicalAllowance,
        bonus,
        pfDeduction,
        deductions,
        unpaidLeaveDays: leaveCalc.unpaidLeaveDays,
        unpaidLeaveDeduction: appliedLeaveDeduction,
        unpaidLeaveNote: leaveCalc.unpaidLeaveNote || undefined,
        perDayRate: leaveCalc.perDayRate,
        daysInMonth: leaveCalc.daysInMonth,
        netSalary: leaveCalc.netPayableSalary,
        status,
        paidAt:
          status === 'PAID'
            ? existing?.status === 'PAID' && existing.paidAt
              ? existing.paidAt
              : getTodayIsoDate()
            : undefined,
        remarks:
          input.remarks !== undefined
            ? input.remarks.trim() || undefined
            : existing?.remarks,
        updatedAt: nowIso,
      };

      setState((prev) => {
        if (
          !canViewFinancials(prev.activeRole) &&
          !hasAssociatePermission(prev.currentUser, 'payroll') &&
          !canAccessCampusModule(prev.currentUser, 'payroll')
        ) return prev;
        const found = prev.staffPayslips.some((p) => p.id === nextRecord.id);
        const nextOverrides =
          input.unpaidLeaveDeduction !== undefined
            ? {
                ...prev.leaveDeductionOverrides,
                [overrideKey]: appliedLeaveDeduction,
              }
            : prev.leaveDeductionOverrides;
        return {
          ...prev,
          leaveDeductionOverrides: nextOverrides,
          staffPayslips: found
            ? prev.staffPayslips.map((p) => (p.id === nextRecord.id ? nextRecord : p))
            : [nextRecord, ...prev.staffPayslips],
        };
      });

      if (!input.silentToast) {
        const unpaidSuffix =
          appliedLeaveDeduction > 0
            ? ` (incl. -${formatPKR(appliedLeaveDeduction)} leave deduction)`
            : '';
        setToast({
          id: `toast-${Date.now()}`,
          title:
            status === 'PAID'
              ? `Payroll marked Paid (${targetStaff.name})`
              : `Saved payroll adjustments (${targetStaff.name})`,
          description: `${payMonth} · ${targetStaff.roleTitle} · Net Payable ${formatPKR(
            leaveCalc.netPayableSalary
          )}${unpaidSuffix}.`,
          variant: 'success',
        });
      }

      return { ok: true, record: nextRecord };
    },
    [
      state.activeRole,
      state.activeSchoolId,
      state.staffMembers,
      state.staffPayslips,
      state.leaveRequests,
      state.leaveDeductionOverrides,
    ]
  );

  const getEmployeeLeaveDeduction = useCallback(
    (staffId: string, monthKey: string): number => {
      if (
        !canViewFinancials(state.activeRole) &&
        !hasAssociatePermission(state.currentUser, 'payroll') &&
        !canAccessCampusModule(state.currentUser, 'payroll')
      ) return 0;
      const key = buildLeaveDeductionKey(state.activeSchoolId, monthKey, staffId);
      const val = state.leaveDeductionOverrides[key];
      return typeof val === 'number' && Number.isFinite(val) && val >= 0
        ? Math.round(val)
        : 0;
    },
    [state.activeRole, state.activeSchoolId, state.leaveDeductionOverrides]
  );

  const setEmployeeLeaveDeduction = useCallback(
    (input: {
      staffId: string;
      monthKey: string;
      amount: number;
      label?: string;
      silentToast?: boolean;
    }): { ok: boolean; error?: string; amount?: number } => {
      if (
        !canViewFinancials(state.activeRole) &&
        !hasAssociatePermission(state.currentUser, 'payroll') &&
        !canAccessCampusModule(state.currentUser, 'payroll')
      ) {
        return {
          ok: false,
          error: 'Leave deductions can only be updated by Principal, Super Admin, or Payroll associates.',
        };
      }

      const safeAmount = Math.max(0, Math.round(Number(input.amount) || 0));
      const key = buildLeaveDeductionKey(
        state.activeSchoolId,
        input.monthKey,
        input.staffId
      );
      const nowIso = new Date().toISOString();

      setState((prev) => {
        if (
          !canViewFinancials(prev.activeRole) &&
          !hasAssociatePermission(prev.currentUser, 'payroll') &&
          !canAccessCampusModule(prev.currentUser, 'payroll')
        ) return prev;
        return {
          ...prev,
          leaveDeductionOverrides: {
            ...prev.leaveDeductionOverrides,
            [key]: safeAmount,
          },
          staffPayslips: prev.staffPayslips.map((p) =>
            p.schoolId === prev.activeSchoolId &&
            p.staffId === input.staffId &&
            payMonthToKey(p.payMonth) === input.monthKey
              ? {
                  ...p,
                  unpaidLeaveDeduction: safeAmount,
                  netSalary: computePayslipNetPayable(
                    p.baseSalary,
                    p.bonus,
                    p.deductions,
                    safeAmount,
                    p.medicalAllowance ?? 0,
                    p.pfDeduction ?? 0
                  ),
                  updatedAt: nowIso,
                }
              : p
          ),
          driverPayslips: prev.driverPayslips.map((p) =>
            p.schoolId === prev.activeSchoolId &&
            p.driverId === input.staffId &&
            payMonthToKey(p.payMonth) === input.monthKey
              ? {
                  ...p,
                  unpaidLeaveDeduction: safeAmount,
                  netSalary: computePayslipNetPayable(
                    p.baseSalary,
                    p.bonus,
                    p.deductions,
                    safeAmount,
                    p.medicalAllowance ?? 0,
                    p.pfDeduction ?? 0
                  ),
                  updatedAt: nowIso,
                }
              : p
          ),
        };
      });

      if (!input.silentToast) {
        setToast({
          id: `toast-${Date.now()}`,
          title:
            safeAmount === 0
              ? `Leave deduction waived (${input.label ?? 'Employee'})`
              : `Leave deduction saved (${input.label ?? 'Employee'})`,
          description: `${input.monthKey} · Applied leave deduction set to ${formatPKR(safeAmount)}.`,
          variant: 'success',
        });
      }

      return { ok: true, amount: safeAmount };
    },
    [state.activeRole, state.activeSchoolId]
  );

  const resetDemoData = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState((prev) => ({
      ...DEFAULT_STATE,
      // Keep the user logged in if they triggered reset while signed into a pre-seeded account
      currentUser:
        prev.currentUser &&
        INITIAL_AUTH_ACCOUNTS.some(
          (a) => a.email.toLowerCase() === prev.currentUser?.email.toLowerCase()
        )
          ? prev.currentUser
          : null,
      activeRole:
        prev.currentUser &&
        INITIAL_AUTH_ACCOUNTS.some(
          (a) => a.email.toLowerCase() === prev.currentUser?.email.toLowerCase()
        )
          ? prev.currentUser.role
          : DEFAULT_STATE.activeRole,
      activeSchoolId:
        prev.currentUser?.schoolId &&
        INITIAL_SCHOOLS.some((s) => s.id === prev.currentUser?.schoolId)
          ? prev.currentUser.schoolId
          : DEFAULT_STATE.activeSchoolId,
    }));
    setToast({
      id: `toast-${Date.now()}`,
      title: 'Demo workspace reset',
      description:
        'Restored all pre-seeded campuses, demo accounts, HR records, attendance, marks, homework, calendar, and lesson plans.',
      variant: 'info',
    });
  }, []);

  const activeSchool = useMemo(() => {
    return state.schools.find((s) => s.id === state.activeSchoolId) ?? state.schools[0];
  }, [state.schools, state.activeSchoolId]);

  const mainSchools = useMemo(() => {
    return state.schools.filter((s) => s.parentSchoolId === null);
  }, [state.schools]);

  const activePlans = useMemo(() => {
    return state.plans.filter((p) => p.isActive);
  }, [state.plans]);

  const parentSchool = useMemo(() => {
    return getParentSchool(state.schools, activeSchool);
  }, [state.schools, activeSchool]);

  const [accessCheckNowMs, setAccessCheckNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    setAccessCheckNowMs(Date.now());
    const candidates: number[] = [];
    if (activeSchool?.subscriptionStatus === 'trial' && activeSchool.trialEndsAt) {
      const endMs = new Date(activeSchool.trialEndsAt).getTime();
      if (Number.isFinite(endMs) && endMs > Date.now()) candidates.push(endMs);
    }
    if (parentSchool?.subscriptionStatus === 'trial' && parentSchool.trialEndsAt) {
      const endMs = new Date(parentSchool.trialEndsAt).getTime();
      if (Number.isFinite(endMs) && endMs > Date.now()) candidates.push(endMs);
    }
    if (candidates.length === 0) return;

    const soonestMs = Math.min(...candidates);
    const delayMs = Math.min(Math.max(1000, soonestMs - Date.now() + 250), 2_147_483_000);
    const timer = window.setTimeout(() => {
      setAccessCheckNowMs(Date.now());
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [
    activeSchool?.id,
    activeSchool?.subscriptionStatus,
    activeSchool?.trialEndsAt,
    parentSchool?.id,
    parentSchool?.subscriptionStatus,
    parentSchool?.trialEndsAt,
  ]);

  const tenantLockStatus = useMemo<SchoolAccessBlockStatus>(() => {
    const own = getSchoolAccessBlockStatus(activeSchool, accessCheckNowMs);
    if (own.isBlocked) return own;
    if (parentSchool) {
      const parentStatus = getSchoolAccessBlockStatus(parentSchool, accessCheckNowMs);
      if (parentStatus.isBlocked) return parentStatus;
    }
    return own;
  }, [activeSchool, parentSchool, accessCheckNowMs]);

  // CRITICAL EXEMPTION: Never lock out SUPER_ADMIN or platform-level ASSOCIATE_ADMIN.
  const isTenantLocked =
    state.activeRole !== 'SUPER_ADMIN' &&
    state.activeRole !== 'ASSOCIATE_ADMIN' &&
    tenantLockStatus.isBlocked;

  const activeBranches = useMemo(() => {
    if (!canCreateBranch(activeSchool)) return [];
    return getChildBranches(state.schools, activeSchool.id);
  }, [state.schools, activeSchool]);

  const activeChild = useMemo(() => {
    return state.linkedChildren.find((c) => c.id === state.activeChildId) ?? state.linkedChildren[0];
  }, [state.linkedChildren, state.activeChildId]);

  const activeStaffMembers = useMemo(
    () =>
      state.staffMembers.filter(
        (s) =>
          s.schoolId === activeSchool.id &&
          !isPrincipalOwnerStaffRecord(s, state.schools, state.authAccounts)
      ),
    [state.staffMembers, activeSchool.id, state.schools, state.authAccounts]
  );

  const activeStudents = useMemo(
    () => state.students.filter((s) => s.schoolId === activeSchool.id),
    [state.students, activeSchool.id]
  );

  const activeEmployeeAttendance = useMemo(
    () => state.employeeAttendance.filter((r) => r.schoolId === activeSchool.id),
    [state.employeeAttendance, activeSchool.id]
  );

  const activeStudentAttendance = useMemo(
    () => state.studentAttendance.filter((r) => r.schoolId === activeSchool.id),
    [state.studentAttendance, activeSchool.id]
  );

  const activeLeaveRequests = useMemo(
    () => state.leaveRequests.filter((r) => r.schoolId === activeSchool.id),
    [state.leaveRequests, activeSchool.id]
  );

  const activeExamMarks = useMemo(
    () => state.examMarks.filter((r) => r.schoolId === activeSchool.id),
    [state.examMarks, activeSchool.id]
  );

  const activeHomeworkItems = useMemo(
    () => state.homeworkItems.filter((r) => r.schoolId === activeSchool.id),
    [state.homeworkItems, activeSchool.id]
  );

  const activeCalendarEvents = useMemo(
    () => state.calendarEvents.filter((r) => r.schoolId === activeSchool.id),
    [state.calendarEvents, activeSchool.id]
  );

  const activeLessonPlans = useMemo(
    () => state.lessonPlans.filter((r) => r.schoolId === activeSchool.id),
    [state.lessonPlans, activeSchool.id]
  );

  const canAccessFeeSlips =
    canViewFinancials(state.activeRole) ||
    hasAssociatePermission(state.currentUser, 'fee_slips') ||
    canAccessCampusModule(state.currentUser, 'fees');

  const canAccessPayroll =
    canViewFinancials(state.activeRole) ||
    hasAssociatePermission(state.currentUser, 'payroll') ||
    canAccessCampusModule(state.currentUser, 'payroll');

  const canAccessExpenses =
    isAdminRole(state.activeRole) ||
    (state.activeRole === 'SCHOOL_ASSOCIATE_ADMIN' &&
      canAccessCampusModule(state.currentUser, 'expenses'));

  const activeDriverPayslips = useMemo(
    () =>
      canAccessPayroll
        ? state.driverPayslips.filter((p) => p.schoolId === activeSchool.id)
        : [],
    [canAccessPayroll, state.driverPayslips, activeSchool.id]
  );

  const activeStaffPayslips = useMemo(
    () =>
      canAccessPayroll
        ? state.staffPayslips.filter((p) => p.schoolId === activeSchool.id)
        : [],
    [canAccessPayroll, state.staffPayslips, activeSchool.id]
  );

  const activeFeeSlips = useMemo(
    () =>
      canAccessFeeSlips
        ? state.feeSlips.filter((slip) => slip.schoolId === activeSchool.id)
        : [],
    [canAccessFeeSlips, state.feeSlips, activeSchool.id]
  );

  const activeCashLedgerEntries = useMemo(
    () =>
      canAccessExpenses
        ? state.cashLedgerEntries.filter((entry) => entry.tenantId === activeSchool.id)
        : [],
    [canAccessExpenses, state.cashLedgerEntries, activeSchool.id]
  );

  const activeExpenseCategories = useMemo<CashLedgerCategoryItem[]>(() => {
    const custom = state.cashLedgerCategoriesBySchool[activeSchool.id];
    if (Array.isArray(custom) && custom.length > 0) {
      return custom;
    }
    return getDefaultCashLedgerCategories();
  }, [state.cashLedgerCategoriesBySchool, activeSchool.id]);

  const scopedTenantPayments = useMemo<TenantPaymentRecord[]>(() => {
    if (state.activeRole === 'SUPER_ADMIN') {
      return state.tenantPayments;
    }
    if (
      state.activeRole === 'ASSOCIATE_ADMIN' &&
      hasAssociatePermission(state.currentUser, 'payment_approvals')
    ) {
      return state.tenantPayments;
    }
    if (state.activeRole === 'SCHOOL_ADMIN') {
      return state.tenantPayments.filter((p) => p.schoolId === activeSchool.id);
    }
    return [];
  }, [state.activeRole, state.currentUser, state.tenantPayments, activeSchool.id]);

  const activeBankSettings = useMemo<BankAccountSettings>(
    () =>
      state.bankAccountsBySchool[activeSchool.id] ??
      createDefaultBankAccountSettings(activeSchool.name),
    [state.bankAccountsBySchool, activeSchool.id, activeSchool.name]
  );

  const activeLateFeePolicy = useMemo<LateFeePolicy>(
    () => state.lateFeePolicyBySchool[activeSchool.id] ?? createDefaultLateFeePolicy(),
    [state.lateFeePolicyBySchool, activeSchool.id]
  );

  const activeCustomSubjects = useMemo(
    () => state.customSubjectsBySchool[activeSchool.id] ?? [],
    [state.customSubjectsBySchool, activeSchool.id]
  );

  const availableSubjects = useMemo(() => {
    const seen = new Set<string>();
    const merged: string[] = [];
    for (const subj of [...DEFAULT_SUBJECTS, ...activeCustomSubjects]) {
      const key = subj.trim().toLowerCase();
      if (key && !seen.has(key)) {
        seen.add(key);
        merged.push(subj.trim());
      }
    }
    return merged;
  }, [activeCustomSubjects]);

  const classSectionsByCampus = useMemo<ClassSectionsMap>(() => {
    const rawCampusMap = state.classSectionsBySchool[activeSchool.id];
    const map: ClassSectionsMap = {};
    for (const cls of ALL_CLASS_OPTIONS) {
      const list = rawCampusMap?.[cls];
      map[cls] =
        Array.isArray(list) && list.length > 0
          ? sortSectionLabels(list)
          : [...DEFAULT_CLASS_SECTIONS];
    }
    return map;
  }, [state.classSectionsBySchool, activeSchool.id]);

  const allCampusSections = useMemo<string[]>(() => {
    const merged: string[] = [];
    for (const cls of ALL_CLASS_OPTIONS) {
      merged.push(...(classSectionsByCampus[cls] ?? DEFAULT_CLASS_SECTIONS));
    }
    const sorted = sortSectionLabels(merged);
    return sorted.length > 0 ? sorted : [...DEFAULT_CLASS_SECTIONS];
  }, [classSectionsByCampus]);

  const getSectionsForClass = useCallback(
    (className?: string | null): string[] => {
      if (!className || className === 'ALL') {
        return allCampusSections;
      }
      const normalized = normalizeClassLabel(className);
      return classSectionsByCampus[normalized] ?? [...DEFAULT_CLASS_SECTIONS];
    },
    [allCampusSections, classSectionsByCampus]
  );

  const campusStaffRoles = useMemo<string[]>(() => {
    const persisted = state.staffRolesBySchool[activeSchool.id] ?? [...DEFAULT_STAFF_ROLES];
    const assigned = activeStaffMembers.map((stf) => stf.roleTitle);
    const merged = sortStaffRoleLabels([
      ...PROTECTED_SYSTEM_STAFF_ROLES,
      ...persisted,
      ...assigned,
    ]);
    return merged.length > 0 ? merged : [...DEFAULT_STAFF_ROLES];
  }, [state.staffRolesBySchool, activeSchool.id, activeStaffMembers]);

  const activeStudentSubmissions = useMemo<StudentSubmissionsMap>(() => {
    const scoped: StudentSubmissionsMap = {};
    for (const [key, submission] of Object.entries(state.studentSubmissions)) {
      if (submission.schoolId === activeSchool.id) {
        scoped[key] = submission;
      }
    }
    return scoped;
  }, [state.studentSubmissions, activeSchool.id]);

  const isSuperAdminSession = state.currentUser?.role === 'SUPER_ADMIN';
  const isAssociateAccountDeactivated = useMemo(() => {
    if (state.currentUser?.role !== 'ASSOCIATE_ADMIN') return false;
    if (state.currentUser.isActive === false) return true;
    const match = state.associateAdmins.find(
      (a) =>
        a.id === state.currentUser?.id ||
        a.email.toLowerCase() === state.currentUser?.email.toLowerCase()
    );
    return !match || match.isActive === false;
  }, [state.currentUser, state.associateAdmins]);
  const hasPermission = useCallback(
    (moduleKey: AssociatePermissionKey): boolean => {
      if (state.activeRole === 'SUPER_ADMIN' && state.currentUser?.role === 'SUPER_ADMIN') {
        return true;
      }
      if (state.activeRole === 'ASSOCIATE_ADMIN') {
        if (isAssociateAccountDeactivated) return false;
        return hasAssociatePermission(state.currentUser, moduleKey);
      }
      return false;
    },
    [state.activeRole, state.currentUser, isAssociateAccountDeactivated]
  );
  const isImpersonating = false;

  const currentStudent = useMemo<StudentRecord | null>(() => {
    if (state.currentUser?.role !== 'STUDENT_PARENT') return null;
    return (
      state.students.find((s) => s.id === state.currentUser?.studentId) ??
      state.students.find(
        (s) => s.loginId.toLowerCase() === state.currentUser?.email.toLowerCase()
      ) ??
      null
    );
  }, [state.currentUser, state.students]);

  const currentStaffMember = useMemo<StaffMember | null>(() => {
    if (state.currentUser) {
      return findStaffMemberForUser(
        state.currentUser,
        state.staffMembers,
        activeSchool.id
      );
    }
    if (state.activeRole === 'TEACHER') {
      const campusStaff = state.staffMembers.filter((s) => s.schoolId === activeSchool.id);
      return (
        campusStaff.find((s) => s.roleTitle === 'Teacher') ??
        campusStaff[0] ??
        null
      );
    }
    return null;
  }, [state.currentUser, state.activeRole, state.staffMembers, activeSchool.id]);

  // Strictly isolated self-service PF ledger: ONLY aggregates the logged-in employee's own saved payslips.
  // Never exposes other employees' payroll or weakens `activeStaffPayslips` RBAC.
  const myOwnPfLedger = useMemo<EmployeeCumulativePfLedger | null>(() => {
    if (!currentStaffMember) return null;
    if (state.activeRole === 'STUDENT_PARENT') return null;
    const ownRecords = state.staffPayslips.filter(
      (p) => p.schoolId === activeSchool.id && p.staffId === currentStaffMember.id
    );
    return computeEmployeeCumulativePfLedger(currentStaffMember.id, ownRecords, {
      schoolId: activeSchool.id,
    });
  }, [currentStaffMember, state.activeRole, state.staffPayslips, activeSchool.id]);

  const isSchoolAssociateDeactivated = useMemo(() => {
    if (state.currentUser?.role !== 'SCHOOL_ASSOCIATE_ADMIN') return false;
    if (state.currentUser.isActive === false) return true;
    const match = state.schoolAssociateAdmins.find(
      (a) =>
        a.id === state.currentUser?.id ||
        a.email.toLowerCase() === state.currentUser?.email.toLowerCase()
    );
    return match ? match.isActive === false : false;
  }, [state.currentUser, state.schoolAssociateAdmins]);

  const hasCampusPermission = useCallback(
    (moduleKey: SchoolAssociateModuleKey): boolean => {
      if (state.activeRole === 'SUPER_ADMIN' || state.activeRole === 'SCHOOL_ADMIN') {
        return true;
      }
      if (state.activeRole === 'SCHOOL_ASSOCIATE_ADMIN') {
        if (isSchoolAssociateDeactivated) return false;
        return canAccessCampusModule(state.currentUser, moduleKey);
      }
      return false;
    },
    [state.activeRole, state.currentUser, isSchoolAssociateDeactivated]
  );

  const isDriverSession = useMemo<boolean>(() => {
    if (
      state.activeRole === 'SUPER_ADMIN' ||
      state.activeRole === 'ASSOCIATE_ADMIN' ||
      state.activeRole === 'SCHOOL_ADMIN' ||
      state.activeRole === 'SCHOOL_ASSOCIATE_ADMIN' ||
      state.activeRole === 'STUDENT_PARENT'
    ) {
      return false;
    }
    return isDriverStaffRecord(currentStaffMember);
  }, [state.activeRole, currentStaffMember]);

  // Strictly scoped to logged-in school employee (teacher/staff) inside activeSchool.id.
  // HR-created custom Driver accounts (`isDriverStaffRecord`) are 100% exempt from Campus GPS geofencing.
  const recordSelfGpsAttendance = useCallback(
    (input: RecordSelfGpsAttendanceInput): RecordSelfGpsAttendanceResult => {
      if (state.activeRole === 'STUDENT_PARENT' || !currentStaffMember) {
        return {
          ok: false,
          reason: 'UNAUTHORIZED',
          error: 'Mobile self-attendance is available only for linked school employees.',
        };
      }
      if (currentStaffMember.schoolId !== activeSchool.id) {
        return {
          ok: false,
          reason: 'UNAUTHORIZED',
          error: 'Employee profile does not belong to the active campus.',
        };
      }

      const driverExempt = isDriverStaffRecord(currentStaffMember);
      let verificationDistance: number | undefined;
      let safeAccuracy: number | undefined;
      let safeLat: number | undefined;
      let safeLng: number | undefined;

      if (!driverExempt) {
        const lat = typeof input.latitude === 'number' ? input.latitude : NaN;
        const lng = typeof input.longitude === 'number' ? input.longitude : NaN;
        const verification = verifyCampusGeofence(
          lat,
          lng,
          input.accuracyMeters,
          activeSchool.attendanceGeofence
        );

        if (!verification.allowed) {
          return {
            ok: false,
            reason: verification.reason,
            distanceMeters: verification.distanceMeters,
            error: verification.message,
          };
        }

        verificationDistance = verification.distanceMeters;
        safeAccuracy =
          typeof input.accuracyMeters === 'number' && Number.isFinite(input.accuracyMeters)
            ? Math.max(0, Math.round(input.accuracyMeters))
            : undefined;
        safeLat = Number(lat.toFixed(6));
        safeLng = Number(lng.toFixed(6));
      }

      const now = new Date();
      const todayPKT = getCurrentKarachiDateIso(now);
      const nowHHMM = getCurrentKarachiHHMM(now);
      const reconciledBase = reconcileAutoCheckOutAt5PM(state.employeeAttendance, now).records;

      const existing = reconciledBase.find(
        (rec) =>
          rec.schoolId === activeSchool.id &&
          rec.staffId === currentStaffMember.id &&
          rec.date === todayPKT
      );

      if (input.action === 'CHECK_IN') {
        if (existing?.checkInTime) {
          return {
            ok: false,
            reason: 'ALREADY_RECORDED',
            distanceMeters: verificationDistance,
            gpsExempt: driverExempt,
            timePKT: existing.checkInTime,
            status: existing.status,
            date: todayPKT,
            error: `Already checked in today at ${formatTime12PKT(existing.checkInTime)} PKT.`,
          };
        }

        const shiftStart = normalizeShiftStartTime(
          existing?.appliedShiftStartTime ?? currentStaffMember.shiftStartTime
        );
        const shiftEnd = normalizeShiftEndTime(
          existing?.appliedShiftEndTime ?? currentStaffMember.shiftEndTime
        );
        const graceMins = normalizeGraceMinutes(
          existing?.appliedGraceMinutes ?? currentStaffMember.graceMinutes
        );
        const evalRes = evaluateCheckInLateness(nowHHMM, shiftStart, graceMins);
        const nextStatus: EmployeeAttendanceStatus = evalRes.isLate ? 'Late' : 'Present';

        const nextRecord: EmployeeAttendanceRecord = {
          id: existing?.id ?? `ea-${activeSchool.id}-${currentStaffMember.id}-${todayPKT}`,
          schoolId: activeSchool.id,
          staffId: currentStaffMember.id,
          date: todayPKT,
          status: nextStatus,
          remarks:
            existing?.remarks ||
            (driverExempt
              ? 'Driver Check-In (GPS Exempt)'
              : `Mobile GPS Check-In (${verificationDistance ?? 0}m)`),
          checkInTime: nowHHMM,
          ...(existing?.checkOutTime ? { checkOutTime: existing.checkOutTime } : {}),
          ...(existing?.autoCheckedOut ? { autoCheckedOut: true } : {}),
          ...(existing?.checkoutSource ? { checkoutSource: existing.checkoutSource } : {}),
          isLate: evalRes.isLate,
          lateMinutes: evalRes.lateMinutes,
          appliedShiftStartTime: shiftStart,
          appliedShiftEndTime: shiftEnd,
          appliedGraceMinutes: graceMins,
          source: 'MOBILE_GPS',
          locationVerified: !driverExempt,
          ...(!driverExempt && verificationDistance !== undefined
            ? { distanceMeters: verificationDistance }
            : {}),
          ...(!driverExempt && safeAccuracy !== undefined ? { accuracyMeters: safeAccuracy } : {}),
          ...(!driverExempt && safeLat !== undefined ? { capturedLat: safeLat } : {}),
          ...(!driverExempt && safeLng !== undefined ? { capturedLng: safeLng } : {}),
        };

        setState((prev) => {
          const reconciledPrev = reconcileAutoCheckOutAt5PM(prev.employeeAttendance, now).records;
          return {
            ...prev,
            staffMembers: prev.staffMembers.map((stf) =>
              stf.id === currentStaffMember.id && stf.schoolId === activeSchool.id
                ? { ...stf, status: 'Active' as const }
                : stf
            ),
            employeeAttendance: [
              nextRecord,
              ...reconciledPrev.filter(
                (rec) =>
                  !(
                    rec.schoolId === activeSchool.id &&
                    rec.staffId === currentStaffMember.id &&
                    rec.date === todayPKT
                  )
              ),
            ],
          };
        });

        setToast({
          id: `toast-${Date.now()}`,
          title: `Checked in (${nextStatus})`,
          description: driverExempt
            ? `Driver GPS-exempt check-in recorded at ${formatTime12PKT(nowHHMM)} PKT.`
            : `Verified on campus (${verificationDistance ?? 0}m) at ${formatTime12PKT(nowHHMM)} PKT.`,
          variant: 'success',
        });

        return {
          ok: true,
          distanceMeters: verificationDistance,
          gpsExempt: driverExempt,
          timePKT: nowHHMM,
          status: nextStatus,
          date: todayPKT,
        };
      }

      // CHECK_OUT — preserves existing checkInTime, status, isLate, and lateMinutes untouched.
      if (existing?.checkOutTime) {
        return {
          ok: false,
          reason: 'ALREADY_RECORDED',
          distanceMeters: verificationDistance,
          gpsExempt: driverExempt,
          timePKT: existing.checkOutTime,
          status: existing.status,
          date: todayPKT,
          error: existing.autoCheckedOut
            ? `Auto-checked out at ${formatTime12PKT(existing.checkOutTime || AUTO_CHECKOUT_TIME_PKT)} PKT by system. Contact HR if a correction is needed.`
            : `Already checked out today at ${formatTime12PKT(existing.checkOutTime)} PKT.`,
        };
      }

      const shiftStart = normalizeShiftStartTime(
        existing?.appliedShiftStartTime ?? currentStaffMember.shiftStartTime
      );
      const shiftEnd = normalizeShiftEndTime(
        existing?.appliedShiftEndTime ?? currentStaffMember.shiftEndTime
      );
      const graceMins = normalizeGraceMinutes(
        existing?.appliedGraceMinutes ?? currentStaffMember.graceMinutes
      );

      const preservedStatus: EmployeeAttendanceStatus = existing?.status ?? 'Present';
      const nextRecord: EmployeeAttendanceRecord = {
        id: existing?.id ?? `ea-${activeSchool.id}-${currentStaffMember.id}-${todayPKT}`,
        schoolId: activeSchool.id,
        staffId: currentStaffMember.id,
        date: todayPKT,
        status: preservedStatus,
        remarks:
          existing?.remarks ||
          (driverExempt
            ? 'Driver Check-Out (GPS Exempt)'
            : `Mobile GPS Check-Out (${verificationDistance ?? 0}m)`),
        ...(existing?.checkInTime ? { checkInTime: existing.checkInTime } : {}),
        checkOutTime: nowHHMM,
        checkoutSource: 'MOBILE_GPS',
        ...(existing?.isLate !== undefined ? { isLate: existing.isLate } : {}),
        ...(existing?.lateMinutes !== undefined ? { lateMinutes: existing.lateMinutes } : {}),
        ...(existing?.manualOverride ? { manualOverride: true } : {}),
        appliedShiftStartTime: shiftStart,
        appliedShiftEndTime: shiftEnd,
        appliedGraceMinutes: graceMins,
        source: 'MOBILE_GPS',
        locationVerified: !driverExempt,
        ...(!driverExempt && verificationDistance !== undefined
          ? { distanceMeters: verificationDistance }
          : {}),
        ...(!driverExempt && safeAccuracy !== undefined ? { accuracyMeters: safeAccuracy } : {}),
        ...(!driverExempt && safeLat !== undefined ? { capturedLat: safeLat } : {}),
        ...(!driverExempt && safeLng !== undefined ? { capturedLng: safeLng } : {}),
      };

      setState((prev) => {
        const reconciledPrev = reconcileAutoCheckOutAt5PM(prev.employeeAttendance, now).records;
        return {
          ...prev,
          employeeAttendance: [
            nextRecord,
            ...reconciledPrev.filter(
              (rec) =>
                !(
                  rec.schoolId === activeSchool.id &&
                  rec.staffId === currentStaffMember.id &&
                  rec.date === todayPKT
                )
            ),
          ],
        };
      });

      setToast({
        id: `toast-${Date.now()}`,
        title: driverExempt ? 'Checked out (Driver GPS-Exempt)' : 'Checked out (GPS Verified)',
        description: driverExempt
          ? `Recorded GPS-exempt check-out at ${formatTime12PKT(nowHHMM)} PKT.`
          : `Recorded check-out at ${formatTime12PKT(nowHHMM)} PKT (${verificationDistance ?? 0}m from campus).`,
        variant: 'success',
      });

      return {
        ok: true,
        distanceMeters: verificationDistance,
        gpsExempt: driverExempt,
        timePKT: nowHHMM,
        status: preservedStatus,
        date: todayPKT,
      };
    },
    [
      state.activeRole,
      state.employeeAttendance,
      currentStaffMember,
      activeSchool.id,
      activeSchool.attendanceGeofence,
    ]
  );

  const activeDrivers = useMemo(() => {
    if (isDriverSession) {
      return state.drivers.filter((d) => d.schoolId === activeSchool.id);
    }
    return getScopedDriversForRole({
      role: state.activeRole,
      schoolId: activeSchool.id,
      drivers: state.drivers,
      students: state.students,
      teacher: currentStaffMember,
      parentStudentId: currentStudent?.id ?? null,
      parentRollNumber: activeChild?.rollNumber ?? null,
      allowAllCampusDrivers:
        canAccessCampusModule(state.currentUser, 'transport') ||
        canAccessCampusModule(state.currentUser, 'payroll') ||
        canAccessCampusModule(state.currentUser, 'students'),
    });
  }, [
    isDriverSession,
    state.activeRole,
    state.currentUser,
    activeSchool.id,
    state.drivers,
    state.students,
    currentStaffMember,
    currentStudent?.id,
    activeChild?.rollNumber,
  ]);

  const getUserDisplayRoleLabel = useCallback(
    (
      user?: Pick<AuthUser, 'role' | 'staffId' | 'email' | 'name' | 'schoolId'> | null
    ): string => {
      const targetUser = user === undefined ? state.currentUser : user;
      if (!targetUser) {
        return resolveDisplayRoleFromTypes({ role: state.activeRole, staffMember: null });
      }
      const matchedStaff = findStaffMemberForUser(
        targetUser,
        state.staffMembers,
        activeSchool.id
      );
      return resolveDisplayRoleFromTypes({
        role: targetUser.role,
        staffMember: matchedStaff,
      });
    },
    [state.currentUser, state.activeRole, state.staffMembers, activeSchool.id]
  );

  const activeDisplayRoleLabel = useMemo<string>(() => {
    const matchedStaff = state.currentUser
      ? currentStaffMember
      : state.activeRole === 'TEACHER'
      ? currentStaffMember
      : null;
    return resolveDisplayRoleFromTypes({
      role: state.activeRole,
      staffMember: matchedStaff,
    });
  }, [state.currentUser, state.activeRole, currentStaffMember]);

  const canAccessSupportDesk =
    !isDriverSession && hasSupportPermission(state.currentUser);

  const scopedSupportTickets = useMemo<SupportTicket[]>(() => {
    if (!canAccessSupportDesk) return [];
    if (state.activeRole === 'SUPER_ADMIN' || state.activeRole === 'ASSOCIATE_ADMIN') {
      return state.supportTickets;
    }
    if (state.activeRole === 'SCHOOL_ASSOCIATE_ADMIN') {
      return state.supportTickets.filter((t) => t.schoolId === activeSchool.id);
    }
    const allowedSchoolIds = new Set<string>([activeSchool.id]);
    if (!activeSchool.parentSchoolId) {
      for (const s of state.schools) {
        if (s.parentSchoolId === activeSchool.id) {
          allowedSchoolIds.add(s.id);
        }
      }
    }
    return state.supportTickets.filter((t) => allowedSchoolIds.has(t.schoolId));
  }, [
    canAccessSupportDesk,
    state.activeRole,
    state.supportTickets,
    state.schools,
    activeSchool.id,
    activeSchool.parentSchoolId,
  ]);

  const createSupportTicket = useCallback(
    (input: CreateSupportTicketInput): SupportTicketActionResult => {
      if (isDriverSession || !hasSupportPermission(state.currentUser)) {
        return {
          ok: false,
          error: 'Only Principals, Super Admin, and authorized Associate Admins can submit support requests.',
        };
      }
      const subject = input.subject.trim();
      const description = input.description.trim();
      if (!subject || !description) {
        return { ok: false, error: 'Subject and request details are required.' };
      }
      const category = isValidSupportTicketCategory(input.category)
        ? input.category
        : 'General Inquiry';
      const priority = isValidSupportTicketPriority(input.priority) ? input.priority : 'Normal';
      const timestamp = formatSupportTimestampPKT(new Date());
      const rootSchool = activeSchool.parentSchoolId
        ? state.schools.find((s) => s.id === activeSchool.parentSchoolId) ?? activeSchool
        : activeSchool;
      const ticketCode = suggestNextSupportTicketCode(stateRef.current.supportTickets);
      const authorRole: SupportTicketAuthorRole =
        state.activeRole === 'SUPER_ADMIN'
          ? 'SUPER_ADMIN'
          : state.activeRole === 'ASSOCIATE_ADMIN'
          ? 'ASSOCIATE_ADMIN'
          : state.activeRole === 'SCHOOL_ASSOCIATE_ADMIN'
          ? 'SCHOOL_ASSOCIATE_ADMIN'
          : 'SCHOOL_ADMIN';
      const newTicket: SupportTicket = {
        id: `sup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ticketCode,
        schoolId: activeSchool.id,
        schoolName: rootSchool.name,
        campusName: activeSchool.name,
        submittedById: state.currentUser?.id ?? 'principal',
        submittedByName: state.currentUser?.name ?? activeSchool.adminName ?? 'Principal',
        submittedByEmail: state.currentUser?.email ?? activeSchool.adminEmail ?? '',
        submittedByRole: authorRole,
        category,
        priority,
        subject,
        description,
        status: 'Open',
        createdAt: timestamp,
        updatedAt: timestamp,
        replies: [],
      };
      setState((prev) => ({
        ...prev,
        supportTickets: [newTicket, ...prev.supportTickets],
      }));
      showToast({
        title: `Request ${ticketCode} submitted`,
        description: `Your ${category.toLowerCase()} request has been sent to the Identity Support Desk.`,
        variant: 'success',
      });
      return { ok: true, ticket: newTicket };
    },
    [isDriverSession, state.activeRole, state.currentUser, state.schools, activeSchool, showToast]
  );

  const replyToSupportTicket = useCallback(
    (ticketId: string, rawMessage: string): SupportTicketActionResult => {
      if (isDriverSession || !hasSupportPermission(state.currentUser)) {
        return { ok: false, error: 'Unauthorized to reply to support requests.' };
      }
      const message = rawMessage.trim();
      if (!message) {
        return { ok: false, error: 'Reply message cannot be empty.' };
      }
      const target = stateRef.current.supportTickets.find((t) => t.id === ticketId);
      if (!target) {
        return { ok: false, error: 'Support ticket not found.' };
      }
      if (state.activeRole === 'SCHOOL_ASSOCIATE_ADMIN') {
        if (target.schoolId !== activeSchool.id) {
          return { ok: false, error: 'You can only reply to your assigned campus requests.' };
        }
      } else if (state.activeRole === 'SCHOOL_ADMIN') {
        const isOwn =
          target.schoolId === activeSchool.id ||
          (!activeSchool.parentSchoolId &&
            state.schools.some(
              (s) => s.id === target.schoolId && s.parentSchoolId === activeSchool.id
            ));
        if (!isOwn) {
          return { ok: false, error: 'You can only reply to your own school’s requests.' };
        }
      }
      const timestamp = formatSupportTimestampPKT(new Date());
      const authorRole: SupportTicketAuthorRole =
        state.activeRole === 'SUPER_ADMIN'
          ? 'SUPER_ADMIN'
          : state.activeRole === 'ASSOCIATE_ADMIN'
          ? 'ASSOCIATE_ADMIN'
          : state.activeRole === 'SCHOOL_ASSOCIATE_ADMIN'
          ? 'SCHOOL_ASSOCIATE_ADMIN'
          : 'SCHOOL_ADMIN';
      const fallbackAuthorName =
        authorRole === 'SUPER_ADMIN'
          ? 'Identity Support Team'
          : authorRole === 'ASSOCIATE_ADMIN'
          ? 'Platform Support Associate'
          : authorRole === 'SCHOOL_ASSOCIATE_ADMIN'
          ? 'Associate Admin'
          : 'Principal';
      const reply: SupportTicketReply = {
        id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        authorRole,
        authorName: state.currentUser?.name || fallbackAuthorName,
        message,
        createdAt: timestamp,
      };
      const updatedTicket: SupportTicket = {
        ...target,
        updatedAt: timestamp,
        replies: [...target.replies, reply],
      };
      setState((prev) => ({
        ...prev,
        supportTickets: prev.supportTickets.map((t) =>
          t.id === ticketId ? updatedTicket : t
        ),
      }));
      showToast({
        title: `Reply added to ${target.ticketCode}`,
        description: 'The conversation thread has been updated.',
        variant: 'success',
      });
      return { ok: true, ticket: updatedTicket };
    },
    [isDriverSession, state.activeRole, state.currentUser, state.schools, activeSchool, showToast]
  );

  const updateSupportTicketStatus = useCallback(
    (ticketId: string, nextStatus: SupportTicketStatus): SupportTicketActionResult => {
      if (isDriverSession || !hasSupportPermission(state.currentUser)) {
        return { ok: false, error: 'Unauthorized to update support ticket status.' };
      }
      if (!isValidSupportTicketStatus(nextStatus)) {
        return { ok: false, error: 'Invalid ticket status.' };
      }
      const target = stateRef.current.supportTickets.find((t) => t.id === ticketId);
      if (!target) {
        return { ok: false, error: 'Support ticket not found.' };
      }
      if (state.activeRole === 'SCHOOL_ASSOCIATE_ADMIN') {
        if (target.schoolId !== activeSchool.id) {
          return { ok: false, error: 'You can only update your assigned campus requests.' };
        }
        if (nextStatus !== 'Resolved') {
          return { ok: false, error: 'Campus users may mark their tickets as Resolved.' };
        }
      } else if (state.activeRole === 'SCHOOL_ADMIN') {
        const isOwn =
          target.schoolId === activeSchool.id ||
          (!activeSchool.parentSchoolId &&
            state.schools.some(
              (s) => s.id === target.schoolId && s.parentSchoolId === activeSchool.id
            ));
        if (!isOwn) {
          return { ok: false, error: 'You can only update your own school’s requests.' };
        }
        if (nextStatus !== 'Resolved') {
          return { ok: false, error: 'Principals may mark their tickets as Resolved.' };
        }
      }
      const updatedTicket: SupportTicket = {
        ...target,
        status: nextStatus,
        updatedAt: formatSupportTimestampPKT(new Date()),
      };
      setState((prev) => ({
        ...prev,
        supportTickets: prev.supportTickets.map((t) =>
          t.id === ticketId ? updatedTicket : t
        ),
      }));
      showToast({
        title: `${target.ticketCode} marked ${nextStatus}`,
        description: 'Ticket status has been saved.',
        variant: 'info',
      });
      return { ok: true, ticket: updatedTicket };
    },
    [isDriverSession, state.activeRole, state.currentUser, state.schools, activeSchool, showToast]
  );

  const value = useMemo<TenantContextValue>(
    () => ({
      currentUser: state.currentUser,
      currentStudent,
      currentStaffMember,
      myOwnPfLedger,
      activeDisplayRoleLabel,
      getUserDisplayRoleLabel,
      authAccounts: state.authAccounts,
      associateAdmins:
        state.activeRole === 'SUPER_ADMIN' && state.currentUser?.role === 'SUPER_ADMIN'
          ? state.associateAdmins
          : [],
      schoolAssociateAdmins: isAdminRole(state.activeRole)
        ? state.schoolAssociateAdmins.filter((a) => a.schoolId === activeSchool.id)
        : [],
      isSuperAdminSession,
      isDriverSession,
      isAssociateAccountDeactivated,
      isSchoolAssociateDeactivated,
      hasPermission,
      hasCampusPermission,
      isImpersonating,
      loginWithCredentials,
      logout,
      exitSuperAdminPreview,
      createAssociateAdmin,
      updateAssociateAdmin,
      toggleAssociateAdminStatus,
      deleteAssociateAdmin,
      createSchoolAssociateAdmin,
      updateSchoolAssociateAdmin,
      toggleSchoolAssociateAdminStatus,
      deleteSchoolAssociateAdmin,
      addCashLedgerEntry,
      updateCashLedgerEntry,
      deleteCashLedgerEntry,
      addExpenseCategory,
      renameExpenseCategory,
      deleteExpenseCategory,
      // Core Multi-Tenant State
      schools: state.schools,
      plans: state.plans,
      activePlans,
      tenantPayments: scopedTenantPayments,
      platformPaymentAccounts: state.platformPaymentAccounts,
      mainSchools,
      activeSchool,
      parentSchool,
      activeBranches,
      canActiveSchoolCreateBranch: canCreateBranch(activeSchool),
      isTenantLocked,
      tenantLockStatus,
      activeRole: state.activeRole,
      linkedChildren: state.linkedChildren,
      activeChild,
      sidebarCollapsed: state.sidebarCollapsed,
      toast,
      billingModalOpen,
      addChildModalOpen,
      staffMembers: state.staffMembers,
      activeStaffMembers,
      students: state.students,
      activeStudents,
      employeeAttendance: state.employeeAttendance,
      activeEmployeeAttendance,
      studentAttendance: state.studentAttendance,
      activeStudentAttendance,
      leaveRequests: state.leaveRequests,
      activeLeaveRequests,
      examMarks: state.examMarks,
      activeExamMarks,
      homeworkItems: state.homeworkItems,
      activeHomeworkItems,
      calendarEvents: state.calendarEvents,
      activeCalendarEvents,
      lessonPlans: state.lessonPlans,
      activeLessonPlans,
      drivers: state.drivers,
      activeDrivers,
      driverPayslips: canAccessPayroll ? state.driverPayslips : [],
      activeDriverPayslips,
      staffPayslips: canAccessPayroll ? state.staffPayslips : [],
      activeStaffPayslips,
      leaveDeductionOverrides: canAccessPayroll
        ? state.leaveDeductionOverrides
        : {},
      feeSlips: canAccessFeeSlips ? state.feeSlips : [],
      activeFeeSlips,
      cashLedgerEntries: canAccessExpenses ? state.cashLedgerEntries : [],
      activeCashLedgerEntries,
      activeExpenseCategories,
      canAccessExpenses,
      activeBankSettings,
      activeLateFeePolicy,
      customSubjectsBySchool: state.customSubjectsBySchool,
      activeCustomSubjects,
      availableSubjects,
      classSectionsBySchool: state.classSectionsBySchool,
      classSectionsByCampus,
      allCampusSections,
      getSectionsForClass,
      staffRolesBySchool: state.staffRolesBySchool,
      campusStaffRoles,
      studentSubmissions: state.studentSubmissions,
      activeStudentSubmissions,
      supportTickets: scopedSupportTickets,
      createSupportTicket,
      replyToSupportTicket,
      updateSupportTicketStatus,
      openBillingModal,
      closeBillingModal,
      openAddChildModal,
      closeAddChildModal,
      setActiveSchoolId,
      setActiveRole,
      setActiveChildId,
      linkChild,
      setSidebarCollapsed,
      registerMainSchool,
      addBranchSchool,
      toggleSchoolActiveStatus,
      activateSubscriptionPlan,
      markTrialExpired,
      resetSchoolTrial,
      extendSchoolTrial,
      createPlan,
      updatePlan,
      deletePlan,
      togglePlanPopular,
      togglePlanArchived,
      updateTenantControls,
      setTenantModuleOverride,
      recordTenantPayment,
      updatePlatformPaymentAccounts,
      submitSubscriptionPayment,
      approveSubscriptionPayment,
      rejectSubscriptionPayment,
      addStaffMember,
      updateStaffMember,
      updateStaffClassAssignments,
      addStudent,
      updateStudentDetails,
      resetStudentPassword,
      saveEmployeeAttendance,
      updateSchoolAttendanceGeofence,
      recordSelfGpsAttendance,
      saveStudentAttendance,
      applyLeaveRequest,
      decideLeaveRequest,
      approvePaidLeave,
      approveUnpaidLeave,
      approveStudentLeave,
      rejectLeaveRequest,
      reviewLeaveRequest,
      saveExamMarks,
      publishExamMarks,
      createHomework,
      toggleHomeworkComplete,
      submitStudentHomeworkPdf,
      removeStudentHomeworkPdf,
      addCalendarEvent,
      deleteCalendarEvent,
      createLessonPlan,
      updateLessonPlan,
      updateLessonPlanStatus,
      reviewLessonPlan,
      addDriver,
      updateDriver,
      deleteDriver,
      assignStudentToDriver,
      createFeeSlip,
      updateFeeSlipStatus,
      updateFeeSlipExtraCharges,
      updateFeeSlipLateFee,
      bulkCreateFeeVouchers,
      updateBankAccountSettings,
      setActiveBankIbanMode,
      updateLateFeePolicy,
      upsertDriverPayslip,
      upsertStaffPayslip,
      getEmployeeLeaveDeduction,
      setEmployeeLeaveDeduction,
      addCustomSubject,
      removeCustomSubject,
      addClassSection,
      addSectionToClasses,
      removeClassSection,
      addStaffRole,
      removeStaffRole,
      dismissToast,
      showToast,
      resetDemoData,
    }),
    [
      state.currentUser,
      currentStudent,
      currentStaffMember,
      myOwnPfLedger,
      activeDisplayRoleLabel,
      getUserDisplayRoleLabel,
      state.authAccounts,
      state.associateAdmins,
      state.schoolAssociateAdmins,
      isSuperAdminSession,
      isDriverSession,
      isAssociateAccountDeactivated,
      isSchoolAssociateDeactivated,
      hasPermission,
      hasCampusPermission,
      isImpersonating,
      loginWithCredentials,
      logout,
      exitSuperAdminPreview,
      createAssociateAdmin,
      updateAssociateAdmin,
      toggleAssociateAdminStatus,
      deleteAssociateAdmin,
      createSchoolAssociateAdmin,
      updateSchoolAssociateAdmin,
      toggleSchoolAssociateAdminStatus,
      deleteSchoolAssociateAdmin,
      addCashLedgerEntry,
      updateCashLedgerEntry,
      deleteCashLedgerEntry,
      addExpenseCategory,
      renameExpenseCategory,
      deleteExpenseCategory,
      canAccessFeeSlips,
      canAccessPayroll,
      canAccessExpenses,
      state.schools,
      state.plans,
      activePlans,
      scopedTenantPayments,
      state.platformPaymentAccounts,
      mainSchools,
      activeSchool,
      parentSchool,
      activeBranches,
      isTenantLocked,
      tenantLockStatus,
      state.activeRole,
      state.linkedChildren,
      activeChild,
      state.sidebarCollapsed,
      toast,
      billingModalOpen,
      addChildModalOpen,
      state.staffMembers,
      activeStaffMembers,
      state.students,
      activeStudents,
      state.employeeAttendance,
      activeEmployeeAttendance,
      state.studentAttendance,
      activeStudentAttendance,
      state.leaveRequests,
      activeLeaveRequests,
      state.examMarks,
      activeExamMarks,
      state.homeworkItems,
      activeHomeworkItems,
      state.calendarEvents,
      activeCalendarEvents,
      state.lessonPlans,
      activeLessonPlans,
      state.drivers,
      activeDrivers,
      state.driverPayslips,
      activeDriverPayslips,
      state.staffPayslips,
      activeStaffPayslips,
      state.leaveDeductionOverrides,
      state.feeSlips,
      activeFeeSlips,
      state.cashLedgerEntries,
      activeCashLedgerEntries,
      activeBankSettings,
      activeLateFeePolicy,
      state.customSubjectsBySchool,
      activeCustomSubjects,
      availableSubjects,
      state.classSectionsBySchool,
      classSectionsByCampus,
      allCampusSections,
      getSectionsForClass,
      state.staffRolesBySchool,
      campusStaffRoles,
      state.studentSubmissions,
      activeStudentSubmissions,
      scopedSupportTickets,
      createSupportTicket,
      replyToSupportTicket,
      updateSupportTicketStatus,
      openBillingModal,
      closeBillingModal,
      openAddChildModal,
      closeAddChildModal,
      setActiveSchoolId,
      setActiveRole,
      setActiveChildId,
      linkChild,
      setSidebarCollapsed,
      registerMainSchool,
      addBranchSchool,
      toggleSchoolActiveStatus,
      activateSubscriptionPlan,
      markTrialExpired,
      resetSchoolTrial,
      extendSchoolTrial,
      createPlan,
      updatePlan,
      deletePlan,
      togglePlanPopular,
      togglePlanArchived,
      updateTenantControls,
      setTenantModuleOverride,
      recordTenantPayment,
      updatePlatformPaymentAccounts,
      submitSubscriptionPayment,
      approveSubscriptionPayment,
      rejectSubscriptionPayment,
      addStaffMember,
      updateStaffMember,
      updateStaffClassAssignments,
      addStudent,
      updateStudentDetails,
      resetStudentPassword,
      saveEmployeeAttendance,
      updateSchoolAttendanceGeofence,
      recordSelfGpsAttendance,
      saveStudentAttendance,
      applyLeaveRequest,
      decideLeaveRequest,
      approvePaidLeave,
      approveUnpaidLeave,
      approveStudentLeave,
      rejectLeaveRequest,
      reviewLeaveRequest,
      saveExamMarks,
      publishExamMarks,
      createHomework,
      toggleHomeworkComplete,
      submitStudentHomeworkPdf,
      removeStudentHomeworkPdf,
      addCalendarEvent,
      deleteCalendarEvent,
      createLessonPlan,
      updateLessonPlan,
      updateLessonPlanStatus,
      reviewLessonPlan,
      addDriver,
      updateDriver,
      deleteDriver,
      assignStudentToDriver,
      createFeeSlip,
      updateFeeSlipStatus,
      updateFeeSlipExtraCharges,
      updateFeeSlipLateFee,
      bulkCreateFeeVouchers,
      updateBankAccountSettings,
      setActiveBankIbanMode,
      updateLateFeePolicy,
      upsertDriverPayslip,
      upsertStaffPayslip,
      getEmployeeLeaveDeduction,
      setEmployeeLeaveDeduction,
      addCustomSubject,
      removeCustomSubject,
      addClassSection,
      addSectionToClasses,
      removeClassSection,
      addStaffRole,
      removeStaffRole,
      dismissToast,
      showToast,
      resetDemoData,
    ]
  );

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>;
}

export function useTenant(): TenantContextValue {
  const ctx = useContext(TenantContext);
  if (!ctx) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  return ctx;
}
