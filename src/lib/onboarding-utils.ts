import { Building2, GraduationCap, Layers, MapPin, Users } from 'lucide-react';
import { isGeofenceConfigured } from './geofence-utils';
import { ClassSectionsBySchool, School } from './types';

export const ONBOARDING_PREFS_KEY = 'identity_onboarding_prefs_v1';
export const ONBOARDING_PREFS_EVENT = 'identity:onboarding-prefs-updated';

export interface SchoolOnboardingPref {
  collapsed?: boolean;
  dismissed?: boolean;
}

export type OnboardingPrefsMap = Record<string, SchoolOnboardingPref>;

export type OnboardingStepId = 'profile' | 'staff' | 'geofence' | 'classes' | 'students';

export interface OnboardingStep {
  id: OnboardingStepId;
  stepNumber: number;
  title: string;
  description: string;
  completed: boolean;
  meta: string;
  to: string;
  ctaLabel: string;
  icon: typeof Building2;
}

export interface EvaluateOnboardingInput {
  activeSchool: School;
  branchesCount: number;
  staffCount: number;
  studentsCount: number;
  feeSlipsCount: number;
  classSectionsBySchool: ClassSectionsBySchool;
}

export interface OnboardingEvaluation {
  steps: OnboardingStep[];
  totalSteps: number;
  completedCount: number;
  allComplete: boolean;
  progressPercent: number;
  nextStep: OnboardingStep | null;
}

export function readOnboardingPrefs(): OnboardingPrefsMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(ONBOARDING_PREFS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as OnboardingPrefsMap) : {};
  } catch {
    return {};
  }
}

let pendingOnboardingEventTimer: number | null = null;

export function writeOnboardingPrefs(prefs: OnboardingPrefsMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ONBOARDING_PREFS_KEY, JSON.stringify(prefs));
    if (pendingOnboardingEventTimer !== null) {
      window.clearTimeout(pendingOnboardingEventTimer);
    }
    pendingOnboardingEventTimer = window.setTimeout(() => {
      pendingOnboardingEventTimer = null;
      window.dispatchEvent(new CustomEvent(ONBOARDING_PREFS_EVENT));
    }, 0);
  } catch {
    // Ignore storage quota errors in restricted iframe environments
  }
}

export function normalizeDashboardPath(pathname: string): string {
  const cleaned = (pathname || '').trim().replace(/\/+$/, '');
  return cleaned || '/';
}

/**
 * Shared live 5-step onboarding evaluator used by both `GettingStartedGuide`
 * and `OnboardingNextStepBar` so step completion never drifts out of sync.
 */
export function evaluateOnboardingSteps({
  activeSchool,
  branchesCount,
  staffCount,
  studentsCount,
  feeSlipsCount,
  classSectionsBySchool,
}: EvaluateOnboardingInput): OnboardingEvaluation {
  const profileComplete = Boolean(
    activeSchool.name?.trim() &&
      activeSchool.city?.trim() &&
      activeSchool.adminName?.trim() &&
      activeSchool.adminEmail?.trim()
  );

  const staffComplete = staffCount >= 1;
  const geofenceComplete = isGeofenceConfigured(activeSchool.attendanceGeofence);

  const schoolSectionsMap = classSectionsBySchool[activeSchool.id];
  const configuredClassCount = schoolSectionsMap
    ? Object.values(schoolSectionsMap).filter(
        (list) => Array.isArray(list) && list.length > 0
      ).length
    : 0;
  const classesComplete = configuredClassCount > 0 || activeSchool.stats.classesCount > 0;

  const studentsComplete = studentsCount >= 1 || feeSlipsCount >= 1;

  const steps: OnboardingStep[] = [
    {
      id: 'profile',
      stepNumber: 1,
      title: 'School Profile & Branches',
      description: 'Confirm school identity, contact info, and add branches if needed.',
      completed: profileComplete,
      meta: profileComplete
        ? `${activeSchool.city}${branchesCount > 0 ? ` · ${branchesCount} branch(es)` : ''}`
        : 'Complete required details',
      to: '/dashboard/schools',
      ctaLabel: 'Review Profile',
      icon: Building2,
    },
    {
      id: 'staff',
      stepNumber: 2,
      title: 'Add Teachers / Staff & Payroll Setup',
      description: 'Add faculty or employees with shift timing and PKR base salary.',
      completed: staffComplete,
      meta: staffComplete ? `${staffCount} active staff` : '0 staff added yet',
      to: '/dashboard/hr',
      ctaLabel: 'Add First Teacher',
      icon: Users,
    },
    {
      id: 'geofence',
      stepNumber: 3,
      title: 'Set Campus Location (GPS Geofence)',
      description: 'Set campus coordinates so staff mobile check-in/out works smoothly.',
      completed: geofenceComplete,
      meta: geofenceComplete
        ? activeSchool.attendanceGeofence?.enabled
          ? `GPS active (${activeSchool.attendanceGeofence.radiusMeters}m)`
          : 'Coordinates saved'
        : 'Not configured',
      to: '/dashboard/attendance/employees',
      ctaLabel: 'Set Campus GPS',
      icon: MapPin,
    },
    {
      id: 'classes',
      stepNumber: 4,
      title: 'Create Classes & Sections',
      description: 'Set up academic classes and sections before enrolling students.',
      completed: classesComplete,
      meta: classesComplete
        ? `${Math.max(configuredClassCount, activeSchool.stats.classesCount)} active class(es)`
        : 'No classes configured',
      to: '/dashboard/classes',
      ctaLabel: 'Configure Classes',
      icon: Layers,
    },
    {
      id: 'students',
      stepNumber: 5,
      title: 'Enroll First Student / Fee Voucher',
      description: 'Add your first student record and start tracking attendance or fees.',
      completed: studentsComplete,
      meta: studentsComplete ? `${studentsCount} student(s)` : '0 students enrolled',
      to: '/dashboard/students',
      ctaLabel: 'Enroll First Student',
      icon: GraduationCap,
    },
  ];

  const totalSteps = steps.length;
  const completedCount = steps.filter((s) => s.completed).length;
  const allComplete = completedCount === totalSteps;
  const progressPercent = Math.round((completedCount / totalSteps) * 100);
  const nextStep = steps.find((s) => !s.completed) ?? null;

  return {
    steps,
    totalSteps,
    completedCount,
    allComplete,
    progressPercent,
    nextStep,
  };
}
