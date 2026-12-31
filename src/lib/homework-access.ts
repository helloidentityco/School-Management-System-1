import {
  ALL_CLASS_OPTIONS,
  AuthUser,
  DEFAULT_SUBJECTS,
  HomeworkItem,
  StaffMember,
  UserRole,
  isAdminRole,
  normalizeAssignedClasses,
  normalizeAssignedSections,
  normalizeClassLabel,
  normalizeSectionName,
} from './types';

export const TEACHER_NO_CLASSES_MESSAGE =
  'No classes assigned to your account yet. Contact your Principal or Admin.';

type ExtendedTeacherFields = StaffMember & {
  assignedClassIds?: unknown;
  classIds?: unknown;
  classes?: unknown;
  assignedSubjects?: unknown;
  subjectAssignments?: unknown;
};

export interface HomeworkClassScopeInput {
  role: UserRole;
  schoolId: string;
  staffMember?: StaffMember | null;
  staffMembers?: readonly StaffMember[];
  currentUser?: Pick<AuthUser, 'staffId' | 'email' | 'name' | 'schoolId' | 'campusPermissions'> | null;
  /** Optional active-campus class list; defaults to ALL_CLASS_OPTIONS. */
  campusClasses?: readonly string[];
  /** True when a SCHOOL_ASSOCIATE_ADMIN has been granted the 'academics' campus permission. */
  allowCampusAssociate?: boolean;
}

export interface HomeworkSubjectScopeInput {
  role: UserRole;
  schoolId: string;
  className: string;
  staffMember?: StaffMember | null;
  availableSubjects: readonly string[];
}

function getCampusCanonicalClasses(campusClasses?: readonly string[]): string[] {
  const source =
    Array.isArray(campusClasses) && campusClasses.length > 0
      ? campusClasses
      : ALL_CLASS_OPTIONS;
  const normalized = normalizeAssignedClasses([...source]);
  return normalized.length > 0 ? normalized : [...ALL_CLASS_OPTIONS];
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
}

function extractTeacherAssignedClasses(staff: StaffMember): string[] {
  const ext = staff as ExtendedTeacherFields;
  const collected: string[] = [
    ...toStringArray(ext.assignedClasses),
    ...toStringArray(ext.assignedClassIds),
    ...toStringArray(ext.classIds),
    ...toStringArray(ext.classes),
  ];
  return normalizeAssignedClasses(collected);
}

/**
 * Resolves the teacher's StaffMember record strictly scoped to `schoolId`.
 * Returns null if the matched record belongs to another campus.
 */
export function resolveScopedTeacherRecord(input: {
  schoolId: string;
  staffMember?: StaffMember | null;
  staffMembers?: readonly StaffMember[];
  currentUser?: Pick<AuthUser, 'staffId' | 'email' | 'name' | 'schoolId'> | null;
}): StaffMember | null {
  const { schoolId, staffMember, staffMembers, currentUser } = input;
  if (!schoolId) return null;

  if (staffMember && staffMember.schoolId === schoolId) {
    return staffMember;
  }

  if (!staffMembers || staffMembers.length === 0) {
    return null;
  }

  const campusStaff = staffMembers.filter((s) => s.schoolId === schoolId);
  if (campusStaff.length === 0) return null;

  if (currentUser?.staffId) {
    const byId = campusStaff.find((s) => s.id === currentUser.staffId);
    if (byId) return byId;
  }

  const emailLower = (currentUser?.email ?? '').trim().toLowerCase();
  if (emailLower) {
    const byEmail = campusStaff.find((s) => s.email.trim().toLowerCase() === emailLower);
    if (byEmail) return byEmail;
  }

  const nameLower = (currentUser?.name ?? '').trim().toLowerCase();
  if (nameLower) {
    const byName = campusStaff.find((s) => s.name.trim().toLowerCase() === nameLower);
    if (byName) return byName;
  }

  return null;
}

/**
 * Single source of truth for which classes a user can view/assign homework for
 * in the active campus (`schoolId`).
 *
 * - SUPER_ADMIN, SCHOOL_ADMIN / PRINCIPAL: all active-campus classes (SCHOOL_ASSOCIATE_ADMIN needs 'academics' permission)
 * - TEACHER: strictly deduplicated classes explicitly assigned to their campus staff record
 * - All other roles: []
 */
export function resolveAssignableClassesForHomework(
  input: HomeworkClassScopeInput
): string[] {
  const { role, schoolId, campusClasses } = input;
  if (!schoolId) return [];

  const activeCampusClasses = getCampusCanonicalClasses(campusClasses);

  if (
    isAdminRole(role) ||
    input.allowCampusAssociate ||
    (role === 'SCHOOL_ASSOCIATE_ADMIN' &&
      Boolean(input.currentUser?.campusPermissions?.includes('academics')))
  ) {
    return activeCampusClasses;
  }

  if (role === 'TEACHER') {
    const teacherRecord = resolveScopedTeacherRecord({
      schoolId,
      staffMember: input.staffMember,
      staffMembers: input.staffMembers,
      currentUser: input.currentUser,
    });
    if (!teacherRecord) return [];

    const assigned = extractTeacherAssignedClasses(teacherRecord);
    if (assigned.length === 0) return [];

    const campusClassSet = new Set(activeCampusClasses);
    return assigned.filter((cls) => campusClassSet.has(cls));
  }

  return [];
}

/**
 * Returns the teacher's normalized section restriction strictly scoped to `schoolId`.
 * Empty array means all sections of the teacher's assigned classes (or admin role).
 */
export function resolveTeacherAssignedSections(
  role: UserRole,
  schoolId: string,
  staffMember?: StaffMember | null
): string[] {
  if (role !== 'TEACHER' || !schoolId || !staffMember) return [];
  if (staffMember.schoolId !== schoolId) return [];
  return normalizeAssignedSections(staffMember.assignedSections);
}

/**
 * Submit/save authorization guard verifying role eligibility and class membership
 * within the resolved `allowedClassIds`.
 */
export function canAssignHomeworkToClass(
  role: UserRole,
  classId: string,
  allowedClassIds: readonly string[],
  allowCampusAssociate = false
): boolean {
  if (!isAdminRole(role) && role !== 'TEACHER' && !(role === 'SCHOOL_ASSOCIATE_ADMIN' && allowCampusAssociate)) {
    return false;
  }
  if (typeof classId !== 'string' || !classId.trim()) return false;
  if (!Array.isArray(allowedClassIds) || allowedClassIds.length === 0) return false;

  const normalizedTarget = normalizeClassLabel(classId);
  const allowedSet = new Set(
    allowedClassIds
      .filter((c) => typeof c === 'string' && c.trim().length > 0)
      .map((c) => normalizeClassLabel(c))
  );
  return allowedSet.has(normalizedTarget);
}

/**
 * Checks whether an existing homework item falls within the active user's campus/class/section scope.
 */
export function isHomeworkInUserScope(
  hw: Pick<HomeworkItem, 'schoolId' | 'className' | 'section'>,
  role: UserRole,
  schoolId: string,
  allowedClassIds: readonly string[],
  teacherAssignedSections: readonly string[],
  allowCampusAssociate = false
): boolean {
  if (hw.schoolId !== schoolId) return false;
  if (isAdminRole(role) || (role === 'SCHOOL_ASSOCIATE_ADMIN' && allowCampusAssociate)) return true;
  if (role !== 'TEACHER') return false;
  if (!canAssignHomeworkToClass(role, hw.className, allowedClassIds)) return false;

  if (teacherAssignedSections.length > 0) {
    const hwSecLower = normalizeSectionName(hw.section).toLowerCase();
    return teacherAssignedSections.some((sec) => sec.toLowerCase() === hwSecLower);
  }
  return true;
}

/**
 * Resolves assignable subjects for the homework modal.
 * - Admin roles always keep the full campus subject list.
 * - Teachers use explicit `assignedSubjects` / class-keyed `subjectAssignments` when defined
 *   on their campus staff record; otherwise fall back to `availableSubjects` so schools that
 *   do not configure per-teacher subjects remain fully usable.
 */
export function resolveAssignableSubjectsForHomework(
  input: HomeworkSubjectScopeInput
): { subjects: string[]; isRestrictedToTeacherSubjects: boolean } {
  const { role, schoolId, className, staffMember, availableSubjects } = input;
  const fallbackSubjects =
    availableSubjects.length > 0 ? [...availableSubjects] : [...DEFAULT_SUBJECTS];

  if (role !== 'TEACHER' || !staffMember || staffMember.schoolId !== schoolId) {
    return { subjects: fallbackSubjects, isRestrictedToTeacherSubjects: false };
  }

  const ext = staffMember as ExtendedTeacherFields;
  const collected: string[] = [];

  if (Array.isArray(ext.subjectAssignments) && className.trim()) {
    const targetClass = normalizeClassLabel(className);
    for (const entry of ext.subjectAssignments) {
      if (!entry || typeof entry !== 'object') continue;
      const record = entry as { className?: unknown; classId?: unknown; subject?: unknown; subjects?: unknown };
      const entryClassRaw =
        typeof record.className === 'string'
          ? record.className
          : typeof record.classId === 'string'
          ? record.classId
          : '';
      if (!entryClassRaw || normalizeClassLabel(entryClassRaw) !== targetClass) continue;
      if (typeof record.subject === 'string' && record.subject.trim()) {
        collected.push(record.subject.trim());
      }
      collected.push(...toStringArray(record.subjects));
    }
  }

  if (collected.length === 0) {
    collected.push(...toStringArray(ext.assignedSubjects));
  }

  if (collected.length === 0) {
    return { subjects: fallbackSubjects, isRestrictedToTeacherSubjects: false };
  }

  const seen = new Set<string>();
  const deduped: string[] = [];
  for (const subj of collected) {
    const trimmed = subj.trim();
    const key = trimmed.toLowerCase();
    if (!trimmed || seen.has(key)) continue;
    seen.add(key);
    deduped.push(trimmed);
  }

  return deduped.length > 0
    ? { subjects: deduped, isRestrictedToTeacherSubjects: true }
    : { subjects: fallbackSubjects, isRestrictedToTeacherSubjects: false };
}
