import {
  AuthUser,
  CalendarEvent,
  CashLedgerEntry,
  ClassSectionsBySchool,
  ClassSectionsMap,
  DEFAULT_CLASS_SECTIONS,
  DEFAULT_STAFF_ROLES,
  DriverPayslipRecord,
  DriverRecord,
  EmployeeAttendanceRecord,
  ExamMarkRecord,
  FeeSlip,
  HomeworkItem,
  LeaveRequest,
  LessonPlan,
  School,
  SchoolAssociateModuleKey,
  SUBSCRIPTION_PLANS,
  StaffMember,
  StaffPayslipRecord,
  StaffRolesBySchool,
  StudentAttendanceRecord,
  StudentRecord,
  SubscriptionPlan,
  SUPPORT_DESK_EMAIL,
  SUPPORT_DESK_HOURS,
  SupportTicket,
  UserRole,
  calculateFeeSlipTotals,
  canViewFinancials as roleCanViewFinancials,
  computePayslipNetPayable,
  formatIsoDateReadable,
  formatNumber,
  formatPKR,
  getTodayIsoDate,
  hasSupportPermission,
  isLeaveApproved,
  isStudentAssignedToTeacher,
  normalizeAssignedClasses,
  normalizeAssignedSections,
  normalizeClassLabel,
  normalizeDriverTransportType,
  normalizePlanBranchLimits,
  normalizeSectionName,
  normalizeStaffRoleName,
  resolveLeavePayType,
  resolveSchoolPlan,
  sortSectionLabels,
  sortStaffRoleLabels,
} from './types';

/* ============================================================================
 * PUBLIC INTERFACES & TYPES
 * ========================================================================== */

export interface AiAssistantSnapshotAttendance {
  studentAttendance?: StudentAttendanceRecord[];
  employeeAttendance?: EmployeeAttendanceRecord[];
}

export interface AiAssistantPayrollEntryLike {
  id?: string;
  schoolId?: string;
  staffId?: string;
  driverId?: string;
  payMonth?: string;
  baseSalary?: number;
  monthlySalary?: number;
  bonus?: number;
  deductions?: number;
  netPayable?: number;
  status?: string;
}

export interface AiAssistantContextSnapshot {
  activeRole: UserRole;
  activeDisplayRoleLabel?: string;
  canViewFinancials?: boolean;
  schoolId?: string;
  schoolName: string;
  schoolCity?: string;
  activeUser?: AuthUser | null;
  currentStaffMember?: StaffMember | null;
  currentStudent?: StudentRecord | null;
  students?: StudentRecord[];
  staffMembers?: StaffMember[];
  classSectionsBySchool?: ClassSectionsBySchool | ClassSectionsMap;
  classSectionsByCampus?: ClassSectionsMap;
  staffRolesBySchool?: StaffRolesBySchool;
  campusStaffRoles?: string[];
  drivers?: DriverRecord[];
  attendance?: AiAssistantSnapshotAttendance | StudentAttendanceRecord[];
  studentAttendance?: StudentAttendanceRecord[];
  employeeAttendance?: EmployeeAttendanceRecord[];
  leaves?: LeaveRequest[];
  homework?: HomeworkItem[];
  lessonPlans?: LessonPlan[];
  marks?: ExamMarkRecord[];
  calendarEvents?: CalendarEvent[];
  payroll?: AiAssistantPayrollEntryLike[];
  payslips?: Array<StaffPayslipRecord | DriverPayslipRecord | AiAssistantPayrollEntryLike>;
  staffPayslips?: StaffPayslipRecord[];
  driverPayslips?: DriverPayslipRecord[];
  feeSlips?: FeeSlip[];
  cashLedgerEntries?: CashLedgerEntry[];
  allowedCampusModules?: SchoolAssociateModuleKey[];
  activeSchool?: School | null;
  schools?: School[];
  plans?: SubscriptionPlan[];
  allStudents?: StudentRecord[];
  allStaffMembers?: StaffMember[];
  allFeeSlips?: FeeSlip[];
  allDrivers?: DriverRecord[];
  allStudentAttendance?: StudentAttendanceRecord[];
  allEmployeeAttendance?: EmployeeAttendanceRecord[];
  allStaffPayslips?: StaffPayslipRecord[];
  allDriverPayslips?: DriverPayslipRecord[];
  allCashLedgerEntries?: CashLedgerEntry[];
  allClassSectionsBySchool?: ClassSectionsBySchool;
  supportTickets?: SupportTicket[];
}

export interface BranchDriverEntry {
  id: string;
  name: string;
  driverName: string;
  phone: string;
  contactNo: string;
  cnic?: string;
  licenseNumber?: string;
  vanName: string;
  vehicleNumber: string;
  vehicleType: 'School Van' | 'Outsourced';
  routeName: string;
  route: string;
  assignedStudentsCount: number;
  status: string;
  monthlySalaryPkr?: number;
  ratePkr?: number;
  schoolId: string;
  campusName: string;
}

export interface BranchStudentEntry {
  id: string;
  admissionNo: string;
  name: string;
  gender?: string;
  className: string;
  section: string;
  fatherName?: string;
  motherName?: string;
  guardianName?: string;
  contactPhone?: string;
  guardianEmail?: string;
  portalLoginId?: string;
  admissionDate?: string;
  status: string;
  assignedTransport?: string;
  monthlyFeePkr?: number;
  pendingDuesPkr?: number;
  schoolId: string;
  campusName: string;
}

export interface BranchStaffEntry {
  id: string;
  name: string;
  role: string;
  department?: string;
  phone?: string;
  email?: string;
  joiningDate?: string;
  shiftTiming?: string;
  assignedClasses?: string[];
  leaveBalance?: number;
  status: string;
  monthlySalaryPkr?: number;
  latestPayrollStatus?: string;
  schoolId: string;
  campusName: string;
}

export interface BranchTodayAttendanceSummary {
  students: {
    markedCount: number;
    present: number;
    absent: number;
    late: number;
    leave: number;
  };
  employees: {
    markedCount: number;
    present: number;
    absent: number;
    halfDay: number;
    onLeave: number;
  };
}

export interface BranchNetworkBranchSummary {
  id: string;
  name: string;
  city: string;
  campusLevel: 'Branch Campus' | 'Main Campus';
  status: string;
  principalOrHead: string;
  totalStudents: number;
  totalStaff: number;
  totalDrivers: number;
  activeClassesCount: number;
  classes: string[];
  todayAttendanceSummary: BranchTodayAttendanceSummary;
  pendingFeeDuesPkr?: number;
  monthlyExpensesPkr?: number;
  totalExpensesPkr?: number;
  payrollTotalPkr?: number;
  drivers: BranchDriverEntry[];
  students: BranchStudentEntry[];
  staff: BranchStaffEntry[];
}

export interface BranchNetworkOverview {
  isMainCampus: boolean;
  mainCampusName: string;
  mainCampusCity: string;
  totalLinkedBranches: number;
  networkTotalStudents: number;
  networkTotalStaff: number;
  networkTotalDrivers: number;
  networkPendingFeeDuesPkr?: number;
  branches: BranchNetworkBranchSummary[];
}

export interface SubscriptionCurrentPlanInfo {
  id: string;
  name: string;
  code: string;
  billingCycle: string;
  status: string;
  maxStudents: number | null;
  currentStudents: number;
  maxStaff: number | null;
  currentStaff: number;
  maxBranches: number | null;
  currentBranches: number;
  multiBranchEnabled: boolean;
  branchAllowanceLabel: string;
  monthlyPricePkr: number;
  yearlyMonthlyPricePkr: number;
  yearlyTotalPricePkr: number;
  features: string[];
}

export interface SubscriptionAvailablePlanInfo {
  id: string;
  name: string;
  code: string;
  audience: string;
  monthlyPricePkr: number;
  yearlyMonthlyPricePkr: number;
  yearlyTotalPricePkr: number;
  maxStudents: number | null;
  maxStaff: number | null;
  maxBranches: number | null;
  multiBranchEnabled: boolean;
  branchAllowanceLabel: string;
  features: string[];
}

export interface SubscriptionOverview {
  currentPlan: SubscriptionCurrentPlanInfo;
  availablePlans: SubscriptionAvailablePlanInfo[];
  branchUpgradePlanNames: string[];
}

function getSchoolReadableStatus(school: School): string {
  if (school.isActive === false) return 'Suspended';
  if (school.subscriptionStatus === 'active') return 'Active';
  if (school.subscriptionStatus === 'trial') return 'Trial';
  return 'Expired';
}

function countActiveClassesForSchool(
  school: School,
  allClassSections?: ClassSectionsBySchool
): number {
  const campusMap = allClassSections?.[school.id];
  if (campusMap && typeof campusMap === 'object') {
    const activeCount = Object.values(campusMap).filter(
      (sections) => Array.isArray(sections) && sections.length > 0
    ).length;
    if (activeCount > 0) return activeCount;
  }
  return Math.max(0, Math.round(Number(school.stats?.classesCount) || 0));
}

function computePendingDuesForSchool(feeSlips: FeeSlip[] | undefined, schoolId: string): number {
  if (!Array.isArray(feeSlips)) return 0;
  let total = 0;
  for (const slip of feeSlips) {
    if (slip.schoolId !== schoolId) continue;
    const totals = calculateFeeSlipTotals({
      tuitionFee: slip.tuitionFee ?? 0,
      transportFee: slip.transportFee ?? 0,
      otherCharges: slip.otherCharges ?? 0,
      discount: slip.discount ?? 0,
      paidAmount: slip.paidAmount ?? 0,
    });
    total += totals.balanceDue;
  }
  return total;
}

function extractOptionalStringField(record: object, keys: string[]): string | undefined {
  const rec = record as Record<string, unknown>;
  for (const key of keys) {
    const val = rec[key];
    if (typeof val === 'string' && val.trim()) {
      return val.trim();
    }
  }
  return undefined;
}

function listActiveClassLabelsForSchool(
  school: School,
  allClassSections?: ClassSectionsBySchool
): string[] {
  const campusMap = allClassSections?.[school.id];
  if (!campusMap || typeof campusMap !== 'object') return [];
  const labels: string[] = [];
  for (const [cls, sections] of Object.entries(campusMap)) {
    if (Array.isArray(sections) && sections.length > 0) {
      labels.push(`${normalizeClassLabel(cls)} (${sortSectionLabels(sections).join(', ')})`);
    }
  }
  return labels;
}

function computeBranchExpensesTotals(
  entries: CashLedgerEntry[] | undefined,
  schoolId: string,
  monthPrefix: string
): { monthlyExpensesPkr: number; totalExpensesPkr: number } {
  if (!Array.isArray(entries)) {
    return { monthlyExpensesPkr: 0, totalExpensesPkr: 0 };
  }
  let monthly = 0;
  let total = 0;
  for (const e of entries) {
    if (e.tenantId !== schoolId || e.type === 'CASH_IN') continue;
    const amt = Math.max(0, Math.round(Number(e.amountPkr) || 0));
    total += amt;
    if (typeof e.date === 'string' && e.date.startsWith(monthPrefix)) {
      monthly += amt;
    }
  }
  return { monthlyExpensesPkr: monthly, totalExpensesPkr: total };
}

/**
 * Strictly builds multi-branch network overview ONLY for:
 * - Root Main Campus `SCHOOL_ADMIN` (`!activeSchool.parentSchoolId`)
 * - `SUPER_ADMIN`
 * Returns `undefined` for Level-2 child branch principals, TEACHER, SCHOOL_ASSOCIATE_ADMIN, and STUDENT_PARENT.
 */
export function buildBranchNetworkOverview(
  snapshot: AiAssistantContextSnapshot
): BranchNetworkOverview | undefined {
  const role = snapshot.activeRole;
  const activeSchool = snapshot.activeSchool ?? null;
  const isChildBranch = Boolean(activeSchool?.parentSchoolId);

  if (role !== 'SUPER_ADMIN' && role !== 'SCHOOL_ADMIN') {
    return undefined;
  }
  if (role === 'SCHOOL_ADMIN' && isChildBranch) {
    return undefined;
  }

  const today = getTodayIsoDate();
  const currentMonthPrefix = today.slice(0, 7);
  const schools = Array.isArray(snapshot.schools) ? snapshot.schools : [];
  const activeSchoolId = activeSchool?.id || snapshot.schoolId || '';
  const allowFinancial =
    roleCanViewFinancials(role) &&
    (snapshot.canViewFinancials === undefined ? true : Boolean(snapshot.canViewFinancials));

  const studentsSource = Array.isArray(snapshot.allStudents)
    ? snapshot.allStudents
    : Array.isArray(snapshot.students)
    ? snapshot.students
    : [];
  const staffSource = Array.isArray(snapshot.allStaffMembers)
    ? snapshot.allStaffMembers
    : Array.isArray(snapshot.staffMembers)
    ? snapshot.staffMembers
    : [];
  const driversSource = Array.isArray(snapshot.allDrivers)
    ? snapshot.allDrivers
    : Array.isArray(snapshot.drivers)
    ? snapshot.drivers
    : [];
  const studentAttendanceSource = Array.isArray(snapshot.allStudentAttendance)
    ? snapshot.allStudentAttendance
    : Array.isArray(snapshot.studentAttendance)
    ? snapshot.studentAttendance
    : [];
  const employeeAttendanceSource = Array.isArray(snapshot.allEmployeeAttendance)
    ? snapshot.allEmployeeAttendance
    : Array.isArray(snapshot.employeeAttendance)
    ? snapshot.employeeAttendance
    : [];
  const feeSlipsSource =
    allowFinancial && Array.isArray(snapshot.allFeeSlips)
      ? snapshot.allFeeSlips
      : allowFinancial && Array.isArray(snapshot.feeSlips)
      ? snapshot.feeSlips
      : undefined;
  const staffPayslipsSource =
    allowFinancial && Array.isArray(snapshot.allStaffPayslips)
      ? snapshot.allStaffPayslips
      : allowFinancial && Array.isArray(snapshot.staffPayslips)
      ? snapshot.staffPayslips
      : [];
  const cashLedgerSource =
    allowFinancial && Array.isArray(snapshot.allCashLedgerEntries)
      ? snapshot.allCashLedgerEntries
      : allowFinancial && Array.isArray(snapshot.cashLedgerEntries)
      ? snapshot.cashLedgerEntries
      : undefined;
  const sectionsBySchool =
    snapshot.allClassSectionsBySchool ??
    (snapshot.classSectionsBySchool &&
    typeof snapshot.classSectionsBySchool === 'object' &&
    !Object.values(snapshot.classSectionsBySchool).every((v) => Array.isArray(v))
      ? (snapshot.classSectionsBySchool as ClassSectionsBySchool)
      : undefined);

  const hasAllStudentsProp = Array.isArray(snapshot.allStudents);
  const hasAllStaffProp = Array.isArray(snapshot.allStaffMembers);
  const hasAllDriversProp = Array.isArray(snapshot.allDrivers);

  const latestStaffPayslipById = new Map<string, { payMonth: string; status: string; netPayablePkr: number }>();
  if (allowFinancial) {
    for (const ps of staffPayslipsSource) {
      const prev = latestStaffPayslipById.get(ps.staffId);
      if (!prev || String(ps.payMonth || '') >= prev.payMonth) {
        latestStaffPayslipById.set(ps.staffId, {
          payMonth: String(ps.payMonth || ''),
          status: String(ps.status || 'Pending'),
          netPayablePkr: computePayslipNetPayable(ps.baseSalary, ps.bonus, ps.deductions),
        });
      }
    }
  }

  const targetSchools =
    role === 'SUPER_ADMIN'
      ? schools.filter((s) => s.id !== activeSchoolId)
      : schools.filter((s) => Boolean(activeSchoolId) && s.parentSchoolId === activeSchoolId);

  const buildPendingByStudent = (branchId: string): Map<string, number> => {
    const map = new Map<string, number>();
    if (!feeSlipsSource) return map;
    for (const slip of feeSlipsSource) {
      if (slip.schoolId !== branchId || !slip.studentId) continue;
      const totals = calculateFeeSlipTotals({
        tuitionFee: slip.tuitionFee ?? 0,
        transportFee: slip.transportFee ?? 0,
        otherCharges: slip.otherCharges ?? 0,
        discount: slip.discount ?? 0,
        paidAmount: slip.paidAmount ?? 0,
      });
      map.set(slip.studentId, (map.get(slip.studentId) ?? 0) + totals.balanceDue);
    }
    return map;
  };

  const branches: BranchNetworkBranchSummary[] = targetSchools.map((branch) => {
    const branchStudentsRaw = studentsSource.filter((s) => s.schoolId === branch.id);
    const branchStaffRaw = staffSource.filter((m) => m.schoolId === branch.id);
    const branchDriversRaw = driversSource.filter((d) => d.schoolId === branch.id);
    const driverById = new Map(branchDriversRaw.map((d) => [d.id, d]));
    const pendingByStudent = buildPendingByStudent(branch.id);

    const classes = listActiveClassLabelsForSchool(branch, sectionsBySchool);
    const activeClassesCount =
      classes.length > 0 ? classes.length : countActiveClassesForSchool(branch, sectionsBySchool);

    const branchStuToday = studentAttendanceSource.filter(
      (r) => r.schoolId === branch.id && r.date === today
    );
    const branchEmpToday = employeeAttendanceSource.filter(
      (r) => r.schoolId === branch.id && r.date === today
    );

    const drivers: BranchDriverEntry[] = branchDriversRaw.map((d) => {
      const isSchoolVan = normalizeDriverTransportType(d.transportType, d.vanType) === 'SCHOOL_VAN';
      const linkedCount =
        branchStudentsRaw.filter((s) => s.assignedDriverId === d.id).length ||
        d.assignedStudentsCount ||
        0;
      const cnic = extractOptionalStringField(d, ['cnic', 'driverCnic']);
      const licenseNumber = extractOptionalStringField(d, ['licenseNumber', 'licenseNo', 'drivingLicense']);
      const route = d.routeArea || '—';
      const salary = isSchoolVan ? Math.max(0, Math.round(Number(d.monthlySalary) || 0)) : 0;
      return {
        id: d.id,
        name: d.driverName,
        driverName: d.driverName,
        phone: d.contactNo || '—',
        contactNo: d.contactNo || '—',
        ...(cnic ? { cnic } : {}),
        ...(licenseNumber ? { licenseNumber } : {}),
        vanName: d.vanName || '—',
        vehicleNumber: d.vehicleNumber || '—',
        vehicleType: isSchoolVan ? 'School Van' : 'Outsourced',
        routeName: route,
        route,
        assignedStudentsCount: linkedCount,
        status: d.status || 'Active',
        ...(allowFinancial ? { monthlySalaryPkr: salary, ratePkr: salary } : {}),
        schoolId: branch.id,
        campusName: branch.name,
      };
    });

    const students: BranchStudentEntry[] = branchStudentsRaw.map((s) => {
      const assignedDriver = s.assignedDriverId ? driverById.get(s.assignedDriverId) : undefined;
      return {
        id: s.id,
        admissionNo: s.admissionNo,
        name: s.name,
        ...(s.gender ? { gender: s.gender } : {}),
        className: normalizeClassLabel(s.className),
        section: s.section,
        ...(s.fatherName || s.parentName ? { fatherName: s.fatherName || s.parentName } : {}),
        ...(s.motherName ? { motherName: s.motherName } : {}),
        ...(s.guardianName ? { guardianName: s.guardianName } : {}),
        ...(s.contactPhone || s.phone ? { contactPhone: s.contactPhone || s.phone } : {}),
        ...(s.guardianEmail || s.parentEmail
          ? { guardianEmail: s.guardianEmail || s.parentEmail }
          : {}),
        ...(s.loginId ? { portalLoginId: s.loginId } : {}),
        ...(s.admissionDate ? { admissionDate: formatIsoDateReadable(s.admissionDate) } : {}),
        status: s.status || 'Active',
        ...(assignedDriver
          ? {
              assignedTransport: `${assignedDriver.vanName} (${assignedDriver.driverName}${
                assignedDriver.routeArea ? ` · ${assignedDriver.routeArea}` : ''
              })`,
            }
          : {}),
        ...(allowFinancial
          ? {
              monthlyFeePkr: Math.max(0, Math.round(Number(s.monthlyFee) || 0)),
              pendingDuesPkr: pendingByStudent.get(s.id) ?? 0,
            }
          : {}),
        schoolId: branch.id,
        campusName: branch.name,
      };
    });

    const staff: BranchStaffEntry[] = branchStaffRaw.map((m) => {
      const latestSlip = latestStaffPayslipById.get(m.id);
      return {
        id: m.id,
        name: m.name,
        role: normalizeStaffRoleName(m.roleTitle) || 'Staff',
        ...(m.department ? { department: m.department } : {}),
        ...(m.phone ? { phone: m.phone } : {}),
        ...(m.email ? { email: m.email } : {}),
        ...(m.joiningDate ? { joiningDate: formatIsoDateReadable(m.joiningDate) } : {}),
        ...(m.shiftStartTime && m.shiftEndTime
          ? { shiftTiming: `${m.shiftStartTime} – ${m.shiftEndTime}` }
          : {}),
        ...(Array.isArray(m.assignedClasses) && m.assignedClasses.length > 0
          ? { assignedClasses: m.assignedClasses }
          : {}),
        ...(typeof m.leaveBalance === 'number' ? { leaveBalance: m.leaveBalance } : {}),
        status: m.status || 'Active',
        ...(allowFinancial
          ? {
              monthlySalaryPkr: Math.max(0, Math.round(Number(m.monthlySalary) || 0)),
              ...(latestSlip
                ? {
                    latestPayrollStatus: `${latestSlip.status} (${latestSlip.payMonth} · PKR ${latestSlip.netPayablePkr.toLocaleString('en-US')})`,
                  }
                : {}),
            }
          : {}),
        schoolId: branch.id,
        campusName: branch.name,
      };
    });

    const totalStudents = hasAllStudentsProp
      ? branchStudentsRaw.length
      : Math.max(branchStudentsRaw.length, Math.round(Number(branch.stats?.studentsCount) || 0));
    const totalStaff = hasAllStaffProp
      ? branchStaffRaw.length
      : Math.max(branchStaffRaw.length, Math.round(Number(branch.stats?.staffCount) || 0));
    const totalDrivers = hasAllDriversProp ? branchDriversRaw.length : drivers.length;

    const staffPayrollRoll = branchStaffRaw.reduce(
      (sum, m) => sum + Math.max(0, Math.round(Number(m.monthlySalary) || 0)),
      0
    );
    const driverPayrollRoll = branchDriversRaw
      .filter((d) => normalizeDriverTransportType(d.transportType, d.vanType) === 'SCHOOL_VAN')
      .reduce((sum, d) => sum + Math.max(0, Math.round(Number(d.monthlySalary) || 0)), 0);
    const expTotals = computeBranchExpensesTotals(cashLedgerSource, branch.id, currentMonthPrefix);

    const summary: BranchNetworkBranchSummary = {
      id: branch.id,
      name: branch.name,
      city: branch.city || '—',
      campusLevel: branch.parentSchoolId ? 'Branch Campus' : 'Main Campus',
      status: getSchoolReadableStatus(branch),
      principalOrHead: branch.adminName || '—',
      totalStudents,
      totalStaff,
      totalDrivers,
      activeClassesCount,
      classes,
      todayAttendanceSummary: {
        students: {
          markedCount: branchStuToday.length,
          present: branchStuToday.filter((r) => r.status === 'Present').length,
          absent: branchStuToday.filter((r) => r.status === 'Absent').length,
          late: branchStuToday.filter((r) => r.status === 'Late').length,
          leave: branchStuToday.filter((r) => r.status === 'Leave').length,
        },
        employees: {
          markedCount: branchEmpToday.length,
          present: branchEmpToday.filter((r) => r.status === 'Present').length,
          absent: branchEmpToday.filter((r) => r.status === 'Absent').length,
          halfDay: branchEmpToday.filter((r) => r.status === 'Half Day').length,
          onLeave: branchEmpToday.filter((r) => r.status === 'On Leave').length,
        },
      },
      drivers,
      students,
      staff,
    };

    if (allowFinancial) {
      if (feeSlipsSource) {
        summary.pendingFeeDuesPkr = computePendingDuesForSchool(feeSlipsSource, branch.id);
      }
      if (cashLedgerSource) {
        summary.monthlyExpensesPkr = expTotals.monthlyExpensesPkr;
        summary.totalExpensesPkr = expTotals.totalExpensesPkr;
      }
      summary.payrollTotalPkr = staffPayrollRoll + driverPayrollRoll;
    }

    return summary;
  });

  const mainStudents = hasAllStudentsProp
    ? studentsSource.filter((s) => s.schoolId === activeSchoolId).length
    : (snapshot.students ?? []).length;
  const mainStaff = hasAllStaffProp
    ? staffSource.filter((m) => m.schoolId === activeSchoolId).length
    : (snapshot.staffMembers ?? []).length;
  const mainDrivers = hasAllDriversProp
    ? driversSource.filter((d) => d.schoolId === activeSchoolId).length
    : (snapshot.drivers ?? []).length;
  const mainPending =
    allowFinancial && feeSlipsSource
      ? computePendingDuesForSchool(feeSlipsSource, activeSchoolId)
      : undefined;

  const networkTotalStudents =
    mainStudents + branches.reduce((sum, b) => sum + b.totalStudents, 0);
  const networkTotalStaff =
    mainStaff + branches.reduce((sum, b) => sum + b.totalStaff, 0);
  const networkTotalDrivers =
    mainDrivers + branches.reduce((sum, b) => sum + b.totalDrivers, 0);
  const networkPendingFeeDuesPkr =
    allowFinancial && feeSlipsSource
      ? (mainPending ?? 0) + branches.reduce((sum, b) => sum + (b.pendingFeeDuesPkr ?? 0), 0)
      : undefined;

  return {
    isMainCampus: !isChildBranch,
    mainCampusName: activeSchool?.name || snapshot.schoolName || 'Main Campus',
    mainCampusCity: activeSchool?.city || snapshot.schoolCity || '—',
    totalLinkedBranches: branches.length,
    networkTotalStudents,
    networkTotalStaff,
    networkTotalDrivers,
    ...(networkPendingFeeDuesPkr !== undefined ? { networkPendingFeeDuesPkr } : {}),
    branches,
  };
}

/**
 * Strictly builds subscription plan & feature comparison overview ONLY for:
 * - `SCHOOL_ADMIN`
 * - `SUPER_ADMIN`
 * Returns `undefined` for `STUDENT_PARENT`, `TEACHER`, `SCHOOL_ASSOCIATE_ADMIN`, and `ASSOCIATE_ADMIN`.
 */
export function buildSubscriptionOverview(
  snapshot: AiAssistantContextSnapshot
): SubscriptionOverview | undefined {
  const role = snapshot.activeRole;
  if (role !== 'SUPER_ADMIN' && role !== 'SCHOOL_ADMIN') {
    return undefined;
  }

  const rawPlans =
    Array.isArray(snapshot.plans) && snapshot.plans.length > 0
      ? snapshot.plans.filter((p) => p.isActive !== false)
      : SUBSCRIPTION_PLANS;
  const normalizedPlans = (rawPlans.length > 0 ? rawPlans : SUBSCRIPTION_PLANS).map(
    normalizePlanBranchLimits
  );

  const activeSchool = snapshot.activeSchool ?? null;
  const activeSchoolId = activeSchool?.id || snapshot.schoolId || '';
  const schools = Array.isArray(snapshot.schools) ? snapshot.schools : [];

  const matchedPlan =
    (activeSchool ? resolveSchoolPlan(activeSchool, normalizedPlans) : undefined) ??
    normalizedPlans[0];

  const currentStudents = Array.isArray(snapshot.allStudents)
    ? snapshot.allStudents.filter((s) => s.schoolId === activeSchoolId).length
    : (snapshot.students ?? []).length;
  const currentStaff = Array.isArray(snapshot.allStaffMembers)
    ? snapshot.allStaffMembers.filter((m) => m.schoolId === activeSchoolId).length
    : (snapshot.staffMembers ?? []).length;
  const currentBranches =
    activeSchool && !activeSchool.parentSchoolId
      ? schools.filter((s) => s.parentSchoolId === activeSchool.id).length
      : 0;

  const billingCycleRaw = activeSchool?.billingCycle;
  const billingCycleLabel =
    activeSchool?.subscriptionStatus === 'trial'
      ? '7-Day Free Trial'
      : billingCycleRaw === 'yearly'
      ? 'Yearly (20% off)'
      : 'Monthly';

  const statusLabel = activeSchool ? getSchoolReadableStatus(activeSchool) : 'Active';

  const availablePlans: SubscriptionAvailablePlanInfo[] = normalizedPlans.map((p) => ({
    id: p.id,
    name: p.name,
    code: p.code,
    audience: p.audience,
    monthlyPricePkr: Math.max(0, Math.round(Number(p.monthlyPrice) || 0)),
    yearlyMonthlyPricePkr: Math.max(0, Math.round(Number(p.yearlyMonthlyPrice) || 0)),
    yearlyTotalPricePkr: Math.max(0, Math.round((Number(p.yearlyMonthlyPrice) || 0) * 12)),
    maxStudents: p.maxStudents,
    maxStaff: p.maxStaff,
    maxBranches: p.maxBranches,
    multiBranchEnabled: Boolean(p.multiBranchEnabled && p.allowBranches),
    branchAllowanceLabel: p.branchAllowanceLabel,
    features: Array.isArray(p.features) ? p.features : [],
  }));

  const branchUpgradePlanNames = availablePlans
    .filter((p) => p.multiBranchEnabled && (p.maxBranches === null || p.maxBranches > 0))
    .map((p) => p.name);

  return {
    currentPlan: {
      id: matchedPlan.id,
      name: matchedPlan.name,
      code: matchedPlan.code,
      billingCycle: billingCycleLabel,
      status: statusLabel,
      maxStudents: matchedPlan.maxStudents,
      currentStudents,
      maxStaff: matchedPlan.maxStaff,
      currentStaff,
      maxBranches: matchedPlan.maxBranches,
      currentBranches,
      multiBranchEnabled: Boolean(matchedPlan.multiBranchEnabled && matchedPlan.allowBranches),
      branchAllowanceLabel: matchedPlan.branchAllowanceLabel,
      monthlyPricePkr: Math.max(0, Math.round(Number(matchedPlan.monthlyPrice) || 0)),
      yearlyMonthlyPricePkr: Math.max(0, Math.round(Number(matchedPlan.yearlyMonthlyPrice) || 0)),
      yearlyTotalPricePkr: Math.max(
        0,
        Math.round((Number(matchedPlan.yearlyMonthlyPrice) || 0) * 12)
      ),
      features: Array.isArray(matchedPlan.features) ? matchedPlan.features : [],
    },
    availablePlans,
    branchUpgradePlanNames,
  };
}

export interface SupportSummaryTicket {
  ticketCode: string;
  subject: string;
  category: string;
  priority: string;
  status: string;
  campusName: string;
  updatedAt: string;
}

export interface SupportSummary {
  supportEmail: string;
  supportHours: string;
  portalLabel: 'Support & Requests' | 'Support Desk';
  openCount: number;
  inProgressCount: number;
  resolvedCount: number;
  totalCount: number;
  latestTickets: SupportSummaryTicket[];
}

function canSnapshotAccessSupport(snapshot: AiAssistantContextSnapshot): boolean {
  const role = snapshot.activeRole;
  if (role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN') return true;
  if (role === 'SCHOOL_ASSOCIATE_ADMIN') {
    if (snapshot.activeUser) {
      return hasSupportPermission({
        role,
        campusPermissions: snapshot.activeUser.campusPermissions,
        associatePermissions: snapshot.activeUser.associatePermissions,
        isActive: snapshot.activeUser.isActive,
      });
    }
    return (
      Array.isArray(snapshot.allowedCampusModules) &&
      snapshot.allowedCampusModules.includes('support')
    );
  }
  if (role === 'ASSOCIATE_ADMIN') {
    return hasSupportPermission(snapshot.activeUser ?? null);
  }
  return false;
}

/**
 * Strictly builds Direct Support & Custom Requests summary ONLY for:
 * - `SCHOOL_ADMIN` (Principal — scoped to own campus + linked child branches)
 * - `SUPER_ADMIN` (Platform owner — all schools)
 * - `SCHOOL_ASSOCIATE_ADMIN` (ONLY when `'support'` is checked — strictly own campus only)
 * - `ASSOCIATE_ADMIN` (ONLY when `'support'` is checked — all schools)
 * Returns `undefined` for unchecked/inactive Associate Admins, `TEACHER`, `DRIVER`, and `STUDENT_PARENT`.
 */
export function buildSupportSummary(
  snapshot: AiAssistantContextSnapshot
): SupportSummary | undefined {
  const role = snapshot.activeRole;
  if (!canSnapshotAccessSupport(snapshot)) {
    return undefined;
  }

  const rawTickets = Array.isArray(snapshot.supportTickets) ? snapshot.supportTickets : [];
  let scopedTickets = rawTickets;

  if (role === 'SCHOOL_ASSOCIATE_ADMIN') {
    const activeSchoolId = snapshot.activeSchool?.id || snapshot.schoolId || '';
    scopedTickets = activeSchoolId
      ? rawTickets.filter((t) => t.schoolId === activeSchoolId)
      : [];
  } else if (role === 'SCHOOL_ADMIN') {
    const activeSchoolId = snapshot.activeSchool?.id || snapshot.schoolId || '';
    const isRootMain = !snapshot.activeSchool?.parentSchoolId;
    const allowedIds = new Set<string>();
    if (activeSchoolId) {
      allowedIds.add(activeSchoolId);
    }
    if (isRootMain && activeSchoolId && Array.isArray(snapshot.schools)) {
      for (const s of snapshot.schools) {
        if (s.parentSchoolId === activeSchoolId) {
          allowedIds.add(s.id);
        }
      }
    }
    scopedTickets =
      allowedIds.size > 0
        ? rawTickets.filter((t) => allowedIds.has(t.schoolId))
        : rawTickets;
  }

  const openCount = scopedTickets.filter((t) => t.status === 'Open').length;
  const inProgressCount = scopedTickets.filter((t) => t.status === 'In Progress').length;
  const resolvedCount = scopedTickets.filter((t) => t.status === 'Resolved').length;

  const latestTickets: SupportSummaryTicket[] = [...scopedTickets]
    .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))
    .slice(0, 5)
    .map((t) => ({
      ticketCode: t.ticketCode,
      subject: t.subject,
      category: t.category,
      priority: t.priority,
      status: t.status,
      campusName: t.campusName || t.schoolName,
      updatedAt: t.updatedAt,
    }));

  return {
    supportEmail: SUPPORT_DESK_EMAIL,
    supportHours: SUPPORT_DESK_HOURS,
    portalLabel: role === 'SUPER_ADMIN' ? 'Support Desk' : 'Support & Requests',
    openCount,
    inProgressCount,
    resolvedCount,
    totalCount: scopedTickets.length,
    latestTickets,
  };
}

export interface AiAssistantResponse {
  replyText: string;
  copyableDraft?: string;
  draftTitle?: string;
  suggestedFollowUps: string[];
}

export interface AiHistoryTurnLike {
  role: 'user' | 'assistant';
  text: string;
}

/* ============================================================================
 * INTERNAL NORMALIZED SNAPSHOT
 * ========================================================================== */

interface NormalizedSnapshot {
  activeRole: UserRole;
  displayRoleLabel: string;
  canFinancial: boolean;
  schoolId?: string;
  schoolName: string;
  schoolCity?: string;
  activeUser: AuthUser | null;
  students: StudentRecord[];
  staffMembers: StaffMember[];
  classSectionsMap: ClassSectionsMap;
  staffRoles: string[];
  drivers: DriverRecord[];
  studentAttendance: StudentAttendanceRecord[];
  employeeAttendance: EmployeeAttendanceRecord[];
  leaves: LeaveRequest[];
  homework: HomeworkItem[];
  lessonPlans: LessonPlan[];
  marks: ExamMarkRecord[];
  calendarEvents: CalendarEvent[];
  payrollEntries: AiAssistantPayrollEntryLike[];
  staffPayslips: StaffPayslipRecord[];
  driverPayslips: DriverPayslipRecord[];
  feeSlips: FeeSlip[];
  cashLedgerEntries: CashLedgerEntry[];
}

function scopeArrayBySchool<T extends { schoolId?: string }>(
  items: unknown,
  schoolId?: string
): T[] {
  if (!Array.isArray(items)) return [];
  const valid = items.filter((item): item is T => Boolean(item && typeof item === 'object'));
  if (!schoolId) return valid;
  return valid.filter((item) => !item.schoolId || item.schoolId === schoolId);
}

function resolveClassSectionsMap(
  snapshot: AiAssistantContextSnapshot
): ClassSectionsMap {
  if (snapshot.classSectionsByCampus && typeof snapshot.classSectionsByCampus === 'object') {
    return snapshot.classSectionsByCampus;
  }

  const raw = snapshot.classSectionsBySchool;
  if (!raw || typeof raw !== 'object') return {};

  if (snapshot.schoolId && snapshot.schoolId in raw) {
    const byCampus = (raw as ClassSectionsBySchool)[snapshot.schoolId];
    if (byCampus && typeof byCampus === 'object') {
      return byCampus;
    }
  }

  // Detect whether raw is already a ClassSectionsMap (values are string[]) vs ClassSectionsBySchool
  const firstVal = Object.values(raw)[0];
  if (Array.isArray(firstVal)) {
    return raw as ClassSectionsMap;
  }

  // If schoolId omitted and ClassSectionsBySchool passed, merge or pick first campus map
  if (firstVal && typeof firstVal === 'object') {
    return firstVal as ClassSectionsMap;
  }

  return {};
}

function resolveStaffRoles(
  snapshot: AiAssistantContextSnapshot,
  staffMembers: StaffMember[]
): string[] {
  const fromCampus = Array.isArray(snapshot.campusStaffRoles)
    ? snapshot.campusStaffRoles
    : [];
  const fromBySchool =
    snapshot.schoolId &&
    snapshot.staffRolesBySchool &&
    Array.isArray(snapshot.staffRolesBySchool[snapshot.schoolId])
      ? snapshot.staffRolesBySchool[snapshot.schoolId]
      : [];
  const fromStaff = staffMembers.map((s) => s.roleTitle).filter(Boolean);

  return sortStaffRoleLabels([
    ...DEFAULT_STAFF_ROLES,
    ...fromBySchool,
    ...fromCampus,
    ...fromStaff,
  ]);
}

function normalizeSnapshot(snapshot: AiAssistantContextSnapshot): NormalizedSnapshot {
  const schoolId = snapshot.schoolId || snapshot.activeUser?.schoolId || undefined;
  const students = scopeArrayBySchool<StudentRecord>(snapshot.students, schoolId);
  const staffMembers = scopeArrayBySchool<StaffMember>(snapshot.staffMembers, schoolId);

  let studentAttendance: StudentAttendanceRecord[] = [];
  let employeeAttendance: EmployeeAttendanceRecord[] = [];

  if (Array.isArray(snapshot.studentAttendance)) {
    studentAttendance = scopeArrayBySchool<StudentAttendanceRecord>(
      snapshot.studentAttendance,
      schoolId
    );
  } else if (Array.isArray(snapshot.attendance)) {
    studentAttendance = scopeArrayBySchool<StudentAttendanceRecord>(
      snapshot.attendance,
      schoolId
    );
  } else if (snapshot.attendance && typeof snapshot.attendance === 'object') {
    studentAttendance = scopeArrayBySchool<StudentAttendanceRecord>(
      snapshot.attendance.studentAttendance,
      schoolId
    );
    employeeAttendance = scopeArrayBySchool<EmployeeAttendanceRecord>(
      snapshot.attendance.employeeAttendance,
      schoolId
    );
  }

  if (Array.isArray(snapshot.employeeAttendance)) {
    employeeAttendance = scopeArrayBySchool<EmployeeAttendanceRecord>(
      snapshot.employeeAttendance,
      schoolId
    );
  }

  const staffPayslips = scopeArrayBySchool<StaffPayslipRecord>(
    snapshot.staffPayslips,
    schoolId
  );
  const driverPayslips = scopeArrayBySchool<DriverPayslipRecord>(
    snapshot.driverPayslips,
    schoolId
  );
  const genericPayslips = scopeArrayBySchool<AiAssistantPayrollEntryLike>(
    snapshot.payslips,
    schoolId
  );
  const payrollEntries = scopeArrayBySchool<AiAssistantPayrollEntryLike>(
    snapshot.payroll,
    schoolId
  );

  // Double-lock RBAC financial gate: must satisfy both role check and snapshot flag (default true if role allows and flag omitted)
  const roleAllowedFinancial = roleCanViewFinancials(snapshot.activeRole);
  const canFinancial =
    roleAllowedFinancial &&
    (snapshot.canViewFinancials === undefined ? true : Boolean(snapshot.canViewFinancials));

  return {
    activeRole: snapshot.activeRole,
    displayRoleLabel: snapshot.activeDisplayRoleLabel?.trim() || getFallbackRoleLabel(snapshot.activeRole),
    canFinancial,
    schoolId,
    schoolName: snapshot.schoolName?.trim() || 'Active Campus',
    schoolCity: snapshot.schoolCity?.trim() || undefined,
    activeUser: snapshot.activeUser ?? null,
    students,
    staffMembers,
    classSectionsMap: resolveClassSectionsMap(snapshot),
    staffRoles: resolveStaffRoles(snapshot, staffMembers),
    drivers: scopeArrayBySchool<DriverRecord>(snapshot.drivers, schoolId),
    studentAttendance,
    employeeAttendance,
    leaves: scopeArrayBySchool<LeaveRequest>(snapshot.leaves, schoolId),
    homework: scopeArrayBySchool<HomeworkItem>(snapshot.homework, schoolId),
    lessonPlans: scopeArrayBySchool<LessonPlan>(snapshot.lessonPlans, schoolId),
    marks: scopeArrayBySchool<ExamMarkRecord>(snapshot.marks, schoolId),
    calendarEvents: scopeArrayBySchool<CalendarEvent>(snapshot.calendarEvents, schoolId),
    payrollEntries: [...payrollEntries, ...genericPayslips],
    staffPayslips,
    driverPayslips,
    feeSlips: scopeArrayBySchool<FeeSlip>(snapshot.feeSlips, schoolId),
    cashLedgerEntries: Array.isArray(snapshot.cashLedgerEntries)
      ? snapshot.cashLedgerEntries.filter(
          (e): e is CashLedgerEntry =>
            Boolean(e && typeof e === 'object' && (!schoolId || !e.tenantId || e.tenantId === schoolId))
        )
      : [],
  };
}

function getFallbackRoleLabel(role: UserRole): string {
  switch (role) {
    case 'SUPER_ADMIN':
      return 'Super Admin';
    case 'ASSOCIATE_ADMIN':
      return 'Associate Admin';
    case 'SCHOOL_ADMIN':
      return 'Principal';
    case 'SCHOOL_ASSOCIATE_ADMIN':
      return 'School Associate Admin';
    case 'TEACHER':
      return 'Teacher';
    case 'STUDENT_PARENT':
      return 'Parent';
    default:
      return 'Staff';
  }
}

/* ============================================================================
 * ROLE SUGGESTED QUICK PROMPTS
 * ========================================================================== */

export function getSuggestedPromptsForRole(
  activeRole: UserRole,
  canViewFinancials: boolean
): string[] {
  const effectiveFinancial = roleCanViewFinancials(activeRole) && canViewFinancials;

  if (activeRole === 'STUDENT_PARENT') {
    return [
      'My Attendance Summary',
      'My Pending Homework',
      'My Exam Marks',
      'Upcoming School Events',
    ];
  }

  if (activeRole === 'TEACHER') {
    return [
      "Summarize today's attendance for my classes",
      'Check homework & lesson plan status',
      'Check marks entry status',
      'Generate 5 homework questions',
      'Create a lesson plan outline',
      'Draft polite parent-teacher remarks',
    ];
  }

  if (activeRole === 'SCHOOL_ASSOCIATE_ADMIN' || !effectiveFinancial) {
    return [
      "Give me today's campus summary",
      'Who is absent today?',
      'Show pending leave requests',
      'Show transport vans & drivers',
      'List classes, sections & HR roles',
      'Draft an admission reminder',
    ];
  }

  // SUPER_ADMIN & SCHOOL_ADMIN (Principal)
  return [
    "Give me today's school overview",
    'How much is pending fee dues?',
    'Summarize staff & School Van payroll',
    'Who is absent today & pending leaves?',
    'Show transport fleet & driver summary',
    'Draft a parent PTM WhatsApp notice',
  ];
}

/* ============================================================================
 * KEYWORD & INTENT DETECTION (ENGLISH + ROMAN URDU)
 * ========================================================================== */

function normalizeQuery(raw: string): string {
  return (raw ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function matchesAny(text: string, patterns: RegExp[]): boolean {
  return patterns.some((re) => re.test(text));
}

export function isFinancialQuery(q: string): boolean {
  // Explicitly allow "paid leave" / "unpaid leave" / "leave balance" HR queries when no money terms are present
  const hasMoneyTerm = matchesAny(q, [
    /\bsalar(?:y|ies)\b/,
    /\bpayroll\b/,
    /\bpayslips?\b/,
    /\btankhw(?:a|ah)\b/,
    /\bwages?\b/,
    /\bcompensation\b/,
    /\bpay\s*(?:slip|slips|roll|scale|check|cheque|ment|ments|able|out)\b/,
    /\b(?:monthly|staff|teacher|driver|van|his|her|their|total|pending|net|base)\s+pay\b/,
    /\bkitn[aei]\s+pay\b/,
    /\bfees?\b/,
    /\bfee\s*slips?\b/,
    /\btuition\b/,
    /\bvouchers?\b/,
    /\bchallans?\b/,
    /\bdues\b/,
    /\bbaqaya\b/,
    /\bqist\b/,
    /\bcollection(?:s)?\b/,
    /\bcollected\b/,
    /\brevenue\b/,
    /\bincome\b/,
    /\bwasooli\b/,
    /\bkamai\b/,
    /\bpais(?:a|e|ay)\b/,
    /\brupees?\b/,
    /\brupay\b/,
    /\bpkr\b/,
    /\bbudget\b/,
    /\bprofit\b/,
    /\bearning(?:s)?\b/,
    /\bbonuses?\b|\bbonus\b/,
    /\bdeductions?\b/,
    /\bfinancial(?:s)?\b/,
    /\bfinance\b/,
    /\bexpenses?\b/,
    /\bdaily\s*expenses?\b/,
    /\bkharch(?:a|e|ay|oon)?\b/,
    /\bpetty\s*cash\b/,
    /\bcash\s*in\s*hand\b/,
    /\bhard\s*cash\b/,
    /\baccount\s*balance\b/,
    /\bbalance\s*due\b/,
    /\bunpaid\b(?!\s+leaves?\b)/,
  ]);

  if (hasMoneyTerm) return true;
  if (/(?:فیس|خرچہ|خرچے|اخراجات|تنخواہ|چالان|واؤچر|بقایا|وصولی|پیسہ|پیسے|روپے|پے\s*رول|نقدی|مالی)/.test(q)) {
    return true;
  }

  // Catch "how much ... earn / paid / charge / cost / spend"
  if (/\bhow\s+much\b.*\b(?:earn|earning|paid|cost|charge|owe|owing|spend|spent)\b/.test(q)) {
    return true;
  }

  return false;
}

function detectRomanUrdu(q: string): boolean {
  if (/[\u0600-\u06FF]/.test(q)) return true;
  return matchesAny(q, [
    /\b(?:assalam|assalamu|aoa|salam|salaam|walaikum)\b/,
    /\b(?:mujh\s*s[ey]|mujhse|mujhe|mjhy|aap|tum|hum|mera|meri|mere|apna|apni|apne|hamara|hamari)\b/,
    /\b(?:baat\s*kr|baat\s*kar|kr\s*skt[ey]|kar\s*sakt[ey]|btao|batao|bataiye|bataen|bata)\b/,
    /\b(?:kya|kia|kyun|kaise|kaisi|kahan|kitn[aei]|kab|kon|kaun|bary|baare|bare)\b/,
    /\b(?:naam|chalani|chala|mukammal|poora|dakhla|guidance\s+do|ki\s+guidance|ke\s+naam|ka\s+naam|ki\s+report)\b/,
    /\b(?:haal|theek|shukriya|meherbani|madad|ji\s*bilkul|haan|han|nahi|nai)\b/,
    /\b(?:hai|hain|ho|hun|hoon|tha|thi|hoga|hogi|aaj|kal|bach[ae]|bachay|talba|ustad|amla)\b/,
    /\b(?:hazri|haziri|chutti|kharch|kharcha|tankhwah|tankhwa|baqaya|wasooli|gaari|hisaab|hisab)\b/,
  ]);
}

function detectLanguageSwitchIntent(q: string): 'en' | 'ur' | null {
  const wantsEnglish = matchesAny(q, [
    /\blet'?s?\s+talk\s+in\s+english\b/,
    /\btalk\s+in\s+english\b/,
    /\bspeak\s+in\s+english\b/,
    /\benglish\s+(?:me|mein)\s+baat\b/,
    /\bswitch\s+to\s+english\b/,
    /\bin\s+english\s*(?:please|pls)?$/,
    /\buse\s+english\b/,
  ]);
  if (wantsEnglish) return 'en';

  const wantsRomanUrdu = matchesAny(q, [
    /\broman\s+urdu\s+(?:me|mein)\s+baat\b/,
    /\b(?:roman\s+)?urdu\s+(?:me|mein)\s+baat\b/,
    /\bswitch\s+to\s+(?:roman\s+)?urdu\b/,
    /\btalk\s+in\s+(?:roman\s+)?urdu\b/,
    /\bspeak\s+in\s+(?:roman\s+)?urdu\b/,
    /\buse\s+(?:roman\s+)?urdu\b/,
  ]);
  if (wantsRomanUrdu) return 'ur';

  return null;
}

function buildLanguageSwitchReply(
  targetLang: 'en' | 'ur',
  data: NormalizedSnapshot,
  personName?: string | null
): AiAssistantResponse {
  const firstName = extractFriendlyFirstName(personName || data.activeUser?.name);
  const namePart = firstName ? ` ${firstName}` : '';
  const prompts = getSuggestedPromptsForRole(data.activeRole, data.canFinancial).slice(0, 4);

  if (data.activeRole === 'STUDENT_PARENT') {
    return {
      replyText:
        targetLang === 'en'
          ? `Sure${namePart}! Let's continue in English. How can I help with your attendance, homework, published exam marks, or upcoming events at **${data.schoolName}** today?`
          : `Zaroor${namePart}! Ab hum Roman Urdu mein baat karte hain. Bataiye main **${data.schoolName}** mein aapki attendance, homework, published exam marks, ya upcoming events ke hawale se kya madad kar sakta hoon?`,
      suggestedFollowUps: prompts,
    };
  }

  return {
    replyText:
      targetLang === 'en'
        ? `Sure${namePart}! Let's continue in English. How can I help you with **${data.schoolName}** today?`
        : `Zaroor${namePart}! Ab hum Roman Urdu mein baat karte hain. Bataiye main **${data.schoolName}** ke hawale se aapki kya madad kar sakta hoon?`,
    suggestedFollowUps: prompts,
  };
}

function extractFriendlyFirstName(fullName?: string | null): string {
  const cleaned = (fullName || '').trim();
  if (!cleaned) return '';
  const parts = cleaned.split(/\s+/);
  if (/^(dr|mr|mrs|ms|miss|prof|sir|madam)\.?$/i.test(parts[0]) && parts[1]) {
    return `${parts[0]} ${parts[1]}`;
  }
  return parts[0];
}

function isSelfIntroQuery(q: string): boolean {
  return matchesAny(q, [
    /\bwho\s+are\s+you\b/,
    /\bwhat\s+are\s+you\b/,
    /\btell\s+me\s+about\s+yourself\b/,
    /\babout\s+yourself\b/,
    /\bintroduce\s+yourself\b/,
    /\btum\s+kon\s+ho\b/,
    /\btum\s+kaun\s+ho\b/,
    /\baap\s+kon\s+ho\b/,
    /\baap\s+kaun\s+ho\b/,
    /\bapne\s+(?:bary|bare|baare)\s+(?:me|mein)\b/,
    /\bapna\s+taaruf\b/,
    /\bwhat\s+can\s+you\s+do\b/,
    /\bkya\s+kar\s+sakt[ey]\b/,
    /\bkia\s+kar\s+sakt[ey]\b/,
  ]);
}

function isAppGuidanceQuery(q: string): boolean {
  return matchesAny(q, [
    /\bguide\s+me\b/,
    /\bhow\s+to\s+use\b/,
    /\bhow\s+does\s+this\s+app\s+work\b/,
    /\bapp(?:lication)?\s+guidance\b/,
    /\bguidance\s+do\b/,
    /\bki\s+guidance\b/,
    /\bapp\s+kaise\s+chal(?:a|ani|ayen|ate)\b/,
    /\bapplication\s+kaise\b/,
    /\bsoftware\s+kaise\b/,
    /\bportal\s+kaise\b/,
    /\bistamal\s+kaise\b/,
    /\buse\s+kaise\b/,
    /\bstep\s+by\s+step\b/,
    /\btutorial\b/,
    /\bonboarding\b/,
    /\bwalkthrough\b/,
    /\bshuru\s+kaise\b/,
  ]);
}

function isNamesOrListQuery(q: string): boolean {
  if (/(?:نام|کون|فہرست|بتاؤ|بتائیں|دکھاؤ)/.test(q)) return true;
  return matchesAny(q, [
    /\bnames?\b/,
    /\bnaam\b/,
    /\bkaun\b/,
    /\bkon\b/,
    /\blist\b/,
    /\bkia\s+hai\b/,
    /\bkya\s+hai\b/,
    /\bwho\s+is\b/,
    /\bwho\s+are\b/,
    /\bwhich\b/,
    /\bbatao\b/,
    /\bbtao\b/,
    /\bdikhao\b/,
  ]);
}

function isEntityDetailQuery(q: string): boolean {
  if (/(?:تفصیل|تفصیلات|معلومات|ریکارڈ|مکمل|پروفائل)/.test(q)) return true;
  return matchesAny(q, [
    /\bdetails?\b/,
    /\btotal\s+details?\b/,
    /\bfull\s+details?\b/,
    /\bmukammal\b/,
    /\bpoori?\s+detail/,
    /\bpuri\s+detail/,
    /\bprofile\b/,
    /\bbio\b/,
    /\brecord\b/,
    /\bdata\b/,
    /\binfo(?:rmation)?\b/,
    /\binki\b/,
    /\bunki\b/,
    /\buski\b/,
    /\biska\b/,
    /\buska\b/,
    /\binke\b/,
    /\bunke\b/,
    /\buske\b/,
    /\bunka\b/,
    /\binka\b/,
    /\babout\s+[a-z]{3,}\b/,
  ]);
}

function hasPronounReference(q: string): boolean {
  return matchesAny(q, [
    /\b(?:inki|unki|uski|iska|uska|inke|unke|uske|unka|inka|his|her|their|him|them)\b/,
  ]);
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const ENTITY_STOP_WORDS = new Set([
  'student',
  'students',
  'staff',
  'teacher',
  'teachers',
  'driver',
  'drivers',
  'class',
  'section',
  'school',
  'academy',
  'campus',
  'total',
  'full',
  'detail',
  'details',
  'profile',
  'record',
  'data',
  'name',
  'naam',
  'info',
  'information',
  'about',
  'kia',
  'kya',
  'hai',
  'hain',
  'batao',
  'btao',
  'give',
  'show',
  'inki',
  'unki',
  'uski',
  'iska',
  'uska',
  'mukammal',
  'poora',
  'poori',
  'puri',
  'van',
  'bus',
  'route',
  'fee',
  'fees',
  'sir',
  'madam',
  'miss',
  'mrs',
  'prof',
  'ali',
]);

function matchesNameInText(textLower: string, fullName: string, extraCodes: string[] = []): number {
  const cleanedFull = fullName.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!cleanedFull) return 0;

  for (const code of extraCodes) {
    const cleanCode = code.trim().toLowerCase();
    if (cleanCode.length >= 4 && textLower.includes(cleanCode)) {
      return 100;
    }
  }

  // Exact full name match gets highest score
  if (cleanedFull.length >= 3 && new RegExp(`\\b${escapeRegExp(cleanedFull)}\\b`, 'i').test(textLower)) {
    return 90;
  }

  // Unique token match (minimum 3 chars, ignoring titles & stop words)
  const tokens = cleanedFull
    .split(/[\s.,/-]+/)
    .filter((tok) => tok.length >= 3 && !ENTITY_STOP_WORDS.has(tok));

  if (tokens.length === 0) return 0;

  let bestTokenScore = 0;
  for (const tok of tokens) {
    if (new RegExp(`\\b${escapeRegExp(tok)}\\b`, 'i').test(textLower)) {
      const score = 40 + Math.min(tok.length, 20);
      if (score > bestTokenScore) bestTokenScore = score;
    }
  }
  return bestTokenScore;
}

type MatchedEntity =
  | { kind: 'student'; student: StudentRecord; score: number }
  | { kind: 'staff'; staff: StaffMember; score: number }
  | { kind: 'driver'; driver: DriverRecord; score: number };

function findBestEntityMatchInText(
  textLower: string,
  candidates: {
    students: StudentRecord[];
    staff: StaffMember[];
    drivers: DriverRecord[];
  }
): MatchedEntity | null {
  let best: MatchedEntity | null = null;

  for (const s of candidates.students) {
    const score = matchesNameInText(textLower, s.name, [s.admissionNo || '']);
    if (score > 0 && (!best || score > best.score)) {
      best = { kind: 'student', student: s, score };
    }
  }

  for (const m of candidates.staff) {
    const score = matchesNameInText(textLower, m.name, [m.id || '']);
    if (score > 0 && (!best || score > best.score)) {
      best = { kind: 'staff', staff: m, score };
    }
  }

  for (const d of candidates.drivers) {
    const score = matchesNameInText(textLower, d.driverName, [d.vehicleNumber || '', d.vanName || '']);
    if (score > 0 && (!best || score > best.score)) {
      best = { kind: 'driver', driver: d, score };
    }
  }

  return best;
}

function buildStudentFullDetailReply(
  stu: StudentRecord,
  data: NormalizedSnapshot,
  isUrdu: boolean,
  options: { isTeacher: boolean; allowFeeDetails: boolean }
): AiAssistantResponse {
  const attRows = data.studentAttendance.filter((r) => r.studentId === stu.id);
  const present = attRows.filter((r) => r.status === 'Present').length;
  const absent = attRows.filter((r) => r.status === 'Absent').length;
  const late = attRows.filter((r) => r.status === 'Late').length;
  const leave = attRows.filter((r) => r.status === 'Leave').length;

  const lines: string[] = [
    isUrdu
      ? `**${stu.name} — Mukammal Student Profile (${data.schoolName})**`
      : `**${stu.name} — Complete Student Profile (${data.schoolName})**`,
    `• **Admission No:** ${stu.admissionNo || '—'}`,
    `• **Name:** ${stu.name}`,
    `• **Gender:** ${stu.gender || '—'}`,
    `• **Class & Section:** ${normalizeClassLabel(stu.className)}${stu.section ? ` · ${stu.section}` : ''}`,
    `• **Father Name:** ${stu.fatherName || stu.parentName || '—'}`,
  ];

  if (!options.isTeacher && stu.motherName) {
    lines.push(`• **Mother Name:** ${stu.motherName}`);
  }
  if (!options.isTeacher && stu.guardianName) {
    lines.push(`• **Guardian Name:** ${stu.guardianName}`);
  }
  lines.push(`• **Contact Phone:** ${stu.contactPhone || stu.phone || '—'}`);
  if (!options.isTeacher && (stu.guardianEmail || stu.parentEmail)) {
    lines.push(`• **Guardian Email:** ${stu.guardianEmail || stu.parentEmail}`);
  }
  if (!options.isTeacher && stu.loginId) {
    lines.push(`• **Portal Login ID:** ${stu.loginId}`);
  }
  if (!options.isTeacher && stu.admissionDate) {
    lines.push(`• **Admission Date:** ${formatIsoDateReadable(stu.admissionDate)}`);
  }
  lines.push(`• **Status:** ${stu.status || 'Active'}`);

  if (attRows.length > 0) {
    lines.push(
      `• **Attendance Summary:** ${formatNumber(present)} Present · ${formatNumber(absent)} Absent · ${formatNumber(late)} Late · ${formatNumber(leave)} Leave`
    );
  }

  if (!options.isTeacher && stu.assignedDriverId) {
    const drv = data.drivers.find((d) => d.id === stu.assignedDriverId);
    if (drv) {
      lines.push(
        `• **Assigned Transport:** ${drv.vanName} (${drv.driverName}${drv.routeArea ? ` · Route: ${drv.routeArea}` : ''})`
      );
    }
  }

  if (options.allowFeeDetails && !options.isTeacher) {
    lines.push(`• **Monthly Fee:** ${formatPKR(Math.max(0, Math.round(Number(stu.monthlyFee) || 0)))}`);
    const stuSlips = data.feeSlips.filter((sl) => sl.studentId === stu.id);
    if (stuSlips.length > 0) {
      const stats = summarizeFeeSlips(stuSlips);
      lines.push(
        `• **Fee Vouchers (${formatNumber(stats.totalSlips)}):** Paid **${formatPKR(stats.totalPaid)}** · Pending Dues **${formatPKR(stats.totalBalanceDue)}**`
      );
    }
  }

  return {
    replyText: lines.join('\n'),
    suggestedFollowUps: options.isTeacher
      ? ["Summarize today's attendance for my classes", 'Check marks entry status']
      : ['Who is absent today?', 'Show transport vans & drivers', 'List staff breakdown by HR role'],
  };
}

function buildStaffFullDetailReply(
  staff: StaffMember,
  data: NormalizedSnapshot,
  isUrdu: boolean,
  options: { allowPayrollDetails: boolean }
): AiAssistantResponse {
  const lines: string[] = [
    isUrdu
      ? `**${staff.name} — Mukammal Staff Profile (${data.schoolName})**`
      : `**${staff.name} — Complete Staff Profile (${data.schoolName})**`,
    `• **Staff Code:** ${staff.id}`,
    `• **Name:** ${staff.name}`,
    `• **Role / Designation:** ${normalizeStaffRoleName(staff.roleTitle) || 'Staff'}`,
    `• **Department:** ${staff.department || '—'}`,
    `• **Phone:** ${staff.phone || '—'}`,
    `• **Email:** ${staff.email || '—'}`,
    `• **Joining Date:** ${staff.joiningDate ? formatIsoDateReadable(staff.joiningDate) : '—'}`,
    `• **Status:** ${staff.status}`,
  ];

  if (staff.shiftStartTime && staff.shiftEndTime) {
    lines.push(`• **Shift Timing:** ${staff.shiftStartTime} – ${staff.shiftEndTime}`);
  }
  if (Array.isArray(staff.assignedClasses) && staff.assignedClasses.length > 0) {
    lines.push(`• **Assigned Classes:** ${staff.assignedClasses.join(', ')}`);
  }
  if (staff.leaveBalance) {
    lines.push(
      `• **Leave Balance:** Casual ${staff.leaveBalance.casual}d · Sick ${staff.leaveBalance.sick}d · Annual ${staff.leaveBalance.annual}d`
    );
  }
  if (options.allowPayrollDetails) {
    lines.push(
      `• **Monthly Salary:** ${formatPKR(Math.max(0, Math.round(Number(staff.monthlySalary) || 0)))}`
    );
    const slips = data.staffPayslips
      .filter((ps) => ps.staffId === staff.id)
      .sort((a, b) => String(b.payMonth || '').localeCompare(String(a.payMonth || '')));
    if (slips[0]) {
      const net = computePayslipNetPayable(slips[0].baseSalary, slips[0].bonus, slips[0].deductions);
      lines.push(
        `• **Latest Payroll Status:** ${slips[0].status} (${slips[0].payMonth} · ${formatPKR(net)})`
      );
    }
  }

  return {
    replyText: lines.join('\n'),
    suggestedFollowUps: ['Show pending leave requests', 'List staff breakdown by HR role', 'Who is absent today?'],
  };
}

function buildDriverFullDetailReply(
  drv: DriverRecord,
  data: NormalizedSnapshot,
  isUrdu: boolean,
  options: { allowPayrollDetails: boolean }
): AiAssistantResponse {
  const isSchoolVan = normalizeDriverTransportType(drv.transportType, drv.vanType) === 'SCHOOL_VAN';
  const linkedCount =
    data.students.filter((s) => s.assignedDriverId === drv.id).length ||
    drv.assignedStudentsCount ||
    0;

  const lines: string[] = [
    isUrdu
      ? `**${drv.driverName} — Mukammal Driver & Vehicle Profile (${data.schoolName})**`
      : `**${drv.driverName} — Complete Driver & Vehicle Profile (${data.schoolName})**`,
    `• **Driver Name:** ${drv.driverName}`,
    `• **Contact Phone:** ${drv.contactNo || '—'}`,
    `• **Van Name:** ${drv.vanName || '—'}`,
    `• **Vehicle Number:** ${drv.vehicleNumber || '—'}`,
    `• **Vehicle Type:** ${isSchoolVan ? 'School Van' : 'Outsourced'}`,
    `• **Route / Area:** ${drv.routeArea || '—'}`,
    `• **Assigned Students:** ${formatNumber(linkedCount)}`,
    `• **Status:** ${drv.status}`,
  ];

  if (options.allowPayrollDetails) {
    lines.push(
      `• **${isSchoolVan ? 'Monthly Salary' : 'School Payroll Rate'}:** ${
        isSchoolVan
          ? formatPKR(Math.max(0, Math.round(Number(drv.monthlySalary) || 0)))
          : 'PKR 0 (Outsourced / Parent-Managed)'
      }`
    );
  }

  return {
    replyText: lines.join('\n'),
    suggestedFollowUps: ['Show transport fleet & driver summary', 'Who is absent today?', 'Show pending leave requests'],
  };
}

function tryHandleEntityDetailLookup(
  q: string,
  rawSnapshot: AiAssistantContextSnapshot,
  data: NormalizedSnapshot,
  history: AiHistoryTurnLike[],
  options: { isTeacher: boolean; teacherStudents?: StudentRecord[] }
): AiAssistantResponse | null {
  const isUrdu = detectRomanUrdu(q);
  const isCampusAssociate = data.activeRole === 'SCHOOL_ASSOCIATE_ADMIN';
  const allowedMods = new Set(rawSnapshot.allowedCampusModules ?? []);

  const canStudents = options.isTeacher
    ? true
    : !isCampusAssociate || allowedMods.has('students');
  const canHr = options.isTeacher ? false : !isCampusAssociate || allowedMods.has('hr');
  const canTransport = options.isTeacher
    ? false
    : !isCampusAssociate || allowedMods.has('transport');

  const allowFeeDetails = options.isTeacher
    ? false
    : data.canFinancial || (isCampusAssociate && allowedMods.has('fees'));
  const allowPayrollDetails = options.isTeacher
    ? false
    : data.canFinancial || (isCampusAssociate && allowedMods.has('payroll'));

  const isRootLeadership =
    !options.isTeacher &&
    (data.activeRole === 'SUPER_ADMIN' ||
      (data.activeRole === 'SCHOOL_ADMIN' && !rawSnapshot.activeSchool?.parentSchoolId));

  const candidates = {
    students: canStudents
      ? options.isTeacher
        ? options.teacherStudents ?? []
        : isRootLeadership && Array.isArray(rawSnapshot.allStudents) && rawSnapshot.allStudents.length > 0
        ? rawSnapshot.allStudents
        : data.students
      : [],
    staff: canHr
      ? isRootLeadership && Array.isArray(rawSnapshot.allStaffMembers) && rawSnapshot.allStaffMembers.length > 0
        ? rawSnapshot.allStaffMembers
        : data.staffMembers
      : [],
    drivers: canTransport
      ? isRootLeadership && Array.isArray(rawSnapshot.allDrivers) && rawSnapshot.allDrivers.length > 0
        ? rawSnapshot.allDrivers
        : data.drivers
      : [],
  };

  if (
    candidates.students.length === 0 &&
    candidates.staff.length === 0 &&
    candidates.drivers.length === 0
  ) {
    return null;
  }

  // Only trigger direct full-profile card when asking for details/profile/info/pronoun follow-up
  const wantsDetail = isEntityDetailQuery(q);
  const hasPronoun = hasPronounReference(q);
  let match = findBestEntityMatchInText(q, candidates);

  // If no explicit name in current message, resolve pronoun follow-up from recent history
  if (!match && (wantsDetail || hasPronoun) && Array.isArray(history) && history.length > 0) {
    for (let i = history.length - 1; i >= Math.max(0, history.length - 8); i -= 1) {
      const turnText = (history[i]?.text || '').toLowerCase();
      if (!turnText) continue;
      const histMatch = findBestEntityMatchInText(turnText, candidates);
      if (histMatch) {
        match = histMatch;
        break;
      }
    }
  }

  if (!match) return null;

  // Trigger full card if user asks for details/profile/record, OR specifies exact admissionNo/name without asking for an aggregate list
  const directAdmissionHit =
    match.kind === 'student' &&
    Boolean(match.student.admissionNo) &&
    q.includes(match.student.admissionNo.toLowerCase());
  const isDraftAsk = isDraftIntent(q);

  if (!wantsDetail && !directAdmissionHit) return null;
  if (isDraftAsk && !wantsDetail) return null;

  if (match.kind === 'student') {
    return buildStudentFullDetailReply(match.student, data, isUrdu, {
      isTeacher: options.isTeacher,
      allowFeeDetails,
    });
  }
  if (match.kind === 'staff') {
    return buildStaffFullDetailReply(match.staff, data, isUrdu, { allowPayrollDetails });
  }
  return buildDriverFullDetailReply(match.driver, data, isUrdu, { allowPayrollDetails });
}

function buildSelfIntroReply(
  q: string,
  data: NormalizedSnapshot,
  personName?: string | null
): AiAssistantResponse {
  const isUrdu = detectRomanUrdu(q);
  const firstName = extractFriendlyFirstName(personName || data.activeUser?.name);
  const greetName = firstName ? ` **${firstName}**` : '';
  const roleLabel = data.displayRoleLabel;

  if (data.activeRole === 'STUDENT_PARENT') {
    const prompts = getSuggestedPromptsForRole('STUDENT_PARENT', false);
    return {
      replyText: isUrdu
        ? `Assalam o Alaikum${greetName}! Main **Identity AI Assistant** (Student Portal Guide) hoon — sirf aapke academic updates ke liye bana hoon.\n\nAap mujh se sirf apni **Attendance**, **Pending Homework**, **Published Exam Marks**, aur **Upcoming School Events** ke baare mein poochh sakte hain. Bataiye aaj kya check karna hai?`
        : `Hello${greetName}! I'm the **Identity AI Assistant** (Student Portal Guide), here to help with your academic updates.\n\nI can assist strictly with your own **Attendance**, **Pending Homework**, **Published Exam Marks**, and **Upcoming School Events**. What would you like to check today?`,
      suggestedFollowUps: prompts,
    };
  }

  if (data.activeRole === 'TEACHER') {
    return {
      replyText: isUrdu
        ? `Ji bilkul${greetName}! Main **Identity AI Assistant** hoon aur aapke **${roleLabel}** Classroom Co-Pilot ke taur par kaam karta hoon (**${data.schoolName}**).\n\nMain aapki sirf assigned classes ki **attendance**, **homework & lesson plans**, **exam marks status**, aur **parent remarks / questions draft** karne mein madad kar sakta hoon — role permissions ka poora khayal rakhte hue.`
        : `Hello${greetName}! I'm the **Identity AI Assistant**, your **${roleLabel}** Classroom Co-Pilot at **${data.schoolName}**.\n\nI help you with your assigned classes' **attendance**, **homework & lesson plans**, **exam marks status**, and drafting **questions, outlines, or parent remarks** while strictly respecting role permissions.`,
      suggestedFollowUps: getSuggestedPromptsForRole('TEACHER', false).slice(0, 4),
    };
  }

  return {
    replyText: isUrdu
      ? `Ji${greetName} (**${roleLabel}**)! Main **Identity AI Assistant** hoon — **${data.schoolName}** ke campus operations manage karne mein aapki madad ke liye bana hoon.\n\nAap mujh se **attendance**, **students & classes**, **HR staff**, **transport & drivers**, **notices draft** karne${
          data.canFinancial ? ', **fee vouchers**, **payroll**, aur **daily expenses (cash-in-hand)**' : ''
        } ke baare mein poochh sakte hain — aur main har role ki permissions ka mukammal khayal rakhta hoon. Roman Urdu ya English mein bejhijhak sawal poochhein!`
      : `Hello${greetName} (**${roleLabel}**)! I'm the **Identity AI Assistant**, built to help you run campus operations at **${data.schoolName}**.\n\nI can assist with **attendance**, **students & classes**, **HR staff**, **transport & drivers**, **parent notices**${
          data.canFinancial ? ', **fee vouchers**, **payroll**, and **daily expenses (cash-in-hand)**' : ''
        } — always strictly respecting role permissions. Feel free to chat with me in English or Roman Urdu!`,
    suggestedFollowUps: getSuggestedPromptsForRole(data.activeRole, data.canFinancial).slice(0, 4),
  };
}

function buildAppGuidanceReply(q: string, data: NormalizedSnapshot): AiAssistantResponse {
  const isUrdu = detectRomanUrdu(q);

  if (data.activeRole === 'STUDENT_PARENT') {
    const prompts = getSuggestedPromptsForRole('STUDENT_PARENT', false);
    return {
      replyText: isUrdu
        ? [
            `**Student Portal Guidance — ${data.schoolName}**`,
            `Aap Student Portal mein ye 4 cheezein asaani se check kar sakte hain:`,
            `1. **Attendance** — apni present/absent hazri record dekhein`,
            `2. **Homework** — class ke pending assignments aur due dates dekhein`,
            `3. **Published Exam Marks** — teachers ke publish kiye hue results dekhein`,
            `4. **Upcoming Events** — school calendar aur PTM/holiday dates dekhein`,
          ].join('\n')
        : [
            `**Student Portal Guide — ${data.schoolName}**`,
            `You can check these 4 academic sections inside your Student Portal:`,
            `1. **Attendance** — view your daily present/absent record`,
            `2. **Homework** — track pending assignments and due dates`,
            `3. **Published Exam Marks** — view results published by your teachers`,
            `4. **Upcoming Events** — stay updated with calendar & PTM dates`,
          ].join('\n'),
      suggestedFollowUps: prompts,
    };
  }

  return {
    replyText: isUrdu
      ? [
          `**Identity App Guidance — ${data.schoolName}**`,
          `Identity platform ko is tarteeb se asaani se chalayein:`,
          `1. **Classes & Sections** banayein`,
          `2. **HR Staff & Teachers** add karein`,
          `3. **Students** admit karein`,
          `4. **Transport & Drivers** configure karein (School Van / Outsourced)`,
          `5. **Fee Vouchers & A4 Slips** generate aur print karein`,
          `6. **Monthly Payroll** chalayein (staff + School Van drivers)`,
          `7. **Daily Expenses & Cash-in-Hand** track karein`,
          ``,
          `Live step-by-step walkthrough ke liye top header mein **"Take Guided Tour"** button par click karein!`,
        ].join('\n')
      : [
          `**Identity Platform Guide — ${data.schoolName}**`,
          `Follow these 7 steps to run your campus smoothly:`,
          `1. **Add Classes & Sections**`,
          `2. **Add HR Staff & Teachers**`,
          `3. **Admit Students**`,
          `4. **Configure Transport & Drivers** (School Van / Outsourced)`,
          `5. **Generate Fee Vouchers & A4 Slips**`,
          `6. **Run Monthly Payroll** (staff + School Van drivers)`,
          `7. **Track Daily Expenses & Cash-in-Hand**`,
          ``,
          `For a live interactive walkthrough, click the **"Take Guided Tour"** button in the top header!`,
        ].join('\n'),
    suggestedFollowUps: getSuggestedPromptsForRole(data.activeRole, data.canFinancial).slice(0, 4),
  };
}

function isExplicitOverviewRequest(q: string): boolean {
  return matchesAny(q, [
    /\boverview\b/,
    /\bsummary\b/,
    /\breport\b/,
    /\bmukammal\s+report\b/,
    /\bpoora\s+overview\b/,
    /\bfull\s+summary\b/,
    /\bstatus\b/,
    /\bstats\b/,
    /\bdashboard\b/,
    /\bkpi\b/,
    /\baaj\s*ki\s*report\b/,
    /\bschool\s*ka\s*haal\b/,
  ]);
}

function isGreetingOrSmallTalk(q: string): boolean {
  if (isExplicitOverviewRequest(q) || isSelfIntroQuery(q) || isAppGuidanceQuery(q)) return false;
  if (
    /(?:حاضری|فیس|چالان|خرچہ|تنخواہ|ڈرائیور|گاڑی|وین|استاد|ٹیچر|اسٹاف|طالب علم|طلباء|بچے|چھٹی|تفصیل|معلومات)/.test(q) ||
    matchesAny(q, [
      /\b(?:attendance|hazri|haziri|absent|present|late|fee|fees|challan|voucher|dues|payroll|salary|tankhwah|expense|expenses|kharcha|petty\s*cash|cash\s*in\s*hand|transport|drive(?:rs?)?|van(?:s)?|bus(?:es)?|gaari|leave|chutti|marks|homework|exam|lesson|staff|ustad|teacher|student|talba|bachay|calendar|event|draft|notice|letter|agenda|remarks)\b/,
    ])
  ) {
    return false;
  }

  return matchesAny(q, [
    /^(?:hi|hey|hello|heyy|hlo|yo|salam|salaam|aoa|assalam(?:\s*o\s*alaikum)?|assalamu\s*alaikum|good\s*(?:morning|afternoon|evening))[\s!?.]*$/,
    /\b(?:salam|assalam|assalamu|aoa|salaam)\b/,
    /\b(?:how\s+are\s+you|how\s+r\s+u|what'?s\s+up|kya\s+haal|kaise\s+ho|kaisi\s+ho|theek\s+ho)\b/,
    /\b(?:mujh\s*s[ey]\s*baat|mujhse\s*baat|baat\s*kr|baat\s*kar|can\s+you\s+talk|talk\s+to\s+me|let'?s\s+chat|chat\s+with\s+me)\b/,
    /\b(?:help|madad|thanks|thank\s+you|shukriya|jazakallah|ok|okay|nice|great|cool|good\s+job|bye|allah\s*hafiz)\b/,
  ]);
}

function buildWarmConversationalReply(
  q: string,
  data: NormalizedSnapshot,
  personName?: string | null
): AiAssistantResponse {
  const isUrdu = detectRomanUrdu(q);
  const firstName = extractFriendlyFirstName(personName || data.activeUser?.name);
  const isThanks = matchesAny(q, [/\bthanks\b/, /\bthank\s+you\b/, /\bshukriya\b/, /\bjazakallah\b/]);
  const isBye = matchesAny(q, [/\bbye\b/, /\ballah\s*hafiz\b/, /\bgoodbye\b/]);
  const isSalam = matchesAny(q, [/\b(?:salam|salaam|assalam|assalamu|aoa)\b/]);

  if (data.activeRole === 'STUDENT_PARENT') {
    const prompts = getSuggestedPromptsForRole('STUDENT_PARENT', false);
    const greetName = firstName ? ` ${firstName}` : '';
    if (isThanks) {
      return {
        replyText: isUrdu
          ? `Khush amdeed${greetName}! Koi bhi attendance, homework, exam marks, ya school event ka sawal ho to bejhijhak poochhein.`
          : `You're welcome${greetName}! Ask me anytime about your attendance, homework, published exam marks, or upcoming school events.`,
        suggestedFollowUps: prompts,
      };
    }
    if (isBye) {
      return {
        replyText: isUrdu
          ? `Allah Hafiz${greetName}! Parhai mein mehnat jaari rakhein — jab bhi madad chahiye ho main hazir hoon.`
          : `Take care${greetName}! Feel free to come back anytime for your academic updates.`,
        suggestedFollowUps: prompts,
      };
    }
    return {
      replyText: isUrdu
        ? `${isSalam ? 'Wa Alaikum Assalam' : 'Ji bilkul'}${greetName}! Main aapka **Identity Academic Guide** hoon. Aap mujh se apni **Attendance**, **Pending Homework**, **Published Exam Marks**, ya **Upcoming School Events** ke baare mein baat kar sakte hain. Bataiye aaj kya dekhna hai?`
        : `${isSalam ? 'Wa Alaikum Assalam' : 'Hello'}${greetName}! I'm your **Identity Academic Guide**. I can happily help you check your **Attendance**, **Pending Homework**, **Published Exam Marks**, or **Upcoming School Events**. What would you like to check today?`,
      suggestedFollowUps: prompts,
    };
  }

  const greetName = firstName ? ` ${firstName}` : '';
  const prompts = getSuggestedPromptsForRole(data.activeRole, data.canFinancial).slice(0, 4);

  if (isThanks) {
    return {
      replyText: isUrdu
        ? `Aapka bahut shukriya${greetName}! Aur koi campus update ya draft chahiye ho to zaroor bataiyega.`
        : `You're very welcome${greetName}! Let me know anytime if you need another campus update or draft.`,
      suggestedFollowUps: prompts,
    };
  }

  if (isBye) {
    return {
      replyText: isUrdu
        ? `Allah Hafiz${greetName}! Aapka din acha guzre — jab bhi madad chahiye ho main yahan hoon.`
        : `Goodbye${greetName}! Have a great day ahead, and I'm here whenever you need help.`,
      suggestedFollowUps: prompts,
    };
  }

  if (data.activeRole === 'TEACHER') {
    return {
      replyText: isUrdu
        ? `${isSalam ? 'Wa Alaikum Assalam' : 'Ji bilkul'}${greetName}! Main aapka **Identity Classroom Co-Pilot** hoon. Bataiye aaj main aapki kya madad kar sakta hoon — class attendance, homework/lesson plans, marks status, ya parents ke liye polite remarks draft karna ho?`
        : `${isSalam ? 'Wa Alaikum Assalam' : 'Hello'}${greetName}! I'm your **Identity Classroom Co-Pilot**. How can I help you today? I can check your class attendance, homework or lesson plans, marks status, or draft parent remarks.`,
      suggestedFollowUps: prompts,
    };
  }

  if (data.activeRole === 'SCHOOL_ASSOCIATE_ADMIN') {
    return {
      replyText: isUrdu
        ? `${isSalam ? 'Wa Alaikum Assalam' : 'Ji bilkul'}${greetName}! Main aapka **Identity AI Assistant** hoon (${data.schoolName}). Bataiye aaj main aapki kya madad kar sakta hoon — attendance, leaves, transport, classes, ya koi office reminder draft karna ho?`
        : `${isSalam ? 'Wa Alaikum Assalam' : 'Hello'}${greetName}! I'm your **Identity AI Assistant** for ${data.schoolName}. How can I help you today with your authorized modules — like attendance, leaves, transport, or office drafts?`,
      suggestedFollowUps: prompts,
    };
  }

  return {
    replyText: isUrdu
      ? `${isSalam ? 'Wa Alaikum Assalam' : 'Ji bilkul'}${greetName}! Main aapka **Identity AI Assistant** hoon. Aap mujh se Roman Urdu ya English mein aaraam se baat kar sakte hain — bataiye aaj kya madad karoon? (Maslan attendance, pending fees, payroll, cash-in-hand expenses, ya parent notice draft karna ho.)`
      : `${isSalam ? 'Wa Alaikum Assalam' : 'Hello'}${greetName}! I'm your **Identity AI Assistant** for ${data.schoolName}. I'd be happy to chat and help — ask me about attendance, fees, payroll, daily expenses, transport, or any notice you'd like to draft.`,
    suggestedFollowUps: prompts,
  };
}

function isDraftIntent(q: string): boolean {
  return matchesAny(q, [
    /\bdraft\b/,
    /\bwrite\b/,
    /\bgenerate\b/,
    /\bcompose\b/,
    /\bcreate\b/,
    /\btemplate\b/,
    /\bprepare\b/,
    /\bformat\b/,
    /\blikho\b/,
    /\blikh\b/,
    /\bbanao\b/,
    /\bbana\b/,
    /\bnotice\b/,
    /\bannouncement\b/,
    /\bcircular\b/,
    /\bwhatsapp\b/,
    /\bwarning\s+letter\b/,
    /\bletter\b/,
    /\bagenda\b/,
    /\bremarks?\b/,
    /\b5\s+(?:homework\s+)?questions\b/,
    /\bquestions?\s+(?:for|on)\b/,
    /\boutline\b/,
    /\backnowledg(?:e|ment|ement)\b/,
    /\breminder\b/,
  ]);
}

function detectSubjectFromQuery(q: string, fallback = 'Mathematics'): string {
  const subjects = [
    'Mathematics',
    'English Literature',
    'English Language',
    'English',
    'General Science',
    'Computer Science',
    'Social Studies',
    'Pak Studies',
    'Pakistan Studies',
    'Islamiat',
    'Physics',
    'Chemistry',
    'Biology',
    'History',
    'Geography',
    'Urdu',
    'Sindhi',
    'Science',
    'Math',
  ];

  for (const subj of subjects) {
    const escaped = subj.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`\\b${escaped}\\b`, 'i').test(q)) {
      if (subj.toLowerCase() === 'math') return 'Mathematics';
      if (subj.toLowerCase() === 'pakistan studies') return 'Pak Studies';
      return subj;
    }
  }
  return fallback;
}

function extractRequestedClassesFromQuery(q: string): string[] {
  const matches = new Set<string>();
  const regex =
    /\b(playgroup|nursery|preschool|pre-school|prep|kindergarten|kg|class\s*\d{1,2}|grade\s*\d{1,2})\b/gi;
  let m: RegExpExecArray | null = regex.exec(q);
  while (m !== null) {
    matches.add(normalizeClassLabel(m[1]));
    m = regex.exec(q);
  }
  return Array.from(matches);
}

function extractRequestedSectionsFromQuery(q: string): string[] {
  const matches = new Set<string>();
  const regex = /\bsection\s+([a-z0-9]+)\b/gi;
  let m: RegExpExecArray | null = regex.exec(q);
  while (m !== null) {
    const normalized = normalizeSectionName(`Section ${m[1]}`);
    if (normalized) matches.add(normalized);
    m = regex.exec(q);
  }
  return Array.from(matches);
}

/* ============================================================================
 * DATA AGGREGATION HELPERS
 * ========================================================================== */

function resolveTeacherMember(
  rawSnapshot: AiAssistantContextSnapshot,
  staffMembers: StaffMember[]
): StaffMember | null {
  if (rawSnapshot.currentStaffMember) {
    return rawSnapshot.currentStaffMember;
  }

  const user = rawSnapshot.activeUser;
  if (!user) return null;

  if (user.staffId) {
    const byId = staffMembers.find((s) => s.id === user.staffId);
    if (byId) return byId;
  }

  const email = (user.email || '').trim().toLowerCase();
  if (email) {
    const byEmail = staffMembers.find(
      (s) => (s.email || '').trim().toLowerCase() === email
    );
    if (byEmail) return byEmail;
  }

  const name = (user.name || '').trim().toLowerCase();
  if (name) {
    const byName = staffMembers.find(
      (s) => (s.name || '').trim().toLowerCase() === name
    );
    if (byName) return byName;
  }

  return null;
}

function getLatestDateFromRecords<T extends { date?: string }>(records: T[]): string | null {
  let latest: string | null = null;
  for (const r of records) {
    if (typeof r.date === 'string' && r.date.trim()) {
      if (!latest || r.date > latest) {
        latest = r.date;
      }
    }
  }
  return latest;
}

function summarizeCampusSections(
  classSectionsMap: ClassSectionsMap,
  students: StudentRecord[]
): {
  classesCount: number;
  uniqueSectionLabels: string[];
  classNames: string[];
} {
  const classMap = new Map<string, Set<string>>();

  for (const [cls, secs] of Object.entries(classSectionsMap)) {
    const normalizedCls = normalizeClassLabel(cls);
    const set = classMap.get(normalizedCls) ?? new Set<string>();
    if (Array.isArray(secs)) {
      for (const s of secs) {
        const norm = normalizeSectionName(s);
        if (norm) set.add(norm);
      }
    }
    classMap.set(normalizedCls, set);
  }

  for (const stu of students) {
    const normalizedCls = normalizeClassLabel(stu.className);
    const set = classMap.get(normalizedCls) ?? new Set<string>();
    const normSec = normalizeSectionName(stu.section);
    if (normSec) set.add(normSec);
    classMap.set(normalizedCls, set);
  }

  const allSecs: string[] = [];
  for (const set of classMap.values()) {
    for (const s of set) {
      allSecs.push(s);
    }
  }

  const uniqueSectionLabels =
    allSecs.length > 0 ? sortSectionLabels(allSecs) : [...DEFAULT_CLASS_SECTIONS];

  return {
    classesCount: classMap.size,
    uniqueSectionLabels,
    classNames: Array.from(classMap.keys()),
  };
}

function summarizeFeeSlips(feeSlips: FeeSlip[]) {
  let totalNetPayable = 0;
  let totalPaid = 0;
  let totalBalanceDue = 0;
  let paidCount = 0;
  let partialCount = 0;
  let unpaidCount = 0;

  const pendingList: Array<{
    studentName: string;
    className: string;
    slipNumber: string;
    balanceDue: number;
    status: string;
    billingMonth: string;
  }> = [];

  for (const slip of feeSlips) {
    const totals = calculateFeeSlipTotals({
      tuitionFee: slip.tuitionFee ?? 0,
      transportFee: slip.transportFee ?? 0,
      otherCharges: slip.otherCharges ?? 0,
      discount: slip.discount ?? 0,
      paidAmount: slip.paidAmount ?? 0,
    });

    totalNetPayable += totals.netPayable;
    totalPaid += totals.paidAmount;
    totalBalanceDue += totals.balanceDue;

    if (slip.status === 'PAID' || totals.balanceDue === 0) {
      paidCount += 1;
    } else if (slip.status === 'PARTIAL') {
      partialCount += 1;
      pendingList.push({
        studentName: slip.studentName || 'Student',
        className: slip.className || '—',
        slipNumber: slip.slipNumber || slip.id,
        balanceDue: totals.balanceDue,
        status: 'Partial',
        billingMonth: slip.billingMonth || 'Current',
      });
    } else {
      unpaidCount += 1;
      pendingList.push({
        studentName: slip.studentName || 'Student',
        className: slip.className || '—',
        slipNumber: slip.slipNumber || slip.id,
        balanceDue: totals.balanceDue,
        status: 'Unpaid',
        billingMonth: slip.billingMonth || 'Current',
      });
    }
  }

  pendingList.sort((a, b) => b.balanceDue - a.balanceDue);

  return {
    totalSlips: feeSlips.length,
    totalNetPayable,
    totalPaid,
    totalBalanceDue,
    paidCount,
    partialCount,
    unpaidCount,
    pendingList,
  };
}

function summarizePayroll(data: NormalizedSnapshot) {
  const staffMonthlyCommitment = data.staffMembers.reduce(
    (sum, s) => sum + Math.max(0, Math.round(Number(s.monthlySalary) || 0)),
    0
  );

  const schoolVanDrivers = data.drivers.filter(
    (d) => normalizeDriverTransportType(d.transportType, d.vanType) === 'SCHOOL_VAN'
  );
  const outsourcedDrivers = data.drivers.filter(
    (d) => normalizeDriverTransportType(d.transportType, d.vanType) === 'OUTSOURCED'
  );

  const driverMonthlyCommitment = schoolVanDrivers.reduce(
    (sum, d) => sum + Math.max(0, Math.round(Number(d.monthlySalary) || 0)),
    0
  );

  const totalMonthlyPayrollRoll = staffMonthlyCommitment + driverMonthlyCommitment;

  // Combine typed payslips + generic payroll records cleanly without double counting by id
  const seenIds = new Set<string>();
  const allSlips: Array<{ netPayable: number; isPaid: boolean }> = [];

  const pushSlip = (
    id: string | undefined,
    rawNet: number | undefined,
    base: number | undefined,
    bonus: number | undefined,
    deductions: number | undefined,
    status: string | undefined
  ) => {
    if (id && seenIds.has(id)) return;
    if (id) seenIds.add(id);
    const net =
      typeof rawNet === 'number' && Number.isFinite(rawNet)
        ? Math.max(0, Math.round(rawNet))
        : computePayslipNetPayable(base ?? 0, bonus ?? 0, deductions ?? 0);
    const isPaid = String(status || '').toUpperCase() === 'PAID';
    allSlips.push({ netPayable: net, isPaid });
  };

  for (const s of data.staffPayslips) {
    pushSlip(s.id, undefined, s.baseSalary, s.bonus, s.deductions, s.status);
  }
  for (const d of data.driverPayslips) {
    pushSlip(d.id, undefined, d.baseSalary, d.bonus, d.deductions, d.status);
  }
  for (const p of data.payrollEntries) {
    pushSlip(
      p.id,
      p.netPayable,
      p.baseSalary ?? p.monthlySalary,
      p.bonus,
      p.deductions,
      p.status
    );
  }

  let paidSlipsCount = 0;
  let paidSlipsTotal = 0;
  let pendingSlipsCount = 0;
  let pendingSlipsTotal = 0;

  for (const slip of allSlips) {
    if (slip.isPaid) {
      paidSlipsCount += 1;
      paidSlipsTotal += slip.netPayable;
    } else {
      pendingSlipsCount += 1;
      pendingSlipsTotal += slip.netPayable;
    }
  }

  // Group monthly staff commitment by custom HR role
  const byRole = new Map<string, { count: number; totalSalary: number }>();
  for (const member of data.staffMembers) {
    const roleLabel = normalizeStaffRoleName(member.roleTitle) || 'Staff';
    const curr = byRole.get(roleLabel) ?? { count: 0, totalSalary: 0 };
    curr.count += 1;
    curr.totalSalary += Math.max(0, Math.round(Number(member.monthlySalary) || 0));
    byRole.set(roleLabel, curr);
  }

  return {
    staffCount: data.staffMembers.length,
    staffMonthlyCommitment,
    schoolVanDriversCount: schoolVanDrivers.length,
    outsourcedDriversCount: outsourcedDrivers.length,
    driverMonthlyCommitment,
    totalMonthlyPayrollRoll,
    totalPayslipsRecorded: allSlips.length,
    paidSlipsCount,
    paidSlipsTotal,
    pendingSlipsCount,
    pendingSlipsTotal,
    byRole,
  };
}

/* ============================================================================
 * DRAFT GENERATORS
 * ========================================================================== */

function buildTeacherDraftResponse(
  q: string,
  data: NormalizedSnapshot,
  assignedClasses: string[],
  assignedSections: string[],
  teacherName: string
): AiAssistantResponse | null {
  const scopeLabel =
    assignedClasses.length > 0
      ? `${assignedClasses.join(', ')}${
          assignedSections.length > 0 ? ` (${assignedSections.join(', ')})` : ''
        }`
      : 'Your Assigned Class';

  const defaultSubject =
    data.lessonPlans.find((lp) =>
      assignedClasses.includes(normalizeClassLabel(lp.className))
    )?.subject ||
    data.homework.find((hw) =>
      assignedClasses.includes(normalizeClassLabel(hw.className))
    )?.subject ||
    'Mathematics';

  const subject = detectSubjectFromQuery(q, defaultSubject);
  const targetClass = assignedClasses[0] ?? 'Assigned Class';

  // 1. Lesson Plan Outline
  if (matchesAny(q, [/\blesson\s*plan\b/, /\bsabaq\b/, /\bsyllabus\b/, /\boutline\b/, /\bpacing\b/])) {
    const topicHint = matchesAny(q, [/\bfraction/])
      ? 'Fractions & Equivalent Operations'
      : matchesAny(q, [/\balgebra|equation|linear/])
      ? 'Linear Equations & Problem Solving'
      : matchesAny(q, [/\bgrammar|essay|tense|comprehension/])
      ? 'Grammar Structure & Guided Writing'
      : matchesAny(q, [/\bphotosynthesis|plant|cell|science|energy/])
      ? 'Core Concept Inquiry & Observation'
      : `${subject} Core Concept Review & Guided Practice`;

    const draft = [
      `LESSON PLAN OUTLINE — ${data.schoolName}`,
      `Class: ${scopeLabel} | Subject: ${subject}`,
      `Teacher: ${teacherName} (${data.displayRoleLabel})`,
      `Topic: ${topicHint}`,
      ``,
      `1. Learning Objectives (5 mins):`,
      `   - Students will understand the key concept and apply it accurately in classwork.`,
      `   - Students will solve at least 3 guided examples independently.`,
      ``,
      `2. Warm-Up / Prior Knowledge Check (5 mins):`,
      `   - Quick oral recap of the previous lesson with 2 short board questions.`,
      ``,
      `3. Direct Instruction & Board Modeling (15 mins):`,
      `   - Introduce "${topicHint}" step by step using 2 worked examples.`,
      `   - Highlight common mistakes and check student notebooks.`,
      ``,
      `4. Guided Pair / Group Practice (10 mins):`,
      `   - Students complete 3 practice problems while teacher circulates for support.`,
      ``,
      `5. Wrap-Up & Exit Ticket / Homework (5 mins):`,
      `   - Quick 2-minute recap quiz and assign today's homework practice.`,
    ].join('\n');

    return {
      replyText: `Here is a structured 40-minute lesson plan outline tailored for **${subject}** (${scopeLabel}). You can copy and paste it into the Lesson Plans module.`,
      draftTitle: `Lesson Plan Outline (${subject})`,
      copyableDraft: draft,
      suggestedFollowUps: [
        `Generate 5 homework questions for ${subject}`,
        'Draft polite parent-teacher remarks',
        'Check my lesson plan status',
      ],
    };
  }

  // 2. 5 Homework Questions
  if (matchesAny(q, [/\bhomework\b/, /\bquestions?\b/, /\b5\s+/, /\bsawal\b/, /\bworksheet\b/, /\bassignment\b/])) {
    const questionsBySubject: Record<string, string[]> = {
      Mathematics: [
        '1. Solve and show all working steps: 3x + 7 = 22.',
        '2. Simplify the expression: 4(2a + 3) - 5a.',
        '3. A student scored 36 out of 45 in a quiz. Calculate the percentage.',
        '4. Find the perimeter and area of a rectangle measuring 12 cm by 7 cm.',
        '5. Word Problem: A library shelf holds 48 books across 4 equal rows. If 9 books are issued to students, how many books remain on the shelf?',
      ],
      English: [
        '1. Identify the noun, verb, and adjective in this sentence: "The diligent student completed the neat project."',
        '2. Rewrite the following sentence in the past continuous tense: "Bilal reads a chapter in the library."',
        '3. Write 3 synonyms for "confident" and use any one in an original sentence.',
        '4. Correct the punctuation and capitalization: "on monday morning zainab visited lahore museum"',
        '5. Write a short 5-sentence paragraph describing how you prepare for weekly class tests.',
      ],
      'General Science': [
        '1. Define photosynthesis in two clear sentences and name the gas absorbed by leaves.',
        '2. State two differences between solids, liquids, and gases based on particle arrangement.',
        '3. Why is the sun considered the primary source of energy for life on Earth?',
        '4. Label and briefly explain the function of any three parts of a flowering plant.',
        '5. Give two practical ways students can conserve clean water at school and home.',
      ],
      'Computer Science': [
        '1. Differentiate between hardware and software with two examples of each.',
        '2. What is an algorithm? Write a 4-step algorithm to calculate the average of three numbers.',
        '3. Name two input devices and two output devices used in a school computer lab.',
        '4. Why should students create strong passwords and never share login credentials?',
        '5. Draw or describe a simple flowchart decision step to check if marks >= 50 (Pass/Fail).',
      ],
      Urdu: [
        '1. درج ذیل الفاظ کے متضاد لکھیں: روشنی، محنت، آغاز، کامیابی۔',
        '2. اسم، فعل اور حرف کی ایک ایک مثال جملے میں استعمال کر کے لکھیں۔',
        '3. "وقت کی پابندی" کے موضوع پر 5 سطروں کا مختصر پیراگراف تحریر کریں۔',
        '4. اپنے پسندیدہ سبق کا مرکزی خیال دو سے تین جملوں میں بیان کریں۔',
        '5. روزمرہ گفتگو میں استعمال ہونے والے پانچ باادب جملے تحریر کریں۔',
      ],
    };

    const selectedQuestions =
      questionsBySubject[subject] ??
      questionsBySubject[subject.startsWith('English') ? 'English' : ''] ??
      [
        `1. Define two key terms covered in today's ${subject} lesson in your own words.`,
        `2. Explain the main rule or principle discussed in ${subject} today with one clear example.`,
        `3. Compare two related concepts from the current ${subject} chapter in 2-3 lines.`,
        `4. Solve or analyze one short practical scenario based on today's ${subject} topic.`,
        `5. Write one thoughtful question you would like to review in the next ${subject} class.`,
      ];

    const draft = [
      `HOMEWORK PRACTICE — ${subject.toUpperCase()}`,
      `Class: ${targetClass}${assignedSections.length > 0 ? ` (${assignedSections.join(', ')})` : ''} · ${data.schoolName}`,
      `Assigned By: ${teacherName}`,
      ``,
      ...selectedQuestions,
      ``,
      `Submission Note: Please complete neatly in your ${subject} notebook before the next class.`,
    ].join('\n');

    return {
      replyText: `I generated 5 ready-to-assign **${subject}** homework questions for **${scopeLabel}**. Copy and publish them in Homework Uploading.`,
      draftTitle: `5 Homework Questions (${subject})`,
      copyableDraft: draft,
      suggestedFollowUps: [
        `Create a lesson plan outline for ${subject}`,
        'Draft polite parent-teacher remarks',
        "Summarize today's attendance for my classes",
      ],
    };
  }

  // 3. Polite Parent-Teacher Remarks
  if (matchesAny(q, [/\bremarks?\b/, /\bparent\b/, /\bptm\b/, /\bfeedback\b/, /\bprogress\b/, /\bnotice\b/, /\bmessage\b/])) {
    const isAttendanceFocus = matchesAny(q, [/\babsent\b/, /\battendance\b/, /\blate\b/, /\bpunctual/]);
    const isEncouragementFocus = matchesAny(q, [/\bweak\b/, /\bimprov/, /\bhw\b/, /\bhomework\b/, /\bmarks\b/, /\btest\b/]);

    const draft = isAttendanceFocus
      ? [
          `Subject: Polite Attendance & Punctuality Update — ${data.schoolName}`,
          ``,
          `Assalam-o-Alaikum Respected Parent / Guardian,`,
          ``,
          `I hope you and your family are doing well. This is a gentle update regarding your child's attendance and morning punctuality in ${scopeLabel}. Regular presence in class helps students follow daily explanations and complete guided classwork comfortably.`,
          ``,
          `Kindly ensure timely arrival before assembly and share a quick leave note whenever absence is unavoidable. Thank you for your continued cooperation.`,
          ``,
          `Warm regards,`,
          `${teacherName} (${data.displayRoleLabel})`,
          `${data.schoolName}`,
        ].join('\n')
      : isEncouragementFocus
      ? [
          `Subject: Student Progress & Homework Support Remarks — ${data.schoolName}`,
          ``,
          `Assalam-o-Alaikum Respected Parent / Guardian,`,
          ``,
          `Your child shows good potential in ${scopeLabel} and participates respectfully during class activities. With a little more daily revision and timely homework completion at home, they can strengthen their confidence ahead of upcoming assessments.`,
          ``,
          `Thank you for encouraging a consistent 20-minute daily study routine at home. Please feel free to connect during scheduled PTM hours for any academic support.`,
          ``,
          `Warm regards,`,
          `${teacherName} (${data.displayRoleLabel})`,
          `${data.schoolName}`,
        ].join('\n')
      : [
          `Parent-Teacher Remarks (${scopeLabel} · ${data.schoolName})`,
          ``,
          `Assalam-o-Alaikum Respected Parent / Guardian,`,
          ``,
          `Your child maintains positive classroom conduct and participates attentively in ${scopeLabel} lessons. Continuing steady homework practice and regular attendance will support even stronger results this term. Thank you for your ongoing partnership with ${data.schoolName}.`,
          ``,
          `Warm regards,`,
          `${teacherName} (${data.displayRoleLabel})`,
        ].join('\n');

    return {
      replyText: `Here is a polite, ready-to-share parent-teacher remark template for **${scopeLabel}**.`,
      draftTitle: 'Polite Parent-Teacher Remarks',
      copyableDraft: draft,
      suggestedFollowUps: [
        'Generate 5 homework questions',
        'Create a lesson plan outline',
        'Check marks entry status',
      ],
    };
  }

  return null;
}

function buildAdminDraftResponse(
  q: string,
  data: NormalizedSnapshot
): AiAssistantResponse | null {
  const senderName = data.activeUser?.name || data.displayRoleLabel;
  const upcomingEvent = [...data.calendarEvents]
    .filter((ev) => ev.startDate >= getTodayIsoDate())
    .sort((a, b) => a.startDate.localeCompare(b.startDate))[0];

  // 1. Principal-only Fee Reminder Notice (never reached by unpermitted SCHOOL_ASSOCIATE_ADMIN due to Financial Gate)
  if (
    data.canFinancial &&
    matchesAny(q, [/\bfee\b/, /\bdues\b/, /\bchallan\b/, /\bvoucher\b/, /\bcollection\b/])
  ) {
    const slipStats = summarizeFeeSlips(data.feeSlips);
    const samplePending = slipStats.pendingList[0];
    const sampleAmountLine = samplePending
      ? formatPKR(samplePending.balanceDue)
      : 'the applicable monthly fee in PKR';

    const draft = [
      `Assalam-o-Alaikum Respected Parents / Guardians,`,
      ``,
      `Gentle Reminder from ${data.schoolName}: Monthly tuition fee vouchers for the current billing cycle are now due. Kindly ensure settlement of ${sampleAmountLine} (or the net payable shown on your student fee voucher) at the Campus Accounts Desk or via approved Bank Transfer / JazzCash / Easypaisa before the due date.`,
      ``,
      `If you have already submitted the payment, please disregard this reminder or share the receipt reference with the school office.`,
      ``,
      `Regards,`,
      `${senderName} (${data.displayRoleLabel})`,
      `${data.schoolName}`,
    ].join('\n');

    return {
      replyText: `Here is a polite WhatsApp/SMS fee reminder notice for **${data.schoolName}**. Currently there are **${formatNumber(slipStats.unpaidCount + slipStats.partialCount)}** pending fee vouchers totaling **${formatPKR(slipStats.totalBalanceDue)}**.`,
      draftTitle: 'Parent Fee Reminder Notice (PKR)',
      copyableDraft: draft,
      suggestedFollowUps: [
        'How much is total pending fee dues?',
        'Draft a parent PTM WhatsApp notice',
        'Draft a staff meeting agenda',
      ],
    };
  }

  // 2. Warning Letter (Principal / Super Admin only)
  if (matchesAny(q, [/\bwarning\b/, /\bdiscipline\b/, /\bshow\s*cause\b/])) {
    if (!data.canFinancial) {
      return {
        replyText:
          'Formal disciplinary warning letters are issued by the Principal (SCHOOL_ADMIN) or Super Admin. I can still draft an admission reminder, leave acknowledgment, or routine parent circular for you.',
        suggestedFollowUps: [
          'Draft an admission verification reminder',
          'Draft a leave acknowledgment',
          'Draft a parent PTM notice',
        ],
      };
    }

    const isStaffWarning = matchesAny(q, [/\bstaff\b/, /\bteacher\b/, /\bemployee\b/, /\bdriver\b/, /\boffice\b/]);
    const draft = isStaffWarning
      ? [
          `OFFICIAL ATTENDANCE & PUNCTUALITY ADVISORY`,
          `Date: ${formatIsoDateReadable(getTodayIsoDate())}`,
          `Institution: ${data.schoolName}`,
          ``,
          `To: [Employee Name & Designation]`,
          `Subject: First Written Advisory — Attendance & Reporting Punctuality`,
          ``,
          `Dear [Employee Name],`,
          ``,
          `This is to formally bring to your attention repeated late arrivals / unapproved absences recorded during the current month. Punctual reporting is essential to maintain smooth campus operations and student supervision.`,
          ``,
          `You are advised to strictly observe official campus timings and submit prior leave applications through ${data.schoolName} HR whenever absence is unavoidable. Continued non-compliance may result in further administrative review.`,
          ``,
          `Sincerely,`,
          `${senderName} (${data.displayRoleLabel})`,
          `${data.schoolName}`,
        ].join('\n')
      : [
          `STUDENT CONDUCT & ATTENDANCE NOTICE TO PARENTS`,
          `Date: ${formatIsoDateReadable(getTodayIsoDate())}`,
          `Institution: ${data.schoolName}`,
          ``,
          `To: Parent / Guardian of [Student Name, Class & Section]`,
          `Subject: Formal Advisory Regarding Regular Attendance & Classroom Conduct`,
          ``,
          `Assalam-o-Alaikum,`,
          ``,
          `This letter is to formally notify you that [Student Name] has recorded consecutive unexcused absences / conduct concerns requiring immediate attention. Kindly meet the Principal's Office on [Day, Date & Time] so we can support your child's academic continuity together.`,
          ``,
          `Sincerely,`,
          `${senderName} (${data.displayRoleLabel})`,
          `${data.schoolName}`,
        ].join('\n');

    return {
      replyText: `I prepared a formal **${isStaffWarning ? 'Staff Advisory / Warning Letter' : 'Student Conduct & Attendance Warning Letter'}** for **${data.schoolName}**.`,
      draftTitle: isStaffWarning ? 'Staff Warning Letter' : 'Parent / Student Warning Notice',
      copyableDraft: draft,
      suggestedFollowUps: [
        'Draft a staff meeting agenda',
        'Draft a parent WhatsApp announcement',
        'Show pending leave requests',
      ],
    };
  }

  // 3. Meeting Agenda
  if (matchesAny(q, [/\bagenda\b/, /\bmeeting\b/])) {
    const draft = [
      `CAMPUS COORDINATION MEETING AGENDA`,
      `School: ${data.schoolName}${data.schoolCity ? ` (${data.schoolCity})` : ''}`,
      `Date: ${formatIsoDateReadable(getTodayIsoDate())} | Chaired By: ${senderName}`,
      ``,
      `1. Welcome & Daily Attendance Review (${formatNumber(data.students.length)} enrolled students, ${formatNumber(data.staffMembers.length)} HR staff).`,
      `2. Academic Progress Check — Lesson plan pacing, homework consistency & upcoming exam readiness.`,
      `3. Pending Leave Requests & Class Coverage Planning (${formatNumber(data.leaves.filter((l) => l.status === 'Pending').length)} pending requests).`,
      `4. Transport & Gate Dispersal Coordination (${formatNumber(data.drivers.length)} registered transport vans).`,
      `5. Upcoming Calendar Milestones${upcomingEvent ? ` — Next: ${upcomingEvent.title} (${formatIsoDateReadable(upcomingEvent.startDate)})` : ''}.`,
      `6. Action Items & Closing Remarks.`,
    ].join('\n');

    return {
      replyText: `Here is a crisp **Campus Meeting Agenda** grounded in **${data.schoolName}**'s current live numbers (with zero confidential financial figures included).`,
      draftTitle: 'Campus Meeting Agenda',
      copyableDraft: draft,
      suggestedFollowUps: [
        'Draft a parent PTM WhatsApp announcement',
        'Show pending leave requests',
        "Give me today's campus summary",
      ],
    };
  }

  // 4. Admission / Document Reminder (ideal for School Associate Admins & Principals)
  if (matchesAny(q, [/\badmission\b/, /\bdocument\b/, /\benroll/, /\bdakhla\b/])) {
    const draft = [
      `Assalam-o-Alaikum Respected Parents / Guardians,`,
      ``,
      `Greetings from the Admissions Office at ${data.schoolName}! This is a friendly reminder to complete any pending admission verification documents (B-Form / Birth Certificate copy, 2 passport-size photographs, and previous school leaving certificate where applicable) at the Campus Admin Desk between 08:30 AM and 01:30 PM.`,
      ``,
      `Student ID cards and transport van passes are finalized promptly once verification is complete. Thank you for your cooperation.`,
      ``,
      `Regards,`,
      `Campus Admin Office · ${data.schoolName}`,
    ].join('\n');

    return {
      replyText: `Here is a clean **Admission & Document Verification Reminder** ready for WhatsApp or SMS broadcast.`,
      draftTitle: 'Admission Verification Reminder',
      copyableDraft: draft,
      suggestedFollowUps: [
        'Draft a leave acknowledgment',
        'Draft a parent PTM announcement',
        'List classes, sections & HR roles',
      ],
    };
  }

  // 5. Leave Acknowledgment
  if (matchesAny(q, [/\bleave\b/, /\bchutti\b/, /\backnowledg/])) {
    const samplePending = data.leaves.find((l) => l.status === 'Pending');
    const applicantLine = samplePending ? samplePending.applicantName : '[Applicant Name]';
    const dateRangeLine = samplePending
      ? `${formatIsoDateReadable(samplePending.fromDate)} to ${formatIsoDateReadable(samplePending.toDate)}`
      : '[Start Date] to [End Date]';

    const draft = [
      `Assalam-o-Alaikum ${applicantLine},`,
      ``,
      `This is to acknowledge receipt of your leave application for ${dateRangeLine} at ${data.schoolName}. Your request has been logged in the Leave Queue for administrative review, and you will be notified once the final status is updated.`,
      ``,
      `Regards,`,
      `${senderName} (${data.displayRoleLabel})`,
      `${data.schoolName}`,
    ].join('\n');

    return {
      replyText: `Here is a polite **Leave Request Acknowledgment** template${samplePending ? ` pre-filled with pending applicant **${samplePending.applicantName}**` : ''}.`,
      draftTitle: 'Leave Request Acknowledgment',
      copyableDraft: draft,
      suggestedFollowUps: [
        'Show pending leave requests',
        'Draft an admission verification reminder',
        'Who is absent today?',
      ],
    };
  }

  // 6. General Parent Notice / WhatsApp / Email Announcement (PTM, Holiday, Exam, Attendance)
  const isPtm = matchesAny(q, [/\bptm\b/, /\bparent[- ]teacher\b/, /\bprogress\s*conference\b/]);
  const isHoliday = matchesAny(q, [/\bholiday\b/, /\bclosed\b/, /\bbreak\b/, /\bvacation\b/, /\bchutti\b/]);
  const isExam = matchesAny(q, [/\bexam\b/, /\btest\b/, /\bdate\s*sheet\b/, /\bassessment\b/]);

  const draft = isPtm
    ? [
        `Assalam-o-Alaikum Respected Parents / Guardians,`,
        ``,
        `You are warmly invited to the Parent-Teacher Meeting (PTM) at ${data.schoolName}${upcomingEvent ? ` (${upcomingEvent.title} · ${formatIsoDateReadable(upcomingEvent.startDate)})` : ''}.`,
        ``,
        `Timings: 09:00 AM – 01:00 PM`,
        `Venue: Respective Classrooms`,
        ``,
        `Your presence helps us review your child's attendance, classwork, and upcoming academic targets together. Kindly arrive within your assigned slot.`,
        ``,
        `Warm regards,`,
        `${senderName} (${data.displayRoleLabel})`,
        `${data.schoolName}`,
      ].join('\n')
    : isHoliday
    ? [
        `IMPORTANT CAMPUS NOTICE — ${data.schoolName}`,
        ``,
        `Assalam-o-Alaikum Respected Parents & Staff,`,
        ``,
        `Please be informed that ${data.schoolName} will remain closed on [Holiday Date] on account of [Occasion / Gazetted Holiday]. Regular classes and school van routes will resume on [Reopening Date] as per standard schedule.`,
        ``,
        `Regards,`,
        `${senderName} (${data.displayRoleLabel})`,
        `${data.schoolName}`,
      ].join('\n')
    : isExam
    ? [
        `ASSESSMENT SCHEDULE NOTICE — ${data.schoolName}`,
        ``,
        `Assalam-o-Alaikum Respected Parents / Guardians,`,
        ``,
        `Upcoming term assessments at ${data.schoolName} will commence from [Start Date]. Kindly ensure regular attendance, daily revision, and timely arrival at 07:50 AM. Students must bring complete stationery and their official Student ID Card.`,
        ``,
        `Best wishes to all students!`,
        `${senderName} (${data.displayRoleLabel})`,
      ].join('\n')
    : [
        `CAMPUS ANNOUNCEMENT — ${data.schoolName}`,
        ``,
        `Assalam-o-Alaikum Respected Parents & Guardians,`,
        ``,
        `This is an important update from ${data.schoolName}. Kindly ensure regular attendance, neat uniform compliance, and daily homework review with your child. For transport or leave updates, please coordinate with the Campus Office during school hours.`,
        ``,
        `Thank you for your continued partnership.`,
        `${senderName} (${data.displayRoleLabel})`,
      ].join('\n');

  return {
    replyText: `I drafted a ready-to-send **WhatsApp / Email Parent Announcement** for **${data.schoolName}**.`,
    draftTitle: isPtm
      ? 'Parent PTM Announcement'
      : isHoliday
      ? 'Campus Holiday Notice'
      : isExam
      ? 'Assessment Schedule Notice'
      : 'Parent WhatsApp / Email Circular',
    copyableDraft: draft,
    suggestedFollowUps: [
      'Draft a campus meeting agenda',
      'Who is absent today?',
      'Show pending leave requests',
    ],
  };
}

/* ============================================================================
 * TEACHER RESPONSE HANDLER (STRICTLY ASSIGNED CLASSES/SECTIONS ONLY)
 * ========================================================================== */

function handleTeacherQuery(
  q: string,
  rawSnapshot: AiAssistantContextSnapshot,
  data: NormalizedSnapshot,
  history: AiHistoryTurnLike[]
): AiAssistantResponse {
  const teacherMember = resolveTeacherMember(rawSnapshot, data.staffMembers);
  const teacherName =
    teacherMember?.name || data.activeUser?.name || data.displayRoleLabel;

  const assignedClasses = normalizeAssignedClasses(teacherMember?.assignedClasses);
  const assignedSections = normalizeAssignedSections(teacherMember?.assignedSections);

  const scopeLabel =
    assignedClasses.length > 0
      ? `${assignedClasses.join(', ')}${
          assignedSections.length > 0 ? ` · ${assignedSections.join(', ')}` : ' (All Sections)'
        }`
      : 'No classes assigned yet';

  // Language switching ("lets talk in english", "english me baat krty hen", "roman urdu me baat karo")
  const teacherLangSwitch = detectLanguageSwitchIntent(q);
  if (teacherLangSwitch) {
    return buildLanguageSwitchReply(teacherLangSwitch, data, teacherName);
  }

  // Self-Introduction & App Guidance (classroom-scoped, NO unsolicited overview dump)
  if (isSelfIntroQuery(q)) {
    return buildSelfIntroReply(q, data, teacherName);
  }
  if (isAppGuidanceQuery(q)) {
    return buildAppGuidanceReply(q, data);
  }

  // Friendly greeting / small talk (NO unsolicited classroom overview dump)
  if (isGreetingOrSmallTalk(q)) {
    return buildWarmConversationalReply(q, data, teacherName);
  }

  // Politely restrict Direct Support & Custom Requests to Principal & Super Admin
  const teacherSupportReply = tryHandleSupportQuery(q, rawSnapshot, data, detectRomanUrdu(q));
  if (teacherSupportReply) return teacherSupportReply;

  // Block unassigned class/section probing explicitly
  const requestedClasses = extractRequestedClassesFromQuery(q);
  const unassignedRequestedClass = requestedClasses.find(
    (cls) => !assignedClasses.includes(normalizeClassLabel(cls))
  );
  if (unassignedRequestedClass) {
    return {
      replyText: `Your Classroom Co-Pilot access is strictly scoped to **${scopeLabel}**. I cannot view or share students, attendance, marks, or details for **${unassignedRequestedClass}** or any unassigned class.`,
      suggestedFollowUps:
        assignedClasses.length > 0
          ? [
              "Summarize today's attendance for my classes",
              'Check my homework & lesson plan status',
              'Generate 5 homework questions',
            ]
          : ['Create a lesson plan outline', 'Generate 5 homework questions'],
    };
  }

  const requestedSections = extractRequestedSectionsFromQuery(q);
  if (assignedSections.length > 0 && requestedSections.length > 0) {
    const allowedSet = new Set(assignedSections.map((s) => s.toLowerCase()));
    const unauthorizedSection = requestedSections.find(
      (sec) => !allowedSet.has(sec.toLowerCase())
    );
    if (unauthorizedSection) {
      return {
        replyText: `Your access is scoped strictly to **${scopeLabel}**. I cannot share records from **${unauthorizedSection}**.`,
        suggestedFollowUps: [
          "Summarize today's attendance for my classes",
          'Check marks entry status',
        ],
      };
    }
  }

  // Block campus-wide HR directory, transport/driver lists, or other staff queries for Teacher role
  if (
    /(?:ڈرائیور|گاڑی|وین|اسٹاف|ملازم|عملہ|دیگر\s*اساتذہ)/.test(q) ||
    matchesAny(q, [
      /\bdriver\b/,
      /\bvan\b/,
      /\btransport\b/,
      /\ball\s+staff\b/,
      /\bstaff\s+directory\b/,
      /\bhr\s+roles?\b/,
      /\boffice\s+boy\b/,
      /\bwatchman\b/,
      /\bother\s+teachers?\b/,
    ])
  ) {
    return {
      replyText: `As a **${data.displayRoleLabel}** (Classroom Co-Pilot), whole-campus HR directory and Transport management records are restricted to Campus Admins. I can assist you with your assigned classes (**${scopeLabel}**): attendance, homework, lesson plans, marks status, or classroom drafts.`,
      suggestedFollowUps: [
        "Summarize today's attendance for my classes",
        'Check my homework & lesson plan status',
        'Generate 5 homework questions',
      ],
    };
  }

  // Draft requests first
  if (isDraftIntent(q)) {
    const draftRes = buildTeacherDraftResponse(
      q,
      data,
      assignedClasses,
      assignedSections,
      teacherName
    );
    if (draftRes) return draftRes;
  }

  // Strictly filter datasets to assigned class/section scope
  const scopedStudents = data.students.filter((stu) =>
    isStudentAssignedToTeacher(stu, teacherMember)
  );
  const scopedStudentIds = new Set(scopedStudents.map((s) => s.id));

  // Teacher-scoped student detail & pronoun follow-up (STRICTLY no fee/loginId/HR/transport fields)
  const teacherEntityDetail = tryHandleEntityDetailLookup(q, rawSnapshot, data, history, {
    isTeacher: true,
    teacherStudents: scopedStudents,
  });
  if (teacherEntityDetail) return teacherEntityDetail;

  const isInScopeClassSection = (className?: string, section?: string): boolean => {
    if (assignedClasses.length === 0) return false;
    const normCls = normalizeClassLabel(className);
    if (!assignedClasses.includes(normCls)) return false;
    if (assignedSections.length > 0 && section) {
      const normSec = normalizeSectionName(section).toLowerCase();
      return assignedSections.some((sec) => sec.toLowerCase() === normSec);
    }
    return true;
  };

  const scopedAttendance = data.studentAttendance.filter(
    (rec) => scopedStudentIds.has(rec.studentId) || isInScopeClassSection(rec.className, rec.section)
  );
  const scopedHomework = data.homework.filter((hw) =>
    isInScopeClassSection(hw.className, hw.section)
  );
  const scopedLessonPlans = data.lessonPlans.filter((lp) =>
    isInScopeClassSection(lp.className, lp.section)
  );
  const scopedMarks = data.marks.filter(
    (mk) => scopedStudentIds.has(mk.studentId) || isInScopeClassSection(mk.className, mk.section)
  );

  if (assignedClasses.length === 0) {
    return {
      replyText: `Hi **${teacherName}** (${data.displayRoleLabel}) — you currently have **0 classes assigned** at **${data.schoolName}**, so no student lists or attendance records are visible yet. Once an Admin assigns your class(es), I can summarize attendance, homework, lesson plans, and marks. Meanwhile, I can still generate classroom drafts for you!`,
      suggestedFollowUps: [
        'Create a lesson plan outline',
        'Generate 5 homework questions',
        'Draft polite parent-teacher remarks',
      ],
    };
  }

  // Teacher's own personal leaves (strictly self only)
  if (matchesAny(q, [/\bleave\b/, /\bchutti\b/, /\bquota\b/])) {
    const myLeaves = teacherMember
      ? data.leaves.filter(
          (l) =>
            l.applicantType === 'EMPLOYEE' &&
            (l.applicantId === teacherMember.id ||
              l.applicantName.toLowerCase() === teacherMember.name.toLowerCase())
        )
      : [];
    const balance = teacherMember?.leaveBalance;
    const pendingMine = myLeaves.filter((l) => l.status === 'Pending').length;
    const approvedMine = myLeaves.filter((l) => isLeaveApproved(l.status)).length;

    return {
      replyText: [
        `**Personal Leave Summary — ${teacherName} (${data.displayRoleLabel})**`,
        balance
          ? `• Remaining Quota: Casual **${balance.casual}d**, Sick **${balance.sick}d**, Annual **${balance.annual}d**`
          : `• Leave quota details are synced with your HR profile.`,
        `• Your Requests: **${formatNumber(myLeaves.length)}** total (**${formatNumber(pendingMine)}** pending, **${formatNumber(approvedMine)}** approved).`,
      ].join('\n'),
      suggestedFollowUps: [
        "Summarize today's attendance for my classes",
        'Check my homework & lesson plan status',
      ],
    };
  }

  // Attendance query (Teacher)
  if (
    /(?:حاضری|غیر\s*حاضر|موجود)/.test(q) ||
    matchesAny(q, [/\babsent\b/, /\battendance\b/, /\bhazri\b/, /\bhaziri\b/, /\bghair\b/, /\bpresent\b/, /\blate\b/, /\broll\s*call\b/])
  ) {
    const today = getTodayIsoDate();
    const todayRows = scopedAttendance.filter((r) => r.date === today);
    const targetDate = todayRows.length > 0 ? today : getLatestDateFromRecords(scopedAttendance);
    const activeRows = targetDate
      ? scopedAttendance.filter((r) => r.date === targetDate)
      : [];

    if (activeRows.length === 0) {
      return {
        replyText: `**Assigned Class Attendance (${scopeLabel})**\n• Enrolled Students in Scope: **${formatNumber(scopedStudents.length)}**\n• No attendance sheet has been saved yet for today (${formatIsoDateReadable(today)}). You can mark roll call in **Student Attendance**.`,
        suggestedFollowUps: [
          'Check my homework & lesson plan status',
          'Check marks entry status',
          'Draft polite parent-teacher remarks',
        ],
      };
    }

    const present = activeRows.filter((r) => r.status === 'Present').length;
    const absentRows = activeRows.filter((r) => r.status === 'Absent');
    const late = activeRows.filter((r) => r.status === 'Late').length;
    const onLeave = activeRows.filter((r) => r.status === 'Leave').length;

    const studentById = new Map(scopedStudents.map((s) => [s.id, s]));
    const absentNames = absentRows
      .map((r) => studentById.get(r.studentId)?.name)
      .filter((n): n is string => Boolean(n));

    const dateLabel =
      targetDate === today
        ? `Today (${formatIsoDateReadable(today)})`
        : `Latest Marked Sheet (${formatIsoDateReadable(targetDate || today)}) — today's roll call not saved yet`;

    const lines = [
      `**Assigned Class Attendance — ${scopeLabel}**`,
      `• Period: ${dateLabel}`,
      `• Students in Scope: **${formatNumber(scopedStudents.length)}** · Marked: **${formatNumber(activeRows.length)}**`,
      `• Present: **${formatNumber(present)}** · Absent: **${formatNumber(absentRows.length)}** · Late: **${formatNumber(late)}** · Leave: **${formatNumber(onLeave)}**`,
    ];

    if (absentNames.length > 0) {
      lines.push(`• Absent Students: ${absentNames.slice(0, 8).join(', ')}${absentNames.length > 8 ? ` (+${absentNames.length - 8} more)` : ''}`);
    }

    return {
      replyText: lines.join('\n'),
      suggestedFollowUps: [
        'Draft polite parent-teacher remarks',
        'Check my homework & lesson plan status',
        'Check marks entry status',
      ],
    };
  }

  // Marks / Gradebook query (Teacher)
  if (matchesAny(q, [/\bmarks?\b/, /\bexam\b/, /\bgradebook\b/, /\bresult\b/, /\bscore\b/, /\bnatija\b/])) {
    const published = scopedMarks.filter((m) => m.status === 'Published').length;
    const draft = scopedMarks.filter((m) => m.status === 'Draft').length;
    const subjects = Array.from(new Set(scopedMarks.map((m) => m.subject))).filter(Boolean);

    const avgPct =
      scopedMarks.length > 0
        ? Math.round(
            scopedMarks.reduce(
              (sum, m) =>
                sum + (m.totalMarks > 0 ? (m.obtainedMarks / m.totalMarks) * 100 : 0),
              0
            ) / scopedMarks.length
          )
        : 0;

    return {
      replyText:
        scopedMarks.length === 0
          ? `**Marks Entry Status (${scopeLabel})**\n• No exam marks have been uploaded yet for your assigned classes.`
          : [
              `**Marks Entry Status — ${scopeLabel}**`,
              `• Total Entries: **${formatNumber(scopedMarks.length)}** (**${formatNumber(published)}** Published · **${formatNumber(draft)}** Draft)`,
              `• Average Score Across Entries: **${avgPct}%**`,
              `• Subjects Recorded: ${subjects.join(', ') || '—'}`,
            ].join('\n'),
      suggestedFollowUps: [
        'Check my homework & lesson plan status',
        "Summarize today's attendance for my classes",
        'Draft polite parent-teacher remarks',
      ],
    };
  }

  // Homework / Lesson Plans query (Teacher)
  if (matchesAny(q, [/\bhomework\b/, /\bhw\b/, /\blesson\b/, /\bplan\b/, /\bsyllabus\b/])) {
    const today = getTodayIsoDate();
    const dueToday = scopedHomework.filter((h) => h.dueDate === today).length;
    const planned = scopedLessonPlans.filter((l) => l.status === 'Planned').length;
    const inProgress = scopedLessonPlans.filter((l) => l.status === 'In Progress').length;
    const completed = scopedLessonPlans.filter((l) => l.status === 'Completed').length;
    const reviewed = scopedLessonPlans.filter((l) => l.adminReviewed).length;

    return {
      replyText: [
        `**Homework & Lesson Plans — ${scopeLabel}**`,
        `• Homework Assigned: **${formatNumber(scopedHomework.length)}** item(s) (**${formatNumber(dueToday)}** due today)`,
        `• Lesson Plans: **${formatNumber(scopedLessonPlans.length)}** total (**${formatNumber(completed)}** Completed, **${formatNumber(inProgress)}** In Progress, **${formatNumber(planned)}** Planned · **${formatNumber(reviewed)}** Principal-reviewed)`,
      ].join('\n'),
      suggestedFollowUps: [
        'Generate 5 homework questions',
        'Create a lesson plan outline',
        'Check marks entry status',
      ],
    };
  }

  // Default Teacher Classroom Overview (Students + Attendance + Homework + Lesson Plans + Marks)
  const today = getTodayIsoDate();
  const todayRows = scopedAttendance.filter((r) => r.date === today);
  const presentToday = todayRows.filter((r) => r.status === 'Present').length;
  const absentToday = todayRows.filter((r) => r.status === 'Absent').length;
  const publishedMarks = scopedMarks.filter((m) => m.status === 'Published').length;

  return {
    replyText: [
      `**${data.displayRoleLabel} Classroom Co-Pilot — ${data.schoolName}**`,
      `• Assigned Scope: **${scopeLabel}**`,
      `• Assigned Students: **${formatNumber(scopedStudents.length)}**`,
      `• Today's Roll Call: ${
        todayRows.length > 0
          ? `**${formatNumber(presentToday)}** Present · **${formatNumber(absentToday)}** Absent (${formatNumber(todayRows.length)} marked)`
          : 'Not marked for today yet'
      }`,
      `• Homework & Lesson Plans: **${formatNumber(scopedHomework.length)}** homework · **${formatNumber(scopedLessonPlans.length)}** lesson plans`,
      `• Marks Entries: **${formatNumber(scopedMarks.length)}** total (**${formatNumber(publishedMarks)}** Published)`,
    ].join('\n'),
    suggestedFollowUps: [
      "Summarize today's attendance for my classes",
      'Generate 5 homework questions',
      'Create a lesson plan outline',
      'Draft polite parent-teacher remarks',
    ],
  };
}

/* ============================================================================
 * PRINCIPAL / SUPER ADMIN / STAFF ADMIN HANDLER
 * ========================================================================== */

function isBranchNetworkQuery(q: string): boolean {
  if (/(?:برانچ|برانچز|شاخ|شاخیں|ذیلی\s*کیمپس|کیمپس\s*نیٹ\s*ورک)/.test(q)) {
    return true;
  }
  return matchesAny(q, [
    /\bbranch(?:es)?\b/,
    /\bsub[\s-]*branch(?:es)?\b/,
    /\bmulti[\s-]*branch\b/,
    /\bother\s+campus(?:es)?\b/,
    /\blinked\s+campus(?:es)?\b/,
    /\bcampus\s+network\b/,
    /\bkitn[aei]\s+branch/,
    /\bbranch\s+(?:list|details?|summary|count|info|status)\b/,
  ]);
}

function isSubscriptionPlanQuery(q: string): boolean {
  if (/(?:پیکج|پیکیج|پلان|سبسکرپشن|اپ\s*گریڈ|ٹیر)/.test(q)) {
    return true;
  }
  return matchesAny(q, [
    /\bsubscription(?:s)?\b/,
    /\bpackages?\b/,
    /\bplans?\b(?!\s*audit)/,
    /\bpricing\b/,
    /\btiers?\b/,
    /\bupgrade\b/,
    /\bsingle\s+campus\b/,
    /\bgrowth\s+campus\b/,
    /\bpremium\s+(?:multi[\s-]*branch|network)\b/,
    /\bcurrent\s+plan\b/,
    /\bour\s+plan\b/,
    /\bactive\s+plan\b/,
    /\bkaun\s*sa\s+plan\b/,
    /\bkis\s+plan\b/,
    /\bbilling\s+cycle\b/,
  ]);
}

function formatLimitLabel(limit: number | null, unit: string): string {
  if (limit === null) return `Unlimited ${unit}`;
  return `${formatNumber(limit)} ${unit}`;
}

function formatBranchCardLine(
  b: BranchNetworkBranchSummary,
  isUrdu: boolean,
  showFinancials: boolean
): string {
  const duesPart =
    showFinancials && typeof b.pendingFeeDuesPkr === 'number'
      ? ` · ${isUrdu ? 'Baqaya Fees' : 'Pending Dues'}: **${formatPKR(b.pendingFeeDuesPkr)}**`
      : '';
  return `• **${b.name}** (${b.city} · ${b.status}${b.campusLevel === 'Main Campus' ? ' · Main Campus' : ''})\n  – ${isUrdu ? 'Principal/Head' : 'Head'}: ${b.principalOrHead} · Students: **${formatNumber(b.totalStudents)}** · Staff: **${formatNumber(b.totalStaff)}** · Drivers: **${formatNumber(b.totalDrivers)}** · Classes: **${formatNumber(b.activeClassesCount)}**${duesPart}`;
}

const GENERIC_BRANCH_TOKENS = new Set([
  'campus',
  'branch',
  'school',
  'academy',
  'college',
  'international',
  'public',
  'high',
  'model',
  'education',
  'system',
  'main',
  'head',
  'the',
  'and',
  'for',
  'city',
]);

function findMatchingBranchInText(
  text: string,
  branches: BranchNetworkBranchSummary[]
): BranchNetworkBranchSummary | undefined {
  const normalized = text.trim().toLowerCase();
  if (!normalized || branches.length === 0) return undefined;

  // 1. Exact full branch name match
  const exact = branches.find((b) => {
    const full = b.name.trim().toLowerCase();
    return full.length >= 4 && normalized.includes(full);
  });
  if (exact) return exact;

  // 2. Distinctive token match (e.g., "korangi", "gulshan", or any newly created branch name)
  let best: { branch: BranchNetworkBranchSummary; score: number } | null = null;
  for (const b of branches) {
    const tokens = b.name
      .trim()
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((tok) => tok.length >= 3 && !GENERIC_BRANCH_TOKENS.has(tok));
    let score = 0;
    for (const tok of tokens) {
      if (new RegExp(`\\b${escapeRegExp(tok)}\\b`, 'i').test(normalized)) {
        score += tok.length;
      }
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { branch: b, score };
    }
  }
  return best?.branch;
}

interface BranchTopicIntent {
  drivers: boolean;
  students: boolean;
  staff: boolean;
  attendance: boolean;
  fees: boolean;
  payroll: boolean;
  expenses: boolean;
  classes: boolean;
}

function detectBranchTopics(q: string): BranchTopicIntent {
  return {
    drivers:
      /(?:ڈرائیور|گاڑی|وین|روٹ|ٹرانسپورٹ|بس)/.test(q) ||
      matchesAny(q, [
        /\bdrivers?\b/,
        /\bdrive\b/,
        /\bvans?\b/,
        /\bbus(?:es)?\b/,
        /\bgaari\b/,
        /\broute(?:s)?\b/,
        /\btransport\b/,
        /\bvehicle(?:s)?\b/,
        /\bfleet\b/,
      ]),
    students:
      /(?:طلباء|طالب|بچے|داخلہ)/.test(q) ||
      matchesAny(q, [
        /\bstudents?\b/,
        /\btalba\b/,
        /\bbach(?:a|ay|e|on)\b/,
        /\bpupils?\b/,
        /\benroll(?:ment|ed)?\b/,
        /\badmissions?\b/,
      ]),
    staff:
      /(?:اسٹاف|اساتذہ|استاد|ٹیچر|عملہ|ملازم)/.test(q) ||
      matchesAny(q, [
        /\bstaff\b/,
        /\bteachers?\b/,
        /\bustad\b/,
        /\bemployees?\b/,
        /\bfaculty\b/,
        /\bhr\b/,
      ]),
    attendance:
      /(?:حاضری|غیر\s*حاضر)/.test(q) ||
      matchesAny(q, [
        /\battendance\b/,
        /\bhazri\b/,
        /\bhaazri\b/,
        /\bpresent\b/,
        /\babsent\b/,
      ]),
    fees:
      /(?:فیس|چالان|واؤچر|بقایا|وصولی)/.test(q) ||
      matchesAny(q, [
        /\bfees?\b/,
        /\bchallans?\b/,
        /\bvouchers?\b/,
        /\bdues\b/,
        /\bbaqaya\b/,
        /\btuition\b/,
        /\bcollection\b/,
      ]),
    payroll:
      /(?:تنخواہ|پے\s*رول)/.test(q) ||
      matchesAny(q, [
        /\bpayroll\b/,
        /\bsalar(?:y|ies)\b/,
        /\bpayslips?\b/,
        /\btankhw(?:a|ah)\b/,
      ]),
    expenses:
      /(?:خرچہ|خرچے|اخراجات|نقدی)/.test(q) ||
      matchesAny(q, [
        /\bexpenses?\b/,
        /\bkharch(?:a|e|ay|oon)?\b/,
        /\bpetty\s*cash\b/,
        /\bcash\s*in\s*hand\b/,
        /\bledger\b/,
      ]),
    classes:
      /(?:کلاس|کلاسز|سیکشن)/.test(q) ||
      matchesAny(q, [/\bclass(?:es)?\b/, /\bsections?\b/]),
  };
}

function hasAnyBranchTopic(topics: BranchTopicIntent): boolean {
  return (
    topics.drivers ||
    topics.students ||
    topics.staff ||
    topics.attendance ||
    topics.fees ||
    topics.payroll ||
    topics.expenses ||
    topics.classes
  );
}

function formatBranchDetailReply(
  b: BranchNetworkBranchSummary,
  topics: BranchTopicIntent,
  isUrdu: boolean,
  canFinancial: boolean
): AiAssistantResponse {
  const anyTopic = hasAnyBranchTopic(topics);
  const sections: string[] = [];

  if (!anyTopic) {
    const lines = [
      `**${b.name}** (${b.campusLevel}) — ${isUrdu ? 'Mukammal Branch Details' : 'Complete Branch Overview'}`,
      `• **${isUrdu ? 'Shehar (City)' : 'City'}**: ${b.city}`,
      `• **Status**: ${b.status}`,
      `• **Principal / Head**: ${b.principalOrHead}`,
      `• **${isUrdu ? 'Enrolled Students' : 'Enrolled Students'}**: **${formatNumber(b.totalStudents)}**`,
      `• **HR Staff**: **${formatNumber(b.totalStaff)}**`,
      `• **Drivers / Vans**: **${formatNumber(b.totalDrivers)}**`,
      `• **Active Classes**: **${formatNumber(b.activeClassesCount)}**${
        b.classes.length > 0 ? ` (${b.classes.slice(0, 6).join(', ')}${b.classes.length > 6 ? '…' : ''})` : ''
      }`,
      `• **${isUrdu ? 'Aaj ki Student Attendance' : "Today's Student Attendance"}**: ${
        b.todayAttendanceSummary.students.markedCount > 0
          ? `${b.todayAttendanceSummary.students.present} Present · ${b.todayAttendanceSummary.students.absent} Absent · ${b.todayAttendanceSummary.students.late} Late · ${b.todayAttendanceSummary.students.leave} Leave`
          : isUrdu
          ? 'Abhi mark nahi hui'
          : 'Not marked yet'
      }`,
    ];
    if (canFinancial) {
      if (typeof b.pendingFeeDuesPkr === 'number') {
        lines.push(`• **Pending Fee Dues**: **${formatPKR(b.pendingFeeDuesPkr)}**`);
      }
      if (typeof b.payrollTotalPkr === 'number') {
        lines.push(`• **Monthly Payroll Roll**: **${formatPKR(b.payrollTotalPkr)}**`);
      }
      if (typeof b.monthlyExpensesPkr === 'number') {
        lines.push(
          `• **Expenses**: **${formatPKR(b.monthlyExpensesPkr)}** this month${
            typeof b.totalExpensesPkr === 'number' && b.totalExpensesPkr !== b.monthlyExpensesPkr
              ? ` (${formatPKR(b.totalExpensesPkr)} total recorded)`
              : ''
          }`
        );
      }
    }
    return {
      replyText: lines.join('\n'),
      suggestedFollowUps: [
        `${b.name} ke drivers dikhao`,
        `${b.name} ke students batao`,
        `${b.name} ka staff record do`,
        'Hamari kitni branches hain?',
      ],
    };
  }

  sections.push(
    `**${b.name}** (${b.city} · ${b.status}) — ${isUrdu ? 'Branch Data Report' : 'Branch Data Report'}`
  );

  if (topics.drivers) {
    if (b.drivers.length === 0) {
      sections.push(
        isUrdu
          ? `\n**Drivers & Transport (0)**: **${b.name}** mein abhi koi driver ya van register nahi hai.`
          : `\n**Drivers & Transport (0)**: No drivers or vans are currently registered for **${b.name}**.`
      );
    } else {
      sections.push(
        `\n**Drivers & Transport (${formatNumber(b.drivers.length)}) — ${b.name}:**`
      );
      for (const d of b.drivers) {
        const parts = [
          `• **${d.driverName}** (${d.status}) — ${d.vehicleType}: **${d.vanName}** (${d.vehicleNumber})`,
          `  – Phone: ${d.phone} · Route: ${d.routeName} · Students: **${formatNumber(d.assignedStudentsCount)}**`,
        ];
        if (d.cnic) parts[1] += ` · CNIC: ${d.cnic}`;
        if (d.licenseNumber) parts[1] += ` · License: ${d.licenseNumber}`;
        if (canFinancial && typeof d.monthlySalaryPkr === 'number') {
          parts[1] += ` · Salary: **${formatPKR(d.monthlySalaryPkr)}/mo**`;
        }
        sections.push(parts.join('\n'));
      }
    }
  }

  if (topics.students) {
    if (b.students.length === 0) {
      sections.push(
        isUrdu
          ? `\n**Students (0)**: **${b.name}** mein abhi koi student record nahi hai.`
          : `\n**Students (0)**: No student records are currently enrolled at **${b.name}**.`
      );
    } else {
      sections.push(
        `\n**Students (${formatNumber(b.students.length)}) — ${b.name}:**`
      );
      for (const s of b.students.slice(0, 30)) {
        let line = `• **${s.name}** (${s.admissionNo}) — ${s.className} ${s.section} · ${s.status}`;
        const meta: string[] = [];
        if (s.fatherName) meta.push(`Father: ${s.fatherName}`);
        if (s.contactPhone) meta.push(`Phone: ${s.contactPhone}`);
        if (s.assignedTransport) meta.push(`Van: ${s.assignedTransport}`);
        if (canFinancial && typeof s.monthlyFeePkr === 'number') {
          meta.push(`Monthly Fee: **${formatPKR(s.monthlyFeePkr)}**`);
        }
        if (canFinancial && typeof s.pendingDuesPkr === 'number' && s.pendingDuesPkr > 0) {
          meta.push(`Pending: **${formatPKR(s.pendingDuesPkr)}**`);
        }
        if (meta.length > 0) line += `\n  – ${meta.join(' · ')}`;
        sections.push(line);
      }
      if (b.students.length > 30) {
        sections.push(
          isUrdu
            ? `*...aur ${formatNumber(b.students.length - 30)} mazeed students.*`
            : `*...and ${formatNumber(b.students.length - 30)} more students.*`
        );
      }
    }
  }

  if (topics.staff) {
    if (b.staff.length === 0) {
      sections.push(
        isUrdu
          ? `\n**Teachers & Staff (0)**: **${b.name}** mein abhi koi staff record nahi hai.`
          : `\n**Teachers & Staff (0)**: No staff records are currently registered at **${b.name}**.`
      );
    } else {
      sections.push(
        `\n**Teachers & Staff (${formatNumber(b.staff.length)}) — ${b.name}:**`
      );
      for (const m of b.staff.slice(0, 30)) {
        let line = `• **${m.name}** — ${m.role} (${m.status})`;
        const meta: string[] = [];
        if (m.department) meta.push(m.department);
        if (m.phone) meta.push(`Phone: ${m.phone}`);
        if (m.email) meta.push(m.email);
        if (m.assignedClasses && m.assignedClasses.length > 0) {
          meta.push(`Classes: ${m.assignedClasses.join(', ')}`);
        }
        if (canFinancial && typeof m.monthlySalaryPkr === 'number') {
          meta.push(`Salary: **${formatPKR(m.monthlySalaryPkr)}/mo**`);
        }
        if (meta.length > 0) line += `\n  – ${meta.join(' · ')}`;
        sections.push(line);
      }
      if (b.staff.length > 30) {
        sections.push(
          isUrdu
            ? `*...aur ${formatNumber(b.staff.length - 30)} mazeed staff members.*`
            : `*...and ${formatNumber(b.staff.length - 30)} more staff members.*`
        );
      }
    }
  }

  if (topics.attendance) {
    const sa = b.todayAttendanceSummary.students;
    const ea = b.todayAttendanceSummary.employees;
    sections.push(`\n**${isUrdu ? 'Aaj ki Attendance' : "Today's Attendance"} — ${b.name}:**`);
    sections.push(
      `• **Students**: ${
        sa.markedCount > 0
          ? `**${sa.present}** Present · **${sa.absent}** Absent · **${sa.late}** Late · **${sa.leave}** Leave (${sa.markedCount} marked)`
          : isUrdu
          ? 'Aaj abhi mark nahi hui'
          : 'Not marked yet today'
      }`
    );
    sections.push(
      `• **Staff**: ${
        ea.markedCount > 0
          ? `**${ea.present}** Present · **${ea.absent}** Absent · **${ea.halfDay}** Half Day · **${ea.onLeave}** On Leave (${ea.markedCount} marked)`
          : isUrdu
          ? 'Aaj abhi mark nahi hui'
          : 'Not marked yet today'
      }`
    );
  }

  if (topics.fees && canFinancial) {
    sections.push(`\n**Fee Dues — ${b.name}:**`);
    sections.push(
      `• **Pending Fee Dues**: **${formatPKR(b.pendingFeeDuesPkr ?? 0)}**`
    );
    const studentsWithDues = b.students
      .filter((s) => (s.pendingDuesPkr ?? 0) > 0)
      .sort((a, c) => (c.pendingDuesPkr ?? 0) - (a.pendingDuesPkr ?? 0))
      .slice(0, 8);
    for (const s of studentsWithDues) {
      sections.push(
        `  – ${s.name} (${s.className} ${s.section}): **${formatPKR(s.pendingDuesPkr ?? 0)}**`
      );
    }
  }

  if (topics.payroll && canFinancial) {
    sections.push(`\n**Payroll Summary — ${b.name}:**`);
    sections.push(
      `• **Total Monthly Payroll Roll (Staff + School Vans)**: **${formatPKR(b.payrollTotalPkr ?? 0)}**`
    );
  }

  if (topics.expenses && canFinancial) {
    sections.push(`\n**Daily Expenses — ${b.name}:**`);
    sections.push(
      `• **This Month Expenses**: **${formatPKR(b.monthlyExpensesPkr ?? 0)}** · **Total Recorded Expenses**: **${formatPKR(b.totalExpensesPkr ?? 0)}**`
    );
  }

  if (topics.classes) {
    sections.push(`\n**Classes & Sections (${formatNumber(b.activeClassesCount)}) — ${b.name}:**`);
    if (b.classes.length > 0) {
      sections.push(`• ${b.classes.join(', ')}`);
    } else {
      sections.push(
        isUrdu
          ? '• Abhi koi class/section configure nahi hai.'
          : '• No classes/sections configured yet.'
      );
    }
  }

  return {
    replyText: sections.join('\n'),
    suggestedFollowUps: [
      `${b.name} ki details batao`,
      `${b.name} ke students batao`,
      `${b.name} ke drivers dikhao`,
      'Hamari kitni branches hain?',
    ],
  };
}

function tryHandleBranchAndPlanQuery(
  q: string,
  rawSnapshot: AiAssistantContextSnapshot,
  data: NormalizedSnapshot,
  isUrdu: boolean,
  history: AiHistoryTurnLike[] = []
): AiAssistantResponse | null {
  const branchNetwork = buildBranchNetworkOverview(rawSnapshot);
  const subscriptionOverview = buildSubscriptionOverview(rawSnapshot);
  const asksBranch = isBranchNetworkQuery(q);
  const asksPlan = isSubscriptionPlanQuery(q);
  const topics = detectBranchTopics(q);

  // Match specific linked branch by full or partial token (e.g., "korangi", "gulshan", or any new branch name)
  let matchedSpecificBranch = branchNetwork
    ? findMatchingBranchInText(q, branchNetwork.branches)
    : undefined;

  // Support pronoun/follow-up questions referencing a previously discussed branch
  if (
    !matchedSpecificBranch &&
    branchNetwork &&
    branchNetwork.branches.length > 0 &&
    (hasAnyBranchTopic(topics) || hasPronounReference(q)) &&
    /\b(?:unke|unki|unka|un|us|uski|uska|wahan|that\s+branch|same\s+branch|this\s+branch)\b/i.test(q) &&
    history.length > 0
  ) {
    for (let i = history.length - 1; i >= Math.max(0, history.length - 6); i -= 1) {
      const histBranch = findMatchingBranchInText(history[i]?.text || '', branchNetwork.branches);
      if (histBranch) {
        matchedSpecificBranch = histBranch;
        break;
      }
    }
  }

  if (!asksBranch && !asksPlan && !matchedSpecificBranch) {
    return null;
  }

  const isLeadership = data.activeRole === 'SUPER_ADMIN' || data.activeRole === 'SCHOOL_ADMIN';

  // Restrict non-leadership roles politely
  if (!isLeadership) {
    return {
      replyText: isUrdu
        ? 'Multi-branch network aur subscription plan details sirf Main Campus Principal (`SCHOOL_ADMIN`) aur Super Admin ke liye dastiyab hain.'
        : 'Multi-branch network and subscription plan details are restricted to the Main Campus Principal (`SCHOOL_ADMIN`) and Super Admin.',
      suggestedFollowUps: getSuggestedPromptsForRole(data.activeRole, data.canFinancial).slice(0, 4),
    };
  }

  // Child Branch Principal Isolation (Level-2 campus cannot see sibling/network branches)
  const isChildBranchPrincipal =
    data.activeRole === 'SCHOOL_ADMIN' && Boolean(rawSnapshot.activeSchool?.parentSchoolId);
  if ((asksBranch || (!asksPlan && !branchNetwork)) && isChildBranchPrincipal && !asksPlan) {
    return {
      replyText: isUrdu
        ? `Aapka account sirf **${data.schoolName}** (Branch Campus) tak mehdood hai. Identity ke 2-level hierarchy policy ke mutabiq doosri branches ya network ki details sirf Main Campus Principal dekh sakte hain.`
        : `Your account is strictly scoped to **${data.schoolName}** (Branch Campus) only. Under the 2-level hierarchy policy, sibling branches and network-wide oversight are accessible only to the Main Campus Principal.`,
      suggestedFollowUps: getSuggestedPromptsForRole(data.activeRole, data.canFinancial).slice(0, 4),
    };
  }

  // Specific Branch Lookup by Name (full details OR topic-specific drivers/students/staff/attendance/fees/payroll/expenses/classes)
  if (matchedSpecificBranch && branchNetwork) {
    return formatBranchDetailReply(matchedSpecificBranch, topics, isUrdu, data.canFinancial);
  }

  // Network-wide cross-branch entity list (e.g., "sab branches ke drivers dikhao")
  if (
    asksBranch &&
    branchNetwork &&
    branchNetwork.totalLinkedBranches > 0 &&
    hasAnyBranchTopic(topics)
  ) {
    const parts: string[] = [
      `**${branchNetwork.mainCampusName}** — ${
        isUrdu ? 'Tamam Linked Branches Report' : 'All Linked Branches Report'
      } (${formatNumber(branchNetwork.totalLinkedBranches)} branches):`,
    ];
    for (const b of branchNetwork.branches) {
      const sub = formatBranchDetailReply(b, topics, isUrdu, data.canFinancial);
      parts.push(`\n${sub.replyText}`);
    }
    return {
      replyText: parts.join('\n'),
      suggestedFollowUps: branchNetwork.branches.slice(0, 3).map((b) => `${b.name} ki details batao`),
    };
  }

  // Scenario C: Subscription Plan & Feature Comparison Inquiry
  if (asksPlan && !asksBranch && subscriptionOverview) {
    const { currentPlan, availablePlans, branchUpgradePlanNames } = subscriptionOverview;
    const branchUsage =
      currentPlan.maxBranches === null
        ? `${formatNumber(currentPlan.currentBranches)} / Unlimited`
        : `${formatNumber(currentPlan.currentBranches)} / ${formatNumber(currentPlan.maxBranches)}`;
    const studentUsage =
      currentPlan.maxStudents === null
        ? `${formatNumber(currentPlan.currentStudents)} / Unlimited`
        : `${formatNumber(currentPlan.currentStudents)} / ${formatNumber(currentPlan.maxStudents)}`;

    const planHeader = isUrdu
      ? `**Active Subscription Plan — ${data.schoolName}**`
      : `**Active Subscription Plan & Comparison — ${data.schoolName}**`;

    const currentLines = [
      planHeader,
      `• **Current Plan**: **${currentPlan.name}** (${currentPlan.status} · ${currentPlan.billingCycle})`,
      `• **${isUrdu ? 'Pricing' : 'Plan Pricing'}**: **${formatPKR(currentPlan.monthlyPricePkr)}/month** (${formatPKR(currentPlan.yearlyMonthlyPricePkr)}/month billed yearly · **${formatPKR(currentPlan.yearlyTotalPricePkr)}/year**)`,
      `• **${isUrdu ? 'Student Usage' : 'Students Used'}**: **${studentUsage}**`,
      `• **${isUrdu ? 'Branch Usage' : 'Branches Used'}**: **${branchUsage}** (${currentPlan.branchAllowanceLabel})`,
    ];

    const tierLines = availablePlans.map((p) => {
      const featurePreview = p.features.slice(0, 4).join('; ');
      return `• **${p.name}** — **${formatPKR(p.monthlyPricePkr)}/mo** (${formatPKR(p.yearlyMonthlyPricePkr)}/mo yearly · ${formatPKR(p.yearlyTotalPricePkr)}/yr)\n  – Capacity: ${formatLimitLabel(p.maxStudents, 'students')} · ${formatLimitLabel(p.maxStaff, 'staff')} · ${p.branchAllowanceLabel}${featurePreview ? `\n  – Features: ${featurePreview}` : ''}`;
    });

    const upgradeNote =
      !currentPlan.multiBranchEnabled && branchUpgradePlanNames.length > 0
        ? isUrdu
          ? `\n*Note: Multi-branch creation unlock karne ke liye **${branchUpgradePlanNames.join(' / ')}** plan par upgrade karein.*`
          : `\n*Note: To unlock Level 2 Branch Campus creation, upgrade to **${branchUpgradePlanNames.join(' / ')}**.*`
        : '';

    return {
      replyText: [
        ...currentLines,
        '',
        isUrdu ? '**Tamam Dastiyab Subscription Plans:**' : '**Available Subscription Tiers:**',
        ...tierLines,
        upgradeNote,
      ]
        .filter((line) => line !== undefined)
        .join('\n')
        .trim(),
      suggestedFollowUps: [
        'Hamari kitni branches hain?',
        'How much is pending fee dues?',
        "Give me today's school overview",
      ],
    };
  }

  // Scenario A & B: Branch Network Query
  if (asksBranch && branchNetwork) {
    // Scenario A: Linked branches exist (> 0)
    if (branchNetwork.totalLinkedBranches > 0) {
      const branchBullets = branchNetwork.branches.map((b) =>
        formatBranchCardLine(b, isUrdu, data.canFinancial)
      );
      const duesSummary =
        data.canFinancial && typeof branchNetwork.networkPendingFeeDuesPkr === 'number'
          ? ` · ${isUrdu ? 'Network Pending Dues' : 'Network Pending Dues'}: **${formatPKR(branchNetwork.networkPendingFeeDuesPkr)}**`
          : '';
      const heading = isUrdu
        ? `**${branchNetwork.mainCampusName}** (${branchNetwork.mainCampusCity}) ke under **${formatNumber(branchNetwork.totalLinkedBranches)}** linked branch(es) active hain:`
        : `**${branchNetwork.mainCampusName}** (${branchNetwork.mainCampusCity}) has **${formatNumber(branchNetwork.totalLinkedBranches)}** linked campus(es):`;

      return {
        replyText: [
          heading,
          ...branchBullets,
          '',
          `**${isUrdu ? 'Network Total' : 'Network Total'}**: Students: **${formatNumber(branchNetwork.networkTotalStudents)}** · Staff: **${formatNumber(branchNetwork.networkTotalStaff)}** · Drivers: **${formatNumber(branchNetwork.networkTotalDrivers)}**${duesSummary}`,
        ].join('\n'),
        suggestedFollowUps: [
          'Hamara kaun sa subscription plan hai?',
          'How much is pending fee dues?',
          "Give me today's school overview",
        ],
      };
    }

    // Scenario B: 0 linked branches — state clearly + current plan + upgrade guidance if restricted
    const currentPlan = subscriptionOverview?.currentPlan;
    const upgradeNames = subscriptionOverview?.branchUpgradePlanNames ?? [];
    const branchCapLabel = currentPlan
      ? currentPlan.maxBranches === null
        ? 'Unlimited'
        : formatNumber(currentPlan.maxBranches)
      : '0';

    const lines = isUrdu
      ? [
          `**${branchNetwork.mainCampusName}** (${branchNetwork.mainCampusCity}) ke under abhi **0 sub-branches** registered hain — is waqt sirf aapka **Main Campus** active hai.`,
        ]
      : [
          `There are currently **0 sub-branches** registered under **${branchNetwork.mainCampusName}** (${branchNetwork.mainCampusCity}) — only your **Main Campus** is active.`,
        ];

    if (currentPlan) {
      lines.push(
        isUrdu
          ? `• **Current Active Plan**: **${currentPlan.name}** (${currentPlan.status} · ${currentPlan.billingCycle}) — Branch limit: **${branchCapLabel}** (${currentPlan.branchAllowanceLabel})`
          : `• **Current Active Plan**: **${currentPlan.name}** (${currentPlan.status} · ${currentPlan.billingCycle}) — Branch allowance: **${branchCapLabel}** (${currentPlan.branchAllowanceLabel})`
      );
      if (!currentPlan.multiBranchEnabled && upgradeNames.length > 0) {
        lines.push(
          isUrdu
            ? `• **Branch Add Kaise Karein?**: Aapke maujooda plan (**${currentPlan.name}**) par sub-branch creation disabled hai (**0 branches allowed**). Nayi branches banane ke liye **${upgradeNames.join(' / ')}** plan par upgrade karein.`
            : `• **How to Unlock Branches**: Your current **${currentPlan.name}** plan allows **0 branches**. To create Level 2 Branch Campuses, upgrade to **${upgradeNames.join(' / ')}**.`
        );
      }
    }

    return {
      replyText: lines.join('\n'),
      suggestedFollowUps: [
        'Hamara kaun sa subscription plan hai?',
        'Kis plan mein kya features hain?',
        "Give me today's school overview",
      ],
    };
  }

  return null;
}

function isSupportTicketQuery(q: string): boolean {
  if (/(?:سپورٹ|سپورت|ٹکٹ|کسٹم\s*(?:فیچر|درخواست)|درخواست|ہیلپ\s*ڈیسک)/.test(q)) {
    return true;
  }
  return matchesAny(q, [
    /\bsupport\s*(?:desk|ticket|tickets|team|email|request|requests|channel|hours|portal|page)?\b/,
    /\btickets?\b/,
    /\bcustom\s*(?:feature|features|request|requests|change|changes|module|report|work)\b/,
    /\bcustomiz(?:e|ation|ations|ed)\b/,
    /\bfeature\s*requests?\b/,
    /\bhelp\s*desk\b/,
    /\breport\s*(?:a\s*)?(?:bug|issue|problem)\b/,
    /\bcontact\s*(?:support|identity|team|owner|platform)\b/,
  ]);
}

function tryHandleSupportQuery(
  q: string,
  rawSnapshot: AiAssistantContextSnapshot,
  data: NormalizedSnapshot,
  isUrdu: boolean
): AiAssistantResponse | null {
  if (!isSupportTicketQuery(q)) {
    return null;
  }

  if (!canSnapshotAccessSupport(rawSnapshot)) {
    return {
      replyText: isUrdu
        ? 'Direct Support & Custom Requests sirf School Principal (`SCHOOL_ADMIN`), Super Admin, ya un Associate Admins ke liye dastiyab hai jinhein is module ki permission di gayi ho. Kisi bhi technical madad ya request ke liye apne Principal se rabta karein.'
        : 'Direct Support & Custom Requests are restricted to the School Principal (`SCHOOL_ADMIN`), Super Admin, and Associate Admins granted the Support & Requests permission. Please reach out to your Principal for assistance or feature requests.',
      suggestedFollowUps: getSuggestedPromptsForRole(data.activeRole, data.canFinancial).slice(0, 4),
    };
  }

  const summary = buildSupportSummary(rawSnapshot);
  if (!summary) return null;

  const isPlatformSupport =
    data.activeRole === 'SUPER_ADMIN' || data.activeRole === 'ASSOCIATE_ADMIN';
  const navSection = summary.portalLabel;
  const heading = isPlatformSupport
    ? isUrdu
      ? `**Platform ${navSection} — Active Tickets Summary**`
      : `**Platform ${navSection} — Support Inbox Summary**`
    : isUrdu
    ? `**${navSection} — Direct Support Channel**`
    : `**${navSection} — Direct Support & Custom Requests**`;

  const lines = [
    heading,
    `• **${isUrdu ? 'Ticket Counts' : 'Ticket Counts'}**: **${formatNumber(summary.openCount)}** Open · **${formatNumber(summary.inProgressCount)}** In Progress · **${formatNumber(summary.resolvedCount)}** Resolved (${formatNumber(summary.totalCount)} total)`,
  ];

  if (!isPlatformSupport) {
    lines.push(
      `• **${isUrdu ? 'Direct Email' : 'Direct Email'}**: **${summary.supportEmail}** (${summary.supportHours})`
    );
    lines.push(
      isUrdu
        ? `• **Kaise Bhejein?**: Left sidebar se **${navSection}** open karein, Category & Priority select karein, apni request likhein aur submit kar dein.`
        : `• **How to Submit**: Open **${navSection}** from the left sidebar, pick a Category and Priority, describe your request, and submit directly to the platform team.`
    );
  } else {
    lines.push(
      isUrdu
        ? `• **Manage Inbox**: Left sidebar se **${navSection}** open karein jahan aap status update aur direct reply kar sakte hain.`
        : `• **Manage Inbox**: Open **${navSection}** from the left sidebar to filter tickets, update statuses, and send official Support Team replies.`
    );
  }

  if (summary.latestTickets.length > 0) {
    lines.push('');
    lines.push(isUrdu ? '**Recent Tickets:**' : '**Latest Tickets:**');
    for (const t of summary.latestTickets.slice(0, 5)) {
      lines.push(
        `• **${t.ticketCode}** — ${t.subject} (*${t.status}* · ${t.priority} · ${t.campusName})`
      );
    }
  } else {
    lines.push(
      isUrdu
        ? '\nAbhi koi active support ticket maujood nahi hai.'
        : '\nThere are currently no support tickets on record.'
    );
  }

  return {
    replyText: lines.join('\n'),
    suggestedFollowUps: isPlatformSupport
      ? ["Give me today's school overview", 'Show subscription plans & features']
      : data.activeRole === 'SCHOOL_ADMIN'
      ? [
          'Hamara kaun sa subscription plan hai?',
          'Hamari kitni branches hain?',
          "Give me today's school overview",
        ]
      : ["Give me today's school overview", 'Show my support ticket status'],
  };
}

function handleAdminOrStaffQuery(
  q: string,
  rawSnapshot: AiAssistantContextSnapshot,
  data: NormalizedSnapshot,
  history: AiHistoryTurnLike[]
): AiAssistantResponse {
  const isUrdu = detectRomanUrdu(q);

  // 0. Language switching ("lets talk in english", "english me baat krty hen", "roman urdu me baat karo")
  const adminLangSwitch = detectLanguageSwitchIntent(q);
  if (adminLangSwitch) {
    return buildLanguageSwitchReply(adminLangSwitch, data, data.activeUser?.name);
  }

  // 0a. Self-Introduction & App Guidance (NO unsolicited Executive Summary dump!)
  if (isSelfIntroQuery(q)) {
    return buildSelfIntroReply(q, data, data.activeUser?.name);
  }
  if (isAppGuidanceQuery(q)) {
    return buildAppGuidanceReply(q, data);
  }

  // 0b. Natural greeting / small talk (NO unsolicited Executive Summary dump!)
  if (isGreetingOrSmallTalk(q)) {
    return buildWarmConversationalReply(q, data, data.activeUser?.name);
  }

  // 1. Drafting intents first (respecting financial permissions inside buildAdminDraftResponse)
  if (isDraftIntent(q)) {
    const draftRes = buildAdminDraftResponse(q, data);
    if (draftRes) return draftRes;
  }

  // 1a. Multi-Branch Network & Cross-Branch Data Retrieval (takes priority over single-entity token matching
  //     unless the query contains an exact full person name like "Zainab Korangi")
  const hasExactFullPersonName = (() => {
    const qLower = q.toLowerCase();
    const names: string[] = [];
    for (const s of rawSnapshot.allStudents ?? data.students) if (s.name) names.push(s.name);
    for (const m of rawSnapshot.allStaffMembers ?? data.staffMembers) if (m.name) names.push(m.name);
    for (const d of rawSnapshot.allDrivers ?? data.drivers) if (d.driverName) names.push(d.driverName);
    return names.some((n) => {
      const cleaned = n.trim().toLowerCase();
      return cleaned.includes(' ') && cleaned.length >= 6 && qLower.includes(cleaned);
    });
  })();

  if (!hasExactFullPersonName) {
    const branchAndPlanReply = tryHandleBranchAndPlanQuery(q, rawSnapshot, data, isUrdu, history);
    if (branchAndPlanReply) return branchAndPlanReply;
  }

  // 1b. Full Entity Detail Lookup & Pronoun Follow-Up ("inki total details do", "uski details", etc.)
  const entityDetailReply = tryHandleEntityDetailLookup(q, rawSnapshot, data, history, {
    isTeacher: false,
  });
  if (entityDetailReply) return entityDetailReply;

  if (hasExactFullPersonName) {
    const branchAndPlanReply = tryHandleBranchAndPlanQuery(q, rawSnapshot, data, isUrdu, history);
    if (branchAndPlanReply) return branchAndPlanReply;
  }

  // 1c. Direct Support & Custom Requests Summary (SCHOOL_ADMIN & SUPER_ADMIN only)
  const supportReply = tryHandleSupportQuery(q, rawSnapshot, data, isUrdu);
  if (supportReply) return supportReply;

  // 2. Principal-Only Financial Queries: Fee Collection & Pending Dues (PKR)
  if (
    data.canFinancial &&
    (/(?:فیس|چالان|واؤچر|بقایا|وصولی)/.test(q) ||
      matchesAny(q, [
        /\bfee\b/,
        /\bfees\b/,
        /\btuition\b/,
        /\bslip\b/,
        /\bvoucher\b/,
        /\bchallan\b/,
        /\bdues\b/,
        /\bbaqaya\b/,
        /\bqist\b/,
        /\bhisab\b/,
        /\bcollection\b/,
        /\bcollected\b/,
        /\brevenue\b/,
        /\bincome\b/,
        /\bwasooli\b/,
        /\bkamai\b/,
        /\bunpaid\b/,
      ]))
  ) {
    const expectedMonthlyRoll = data.students.reduce(
      (sum, stu) => sum + Math.max(0, Math.round(Number(stu.monthlyFee) || 0)),
      0
    );
    const slipStats = summarizeFeeSlips(data.feeSlips);

    const lines = isUrdu
      ? [
          `**Fee Vouchers & Collection Summary — ${data.schoolName}**`,
          `• Wasool Shuda (Collected): **${formatPKR(slipStats.totalPaid)}** (${formatNumber(slipStats.paidCount)} Paid vouchers)`,
          `• Baqaya (Pending Dues): **${formatPKR(slipStats.totalBalanceDue)}** (${formatNumber(slipStats.unpaidCount)} Unpaid · ${formatNumber(slipStats.partialCount)} Partial)`,
          `• Kul Billed Vouchers (${formatNumber(slipStats.totalSlips)}): **${formatPKR(slipStats.totalNetPayable)}** (Monthly Roll: **${formatPKR(expectedMonthlyRoll)}**)`,
        ]
      : [
          `**Student Fee & Collection Summary — ${data.schoolName}**`,
          `• Expected Monthly Tuition Roll (${formatNumber(data.students.length)} students): **${formatPKR(expectedMonthlyRoll)}**`,
          `• Generated Fee Vouchers (${formatNumber(slipStats.totalSlips)}): Net Billed **${formatPKR(slipStats.totalNetPayable)}**`,
          `• Collected So Far: **${formatPKR(slipStats.totalPaid)}** (${formatNumber(slipStats.paidCount)} Paid vouchers)`,
          `• Pending Dues Balance: **${formatPKR(slipStats.totalBalanceDue)}** (${formatNumber(slipStats.unpaidCount)} Unpaid · ${formatNumber(slipStats.partialCount)} Partial)`,
        ];

    if (slipStats.pendingList.length > 0) {
      const topPending = slipStats.pendingList
        .slice(0, 4)
        .map(
          (p) =>
            `${p.studentName} (${p.className} · ${p.slipNumber}: ${formatPKR(p.balanceDue)})`
        )
        .join('; ');
      lines.push(
        isUrdu ? `• Sab se zyada pending: ${topPending}` : `• Highest Pending Vouchers: ${topPending}`
      );
    }

    return {
      replyText: lines.join('\n'),
      suggestedFollowUps: [
        'Draft a parent fee reminder notice',
        'Summarize staff & School Van payroll',
        "Give me today's school overview",
      ],
    };
  }

  // 3. Principal-Only Financial Queries: Salaries, Payroll & Payslips (PKR)
  if (
    data.canFinancial &&
    (/(?:تنخواہ|پے\s*رول)/.test(q) ||
      matchesAny(q, [
        /\bsalar(?:y|ies)\b/,
        /\bpayroll\b/,
        /\bpayslips?\b/,
        /\btankhw(?:a|ah)\b/,
        /\bcompensation\b/,
        /\bwages?\b/,
        /\bbonus\b/,
        /\bdeduction\b/,
        /\bpay\b/,
      ]))
  ) {
    const payroll = summarizePayroll(data);
    const roleBreakdown = Array.from(payroll.byRole.entries())
      .map(
        ([role, stats]) =>
          `${role} (${formatNumber(stats.count)}): ${formatPKR(stats.totalSalary)}`
      )
      .slice(0, 6)
      .join(' · ');

    const lines = [
      `**Payroll & Salary Summary — ${data.schoolName}**`,
      `• Total Monthly Payroll Commitment: **${formatPKR(payroll.totalMonthlyPayrollRoll)}**`,
      `  – HR Staff (${formatNumber(payroll.staffCount)} employees): **${formatPKR(payroll.staffMonthlyCommitment)}**`,
      `  – School Van Drivers (${formatNumber(payroll.schoolVanDriversCount)} drivers): **${formatPKR(payroll.driverMonthlyCommitment)}** (Outsourced vans: ${formatNumber(payroll.outsourcedDriversCount)} · PKR 0 school payroll)`,
    ];

    if (roleBreakdown) {
      lines.push(`• Staff Salary by HR Role: ${roleBreakdown}`);
    }

    if (payroll.totalPayslipsRecorded > 0) {
      lines.push(
        `• Recorded Payslips (${formatNumber(payroll.totalPayslipsRecorded)}): **${formatNumber(payroll.paidSlipsCount)}** Paid (${formatPKR(payroll.paidSlipsTotal)}) · **${formatNumber(payroll.pendingSlipsCount)}** Pending (${formatPKR(payroll.pendingSlipsTotal)})`
      );
    }

    return {
      replyText: lines.join('\n'),
      suggestedFollowUps: [
        'How much is pending fee dues?',
        'Show transport fleet & driver summary',
        "Give me today's school overview",
      ],
    };
  }

  // 3b. Daily Expenses & Petty Cash (Cash-in-Hand) Summary (PKR)
  if (
    data.canFinancial &&
    (/(?:خرچہ|خرچے|اخراجات|نقدی)/.test(q) ||
      matchesAny(q, [
        /\bexpenses?\b/,
        /\bdaily\s*expenses?\b/,
        /\bkharch(?:a|e|ay|oon)?\b/,
        /\bpetty\s*cash\b/,
        /\bcash\s*in\s*hand\b/,
        /\bhard\s*cash\b/,
        /\bcash\s*ledger\b/,
      ]))
  ) {
    let totalCashIn = 0;
    let totalExpenses = 0;
    for (const entry of data.cashLedgerEntries) {
      if (entry.type === 'CASH_IN') {
        totalCashIn += Math.max(0, Math.round(Number(entry.amountPkr) || 0));
      } else {
        totalExpenses += Math.max(0, Math.round(Number(entry.amountPkr) || 0));
      }
    }
    const netBalance = totalCashIn - totalExpenses;
    const recent = [...data.cashLedgerEntries]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 4)
      .map(
        (e) =>
          `${formatIsoDateReadable(e.date)} · ${e.type === 'CASH_IN' ? 'Cash In' : 'Expense'}: ${e.description} (${formatPKR(e.amountPkr)})`
      )
      .join('\n  – ');

    const lines = [
      `**Daily Expenses & Petty Cash (Cash-in-Hand) — ${data.schoolName}**`,
      `• Total Cash-in-Hand Added: **${formatPKR(totalCashIn)}**`,
      `• Total Daily Expenses Logged: **${formatPKR(totalExpenses)}**`,
      `• Available Cash-in-Hand Balance: **${formatPKR(netBalance)}** (${formatNumber(data.cashLedgerEntries.length)} ledger entries)`,
    ];
    if (recent) {
      lines.push(`• Recent Entries:\n  – ${recent}`);
    }

    return {
      replyText: lines.join('\n'),
      suggestedFollowUps: [
        'How much is pending fee dues?',
        'Summarize staff & School Van payroll',
        "Give me today's school overview",
      ],
    };
  }

  // 4. Transport & Drivers (Strictly non-financial when !canFinancial, typo-tolerant: drive/driver/gaari/van/bus/route)
  if (
    /(?:ڈرائیور|گاڑی|وین|بس|روٹ)/.test(q) ||
    matchesAny(q, [
      /\btransport\b/,
      /\bdrive(?:rs?)?\b/,
      /\bvan(?:s)?\b/,
      /\bbus(?:es)?\b/,
      /\bvehicle(?:s)?\b/,
      /\broute(?:s)?\b/,
      /\boutsource\w*/,
      /\bgaari(?:yan)?\b/,
    ])
  ) {
    const schoolVans = data.drivers.filter(
      (d) => normalizeDriverTransportType(d.transportType, d.vanType) === 'SCHOOL_VAN'
    );
    const outsourcedVans = data.drivers.filter(
      (d) => normalizeDriverTransportType(d.transportType, d.vanType) === 'OUTSOURCED'
    );
    const assignedStudentsTotal = data.students.filter((s) => Boolean(s.assignedDriverId)).length;
    const uniqueRoutes = Array.from(
      new Set(data.drivers.map((d) => (d.routeArea || '').trim()).filter(Boolean))
    );

    const lines = isUrdu
      ? [
          `**Transport & Drivers — ${data.schoolName}**`,
          `• Kul Drivers / Vans: **${formatNumber(data.drivers.length)}** (**${formatNumber(schoolVans.length)}** School Van · **${formatNumber(outsourcedVans.length)}** Outsourced)`,
          `• Active Routes: **${formatNumber(uniqueRoutes.length)}**${uniqueRoutes.length > 0 ? ` (${uniqueRoutes.slice(0, 6).join(', ')})` : ''} · Vans se linked students: **${formatNumber(assignedStudentsTotal)}**`,
        ]
      : [
          `**Transport & Drivers Summary — ${data.schoolName}**`,
          `• Registered Drivers / Vans: **${formatNumber(data.drivers.length)}** total (**${formatNumber(schoolVans.length)}** School Van · **${formatNumber(outsourcedVans.length)}** Outsourced / Parent-Managed)`,
          `• Active Routes: **${formatNumber(uniqueRoutes.length)}** · Students Assigned to Vans: **${formatNumber(assignedStudentsTotal)}**`,
        ];

    if (data.drivers.length > 0) {
      const sampleDrivers = data.drivers
        .slice(0, 12)
        .map((d) => {
          const typeLabel =
            normalizeDriverTransportType(d.transportType, d.vanType) === 'SCHOOL_VAN'
              ? 'School Van'
              : 'Outsourced';
          const count =
            data.students.filter((s) => s.assignedDriverId === d.id).length ||
            d.assignedStudentsCount ||
            0;
          const salaryPart =
            data.canFinancial &&
            normalizeDriverTransportType(d.transportType, d.vanType) === 'SCHOOL_VAN'
              ? ` · Salary: ${formatPKR(d.monthlySalary ?? 0)}`
              : '';
          return `**${d.driverName}** — ${d.vanName} (${d.vehicleNumber}, ${typeLabel}${d.routeArea ? `, Route: ${d.routeArea}` : ''}, ${formatNumber(count)} students${salaryPart})`;
        })
        .join('\n  – ');
      lines.push(isUrdu ? `• Drivers & Routes:\n  – ${sampleDrivers}` : `• Active Fleet:\n  – ${sampleDrivers}`);
    } else if (isUrdu) {
      lines.push(`• Abhi is campus mein koi driver ya van add nahi hua.`);
    }

    return {
      replyText: lines.join('\n'),
      suggestedFollowUps: data.canFinancial
        ? [
            'Summarize staff & School Van payroll',
            'Who is absent today?',
            'Show pending leave requests',
          ]
        : [
            'Who is absent today?',
            'Show pending leave requests',
            'List classes, sections & HR roles',
          ],
    };
  }

  // 5. Leave Requests
  if (/(?:چھٹی|درخواست)/.test(q) || matchesAny(q, [/\bleave\b/, /\bchutti/, /\bdarkhwast\b/])) {
    const pending = data.leaves.filter((l) => l.status === 'Pending');
    const pendingEmp = pending.filter((l) => l.applicantType === 'EMPLOYEE');
    const pendingStu = pending.filter((l) => l.applicantType === 'STUDENT');
    const approvedEmp = data.leaves.filter(
      (l) => l.applicantType === 'EMPLOYEE' && isLeaveApproved(l.status)
    );
    const paidCount = approvedEmp.filter(
      (l) => resolveLeavePayType(l.status, l.payType, l.applicantType) === 'PAID'
    ).length;
    const unpaidCount = approvedEmp.filter(
      (l) => resolveLeavePayType(l.status, l.payType, l.applicantType) === 'UNPAID'
    ).length;
    const approvedStuCount = data.leaves.filter(
      (l) => l.applicantType === 'STUDENT' && isLeaveApproved(l.status)
    ).length;

    const lines = [
      `**Leave Queue Summary — ${data.schoolName}**`,
      `• Pending Requests: **${formatNumber(pending.length)}** total (**${formatNumber(pendingEmp.length)}** Employees · **${formatNumber(pendingStu.length)}** Students)`,
      `• Approved History: **${formatNumber(paidCount)}** Paid Staff · **${formatNumber(unpaidCount)}** Unpaid Staff · **${formatNumber(approvedStuCount)}** Student Approved`,
    ];

    if (pending.length > 0) {
      const list = pending
        .slice(0, 5)
        .map(
          (l) =>
            `${l.applicantName} (${l.applicantType === 'EMPLOYEE' ? 'Staff' : 'Student'} · ${l.leaveType}, ${formatNumber(l.daysCount)}d from ${formatIsoDateReadable(l.fromDate)})`
        )
        .join('\n  – ');
      lines.push(`• Pending Queue:\n  – ${list}`);
    }

    return {
      replyText: lines.join('\n'),
      suggestedFollowUps: [
        'Draft a leave acknowledgment',
        'Who is absent today?',
        'Show transport vans & drivers',
      ],
    };
  }

  // 6. Attendance (Today's Student + Staff Attendance)
  if (
    /(?:حاضری|غیر\s*حاضر|موجود)/.test(q) ||
    matchesAny(q, [/\babsent\b/, /\battendance\b/, /\bhazri\b/, /\bhaziri\b/, /\bghair\b/, /\bpresent\b/, /\blate\b/])
  ) {
    const today = getTodayIsoDate();
    const todayStu = data.studentAttendance.filter((r) => r.date === today);
    const stuDate = todayStu.length > 0 ? today : getLatestDateFromRecords(data.studentAttendance);
    const stuRows = stuDate ? data.studentAttendance.filter((r) => r.date === stuDate) : [];

    const todayEmp = data.employeeAttendance.filter((r) => r.date === today);
    const empDate = todayEmp.length > 0 ? today : getLatestDateFromRecords(data.employeeAttendance);
    const empRows = empDate ? data.employeeAttendance.filter((r) => r.date === empDate) : [];

    const stuById = new Map(data.students.map((s) => [s.id, s]));
    const staffById = new Map(data.staffMembers.map((s) => [s.id, s]));

    const stuPresent = stuRows.filter((r) => r.status === 'Present').length;
    const stuAbsentRows = stuRows.filter((r) => r.status === 'Absent');
    const stuLate = stuRows.filter((r) => r.status === 'Late').length;
    const stuLeave = stuRows.filter((r) => r.status === 'Leave').length;

    const empPresent = empRows.filter((r) => r.status === 'Present').length;
    const empAbsentRows = empRows.filter((r) => r.status === 'Absent');
    const empHalfDay = empRows.filter((r) => r.status === 'Half Day').length;
    const empOnLeave = empRows.filter((r) => r.status === 'On Leave').length;

    const absentStuNames = stuAbsentRows
      .map((r) => {
        const s = stuById.get(r.studentId);
        return s ? `${s.name} (${s.className})` : null;
      })
      .filter((n): n is string => Boolean(n));

    const absentStaffNames = empAbsentRows
      .map((r) => {
        const st = staffById.get(r.staffId);
        return st ? `${st.name} (${st.roleTitle})` : null;
      })
      .filter((n): n is string => Boolean(n));

    const lines = [
      `**Campus Attendance Snapshot — ${data.schoolName}**`,
      stuRows.length > 0
        ? `• Students (${stuDate === today ? `Today · ${formatIsoDateReadable(today)}` : `Latest sheet · ${formatIsoDateReadable(stuDate || today)}`}): **${formatNumber(stuPresent)}** Present · **${formatNumber(stuAbsentRows.length)}** Absent · **${formatNumber(stuLate)}** Late · **${formatNumber(stuLeave)}** Leave`
        : `• Students: No roll call marked for today (${formatIsoDateReadable(today)}) yet.`,
      empRows.length > 0
        ? `• Staff (${empDate === today ? `Today · ${formatIsoDateReadable(today)}` : `Latest sheet · ${formatIsoDateReadable(empDate || today)}`}): **${formatNumber(empPresent)}** Present · **${formatNumber(empAbsentRows.length)}** Absent · **${formatNumber(empHalfDay)}** Half Day · **${formatNumber(empOnLeave)}** On Leave`
        : `• Staff: No employee attendance marked for today (${formatIsoDateReadable(today)}) yet.`,
    ];

    if (absentStuNames.length > 0) {
      lines.push(
        `• Absent Students: ${absentStuNames.slice(0, 8).join(', ')}${absentStuNames.length > 8 ? ` (+${absentStuNames.length - 8} more)` : ''}`
      );
    }
    if (absentStaffNames.length > 0) {
      lines.push(`• Absent Staff: ${absentStaffNames.join(', ')}`);
    }

    return {
      replyText: lines.join('\n'),
      suggestedFollowUps: [
        'Show pending leave requests',
        'List staff breakdown by HR role',
        'Draft a parent WhatsApp notice',
      ],
    };
  }

  // 7. Staff & Custom HR Roles (Office Boy, Watchman, Clerk, etc.)
  if (
    /(?:استاد|اساتذہ|ٹیچر|اسٹاف|عملہ|ملازم)/.test(q) ||
    matchesAny(q, [/\bstaff\b/, /\bemployee/, /\bhr\b/, /\broles?\b/, /\bdesignation/, /\bteacher/, /\bustad\b/, /\boffice\s*boy\b/, /\bwatchman\b/, /\bguard\b/, /\bclerk\b/, /\blibrarian\b/, /\baccountant\b/, /\bamla\b/])
  ) {
    const roleCounts = new Map<string, number>();
    for (const r of data.staffRoles) {
      roleCounts.set(r, 0);
    }
    for (const m of data.staffMembers) {
      const norm = normalizeStaffRoleName(m.roleTitle) || 'Staff';
      roleCounts.set(norm, (roleCounts.get(norm) ?? 0) + 1);
    }

    const activeCount = data.staffMembers.filter((m) => m.status === 'Active').length;
    const onLeaveCount = data.staffMembers.filter((m) => m.status === 'On Leave').length;

    const roleBreakdownLines = Array.from(roleCounts.entries())
      .filter(([, count]) => count > 0)
      .map(([role, count]) => `${role}: **${formatNumber(count)}**`);

    const wantsFullDetails = isEntityDetailQuery(q);
    const wantsStaffNames = wantsFullDetails || isNamesOrListQuery(q) || data.staffMembers.length <= 15;
    const staffNameList = wantsFullDetails
      ? data.staffMembers
          .slice(0, 12)
          .map((m) => {
            const roleLabel = normalizeStaffRoleName(m.roleTitle) || 'Staff';
            const clsPart =
              Array.isArray(m.assignedClasses) && m.assignedClasses.length > 0
                ? ` · Classes: ${m.assignedClasses.join(', ')}`
                : '';
            const phonePart = m.phone ? ` · Phone: ${m.phone}` : '';
            const salPart = data.canFinancial
              ? ` · Salary: ${formatPKR(Math.max(0, Math.round(Number(m.monthlySalary) || 0)))}`
              : '';
            return `• **${m.name}** (${roleLabel}${phonePart}${clsPart}${salPart} · Status: ${m.status})`;
          })
          .join('\n')
      : data.staffMembers
          .slice(0, 20)
          .map((m) => `**${m.name}** (${normalizeStaffRoleName(m.roleTitle) || 'Staff'})`)
          .join(', ');

    const lines = isUrdu
      ? [
          `**HR & Staff — ${data.schoolName}**`,
          `• Kul Staff: **${formatNumber(data.staffMembers.length)}** (**${formatNumber(activeCount)}** Active · **${formatNumber(onLeaveCount)}** On Leave)`,
          roleBreakdownLines.length > 0
            ? `• Roles ke hisaab se: ${roleBreakdownLines.join(' · ')}`
            : `• Abhi is campus mein koi staff add nahi hua.`,
        ]
      : [
          `**HR & Staff Roles Summary — ${data.schoolName}**`,
          `• Total Hired Staff: **${formatNumber(data.staffMembers.length)}** (**${formatNumber(activeCount)}** Active · **${formatNumber(onLeaveCount)}** On Leave)`,
          `• Configured HR Roles (${formatNumber(data.staffRoles.length)}): ${data.staffRoles.join(', ')}`,
          roleBreakdownLines.length > 0
            ? `• Headcount by Role: ${roleBreakdownLines.join(' · ')}`
            : `• No hired staff records found for this campus yet.`,
        ];

    if (wantsStaffNames && data.staffMembers.length > 0) {
      lines.push(
        wantsFullDetails
          ? `${isUrdu ? '• Staff ki tafseelat:' : '• Staff Details:'}\n${staffNameList}`
          : `${isUrdu ? '• Staff ke naam' : '• Staff Directory'}: ${staffNameList}${
              data.staffMembers.length > 20 ? ` (+${data.staffMembers.length - 20} more)` : ''
            }`
      );
    }

    if (data.canFinancial) {
      const totalSalaries = data.staffMembers.reduce(
        (sum, s) => sum + Math.max(0, Math.round(Number(s.monthlySalary) || 0)),
        0
      );
      lines.push(
        isUrdu
          ? `• Kul Monthly Staff Salary Base: **${formatPKR(totalSalaries)}**`
          : `• Combined Monthly Staff Salary Base: **${formatPKR(totalSalaries)}**`
      );
    }

    return {
      replyText: lines.join('\n'),
      suggestedFollowUps: data.canFinancial
        ? [
            'Summarize staff & School Van payroll',
            'Show pending leave requests',
            'List classes, sections & enrollment',
          ]
        : [
            'Show pending leave requests',
            'List classes, sections & enrollment',
            'Show transport vans & drivers',
          ],
    };
  }

  // 8. Students, Classes & Dynamic Sections (lists exact student names when asked or < 10 enrolled)
  if (
    /(?:طالب\s*علم|طالبعلم|طلباء|بچے|بچہ|داخلہ|کلاس|سیکشن)/.test(q) ||
    matchesAny(q, [/\bstudent/, /\benroll/, /\bclass/, /\bsection/, /\bbach/, /\btalba\b/, /\bdakhla\b/])
  ) {
    const sectionSummary = summarizeCampusSections(data.classSectionsMap, data.students);
    const byClass = new Map<string, number>();
    for (const stu of data.students) {
      const cls = normalizeClassLabel(stu.className);
      byClass.set(cls, (byClass.get(cls) ?? 0) + 1);
    }

    const classLines = Array.from(byClass.entries())
      .map(([cls, count]) => `${cls}: ${formatNumber(count)}`)
      .slice(0, 8)
      .join(' · ');

    const wantsFullDetails = isEntityDetailQuery(q);
    const wantsStudentNames = wantsFullDetails || isNamesOrListQuery(q) || data.students.length < 10;
    const studentNameList = wantsFullDetails
      ? data.students
          .slice(0, 12)
          .map((s) => {
            const fatherPart = s.fatherName || s.parentName ? ` · Father: ${s.fatherName || s.parentName}` : '';
            const phonePart = s.contactPhone || s.phone ? ` · Phone: ${s.contactPhone || s.phone}` : '';
            const feePart = data.canFinancial
              ? ` · Fee: ${formatPKR(Math.max(0, Math.round(Number(s.monthlyFee) || 0)))}`
              : '';
            return `• **${s.name}** (${normalizeClassLabel(s.className)}${s.section ? ` · ${s.section}` : ''}${fatherPart}${phonePart}${feePart})`;
          })
          .join('\n')
      : data.students
          .slice(0, 25)
          .map((s) => `**${s.name}** (${normalizeClassLabel(s.className)}${s.section ? ` · ${s.section}` : ''})`)
          .join(', ');

    const lines = isUrdu
      ? [
          `**Students & Classes — ${data.schoolName}**`,
          `• Kul Students: **${formatNumber(data.students.length)}** (**${formatNumber(sectionSummary.classesCount)}** classes · Sections: ${sectionSummary.uniqueSectionLabels.join(', ')})`,
        ]
      : [
          `**Students, Classes & Dynamic Sections — ${data.schoolName}**`,
          `• Total Enrolled Students: **${formatNumber(data.students.length)}**`,
          `• Active Classes: **${formatNumber(sectionSummary.classesCount)}** · Dynamic Sections Configured: ${sectionSummary.uniqueSectionLabels.join(', ')}`,
        ];

    if (wantsStudentNames && data.students.length > 0) {
      lines.push(
        wantsFullDetails
          ? `${isUrdu ? '• Students ki tafseelat:' : '• Student Details:'}\n${studentNameList}`
          : `${isUrdu ? '• Students ke naam' : '• Enrolled Students'}: ${studentNameList}${
              data.students.length > 25 ? ` (+${data.students.length - 25} more)` : ''
            }`
      );
    } else if (data.students.length === 0) {
      lines.push(
        isUrdu
          ? `• Abhi is campus mein koi student admit nahi hua.`
          : `• No students have been enrolled in this campus yet.`
      );
    }

    if (classLines) {
      lines.push(isUrdu ? `• Class ke hisaab se: ${classLines}` : `• Enrollment by Class: ${classLines}`);
    }

    return {
      replyText: lines.join('\n'),
      suggestedFollowUps: [
        'Who is absent today?',
        'List staff breakdown by HR role',
        'Draft an admission verification reminder',
      ],
    };
  }

  // 9. Reserve full Executive Summary strictly for explicit overview/summary requests
  if (!isExplicitOverviewRequest(q)) {
    return {
      replyText: isUrdu
        ? `Mujhe sawal thoda aur wazeh karke bata dein — main aapki **students ke naam**, **staff ke naam**, **drivers/vans**, **attendance**, **pending fees**, **payroll**, **daily expenses**, ya **app guidance** mein foran madad kar sakta hoon. Poora summary dekhne ke liye **"aaj ki report"** ya **"overview"** likhein.`
        : `Could you clarify what you'd like to check? I can directly show **student names**, **staff names**, **drivers & routes**, **attendance**, **fees**, **payroll**, **daily expenses**, or **app guidance**. Type **"overview"** or **"summary"** anytime for the full campus report.`,
      suggestedFollowUps: getSuggestedPromptsForRole(data.activeRole, data.canFinancial).slice(0, 4),
    };
  }

  const sectionSummary = summarizeCampusSections(data.classSectionsMap, data.students);
  const today = getTodayIsoDate();
  const todayStu = data.studentAttendance.filter((r) => r.date === today);
  const presentStuToday = todayStu.filter((r) => r.status === 'Present').length;
  const absentStuToday = todayStu.filter((r) => r.status === 'Absent').length;
  const pendingLeavesCount = data.leaves.filter((l) => l.status === 'Pending').length;
  const schoolVansCount = data.drivers.filter(
    (d) => normalizeDriverTransportType(d.transportType, d.vanType) === 'SCHOOL_VAN'
  ).length;
  const outsourcedVansCount = data.drivers.length - schoolVansCount;

  const lines = [
    `**${data.schoolName} — ${data.displayRoleLabel} Executive Summary**`,
    `• Students & Academics: **${formatNumber(data.students.length)}** students across **${formatNumber(sectionSummary.classesCount)}** classes (${sectionSummary.uniqueSectionLabels.join(', ')})`,
    `• HR & Operations: **${formatNumber(data.staffMembers.length)}** staff across **${formatNumber(data.staffRoles.length)}** HR roles · **${formatNumber(pendingLeavesCount)}** pending leave requests`,
    `• Today's Student Attendance: ${
      todayStu.length > 0
        ? `**${formatNumber(presentStuToday)}** Present · **${formatNumber(absentStuToday)}** Absent`
        : 'Not marked for today yet'
    }`,
    `• Transport Fleet: **${formatNumber(data.drivers.length)}** vans (**${formatNumber(schoolVansCount)}** School Van · **${formatNumber(outsourcedVansCount)}** Outsourced)`,
  ];

  if (data.canFinancial) {
    const payroll = summarizePayroll(data);
    const slipStats = summarizeFeeSlips(data.feeSlips);
    const totalCashIn = data.cashLedgerEntries
      .filter((e) => e.type === 'CASH_IN')
      .reduce((sum, e) => sum + Math.max(0, Math.round(Number(e.amountPkr) || 0)), 0);
    const totalExp = data.cashLedgerEntries
      .filter((e) => e.type !== 'CASH_IN')
      .reduce((sum, e) => sum + Math.max(0, Math.round(Number(e.amountPkr) || 0)), 0);
    lines.push(
      `• Monthly Payroll Roll (Staff + School Vans): **${formatPKR(payroll.totalMonthlyPayrollRoll)}**`,
      `• Fee Vouchers (${formatNumber(slipStats.totalSlips)}): Collected **${formatPKR(slipStats.totalPaid)}** · Pending Dues **${formatPKR(slipStats.totalBalanceDue)}**`,
      `• Daily Expenses Ledger: Cash-in-Hand Balance **${formatPKR(totalCashIn - totalExp)}** (In: ${formatPKR(totalCashIn)} · Out: ${formatPKR(totalExp)})`
    );
  }

  return {
    replyText: lines.join('\n'),
    suggestedFollowUps: getSuggestedPromptsForRole(data.activeRole, data.canFinancial).slice(1, 5),
  };
}

/* ============================================================================
 * STRICT STUDENT / PARENT ACADEMIC-ONLY HANDLER (HARD 4-MODULE ALLOWLIST)
 * ========================================================================== */

export const STUDENT_FEE_BLOCK_MESSAGE =
  'Fee status and financial records are not available in the Student Portal AI Assistant. Please contact your school administration office for fee inquiries.';

export const STUDENT_NON_ACADEMIC_BLOCK_MESSAGE =
  'I can only assist with your own **Attendance**, **Homework**, **Published Exam Marks**, and **Academic Calendar / Events** inside the Student Portal. For staff, transport, leave, billing, or other school inquiries, please contact your school administration office.';

export function isStudentParentFinancialQuery(q: string): boolean {
  if (isFinancialQuery(q)) return true;
  if (/(?:ادائیگی|حساب|جرمانہ|رعایت|بیلنس|رقم|فیس)/.test(q)) return true;
  return matchesAny(q, [
    /\bpayment\b/,
    /\bpayments\b/,
    /\bbalance\b/,
    /\bpaid\b/,
    /\bunpaid\b/,
    /\boverdue\b/,
    /\bamount\b/,
    /\binstallment\b/,
    /\bdiscount\b/,
    /\bscholars?hip\b/,
    /\bfine\b/,
    /\breceipt\b/,
    /\binvoice\b/,
    /\bbill\b/,
    /\bkitni\s*fee\b/,
    /\bfee\s*status\b/,
    /\baccount\b/,
    /\bhisab\b/,
    /\bexpenses?\b/,
    /\bdaily\s*expenses?\b/,
    /\bkharch(?:a|e|ay|oon)?\b/,
    /\bpetty\s*cash\b/,
    /\bcash\s*in\s*hand\b/,
    /\bhard\s*cash\b/,
  ]);
}

export function isStudentParentBlockedTopicQuery(q: string): boolean {
  if (/(?:ڈرائیور|گاڑی|وین|روٹ|اسٹاف|ملازم|عملہ|استاد|اساتذہ|ٹیچر|دیگر\s*طلباء|کل\s*طلباء|پے\s*رول|تنخواہ|برانچ|برانچز|شاخ|شاخیں|پیکج|پیکیج|پلان|سبسکرپشن|سپورت|سپورٹ|ٹکٹ|کسٹم\s*(?:فیچر|درخواست))/.test(q)) {
    return true;
  }
  return matchesAny(q, [
    /\bstaff\b/,
    /\bemployee\b/,
    /\bhr\b/,
    /\bteacher\s*(?:salary|salaries|attendance|phone|contact|list)\b/,
    /\bdrivers?\b/,
    /\btransport\b/,
    /\bvans?\b/,
    /\bbus(?:es)?\b/,
    /\broute\b/,
    /\bleaves?\b/,
    /\bchutti\s*(?:apply|request)\b/,
    /\bbilling\b/,
    /\bsubscription(?:s)?\b/,
    /\bpackages?\b/,
    /\bplans?\b/,
    /\bpricing\b/,
    /\btiers?\b/,
    /\bupgrade\b/,
    /\bbranch(?:es)?\b/,
    /\bsupport\s*(?:desk|tickets?|requests?|team|portal|email)\b/,
    /\bcustom\s*(?:requests?|features?)\b/,
    /\bfeature\s*requests?\b/,
    /\ball\s*students\b/,
    /\bother\s*students?\b/,
    /\bclassmates?\b/,
    /\bpeers?\b/,
    /\bfriends?\b/,
    /\btoppers?\b/,
    /\brank(?:ing|s)?\b/,
    /\bhighest\s*marks\b/,
    /\bclass\s*average\b/,
    /\bcompare\b/,
    /\btotal\s*students\b/,
    /\bhow\s*many\s*students\b/,
    /\bschool\s*total\b/,
    /\bprincipal\s*(?:number|phone|email|salary)\b/,
    /\bassociate\s*admin\b/,
  ]);
}

function computeLetterGrade(pct: number): string {
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B';
  if (pct >= 60) return 'C';
  if (pct >= 50) return 'D';
  return 'F';
}

function resolveSingleLinkedStudent(
  rawSnapshot: AiAssistantContextSnapshot,
  data: NormalizedSnapshot
): StudentRecord | null {
  const targetSchoolId = data.schoolId;

  if (
    rawSnapshot.currentStudent &&
    (!targetSchoolId || rawSnapshot.currentStudent.schoolId === targetSchoolId)
  ) {
    return rawSnapshot.currentStudent;
  }

  const user = data.activeUser;
  if (!user) return null;

  const userId = (user.id ?? '').trim();
  const userStudentId = (user as { studentId?: string }).studentId?.trim() ?? '';
  const userRoll = (user as { rollNumber?: string }).rollNumber?.trim().toLowerCase() ?? '';
  const userEmail = (user.email ?? '').trim().toLowerCase();

  return (
    data.students.find((stu) => {
      if (targetSchoolId && stu.schoolId !== targetSchoolId) return false;
      if (userStudentId && stu.id === userStudentId) return true;
      if (userId && stu.id === userId) return true;
      if (userRoll && stu.admissionNo.trim().toLowerCase() === userRoll) return true;
      if (userEmail && stu.guardianEmail && stu.guardianEmail.trim().toLowerCase() === userEmail) {
        return true;
      }
      return false;
    }) ?? null
  );
}

function handleStudentParentQuery(
  q: string,
  rawSnapshot: AiAssistantContextSnapshot,
  data: NormalizedSnapshot
): AiAssistantResponse {
  const studentPrompts = getSuggestedPromptsForRole('STUDENT_PARENT', false);

  // 1. HARD FINANCIAL & FEE BLOCK (never reads feeSlips, payroll, or PKR figures)
  if (isStudentParentFinancialQuery(q)) {
    return {
      replyText: STUDENT_FEE_BLOCK_MESSAGE,
      suggestedFollowUps: studentPrompts,
    };
  }

  // 2. HARD NON-ACADEMIC / ADMIN / PEER DATA BLOCK
  if (isStudentParentBlockedTopicQuery(q)) {
    return {
      replyText: STUDENT_NON_ACADEMIC_BLOCK_MESSAGE,
      suggestedFollowUps: studentPrompts,
    };
  }

  // 3. Resolve strictly the single logged-in student record
  const student = resolveSingleLinkedStudent(rawSnapshot, data);
  if (!student) {
    return {
      replyText:
        'Your student profile could not be linked right now. Please refresh your Student Portal or contact your school administration office.',
      suggestedFollowUps: ['Upcoming School Events'],
    };
  }

  const targetSchoolId = student.schoolId || data.schoolId;
  const studentClassNorm = normalizeClassLabel(student.className);
  const studentSectionNorm = normalizeSectionName(student.section).toLowerCase();

  // Strictly scoped 4 allowed datasets for this student ONLY
  const myAttendance = data.studentAttendance
    .filter((r) => (!targetSchoolId || r.schoolId === targetSchoolId) && r.studentId === student.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  const myHomework = data.homework
    .filter((hw) => {
      if (targetSchoolId && hw.schoolId !== targetSchoolId) return false;
      if (normalizeClassLabel(hw.className) !== studentClassNorm) return false;
      const hwSecNorm = normalizeSectionName(hw.section).toLowerCase();
      return !hwSecNorm || hwSecNorm === 'all' || hwSecNorm === studentSectionNorm;
    })
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const myPublishedMarks = data.marks
    .filter(
      (m) =>
        (!targetSchoolId || m.schoolId === targetSchoolId) &&
        m.studentId === student.id &&
        m.status === 'Published'
    )
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const today = getTodayIsoDate();
  const upcomingEvents = data.calendarEvents
    .filter((ev) => (!targetSchoolId || ev.schoolId === targetSchoolId) && ev.endDate >= today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));

  // Source 1: My Attendance
  if (
    matchesAny(q, [
      /\battendance\b/,
      /\bpresent\b/,
      /\babsent\b/,
      /\blate\b/,
      /\bhazri\b/,
      /\bghair\s*hazir\b/,
    ])
  ) {
    if (myAttendance.length === 0) {
      return {
        replyText: `**My Attendance — ${student.name}** (${student.className} · ${student.section})\nNo attendance records have been marked for your profile yet.`,
        suggestedFollowUps: ['My Pending Homework', 'My Exam Marks', 'Upcoming School Events'],
      };
    }
    const present = myAttendance.filter((r) => r.status === 'Present').length;
    const late = myAttendance.filter((r) => r.status === 'Late').length;
    const absent = myAttendance.filter((r) => r.status === 'Absent').length;
    const leave = myAttendance.filter((r) => r.status === 'Leave').length;
    const pct = Math.round(((present + late) / myAttendance.length) * 100);
    const recentLines = myAttendance
      .slice(0, 5)
      .map(
        (r) =>
          `  - ${formatIsoDateReadable(r.date)}: **${r.status}**${
            r.remarks ? ` (${r.remarks})` : ''
          }`
      )
      .join('\n');

    return {
      replyText: [
        `**My Attendance Summary — ${student.name}** (${student.className} · ${student.section})`,
        `• Overall Attendance Rate: **${pct}%** (${formatNumber(myAttendance.length)} recorded days)`,
        `• Present: **${formatNumber(present)}** · Late: **${formatNumber(late)}** · Absent: **${formatNumber(absent)}** · Leave: **${formatNumber(leave)}**`,
        `• Recent Dates:\n${recentLines}`,
      ].join('\n'),
      suggestedFollowUps: ['My Pending Homework', 'My Exam Marks', 'Upcoming School Events'],
    };
  }

  // Source 2: My Homework
  if (
    matchesAny(q, [
      /\bhomework\b/,
      /\bassignment\b/,
      /\bhw\b/,
      /\bdiary\b/,
      /\btasks?\b/,
      /\bpending\b/,
    ])
  ) {
    const pendingHw = myHomework.filter(
      (hw) => !Array.isArray(hw.completedStudentIds) || !hw.completedStudentIds.includes(student.id)
    );
    const completedCount = myHomework.length - pendingHw.length;

    if (myHomework.length === 0) {
      return {
        replyText: `**My Homework — ${student.className} · ${student.section}**\nNo homework assignments have been posted for your class & section yet.`,
        suggestedFollowUps: ['My Attendance Summary', 'My Exam Marks', 'Upcoming School Events'],
      };
    }

    const displayList = (pendingHw.length > 0 ? pendingHw : myHomework).slice(0, 6);
    const hwLines = displayList
      .map((hw) => {
        const isDone =
          Array.isArray(hw.completedStudentIds) && hw.completedStudentIds.includes(student.id);
        const statusTag = isDone ? 'Completed' : hw.dueDate < today ? 'Past Due' : 'Pending';
        const snippet = hw.instructions?.trim()
          ? ` — ${hw.instructions.trim().slice(0, 80)}${hw.instructions.trim().length > 80 ? '…' : ''}`
          : '';
        return `  - **${hw.subject}**: ${hw.title} (Due ${formatIsoDateReadable(hw.dueDate)} · **${statusTag}**)${snippet}`;
      })
      .join('\n');

    return {
      replyText: [
        `**My Homework — ${student.className} · ${student.section}**`,
        `• Pending: **${formatNumber(pendingHw.length)}** · Completed: **${formatNumber(completedCount)}** · Total: **${formatNumber(myHomework.length)}**`,
        pendingHw.length > 0
          ? `• Pending Assignments:\n${hwLines}`
          : `• Great work! All assignments are completed:\n${hwLines}`,
      ].join('\n'),
      suggestedFollowUps: ['My Attendance Summary', 'My Exam Marks', 'Upcoming School Events'],
    };
  }

  // Source 3: My Exam Marks / Results
  if (
    matchesAny(q, [
      /\bmarks?\b/,
      /\bresults?\b/,
      /\bexams?\b/,
      /\bgrades?\b/,
      /\bscores?\b/,
      /\btests?\b/,
      /\breport\s*card\b/,
      /\bpercentages?\b/,
    ])
  ) {
    if (myPublishedMarks.length === 0) {
      return {
        replyText: `**My Exam Marks — ${student.name}** (${student.className} · ${student.section})\nNo published exam results are available yet. Results appear here once your teachers publish them.`,
        suggestedFollowUps: ['My Attendance Summary', 'My Pending Homework', 'Upcoming School Events'],
      };
    }

    const byExam = new Map<string, ExamMarkRecord[]>();
    for (const m of myPublishedMarks) {
      const list = byExam.get(m.examName) ?? [];
      list.push(m);
      byExam.set(m.examName, list);
    }

    const sections: string[] = [
      `**My Published Exam Marks — ${student.name}** (${student.className} · ${student.section})`,
    ];

    for (const [examName, records] of byExam.entries()) {
      let totalObt = 0;
      let totalMax = 0;
      const lines = records.map((m) => {
        totalObt += m.obtainedMarks;
        totalMax += m.totalMarks;
        const pct = m.totalMarks > 0 ? Math.round((m.obtainedMarks / m.totalMarks) * 100) : 0;
        return `  - **${m.subject}**: ${m.obtainedMarks}/${m.totalMarks} (**${pct}% · ${computeLetterGrade(pct)}**)`;
      });
      const examPct = totalMax > 0 ? Math.round((totalObt / totalMax) * 100) : 0;
      sections.push(
        `\n**${examName}** — Overall: **${totalObt}/${totalMax} (${examPct}% · Grade ${computeLetterGrade(examPct)})**\n${lines.join('\n')}`
      );
    }

    return {
      replyText: sections.join('\n'),
      suggestedFollowUps: ['My Attendance Summary', 'My Pending Homework', 'Upcoming School Events'],
    };
  }

  // Source 4: Academic Calendar / Upcoming Events
  if (
    matchesAny(q, [
      /\bevents?\b/,
      /\bcalendar\b/,
      /\bholidays?\b/,
      /\bupcoming\b/,
      /\bschedule\b/,
      /\bvacations?\b/,
      /\bptm\b/,
      /\bdates?\b/,
    ])
  ) {
    if (upcomingEvents.length === 0) {
      return {
        replyText: `**Academic Calendar — ${data.schoolName}**\nThere are no upcoming school events scheduled from today onward.`,
        suggestedFollowUps: ['My Attendance Summary', 'My Pending Homework', 'My Exam Marks'],
      };
    }

    const eventLines = upcomingEvents
      .slice(0, 6)
      .map((ev) => {
        const range =
          ev.endDate && ev.endDate !== ev.startDate
            ? `${formatIsoDateReadable(ev.startDate)} – ${formatIsoDateReadable(ev.endDate)}`
            : formatIsoDateReadable(ev.startDate);
        return `  - **${ev.title}** (${ev.category}) · ${range}`;
      })
      .join('\n');

    return {
      replyText: [
        `**Upcoming School Events — ${data.schoolName}**`,
        eventLines,
      ].join('\n'),
      suggestedFollowUps: ['My Attendance Summary', 'My Pending Homework', 'My Exam Marks'],
    };
  }

  // Language switching (strictly 4 allowed modules only)
  const stuLangSwitch = detectLanguageSwitchIntent(q);
  if (stuLangSwitch) {
    return buildLanguageSwitchReply(stuLangSwitch, data, student.name);
  }

  // Self-Intro & Portal Guidance (strictly 4 allowed modules only)
  if (isSelfIntroQuery(q)) {
    return buildSelfIntroReply(q, data, student.name);
  }
  if (isAppGuidanceQuery(q)) {
    return buildAppGuidanceReply(q, data);
  }

  // Default greeting / academic overview for STUDENT_PARENT (strictly 4 allowed modules only)
  if (isGreetingOrSmallTalk(q)) {
    return buildWarmConversationalReply(q, data, student.name);
  }
  const isOverview = isExplicitOverviewRequest(q);
  if (!isOverview) {
    return {
      replyText: STUDENT_NON_ACADEMIC_BLOCK_MESSAGE,
      suggestedFollowUps: studentPrompts,
    };
  }

  const presentCnt = myAttendance.filter((r) => r.status === 'Present' || r.status === 'Late').length;
  const attPct = myAttendance.length > 0 ? Math.round((presentCnt / myAttendance.length) * 100) : null;
  const pendingHwCnt = myHomework.filter(
    (hw) => !Array.isArray(hw.completedStudentIds) || !hw.completedStudentIds.includes(student.id)
  ).length;
  const nextEvent = upcomingEvents[0];

  return {
    replyText: [
      `**My Academic Overview — ${student.name}** (${student.className} · ${student.section})`,
      `• Attendance: ${attPct !== null ? `**${attPct}%** across ${formatNumber(myAttendance.length)} days` : 'Not marked yet'}`,
      `• Homework: **${formatNumber(pendingHwCnt)}** pending assignment(s)`,
      `• Published Results: **${formatNumber(myPublishedMarks.length)}** subject result(s) posted`,
      `• Next School Event: ${nextEvent ? `**${nextEvent.title}** (${formatIsoDateReadable(nextEvent.startDate)})` : 'No upcoming events'}`,
      `\nAsk me about any of these 4 academic areas anytime.`,
    ].join('\n'),
    suggestedFollowUps: studentPrompts,
  };
}

/* ============================================================================
 * MAIN ENTRY POINT
 * ========================================================================== */

/**
 * Deterministic Pre-LLM Policy Gate.
 * Runs BEFORE any Gemini API call so blocked financial, admin, or peer-student queries
 * never leave the browser or touch the LLM.
 */
export function checkPreLlmPolicyBlock(
  query: string,
  snapshot: AiAssistantContextSnapshot
): AiAssistantResponse | null {
  const data = normalizeSnapshot(snapshot);
  const q = normalizeQuery(query);
  if (!q) return null;

  if (data.activeRole === 'STUDENT_PARENT') {
    const studentPrompts = getSuggestedPromptsForRole('STUDENT_PARENT', false);
    if (isStudentParentFinancialQuery(q)) {
      return {
        replyText: STUDENT_FEE_BLOCK_MESSAGE,
        suggestedFollowUps: studentPrompts,
      };
    }
    if (isStudentParentBlockedTopicQuery(q)) {
      return {
        replyText: STUDENT_NON_ACADEMIC_BLOCK_MESSAGE,
        suggestedFollowUps: studentPrompts,
      };
    }
    return null;
  }

  if (!data.canFinancial && isFinancialQuery(q)) {
    return {
      replyText:
        data.activeRole === 'TEACHER'
          ? 'Financial, salary, payroll, and student fee details are restricted to the Principal (SCHOOL_ADMIN) and Super Admin. As a classroom co-pilot, I can help with your assigned classes’ attendance, homework, lesson plans, marks status, or parent remarks.'
          : 'Financial, salary, payroll, and fee details are restricted to the Principal (SCHOOL_ADMIN) and Super Admin. I cannot access or disclose any salary, payslip, fee revenue, or pending dues figures.',
      suggestedFollowUps: getSuggestedPromptsForRole(data.activeRole, false).slice(0, 4),
    };
  }

  return null;
}

export function generateEduCoreAiResponse(
  query: string,
  snapshot: AiAssistantContextSnapshot,
  history: AiHistoryTurnLike[] = []
): AiAssistantResponse {
  const data = normalizeSnapshot(snapshot);
  const q = normalizeQuery(query);

  // 1. Strict 4-Module Academic Allowlist for STUDENT_PARENT (ZERO fee/financial/admin/peer access)
  if (data.activeRole === 'STUDENT_PARENT') {
    return handleStudentParentQuery(q || 'summary', snapshot, data);
  }

  // 2. Strict Financial Privacy Gate for non-Principal / non-Super-Admin roles
  if (!data.canFinancial && isFinancialQuery(q)) {
    return {
      replyText:
        data.activeRole === 'TEACHER'
          ? 'Financial, salary, payroll, and student fee details are restricted to the Principal (SCHOOL_ADMIN) and Super Admin. As a classroom co-pilot, I can help with your assigned classes’ attendance, homework, lesson plans, marks status, or parent remarks.'
          : 'Financial, salary, payroll, and fee details are restricted to the Principal (SCHOOL_ADMIN) and Super Admin. I cannot access or disclose any salary, payslip, fee revenue, or pending dues figures.',
      suggestedFollowUps: getSuggestedPromptsForRole(data.activeRole, false).slice(0, 4),
    };
  }

  // 3. Empty query fallback
  if (!q) {
    return handleByRole('summary', snapshot, data, history);
  }

  return handleByRole(q, snapshot, data, history);
}

function handleByRole(
  q: string,
  rawSnapshot: AiAssistantContextSnapshot,
  data: NormalizedSnapshot,
  history: AiHistoryTurnLike[]
): AiAssistantResponse {
  if (data.activeRole === 'TEACHER') {
    return handleTeacherQuery(q, rawSnapshot, data, history);
  }

  return handleAdminOrStaffQuery(q, rawSnapshot, data, history);
}
