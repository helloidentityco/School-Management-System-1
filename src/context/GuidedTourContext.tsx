import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { useTenant } from './TenantContext';

export const GUIDED_TOUR_PENDING_KEY = 'identity_guided_tour_pending_v1';
export const GUIDED_TOUR_STATUS_KEY = 'identity_guided_tour_status_v1';

export type GuidedTourStatus = 'completed' | 'skipped';

export interface GuidedTourStep {
  id: string;
  route: string;
  targetId: string;
  badge: string;
  message: string;
}

export const GUIDED_TOUR_STEPS: readonly GuidedTourStep[] = [
  {
    id: 'classes',
    route: '/dashboard/classes',
    targetId: 'tour-classes-add-section',
    badge: 'Classes & Sections',
    message: 'Add new sections to any class from here.',
  },
  {
    id: 'hr',
    route: '/dashboard/hr',
    targetId: 'tour-hr-add-staff',
    badge: 'HR & Teachers',
    message: 'Add teachers and campus staff from here.',
  },
  {
    id: 'students',
    route: '/dashboard/students',
    targetId: 'tour-students-add',
    badge: 'Students',
    message: 'Admit new students and assign their class from here.',
  },
  {
    id: 'transport',
    route: '/dashboard/transport',
    targetId: 'tour-transport-add-driver',
    badge: 'Transport & Drivers',
    message: 'Add drivers, routes, and vehicles from here.',
  },
  {
    id: 'fees',
    route: '/dashboard/fees',
    targetId: 'tour-fees-generate',
    badge: 'Fee Vouchers',
    message: 'Generate fee vouchers and download A4 fee slips from here.',
  },
  {
    id: 'payroll',
    route: '/dashboard/payroll',
    targetId: 'tour-payroll-run',
    badge: 'Payroll & Salaries',
    message: 'Run monthly PKR payroll and download payslips from here.',
  },
  {
    id: 'expenses',
    route: '/dashboard/expenses',
    targetId: 'tour-expenses-add',
    badge: 'Daily Expenses',
    message: 'Add cash-in-hand, log expenses, and export PDF/CSV from here.',
  },
  {
    id: 'attendance',
    route: '/dashboard/attendance/employees',
    targetId: 'tour-attendance-geofence',
    badge: 'Attendance & GPS',
    message: 'Track staff attendance and set campus GPS geofencing from here.',
  },
  {
    id: 'academics',
    route: '/dashboard/marks',
    targetId: 'tour-academics-marks',
    badge: 'Academics',
    message: 'Publish exam marks, homework, and yearly events from here.',
  },
  {
    id: 'associates',
    route: '/dashboard/campus-associates',
    targetId: 'tour-associates-add',
    badge: 'Associate Admins',
    message: 'Create associate admins and assign module permissions from here.',
  },
] as const;

function readJsonMap<T>(key: string): Record<string, T> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeJsonMap<T>(key: string, map: Record<string, T>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(map));
  } catch {
    // Ignore storage quota / privacy mode issues
  }
}

/** Mark a newly registered school's Principal tour as pending so it auto-starts on first dashboard load. */
export function markGuidedTourPending(schoolId: string): void {
  if (!schoolId) return;
  const pending = readJsonMap<boolean>(GUIDED_TOUR_PENDING_KEY);
  pending[schoolId] = true;
  writeJsonMap(GUIDED_TOUR_PENDING_KEY, pending);

  const status = readJsonMap<GuidedTourStatus>(GUIDED_TOUR_STATUS_KEY);
  if (status[schoolId]) {
    delete status[schoolId];
    writeJsonMap(GUIDED_TOUR_STATUS_KEY, status);
  }
}

function consumeGuidedTourPending(schoolId: string): boolean {
  if (!schoolId) return false;
  const pending = readJsonMap<boolean>(GUIDED_TOUR_PENDING_KEY);
  if (!pending[schoolId]) return false;
  delete pending[schoolId];
  writeJsonMap(GUIDED_TOUR_PENDING_KEY, pending);
  return true;
}

function recordGuidedTourStatus(schoolId: string, value: GuidedTourStatus): void {
  if (!schoolId) return;
  const status = readJsonMap<GuidedTourStatus>(GUIDED_TOUR_STATUS_KEY);
  status[schoolId] = value;
  writeJsonMap(GUIDED_TOUR_STATUS_KEY, status);

  const pending = readJsonMap<boolean>(GUIDED_TOUR_PENDING_KEY);
  if (pending[schoolId]) {
    delete pending[schoolId];
    writeJsonMap(GUIDED_TOUR_PENDING_KEY, pending);
  }
}

interface GuidedTourContextValue {
  isOpen: boolean;
  stepIndex: number;
  totalSteps: number;
  currentStep: GuidedTourStep | null;
  canLaunchTour: boolean;
  startTour: () => void;
  nextStep: () => void;
  prevStep: () => void;
  skipTour: () => void;
}

const GuidedTourContext = createContext<GuidedTourContextValue | undefined>(undefined);

export function GuidedTourProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const { activeRole, activeSchool, isTenantLocked, showToast } = useTenant();

  const canLaunchTour = activeRole === 'SCHOOL_ADMIN' && !isTenantLocked;
  const [isOpen, setIsOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  // Immediately close tour if user switches role or becomes locked out
  useEffect(() => {
    if (!canLaunchTour && isOpen) {
      setIsOpen(false);
    }
  }, [canLaunchTour, isOpen]);

  // Auto-start once when a newly registered Principal lands on the active dashboard
  useEffect(() => {
    if (!canLaunchTour || !activeSchool?.id) return;
    const pending = readJsonMap<boolean>(GUIDED_TOUR_PENDING_KEY);
    if (!pending[activeSchool.id]) return;

    const timer = window.setTimeout(() => {
      if (consumeGuidedTourPending(activeSchool.id)) {
        setStepIndex(0);
        setIsOpen(true);
        navigate(GUIDED_TOUR_STEPS[0].route);
      }
    }, 280);

    return () => window.clearTimeout(timer);
  }, [canLaunchTour, activeSchool?.id, navigate]);

  const startTour = useCallback(() => {
    if (!canLaunchTour) return;
    setStepIndex(0);
    setIsOpen(true);
    navigate(GUIDED_TOUR_STEPS[0].route);
  }, [canLaunchTour, navigate]);

  const skipTour = useCallback(() => {
    setIsOpen(false);
    if (activeSchool?.id) {
      recordGuidedTourStatus(activeSchool.id, 'skipped');
    }
  }, [activeSchool?.id]);

  const nextStep = useCallback(() => {
    if (!isOpen) return;
    if (stepIndex < GUIDED_TOUR_STEPS.length - 1) {
      const nextIdx = stepIndex + 1;
      setStepIndex(nextIdx);
      navigate(GUIDED_TOUR_STEPS[nextIdx].route);
    } else {
      setIsOpen(false);
      if (activeSchool?.id) {
        recordGuidedTourStatus(activeSchool.id, 'completed');
      }
      showToast({
        title: 'Guided Tour Complete',
        description: 'You can replay the tour anytime from the Take Guided Tour button in the top header.',
        variant: 'success',
      });
    }
  }, [isOpen, stepIndex, navigate, activeSchool?.id, showToast]);

  const prevStep = useCallback(() => {
    if (!isOpen || stepIndex <= 0) return;
    const prevIdx = stepIndex - 1;
    setStepIndex(prevIdx);
    navigate(GUIDED_TOUR_STEPS[prevIdx].route);
  }, [isOpen, stepIndex, navigate]);

  const value = useMemo<GuidedTourContextValue>(
    () => ({
      isOpen: isOpen && canLaunchTour,
      stepIndex,
      totalSteps: GUIDED_TOUR_STEPS.length,
      currentStep: isOpen && canLaunchTour ? GUIDED_TOUR_STEPS[stepIndex] : null,
      canLaunchTour,
      startTour,
      nextStep,
      prevStep,
      skipTour,
    }),
    [isOpen, canLaunchTour, stepIndex, startTour, nextStep, prevStep, skipTour]
  );

  return <GuidedTourContext.Provider value={value}>{children}</GuidedTourContext.Provider>;
}

export function useGuidedTour(): GuidedTourContextValue {
  const ctx = useContext(GuidedTourContext);
  if (!ctx) {
    throw new Error('useGuidedTour must be used within a GuidedTourProvider');
  }
  return ctx;
}
