import {
  Banknote,
  BookOpen,
  Building2,
  Bus,
  CalendarDays,
  CheckSquare,
  ClipboardCheck,
  CreditCard,
  FileSpreadsheet,
  FileText,
  GitBranch,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  LucideIcon,
  NotebookPen,
  ShieldCheck,
  Users,
  UserCheck,
  Wallet,
} from 'lucide-react';
import {
  AssociatePermissionKey,
  School,
  SchoolAssociateModuleKey,
  UserRole,
  canCreateBranch,
  ASSOCIATE_BILLING_PERMISSION_KEYS,
} from './types';

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  section?: 'Workspace' | 'Academics' | 'Operations' | 'Platform';
  /** If true, hidden for SCHOOL_ADMIN when active campus is a Branch (parentSchoolId !== null). */
  mainSchoolOnlyForSchoolAdmin?: boolean;
}

export interface ModulePlaceholderMeta {
  path: string;
  phase: 'Phase 2' | 'Phase 3' | 'Phase 4' | 'Phase 5';
  defaultTitle: string;
  roleTitles?: Partial<Record<UserRole, string>>;
  subtitle: string;
  allowedRoles: UserRole[];
  requiresMainSchoolForSchoolAdmin?: boolean;
  plannedCapabilities: string[];
  icon: LucideIcon;
}

export function getNavigationForRole(
  role: UserRole,
  activeSchool: School | null,
  associatePermissions?: AssociatePermissionKey[],
  options?: { isDriver?: boolean; campusPermissions?: SchoolAssociateModuleKey[] }
): NavItem[] {
  const allowBranchesNav = canCreateBranch(activeSchool);

  if (
    options?.isDriver &&
    role !== 'SUPER_ADMIN' &&
    role !== 'ASSOCIATE_ADMIN' &&
    role !== 'SCHOOL_ADMIN' &&
    role !== 'SCHOOL_ASSOCIATE_ADMIN' &&
    role !== 'STUDENT_PARENT'
  ) {
    return [
      {
        id: 'overview',
        label: 'Overview',
        href: '/dashboard',
        icon: LayoutDashboard,
        section: 'Workspace',
      },
      {
        id: 'transport',
        label: 'Transport & Drivers',
        href: '/dashboard/transport',
        icon: Bus,
        section: 'Operations',
      },
      {
        id: 'attendance-employees',
        label: 'Employee Attendance',
        href: '/dashboard/attendance/employees',
        icon: UserCheck,
        section: 'Operations',
      },
      {
        id: 'leaves',
        label: 'Leave Requests',
        href: '/dashboard/leaves',
        icon: CheckSquare,
        section: 'Operations',
      },
      {
        id: 'calendar',
        label: 'Yearly Calendar',
        href: '/dashboard/calendar',
        icon: CalendarDays,
        section: 'Operations',
      },
    ];
  }

  switch (role) {
    case 'SUPER_ADMIN':
      return [
        {
          id: 'overview',
          label: 'Overview',
          href: '/dashboard',
          icon: LayoutDashboard,
          section: 'Platform',
        },
        {
          id: 'schools',
          label: 'Schools & Branches',
          href: '/dashboard/schools',
          icon: Building2,
          section: 'Platform',
        },
        {
          id: 'billing',
          label: 'Subscription Plans',
          href: '/dashboard/billing',
          icon: CreditCard,
          section: 'Platform',
        },
        {
          id: 'associate-admins',
          label: 'Associate Admins',
          href: '/dashboard/associate-admins',
          icon: ShieldCheck,
          section: 'Platform',
        },
        {
          id: 'support',
          label: 'Support Desk',
          href: '/dashboard/support',
          icon: LifeBuoy,
          section: 'Platform',
        },
        {
          id: 'students',
          label: 'Students',
          href: '/dashboard/students',
          icon: GraduationCap,
          section: 'Academics',
        },
        {
          id: 'classes',
          label: 'Classes & Sections',
          href: '/dashboard/classes',
          icon: Layers,
          section: 'Academics',
        },
        {
          id: 'attendance-students',
          label: 'Student Attendance',
          href: '/dashboard/attendance/students',
          icon: ClipboardCheck,
          section: 'Academics',
        },
        {
          id: 'marks',
          label: 'Marks',
          href: '/dashboard/marks',
          icon: FileSpreadsheet,
          section: 'Academics',
        },
        {
          id: 'homework',
          label: 'Homework',
          href: '/dashboard/homework',
          icon: NotebookPen,
          section: 'Academics',
        },
        {
          id: 'lesson-plans',
          label: 'Lesson Plans',
          href: '/dashboard/lesson-plans',
          icon: BookOpen,
          section: 'Academics',
        },
        {
          id: 'calendar',
          label: 'Yearly Calendar',
          href: '/dashboard/calendar',
          icon: CalendarDays,
          section: 'Academics',
        },
        {
          id: 'fee-slips',
          label: 'Fee Vouchers',
          href: '/dashboard/fee-slips',
          icon: FileText,
          section: 'Operations',
        },
        {
          id: 'hr',
          label: 'HR & Staff',
          href: '/dashboard/hr',
          icon: Users,
          section: 'Operations',
        },
        {
          id: 'payroll',
          label: 'Payroll & Salaries',
          href: '/dashboard/payroll',
          icon: Banknote,
          section: 'Operations',
        },
        {
          id: 'expenses',
          label: 'Daily Expenses',
          href: '/dashboard/expenses',
          icon: Wallet,
          section: 'Operations',
        },
        {
          id: 'attendance-employees',
          label: 'Employee Attendance',
          href: '/dashboard/attendance/employees',
          icon: UserCheck,
          section: 'Operations',
        },
        {
          id: 'leaves',
          label: 'Leave Approvals',
          href: '/dashboard/leaves',
          icon: CheckSquare,
          section: 'Operations',
        },
        {
          id: 'transport',
          label: 'Transport & Drivers',
          href: '/dashboard/transport',
          icon: Bus,
          section: 'Operations',
        },
        {
          id: 'campus-associates',
          label: 'Campus Associates',
          href: '/dashboard/campus-associates',
          icon: ShieldCheck,
          section: 'Operations',
        },
      ];

    case 'ASSOCIATE_ADMIN': {
      const allowed = new Set<AssociatePermissionKey>(associatePermissions ?? []);
      const hasBillingAccess = ASSOCIATE_BILLING_PERMISSION_KEYS.some((k) => allowed.has(k));
      const items: NavItem[] = [];

      if (allowed.has('overview')) {
        items.push({
          id: 'overview',
          label: 'Overview',
          href: '/dashboard',
          icon: LayoutDashboard,
          section: 'Platform',
        });
      }
      if (allowed.has('schools_branches')) {
        items.push({
          id: 'schools',
          label: 'Schools & Branches',
          href: '/dashboard/schools',
          icon: Building2,
          section: 'Platform',
        });
      }
      if (hasBillingAccess) {
        items.push({
          id: 'billing',
          label: 'Subscription & Billing',
          href: '/dashboard/billing',
          icon: CreditCard,
          section: 'Platform',
        });
      }
      if (allowed.has('support')) {
        items.push({
          id: 'support',
          label: 'Support & Requests',
          href: '/dashboard/support',
          icon: LifeBuoy,
          section: 'Platform',
        });
      }
      // NOTE: Associate Admins management (/dashboard/associate-admins) is strictly SUPER_ADMIN-only and never included here.
      if (allowed.has('students')) {
        items.push({
          id: 'students',
          label: 'Students',
          href: '/dashboard/students',
          icon: GraduationCap,
          section: 'Academics',
        });
      }
      if (allowed.has('classes')) {
        items.push({
          id: 'classes',
          label: 'Classes & Sections',
          href: '/dashboard/classes',
          icon: Layers,
          section: 'Academics',
        });
      }
      if (allowed.has('attendance_students')) {
        items.push({
          id: 'attendance-students',
          label: 'Student Attendance',
          href: '/dashboard/attendance/students',
          icon: ClipboardCheck,
          section: 'Academics',
        });
      }
      if (allowed.has('marks')) {
        items.push({
          id: 'marks',
          label: 'Marks',
          href: '/dashboard/marks',
          icon: FileSpreadsheet,
          section: 'Academics',
        });
      }
      if (allowed.has('homework')) {
        items.push({
          id: 'homework',
          label: 'Homework',
          href: '/dashboard/homework',
          icon: NotebookPen,
          section: 'Academics',
        });
      }
      if (allowed.has('lesson_plans')) {
        items.push({
          id: 'lesson-plans',
          label: 'Lesson Plans',
          href: '/dashboard/lesson-plans',
          icon: BookOpen,
          section: 'Academics',
        });
      }
      if (allowed.has('calendar')) {
        items.push({
          id: 'calendar',
          label: 'Yearly Calendar',
          href: '/dashboard/calendar',
          icon: CalendarDays,
          section: 'Academics',
        });
      }
      if (allowed.has('fee_slips')) {
        items.push({
          id: 'fee-slips',
          label: 'Fee Vouchers',
          href: '/dashboard/fee-slips',
          icon: FileText,
          section: 'Operations',
        });
      }
      if (allowed.has('hr')) {
        items.push({
          id: 'hr',
          label: 'HR & Staff',
          href: '/dashboard/hr',
          icon: Users,
          section: 'Operations',
        });
      }
      if (allowed.has('payroll')) {
        items.push({
          id: 'payroll',
          label: 'Payroll & Salaries',
          href: '/dashboard/payroll',
          icon: Banknote,
          section: 'Operations',
        });
      }
      if (allowed.has('attendance_employees')) {
        items.push({
          id: 'attendance-employees',
          label: 'Employee Attendance',
          href: '/dashboard/attendance/employees',
          icon: UserCheck,
          section: 'Operations',
        });
      }
      if (allowed.has('leaves')) {
        items.push({
          id: 'leaves',
          label: 'Leave Approvals',
          href: '/dashboard/leaves',
          icon: CheckSquare,
          section: 'Operations',
        });
      }
      if (allowed.has('transport')) {
        items.push({
          id: 'transport',
          label: 'Transport & Drivers',
          href: '/dashboard/transport',
          icon: Bus,
          section: 'Operations',
        });
      }

      return items;
    }

    case 'SCHOOL_ADMIN': {
      const items: NavItem[] = [
        {
          id: 'overview',
          label: 'Overview',
          href: '/dashboard',
          icon: LayoutDashboard,
          section: 'Workspace',
        },
      ];

      // STRICT 2-LEVEL BRANCH RULE: Only show Branches nav when active school is a Main School (parentSchoolId === null)
      if (allowBranchesNav) {
        items.push({
          id: 'branches',
          label: 'Branches',
          href: '/dashboard/schools',
          icon: GitBranch,
          section: 'Workspace',
          mainSchoolOnlyForSchoolAdmin: true,
        });
      }

      items.push(
        {
          id: 'hr',
          label: 'HR & Staff',
          href: '/dashboard/hr',
          icon: Users,
          section: 'Operations',
        },
        {
          id: 'payroll',
          label: 'Payroll & Salaries',
          href: '/dashboard/payroll',
          icon: Banknote,
          section: 'Operations',
        },
        {
          id: 'expenses',
          label: 'Daily Expenses',
          href: '/dashboard/expenses',
          icon: Wallet,
          section: 'Operations',
        },
        {
          id: 'attendance-employees',
          label: 'Employee Attendance',
          href: '/dashboard/attendance/employees',
          icon: UserCheck,
          section: 'Operations',
        },
        {
          id: 'students',
          label: 'Students',
          href: '/dashboard/students',
          icon: GraduationCap,
          section: 'Academics',
        },
        {
          id: 'classes',
          label: 'Classes & Sections',
          href: '/dashboard/classes',
          icon: Layers,
          section: 'Academics',
        },
        {
          id: 'attendance-students',
          label: 'Student Attendance',
          href: '/dashboard/attendance/students',
          icon: ClipboardCheck,
          section: 'Academics',
        },
        {
          id: 'leaves',
          label: 'Leave Approvals',
          href: '/dashboard/leaves',
          icon: CheckSquare,
          section: 'Operations',
        },
        {
          id: 'transport',
          label: 'Transport & Drivers',
          href: '/dashboard/transport',
          icon: Bus,
          section: 'Operations',
        },
        {
          id: 'fee-slips',
          label: 'Fee Vouchers',
          href: '/dashboard/fee-slips',
          icon: FileText,
          section: 'Operations',
        },
        {
          id: 'marks',
          label: 'Marks',
          href: '/dashboard/marks',
          icon: FileSpreadsheet,
          section: 'Academics',
        },
        {
          id: 'homework',
          label: 'Homework',
          href: '/dashboard/homework',
          icon: NotebookPen,
          section: 'Academics',
        },
        {
          id: 'calendar',
          label: 'Yearly Calendar',
          href: '/dashboard/calendar',
          icon: CalendarDays,
          section: 'Academics',
        },
        {
          id: 'lesson-plans',
          label: 'Lesson Plans',
          href: '/dashboard/lesson-plans',
          icon: BookOpen,
          section: 'Academics',
        },
        {
          id: 'campus-associates',
          label: 'Associate Admins',
          href: '/dashboard/campus-associates',
          icon: ShieldCheck,
          section: 'Workspace',
        },
        {
          id: 'billing',
          label: 'Subscription Plans',
          href: '/dashboard/billing',
          icon: CreditCard,
          section: 'Workspace',
        },
        {
          id: 'support',
          label: 'Support & Requests',
          href: '/dashboard/support',
          icon: LifeBuoy,
          section: 'Workspace',
        }
      );

      return items;
    }

    case 'SCHOOL_ASSOCIATE_ADMIN': {
      const allowed = new Set<SchoolAssociateModuleKey>(options?.campusPermissions ?? []);
      const items: NavItem[] = [
        {
          id: 'overview',
          label: 'Dashboard',
          href: '/dashboard',
          icon: LayoutDashboard,
          section: 'Workspace',
        },
      ];

      if (allowed.has('students')) {
        items.push({
          id: 'students',
          label: 'Students',
          href: '/dashboard/students',
          icon: GraduationCap,
          section: 'Academics',
        });
      }
      if (allowed.has('classes')) {
        items.push({
          id: 'classes',
          label: 'Classes & Sections',
          href: '/dashboard/classes',
          icon: Layers,
          section: 'Academics',
        });
      }
      if (allowed.has('academics')) {
        items.push(
          {
            id: 'marks',
            label: 'Marks',
            href: '/dashboard/marks',
            icon: FileSpreadsheet,
            section: 'Academics',
          },
          {
            id: 'homework',
            label: 'Homework',
            href: '/dashboard/homework',
            icon: NotebookPen,
            section: 'Academics',
          },
          {
            id: 'lesson-plans',
            label: 'Lesson Plans',
            href: '/dashboard/lesson-plans',
            icon: BookOpen,
            section: 'Academics',
          }
        );
      }
      if (allowed.has('calendar')) {
        items.push({
          id: 'calendar',
          label: 'Yearly Calendar',
          href: '/dashboard/calendar',
          icon: CalendarDays,
          section: 'Academics',
        });
      }
      if (allowed.has('hr')) {
        items.push({
          id: 'hr',
          label: 'HR & Staff',
          href: '/dashboard/hr',
          icon: Users,
          section: 'Operations',
        });
      }
      if (allowed.has('attendance')) {
        items.push(
          {
            id: 'attendance-students',
            label: 'Student Attendance',
            href: '/dashboard/attendance/students',
            icon: ClipboardCheck,
            section: 'Operations',
          },
          {
            id: 'attendance-employees',
            label: 'Employee Attendance',
            href: '/dashboard/attendance/employees',
            icon: UserCheck,
            section: 'Operations',
          }
        );
      }
      if (allowed.has('leaves')) {
        items.push({
          id: 'leaves',
          label: 'Leave Approvals',
          href: '/dashboard/leaves',
          icon: CheckSquare,
          section: 'Operations',
        });
      }
      if (allowed.has('transport')) {
        items.push({
          id: 'transport',
          label: 'Transport & Drivers',
          href: '/dashboard/transport',
          icon: Bus,
          section: 'Operations',
        });
      }
      if (allowed.has('fees')) {
        items.push({
          id: 'fee-slips',
          label: 'Fee Vouchers',
          href: '/dashboard/fee-slips',
          icon: FileText,
          section: 'Operations',
        });
      }
      if (allowed.has('payroll')) {
        items.push({
          id: 'payroll',
          label: 'Payroll & Salaries',
          href: '/dashboard/payroll',
          icon: Banknote,
          section: 'Operations',
        });
      }
      if (allowed.has('expenses')) {
        items.push({
          id: 'expenses',
          label: 'Daily Expenses',
          href: '/dashboard/expenses',
          icon: Wallet,
          section: 'Operations',
        });
      }
      if (allowed.has('support')) {
        items.push({
          id: 'support',
          label: 'Support & Requests',
          href: '/dashboard/support',
          icon: LifeBuoy,
          section: 'Operations',
        });
      }

      // NOTE: Billing, Campus Associate Admins, Branches & Super Admin routes are strictly excluded.
      return items;
    }

    case 'TEACHER':
      return [
        {
          id: 'overview',
          label: 'Overview',
          href: '/dashboard',
          icon: LayoutDashboard,
          section: 'Workspace',
        },
        {
          id: 'classes',
          label: 'Classes & Sections',
          href: '/dashboard/classes',
          icon: Layers,
          section: 'Academics',
        },
        {
          id: 'attendance-students',
          label: 'Student Attendance',
          href: '/dashboard/attendance/students',
          icon: ClipboardCheck,
          section: 'Academics',
        },
        {
          id: 'marks',
          label: 'Marks Uploading',
          href: '/dashboard/marks',
          icon: FileSpreadsheet,
          section: 'Academics',
        },
        {
          id: 'homework',
          label: 'Homework Uploading',
          href: '/dashboard/homework',
          icon: NotebookPen,
          section: 'Academics',
        },
        {
          id: 'lesson-plans',
          label: 'Lesson Plans',
          href: '/dashboard/lesson-plans',
          icon: BookOpen,
          section: 'Academics',
        },
        {
          id: 'leaves',
          label: 'My HR Leaves',
          href: '/dashboard/leaves',
          icon: CheckSquare,
          section: 'Operations',
        },
        {
          id: 'attendance-employees',
          label: 'My Attendance',
          href: '/dashboard/attendance/employees',
          icon: UserCheck,
          section: 'Operations',
        },
        {
          id: 'transport',
          label: 'Transport & Drivers',
          href: '/dashboard/transport',
          icon: Bus,
          section: 'Operations',
        },
        {
          id: 'calendar',
          label: 'Yearly Calendar',
          href: '/dashboard/calendar',
          icon: CalendarDays,
          section: 'Academics',
        },
      ];

    case 'STUDENT_PARENT':
      return [
        {
          id: 'overview',
          label: 'Overview',
          href: '/dashboard',
          icon: LayoutDashboard,
          section: 'Workspace',
        },
        {
          id: 'attendance-students',
          label: 'Attendance',
          href: '/dashboard/attendance/students',
          icon: ClipboardCheck,
          section: 'Academics',
        },
        {
          id: 'marks',
          label: 'Marks',
          href: '/dashboard/marks',
          icon: GraduationCap,
          section: 'Academics',
        },
        {
          id: 'homework',
          label: 'Homework',
          href: '/dashboard/homework',
          icon: NotebookPen,
          section: 'Academics',
        },
        {
          id: 'leaves',
          label: 'Leave Request',
          href: '/dashboard/leaves',
          icon: CheckSquare,
          section: 'Workspace',
        },
        {
          id: 'calendar',
          label: 'Yearly Calendar',
          href: '/dashboard/calendar',
          icon: CalendarDays,
          section: 'Academics',
        },
      ];
  }
}

export const MODULE_PLACEHOLDERS: Record<string, ModulePlaceholderMeta> = {
  '/dashboard/schools': {
    path: '/dashboard/schools',
    phase: 'Phase 2',
    defaultTitle: 'Schools & Branches',
    roleTitles: {
      SUPER_ADMIN: 'Schools & Branches Directory',
      SCHOOL_ADMIN: 'Branch Campuses Management',
    },
    subtitle:
      'Create, configure, and oversee Level 1 Main Schools and Level 2 Branch Campuses with strict hierarchy enforcement.',
    allowedRoles: ['SUPER_ADMIN', 'SCHOOL_ADMIN'],
    requiresMainSchoolForSchoolAdmin: true,
    plannedCapabilities: [
      'Provision new Level 2 Branches directly under a Main School (strictly blocked on Branches)',
      'Toggle campus active status, assign Branch Principals, and edit campus contact profiles',
      'Cross-campus student, faculty, and classroom capacity rollups for Super Admin and Main School Admins',
    ],
    icon: Building2,
  },
  '/dashboard/billing': {
    path: '/dashboard/billing',
    phase: 'Phase 2',
    defaultTitle: 'Subscription Plans',
    subtitle:
      'Manage 7-day trial conversions, campus seat allowances, plan upgrades, and multi-branch invoicing.',
    allowedRoles: ['SUPER_ADMIN', 'SCHOOL_ADMIN'],
    plannedCapabilities: [
      '7-day free trial countdown tracking with one-click upgrade to Starter, Growth, or Enterprise tiers',
      'Branch add-on pricing linked to parent Main School billing accounts',
      'Invoice ledger, renewal reminders, and trial extension tools for Super Admin',
    ],
    icon: CreditCard,
  },
  '/dashboard/hr': {
    path: '/dashboard/hr',
    phase: 'Phase 3',
    defaultTitle: 'HR & Staff Management',
    subtitle:
      'Centralized employee directory, faculty profiles, department assignments, and campus rosters.',
    allowedRoles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'SCHOOL_ASSOCIATE_ADMIN'],
    plannedCapabilities: [
      'Campus-scoped staff onboarding for teachers, coordinators, and administrative personnel',
      'Department & subject assignment matrix linked to class timetables',
      'Leave quotas and staff profiles with Principal-only confidential salary controls',
    ],
    icon: Users,
  },
  '/dashboard/attendance/employees': {
    path: '/dashboard/attendance/employees',
    phase: 'Phase 3',
    defaultTitle: 'Employee Attendance',
    subtitle:
      'Daily faculty and staff check-in sheets, shift tracking, late arrival logs, and monthly HR summaries.',
    allowedRoles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'SCHOOL_ASSOCIATE_ADMIN'],
    plannedCapabilities: [
      'One-click daily staff attendance marking (Present, Late, Half-Day, On Leave)',
      'Automatic sync with approved HR leave requests',
      'Monthly campus attendance summaries for HR reconciliation',
    ],
    icon: UserCheck,
  },
  '/dashboard/attendance/students': {
    path: '/dashboard/attendance/students',
    phase: 'Phase 4',
    defaultTitle: 'Student Attendance',
    roleTitles: {
      SUPER_ADMIN: 'Student Attendance Register',
      SCHOOL_ADMIN: 'Student Attendance Register',
      SCHOOL_ASSOCIATE_ADMIN: 'Student Attendance Register',
      TEACHER: 'Mark Student Attendance',
      STUDENT_PARENT: 'Student Attendance History',
    },
    subtitle:
      'Class-section daily attendance marking, absence notifications, and term-long attendance percentage tracking.',
    allowedRoles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'SCHOOL_ASSOCIATE_ADMIN', 'TEACHER', 'STUDENT_PARENT'],
    plannedCapabilities: [
      'Fast section-by-section roll call with Present, Absent, Late, and Excused toggles',
      'Real-time attendance percentage calculations per student and class',
      'Parent visibility into daily attendance logs for every linked child',
    ],
    icon: ClipboardCheck,
  },
  '/dashboard/leaves': {
    path: '/dashboard/leaves',
    phase: 'Phase 3',
    defaultTitle: 'Leave Management',
    roleTitles: {
      SUPER_ADMIN: 'Leave Approvals Queue',
      SCHOOL_ADMIN: 'Leave Approvals Queue',
      SCHOOL_ASSOCIATE_ADMIN: 'Leave Requests & Approvals',
      TEACHER: 'My HR Leaves',
      STUDENT_PARENT: 'Student Leave Request',
    },
    subtitle:
      'Unified leave submission and approval workflows for campus staff, faculty, and student guardians.',
    allowedRoles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'SCHOOL_ASSOCIATE_ADMIN', 'TEACHER', 'STUDENT_PARENT'],
    plannedCapabilities: [
      'Staff casual, medical, and annual leave requests with remaining quota tracking',
      'Guardian student absence requests routed directly to class teachers and campus admins',
      'One-click approve/reject workflow with review notes and calendar sync',
    ],
    icon: CheckSquare,
  },
  '/dashboard/marks': {
    path: '/dashboard/marks',
    phase: 'Phase 4',
    defaultTitle: 'Marks & Gradebook',
    roleTitles: {
      SUPER_ADMIN: 'Campus Marks & Assessments',
      SCHOOL_ADMIN: 'Campus Marks & Assessments',
      SCHOOL_ASSOCIATE_ADMIN: 'Campus Marks & Assessments',
      TEACHER: 'Marks Uploading',
      STUDENT_PARENT: 'Academic Marks & Report Cards',
    },
    subtitle:
      'Structured exam entry, quiz weightings, automated grading scales, and printable term report cards.',
    allowedRoles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'SCHOOL_ASSOCIATE_ADMIN', 'TEACHER', 'STUDENT_PARENT'],
    plannedCapabilities: [
      'Tabular bulk marks upload per subject, assessment type, and class section',
      'Automatic GPA/grade computation and campus-wide performance distribution',
      'Parent & student subject-wise score breakdown across linked children',
    ],
    icon: FileSpreadsheet,
  },
  '/dashboard/homework': {
    path: '/dashboard/homework',
    phase: 'Phase 4',
    defaultTitle: 'Homework & Assignments',
    roleTitles: {
      SUPER_ADMIN: 'Campus Homework Oversight',
      SCHOOL_ADMIN: 'Campus Homework Oversight',
      SCHOOL_ASSOCIATE_ADMIN: 'Campus Homework Oversight',
      TEACHER: 'Homework Uploading',
      STUDENT_PARENT: 'Homework Tracker',
    },
    subtitle:
      'Daily homework publishing by subject teachers with due-date tracking and student submission status.',
    allowedRoles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'SCHOOL_ASSOCIATE_ADMIN', 'TEACHER', 'STUDENT_PARENT'],
    plannedCapabilities: [
      'Publish subject assignments with instructions, due dates, and target sections',
      'Track completion status and record quick teacher feedback',
      'Child-filtered homework checklist for parents and students',
    ],
    icon: NotebookPen,
  },
  '/dashboard/calendar': {
    path: '/dashboard/calendar',
    phase: 'Phase 5',
    defaultTitle: 'Yearly Academic Calendar',
    subtitle:
      'Term schedules, examination windows, public holidays, and campus-wide parent-teacher conferences.',
    allowedRoles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'SCHOOL_ASSOCIATE_ADMIN', 'TEACHER', 'STUDENT_PARENT'],
    plannedCapabilities: [
      'Full academic year timeline with term milestones and exam schedules',
      'Campus-specific events inherited or extended from Main School announcements',
      'Category filters for Exams, Holidays, Faculty Meetings, and Parent Events',
    ],
    icon: CalendarDays,
  },
  '/dashboard/lesson-plans': {
    path: '/dashboard/lesson-plans',
    phase: 'Phase 5',
    defaultTitle: 'Lesson Plans',
    subtitle:
      'Weekly syllabus pacing, learning objectives, classroom resources, and curriculum completion audits.',
    allowedRoles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'SCHOOL_ASSOCIATE_ADMIN', 'TEACHER'],
    plannedCapabilities: [
      'Structured weekly lesson plan templates mapped to grade subjects',
      'Admin review and syllabus coverage progress tracking per faculty member',
      'Reusable term curriculum library shared across Main School and Branches',
    ],
    icon: BookOpen,
  },
  '/dashboard/fee-slips': {
    path: '/dashboard/fee-slips',
    phase: 'Phase 5',
    defaultTitle: 'Fee Vouchers',
    subtitle:
      'Issue, print, and export official PKR student fee vouchers scoped strictly to Super Admins, Principals, and authorized Fee Vouchers associates.',
    allowedRoles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'SCHOOL_ASSOCIATE_ADMIN'],
    plannedCapabilities: [
      'Generate campus-scoped PKR student fee vouchers with tuition, transport, other charges, and discounts',
      'Track Paid, Partial, and Unpaid statuses with instant localStorage persistence',
      'Print formatted 3-copy fee vouchers and export standalone PDF receipts per campus',
    ],
    icon: FileText,
  },
  '/dashboard/payroll': {
    path: '/dashboard/payroll',
    phase: 'Phase 5',
    defaultTitle: 'Payroll & Salaries',
    subtitle:
      'Manage monthly salaries, bonuses, deductions, and printable PKR payslips for campus staff and active School Van drivers.',
    allowedRoles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'SCHOOL_ASSOCIATE_ADMIN'],
    plannedCapabilities: [
      'Monthly payroll register in PKR for Teachers, Staff, and School Van drivers',
      'Manual Bonus & Deduction entry with Paid / Pending disbursement status',
      'Printable salary slips and standalone Driver Payslip PDF export (Outsourced vans excluded)',
    ],
    icon: Banknote,
  },
  '/dashboard/classes': {
    path: '/dashboard/classes',
    phase: 'Phase 4',
    defaultTitle: 'Classes & Sections',
    subtitle:
      'Configure dynamic sections per class (Playgroup – Class 10) for Principals and permitted Associate Admins.',
    allowedRoles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'SCHOOL_ASSOCIATE_ADMIN', 'TEACHER'],
    plannedCapabilities: [
      'Add custom or alphabetical sections (e.g., Section D, Girls Section) per class',
      'Propagate new sections instantly to Students, Teachers, Attendance, Marks, Homework, Lesson Plans, and Fee Vouchers',
      'Safely remove unused sections with zero enrolled students or teacher assignments',
    ],
    icon: Layers,
  },
  '/dashboard/expenses': {
    path: '/dashboard/expenses',
    phase: 'Phase 5',
    defaultTitle: 'Daily Expenses',
    subtitle:
      'Record Cash-in-Hand deposits, daily school expenses, live running balances, and print/export A4 statements.',
    allowedRoles: ['SUPER_ADMIN', 'SCHOOL_ADMIN', 'SCHOOL_ASSOCIATE_ADMIN'],
    plannedCapabilities: [
      'Track hard Cash in Hand top-ups and daily school expenses with exact chronological running balance',
      'Date-range filtering with Opening / Brought Forward Balance and low-cash alerts',
      'Print A4 white-paper statement, direct PDF download, and Excel-friendly UTF-8 CSV export',
    ],
    icon: Wallet,
  },
};
