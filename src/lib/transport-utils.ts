import {
  DriverRecord,
  StaffMember,
  StudentRecord,
  UserRole,
  isAdminRole,
  isStudentAssignedToTeacher,
  normalizeClassLabel,
  normalizeSectionName,
} from './types';

export interface ClassSectionBreakdownItem {
  className: string;
  section: string;
  /** Compact display label, e.g. "Class 3-A" or "Class 7-B" */
  shortLabel: string;
  count: number;
}

export interface TeacherScopedDriverEntry {
  driver: DriverRecord;
  students: StudentRecord[];
  totalStudents: number;
  breakdown: ClassSectionBreakdownItem[];
  /** Formatted summary, e.g. "Class 3-A (2 students), Class 7-A (1 student)" */
  breakdownLabel: string;
}

/**
 * Formats a class and section pair concisely (e.g., "Class 3" + "Section A" -> "Class 3-A").
 */
export function formatCompactClassSection(className: string, section?: string | null): string {
  const cleanClass = normalizeClassLabel(className);
  const rawSection = normalizeSectionName(section ?? '');
  if (!rawSection) return cleanClass;
  const compactSection = rawSection.replace(/^section\s+/i, '').trim();
  return compactSection ? `${cleanClass}-${compactSection}` : cleanClass;
}

/**
 * Aggregates a list of students into a deterministic, sorted breakdown by class & section.
 */
export function getDriverBreakdownForStudents(
  students: StudentRecord[]
): ClassSectionBreakdownItem[] {
  const groups = new Map<string, ClassSectionBreakdownItem>();

  for (const stu of students) {
    const className = normalizeClassLabel(stu.className);
    const section = normalizeSectionName(stu.section);
    const key = `${className.toLowerCase()}::${section.toLowerCase()}`;
    const existing = groups.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      groups.set(key, {
        className,
        section,
        shortLabel: formatCompactClassSection(className, section),
        count: 1,
      });
    }
  }

  return Array.from(groups.values()).sort((a, b) => {
    const classCmp = a.className.localeCompare(b.className, undefined, { numeric: true });
    if (classCmp !== 0) return classCmp;
    return a.section.localeCompare(b.section, undefined, { numeric: true });
  });
}

/**
 * Formats class-section breakdown items cleanly with singular/plural student labels.
 * Example: "Class 3-A (2 students), Class 7-A (1 student)"
 */
export function formatClassSectionBreakdown(breakdown: ClassSectionBreakdownItem[]): string {
  if (breakdown.length === 0) return '';
  return breakdown
    .map((item) => `${item.shortLabel} (${item.count} student${item.count === 1 ? '' : 's'})`)
    .join(', ');
}

/**
 * Resolves the unique campus drivers who transport at least one student from ANY of the
 * teacher's assigned classes/sections (multi-class union + strict driver deduplication).
 *
 * Unrelated students from other classes who share the same van are excluded from both
 * `students` and `breakdown`.
 */
export function getTeacherScopedDriverEntries(params: {
  schoolId: string;
  teacher: Pick<StaffMember, 'schoolId' | 'assignedClasses' | 'assignedSections'> | null | undefined;
  drivers: DriverRecord[];
  students: StudentRecord[];
}): TeacherScopedDriverEntry[] {
  const { schoolId, teacher, drivers, students } = params;
  if (!teacher || teacher.schoolId !== schoolId) return [];

  const driverById = new Map<string, DriverRecord>();
  for (const drv of drivers) {
    if (drv.schoolId === schoolId) {
      driverById.set(drv.id, drv);
    }
  }

  // Deduplicate by driver ID while collecting ONLY the teacher's assigned-class students
  const studentsByDriverId = new Map<string, StudentRecord[]>();
  const seenStudentIds = new Set<string>();

  for (const stu of students) {
    if (stu.schoolId !== schoolId) continue;
    if (!stu.assignedDriverId) continue;
    if (seenStudentIds.has(stu.id)) continue;
    if (!driverById.has(stu.assignedDriverId)) continue;
    if (!isStudentAssignedToTeacher(stu, teacher)) continue;

    seenStudentIds.add(stu.id);
    const list = studentsByDriverId.get(stu.assignedDriverId);
    if (list) {
      list.push(stu);
    } else {
      studentsByDriverId.set(stu.assignedDriverId, [stu]);
    }
  }

  const entries: TeacherScopedDriverEntry[] = [];
  for (const [driverId, matchedStudents] of studentsByDriverId.entries()) {
    const driver = driverById.get(driverId);
    if (!driver || matchedStudents.length === 0) continue;

    const sortedStudents = [...matchedStudents].sort((a, b) => a.name.localeCompare(b.name));
    const breakdown = getDriverBreakdownForStudents(sortedStudents);
    entries.push({
      driver,
      students: sortedStudents,
      totalStudents: sortedStudents.length,
      breakdown,
      breakdownLabel: formatClassSectionBreakdown(breakdown),
    });
  }

  return entries.sort((a, b) => a.driver.driverName.localeCompare(b.driver.driverName));
}

/**
 * Role-scoped driver selector enforced at the state/context level:
 * - SUPER_ADMIN / SCHOOL_ADMIN (and permitted SCHOOL_ASSOCIATE_ADMIN): all campus drivers
 * - TEACHER: ONLY unique drivers transporting students from that teacher's assigned classes/sections
 * - STUDENT_PARENT: ONLY the single driver assigned to their own active child (never full campus roster)
 */
export function getScopedDriversForRole(params: {
  role: UserRole;
  schoolId: string;
  drivers: DriverRecord[];
  students: StudentRecord[];
  teacher?: Pick<StaffMember, 'schoolId' | 'assignedClasses' | 'assignedSections'> | null;
  parentStudentId?: string | null;
  parentRollNumber?: string | null;
  allowAllCampusDrivers?: boolean;
}): DriverRecord[] {
  const {
    role,
    schoolId,
    drivers,
    students,
    teacher,
    parentStudentId,
    parentRollNumber,
    allowAllCampusDrivers = false,
  } = params;
  const campusDrivers = drivers.filter((d) => d.schoolId === schoolId);

  if (isAdminRole(role) || allowAllCampusDrivers) {
    return campusDrivers;
  }

  if (role === 'TEACHER') {
    return getTeacherScopedDriverEntries({
      schoolId,
      teacher,
      drivers: campusDrivers,
      students,
    }).map((entry) => entry.driver);
  }

  if (role === 'STUDENT_PARENT') {
    const normalizedRoll = (parentRollNumber ?? '').trim().toLowerCase();
    const matchedStudent = students.find((stu) => {
      if (stu.schoolId !== schoolId) return false;
      if (parentStudentId && stu.id === parentStudentId) return true;
      if (normalizedRoll && stu.admissionNo.trim().toLowerCase() === normalizedRoll) return true;
      return false;
    });
    if (!matchedStudent?.assignedDriverId) return [];
    const assigned = campusDrivers.find((d) => d.id === matchedStudent.assignedDriverId);
    return assigned ? [assigned] : [];
  }

  return [];
}
