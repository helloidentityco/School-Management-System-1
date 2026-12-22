import { CLASS_OPTION_GROUPS } from '../../lib/types';

interface ClassSelectOptionsProps {
  includeAll?: boolean;
  allValue?: string;
  allLabel?: string;
  /** Optional subset of canonical classes (e.g. a teacher's assigned classes) */
  allowedClasses?: readonly string[];
}

/**
 * Canonical grouped <option> / <optgroup> list for all Class dropdowns across EduCore:
 * - Early Years: Playgroup, Nursery, Preschool, Prep
 * - Primary: Class 1 – Class 5
 * - Middle: Class 6 – Class 8
 * - Secondary: Class 9 – Class 10
 */
export function ClassSelectOptions({
  includeAll = false,
  allValue = 'All',
  allLabel = 'All Classes',
  allowedClasses,
}: ClassSelectOptionsProps) {
  const allowedSet = allowedClasses ? new Set(allowedClasses) : null;

  const groups = allowedSet
    ? CLASS_OPTION_GROUPS.map((group) => ({
        ...group,
        options: group.options.filter((cls) => allowedSet.has(cls)),
      })).filter((group) => group.options.length > 0)
    : CLASS_OPTION_GROUPS;

  return (
    <>
      {includeAll && <option value={allValue}>{allLabel}</option>}
      {groups.map((group) => (
        <optgroup key={group.label} label={group.label}>
          {group.options.map((cls) => (
            <option key={cls} value={cls}>
              {cls}
            </option>
          ))}
        </optgroup>
      ))}
    </>
  );
}
