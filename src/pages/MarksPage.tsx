import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookCheck,
  CheckCircle2,
  FileSpreadsheet,
  GraduationCap,
  Save,
  Search,
  Send,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import {
  DEFAULT_SUBJECTS,
  EXAM_NAMES,
  ExamMarkRecord,
  ExamName,
  LetterGrade,
  computeGradeFromPercentage,
  formatIsoDateReadable,
  formatNumber,
  isAdminRole,
  isMainSchool,
  isStudentAssignedToTeacher,
  normalizeAssignedClasses,
  normalizeAssignedSections,
  normalizeSectionName,
  sortSectionLabels,
} from '../lib/types';
import { CampusLevelBadge } from '../components/ui/BrandMark';
import { SubjectSelect } from '../components/ui/SubjectSelect';
import { ClassSelectOptions } from '../components/ui/ClassSelectOptions';
import { SectionSelectWithAdd } from '../components/ui/SectionSelectWithAdd';

function getGradeBadgeClasses(grade: LetterGrade): string {
  if (grade === 'A+' || grade === 'A') {
    return 'bg-emerald-50 text-emerald-700 ring-emerald-200/80';
  }
  if (grade === 'B') {
    return 'bg-[#EEF2FF] text-[#001B91] ring-[#C7D2FE]';
  }
  if (grade === 'C' || grade === 'D') {
    return 'bg-amber-50 text-amber-700 ring-amber-200/80';
  }
  return 'bg-rose-50 text-rose-700 ring-rose-200/80';
}

export function MarksPage() {
  const {
    schools,
    activeSchool,
    activeRole,
    hasPermission,
    hasCampusPermission,
    activeStudents,
    activeExamMarks,
    examMarks,
    currentStudent,
    currentStaffMember,
    availableSubjects,
    getSectionsForClass,
    saveExamMarks,
    publishExamMarks,
  } = useTenant();

  const isTeacher = activeRole === 'TEACHER';
  const teacherAssignedClasses = useMemo(
    () => (isTeacher ? normalizeAssignedClasses(currentStaffMember?.assignedClasses) : []),
    [isTeacher, currentStaffMember]
  );
  const teacherAssignedSections = useMemo(
    () => (isTeacher ? normalizeAssignedSections(currentStaffMember?.assignedSections) : []),
    [isTeacher, currentStaffMember]
  );

  const scopedStudents = useMemo(() => {
    if (!isTeacher) return activeStudents;
    return activeStudents.filter((stu) => isStudentAssignedToTeacher(stu, currentStaffMember));
  }, [activeStudents, isTeacher, currentStaffMember]);

  const canAccess =
    isAdminRole(activeRole) ||
    hasPermission('marks') ||
    hasCampusPermission('academics') ||
    activeRole === 'TEACHER' ||
    activeRole === 'STUDENT_PARENT';

  // Teacher / Admin state
  const [selectedExam, setSelectedExam] = useState<ExamName>('Midterm Exam');
  const [selectedClass, setSelectedClass] = useState<string>('All');
  const [selectedSection, setSelectedSection] = useState<string>('All');
  const [selectedSubject, setSelectedSubject] = useState<string>(
    availableSubjects[0] ?? DEFAULT_SUBJECTS[0]
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [totalMarksInput, setTotalMarksInput] = useState<string>('100');
  const [scoreInputs, setScoreInputs] = useState<Record<string, string>>({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Parent report card exam filter
  const [parentExamFilter, setParentExamFilter] = useState<'All' | ExamName>('All');

  const poolStudentSections = useMemo(() => {
    const pool =
      selectedClass === 'All'
        ? scopedStudents
        : scopedStudents.filter((s) => s.className === selectedClass);
    return sortSectionLabels(pool.map((s) => s.section));
  }, [scopedStudents, selectedClass]);

  const sections = useMemo(() => {
    if (isTeacher && teacherAssignedSections.length > 0) {
      return teacherAssignedSections.length === 1
        ? [...teacherAssignedSections]
        : ['All', ...teacherAssignedSections];
    }
    const campusSecs = getSectionsForClass(selectedClass === 'All' ? 'ALL' : selectedClass);
    const unique = sortSectionLabels([...campusSecs, ...poolStudentSections]);
    return ['All', ...unique];
  }, [isTeacher, teacherAssignedSections, getSectionsForClass, selectedClass, poolStudentSections]);

  // Reset class, section & search when switching campuses or teacher assignment changes
  useEffect(() => {
    setSelectedClass('All');
    setSelectedSection(
      isTeacher && teacherAssignedSections.length === 1 ? teacherAssignedSections[0] : 'All'
    );
    setSearchQuery('');
  }, [
    activeSchool.id,
    isTeacher,
    teacherAssignedClasses.join('|'),
    teacherAssignedSections.join('|'),
  ]);

  // Ensure selectedSection stays valid when class changes
  useEffect(() => {
    if (sections.length === 1) {
      if (selectedSection !== sections[0]) {
        setSelectedSection(sections[0]);
      }
      return;
    }
    if (selectedSection !== 'All' && !sections.includes(selectedSection)) {
      setSelectedSection('All');
    }
  }, [sections, selectedSection]);

  // Keep selectedSubject scoped to the active campus's available subjects
  useEffect(() => {
    if (!availableSubjects.includes(selectedSubject)) {
      setSelectedSubject(availableSubjects[0] ?? DEFAULT_SUBJECTS[0]);
    }
  }, [activeSchool.id, availableSubjects, selectedSubject]);

  const classFilteredStudents = useMemo(() => {
    return scopedStudents.filter((stu) => {
      const matchesClass = selectedClass === 'All' || stu.className === selectedClass;
      const matchesSection =
        selectedSection === 'All' ||
        normalizeSectionName(stu.section).toLowerCase() ===
          normalizeSectionName(selectedSection).toLowerCase();
      return matchesClass && matchesSection;
    });
  }, [scopedStudents, selectedClass, selectedSection]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return classFilteredStudents;
    return classFilteredStudents.filter(
      (stu) =>
        stu.name.toLowerCase().includes(q) ||
        stu.admissionNo.toLowerCase().includes(q) ||
        stu.className.toLowerCase().includes(q) ||
        stu.section.toLowerCase().includes(q)
    );
  }, [classFilteredStudents, searchQuery]);

  // Lookup map of existing saved marks for current exam + subject in active campus
  const existingMarksMap = useMemo(() => {
    const map = new Map<string, ExamMarkRecord>();
    for (const rec of activeExamMarks) {
      if (rec.examName === selectedExam && rec.subject === selectedSubject) {
        map.set(rec.studentId, rec);
      }
    }
    return map;
  }, [activeExamMarks, selectedExam, selectedSubject]);

  // Sync score inputs & totalMarks whenever campus, exam, subject, or class/section changes (preserving unsaved edits across live search)
  useEffect(() => {
    let detectedTotal: number | null = null;
    const nextInputs: Record<string, string> = {};

    for (const stu of classFilteredStudents) {
      const existing = existingMarksMap.get(stu.id);
      if (existing) {
        nextInputs[stu.id] = String(existing.obtainedMarks);
        if (detectedTotal === null) {
          detectedTotal = existing.totalMarks;
        }
      } else {
        nextInputs[stu.id] = '';
      }
    }

    setTotalMarksInput(String(detectedTotal ?? 100));
    setScoreInputs(nextInputs);
    setHasUnsavedChanges(false);
  }, [activeSchool.id, selectedExam, selectedSubject, selectedClass, selectedSection, existingMarksMap, classFilteredStudents]);

  if (!canAccess) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-rose-200 bg-white p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-rose-600">Role Access Guard</p>
            <h1 className="mt-1 font-display text-xl font-bold text-[#000000]">
              Marks &amp; Report Cards are scoped to Teachers, School Admins &amp; Students
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Your current role does not have access to marks entry.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/dashboard"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#000000] px-4 text-xs font-semibold text-white hover:bg-[#171717]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Overview</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ============================================================================
   * INDIVIDUAL STUDENT READ-ONLY REPORT CARD VIEW (PUBLISHED MARKS ONLY)
   * ========================================================================== */
  if (activeRole === 'STUDENT_PARENT') {
    if (!currentStudent) {
      return (
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-8 text-center">
          <h1 className="font-display text-lg font-bold text-[#000000]">
            Student Profile Not Found
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Your session is not linked to an active student record.
          </p>
        </div>
      );
    }

    const studentCampus = schools.find((s) => s.id === currentStudent.schoolId) ?? activeSchool;

    // Strictly filter to Published marks for the logged-in student
    const allPublishedForStudent = examMarks.filter(
      (rec) => rec.studentId === currentStudent.id && rec.status === 'Published'
    );

    const visibleResults = allPublishedForStudent
      .filter((rec) => parentExamFilter === 'All' || rec.examName === parentExamFilter)
      .sort((a, b) => a.examName.localeCompare(b.examName) || a.subject.localeCompare(b.subject));

    const totalObtained = visibleResults.reduce((sum, r) => sum + r.obtainedMarks, 0);
    const totalPossible = visibleResults.reduce((sum, r) => sum + r.totalMarks, 0);
    const overallPercentage =
      totalPossible > 0 ? Math.round((totalObtained / totalPossible) * 1000) / 10 : 0;
    const overallGrade =
      totalPossible > 0 ? computeGradeFromPercentage(overallPercentage) : null;

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold text-[#0023BC]">
                Academic Report Card (Published Results)
              </p>
              <CampusLevelBadge isMain={isMainSchool(studentCampus)} />
            </div>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#000000]">
              {currentStudent.name}
            </h1>
            <p className="mt-1 text-xs text-slate-600">
              {currentStudent.className} · {currentStudent.section} · Admission{' '}
              <span className="font-mono text-[#000000]">{currentStudent.admissionNo}</span> ·{' '}
              {studentCampus.name}
            </p>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Overall Percentage</p>
            <p className="mt-2 font-display text-2xl font-bold text-[#000000] tabular-nums">
              {totalPossible > 0 ? `${overallPercentage.toFixed(1)}%` : '—'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {parentExamFilter === 'All' ? 'Across all published exams' : parentExamFilter}
            </p>
          </div>
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Overall Grade</p>
            <div className="mt-2 flex items-center gap-2">
              {overallGrade ? (
                <span
                  className={`inline-flex items-center rounded-md px-2.5 py-0.5 font-display text-lg font-bold ring-1 ring-inset ${getGradeBadgeClasses(
                    overallGrade
                  )}`}
                >
                  {overallGrade}
                </span>
              ) : (
                <span className="font-display text-2xl font-bold text-slate-400">—</span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500">Weighted standing</p>
          </div>
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Total Score</p>
            <p className="mt-2 font-display text-2xl font-bold text-[#000000] tabular-nums">
              {totalPossible > 0
                ? `${formatNumber(totalObtained)} / ${formatNumber(totalPossible)}`
                : '—'}
            </p>
            <p className="mt-1 text-xs text-slate-500">Obtained / Max marks</p>
          </div>
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Published Subjects</p>
            <p className="mt-2 font-display text-2xl font-bold text-emerald-700 tabular-nums">
              {formatNumber(visibleResults.length)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Draft marks remain hidden</p>
          </div>
        </div>

        {/* Report Card Table */}
        <div className="rounded-xl border border-[#D4D8E8] bg-white overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-sm font-semibold text-[#000000]">
                Subject-Wise Report Card
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Only teacher-published exam records are visible in your student portal.
              </p>
            </div>

            <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#D4D8E8] bg-slate-50 p-1">
              {(['All', ...EXAM_NAMES] as const).map((examOpt) => {
                const active = parentExamFilter === examOpt;
                return (
                  <button
                    key={examOpt}
                    type="button"
                    onClick={() => setParentExamFilter(examOpt)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#000000] shadow-xs'
                        : 'text-slate-600 hover:text-[#000000]'
                    }`}
                  >
                    {examOpt === 'All' ? 'All Exams' : examOpt}
                  </button>
                );
              })}
            </div>
          </div>

          {visibleResults.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#0023BC]">
                <GraduationCap className="h-5 w-5" />
              </div>
              <h3 className="mt-3 font-display text-sm font-semibold text-[#000000]">
                No published results for this selection yet
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Once faculty publish {parentExamFilter === 'All' ? 'exam' : parentExamFilter} marks
                for {currentStudent.className} · {currentStudent.section}, they will appear here
                automatically.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto overscroll-x-contain">
              <table className="w-full min-w-[560px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                    <th className="py-3 pl-6 pr-4">Exam</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3 text-right">Obtained / Total</th>
                    <th className="px-4 py-3 text-right">Percentage</th>
                    <th className="px-4 py-3">Grade</th>
                    <th className="py-3 pl-4 pr-6 text-right">Published On</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleResults.map((rec) => {
                    const pct =
                      rec.totalMarks > 0
                        ? Math.round((rec.obtainedMarks / rec.totalMarks) * 1000) / 10
                        : 0;
                    const grade = computeGradeFromPercentage(pct);

                    return (
                      <tr key={rec.id} className="hover:bg-slate-50/60">
                        <td className="py-3.5 pl-6 pr-4 text-xs font-medium text-slate-600 whitespace-nowrap">
                          {rec.examName}
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-[#000000]">{rec.subject}</td>
                        <td className="px-4 py-3.5 text-right font-mono text-xs font-medium text-[#000000] tabular-nums whitespace-nowrap">
                          {formatNumber(rec.obtainedMarks)} / {formatNumber(rec.totalMarks)}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-[#000000] tabular-nums whitespace-nowrap">
                          {pct.toFixed(1)}%
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex items-center rounded-md px-2 py-0.5 font-mono text-xs font-semibold ring-1 ring-inset ${getGradeBadgeClasses(
                              grade
                            )}`}
                          >
                            {grade}
                          </span>
                        </td>
                        <td className="py-3.5 pl-4 pr-6 text-right font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                          {formatIsoDateReadable(rec.updatedAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ============================================================================
   * TEACHER & SCHOOL ADMIN MARKS ENTRY SHEET
   * ========================================================================== */
  const parsedTotalMarks = Number(totalMarksInput);
  const totalMarksInvalid =
    !totalMarksInput.trim() ||
    Number.isNaN(parsedTotalMarks) ||
    parsedTotalMarks < 1 ||
    parsedTotalMarks > 500;

  // Validate every visible student row
  const rowEvaluations = filteredStudents.map((stu) => {
    const rawVal = scoreInputs[stu.id] ?? '';
    const trimmed = rawVal.trim();
    const existing = existingMarksMap.get(stu.id);

    if (trimmed === '') {
      return {
        student: stu,
        existing,
        rawVal,
        parsed: null as number | null,
        error: 'Required',
        percentage: null as number | null,
        grade: null as LetterGrade | null,
      };
    }

    const num = Number(trimmed);
    if (Number.isNaN(num) || num < 0) {
      return {
        student: stu,
        existing,
        rawVal,
        parsed: null,
        error: 'Must be ≥ 0',
        percentage: null,
        grade: null,
      };
    }
    if (!totalMarksInvalid && num > parsedTotalMarks) {
      return {
        student: stu,
        existing,
        rawVal,
        parsed: num,
        error: `Max ${parsedTotalMarks}`,
        percentage: null,
        grade: null,
      };
    }

    const pct =
      !totalMarksInvalid && parsedTotalMarks > 0
        ? Math.round((num / parsedTotalMarks) * 1000) / 10
        : null;
    const grade = pct !== null ? computeGradeFromPercentage(pct) : null;

    return {
      student: stu,
      existing,
      rawVal,
      parsed: num,
      error: null as string | null,
      percentage: pct,
      grade,
    };
  });

  const validRows = rowEvaluations.filter((r) => r.parsed !== null && r.error === null);
  const hasValidationErrors =
    totalMarksInvalid ||
    filteredStudents.length === 0 ||
    rowEvaluations.some((r) => r.error !== null);

  const classAveragePct =
    validRows.length > 0
      ? Math.round(
          (validRows.reduce((sum, r) => sum + (r.percentage ?? 0), 0) / validRows.length) * 10
        ) / 10
      : null;

  const highestScore =
    validRows.length > 0 ? Math.max(...validRows.map((r) => r.parsed ?? 0)) : null;

  const publishedCount = rowEvaluations.filter((r) => r.existing?.status === 'Published').length;
  const draftCount = rowEvaluations.filter((r) => r.existing?.status === 'Draft').length;
  const sheetStatusLabel =
    filteredStudents.length === 0
      ? 'Empty'
      : publishedCount === filteredStudents.length
      ? 'Published'
      : draftCount > 0 || publishedCount > 0
      ? publishedCount > 0
        ? 'Partially Published'
        : 'Draft Saved'
      : 'Not Saved';

  const handleScoreChange = (studentId: string, value: string) => {
    setScoreInputs((prev) => ({ ...prev, [studentId]: value }));
    setHasUnsavedChanges(true);
  };

  const buildValidEntries = () =>
    rowEvaluations.map((row) => ({
      studentId: row.student.id,
      studentName: row.student.name,
      admissionNo: row.student.admissionNo,
      className: row.student.className,
      section: row.student.section,
      obtainedMarks: row.parsed ?? 0,
    }));

  const handleSaveDraft = () => {
    if (hasValidationErrors) return;
    saveExamMarks(
      activeSchool.id,
      selectedExam,
      selectedSubject,
      parsedTotalMarks,
      buildValidEntries()
    );
    setHasUnsavedChanges(false);
  };

  const handlePublish = () => {
    if (hasValidationErrors) return;
    publishExamMarks(
      activeSchool.id,
      selectedExam,
      selectedSubject,
      parsedTotalMarks,
      buildValidEntries()
    );
    setHasUnsavedChanges(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold text-[#0023BC]">
              {activeRole === 'TEACHER' ? 'Faculty Gradebook' : 'Academic Examinations'}
            </p>
            <CampusLevelBadge isMain={isMainSchool(activeSchool)} />
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#000000]">
            Marks Uploading &amp; Results
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Enter and publish exam scores for{' '}
            <span className="font-semibold text-[#000000]">{activeSchool.name}</span>. Published
            marks immediately populate Student &amp; Parent report cards.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={hasValidationErrors}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-white px-3.5 text-xs font-semibold text-[#000000] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
          >
            <Save className="h-3.5 w-3.5 text-slate-500" />
            <span>{hasUnsavedChanges ? 'Save Draft *' : 'Save Draft'}</span>
          </button>
          <button
            type="button"
            data-tour-target="tour-academics-marks"
            onClick={handlePublish}
            disabled={hasValidationErrors}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#001B91] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Publish Marks</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Students in Sheet</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-[#000000] tabular-nums">
            {formatNumber(filteredStudents.length)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {selectedClass === 'All' ? 'All classes' : selectedClass}
            {selectedSection !== 'All' ? ` · ${selectedSection}` : ''}
          </p>
        </div>
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Class Average</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-[#0023BC] tabular-nums">
            {classAveragePct !== null ? `${classAveragePct.toFixed(1)}%` : '—'}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {classAveragePct !== null
              ? `Grade ${computeGradeFromPercentage(classAveragePct)}`
              : 'Enter valid marks'}
          </p>
        </div>
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Highest Score</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-emerald-700 tabular-nums">
            {highestScore !== null && !totalMarksInvalid
              ? `${formatNumber(highestScore)} / ${formatNumber(parsedTotalMarks)}`
              : '—'}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">{selectedSubject}</p>
        </div>
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Sheet Status</p>
          <div className="mt-2 flex items-center gap-1.5">
            {sheetStatusLabel === 'Published' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            ) : sheetStatusLabel === 'Draft Saved' ? (
              <BookCheck className="h-4 w-4 text-amber-600" />
            ) : (
              <Award className="h-4 w-4 text-slate-400" />
            )}
            <span className="font-display text-base font-bold text-[#000000]">
              {sheetStatusLabel}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">{selectedExam}</p>
        </div>
      </div>

      {/* Filters + Marks Entry Table */}
      <div className="rounded-xl border border-[#D4D8E8] bg-white overflow-hidden">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-100 p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label
                htmlFor="marks-exam"
                className="block text-[11px] font-semibold text-slate-500"
              >
                Exam
              </label>
              <select
                id="marks-exam"
                value={selectedExam}
                onChange={(e) => setSelectedExam(e.target.value as ExamName)}
                className="mt-1 h-9 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none"
              >
                {EXAM_NAMES.map((exam) => (
                  <option key={exam} value={exam}>
                    {exam}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="marks-class"
                className="block text-[11px] font-semibold text-slate-500"
              >
                Class
              </label>
              <select
                id="marks-class"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="mt-1 h-9 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none"
              >
                <ClassSelectOptions
                  includeAll
                  allValue="All"
                  allLabel={isTeacher ? 'All Assigned Classes' : 'All Classes'}
                  allowedClasses={isTeacher ? teacherAssignedClasses : undefined}
                />
              </select>
            </div>

            <div>
              <label
                htmlFor="marks-section"
                className="block text-[11px] font-semibold text-slate-500"
              >
                Section
              </label>
              <SectionSelectWithAdd
                id="marks-section"
                ariaLabel="Section"
                classNameValue={selectedClass === 'All' ? 'ALL' : selectedClass}
                value={selectedSection}
                onChange={setSelectedSection}
                includeAllOption={!(isTeacher && teacherAssignedSections.length === 1)}
                allOptionValue="All"
                allOptionLabel="All Sections"
                extraSections={
                  isTeacher && teacherAssignedSections.length > 0
                    ? undefined
                    : poolStudentSections
                }
                allowedSectionsOverride={
                  isTeacher && teacherAssignedSections.length > 0
                    ? teacherAssignedSections
                    : undefined
                }
                size="sm"
                className="mt-1"
              />
            </div>

            <div>
              <label
                htmlFor="marks-subject"
                className="block text-[11px] font-semibold text-slate-500"
              >
                Subject
              </label>
              <SubjectSelect
                id="marks-subject"
                value={selectedSubject}
                onChange={setSelectedSubject}
                className="mt-1"
              />
            </div>

            <div>
              <label
                htmlFor="marks-total"
                className="block text-[11px] font-semibold text-slate-500"
              >
                Total Marks
              </label>
              <input
                id="marks-total"
                type="number"
                min={1}
                max={500}
                value={totalMarksInput}
                onChange={(e) => {
                  setTotalMarksInput(e.target.value);
                  setHasUnsavedChanges(true);
                }}
                className={`mt-1 h-9 w-24 rounded-lg border bg-white px-3 font-mono text-xs font-semibold text-[#000000] tabular-nums focus:outline-none ${
                  totalMarksInvalid
                    ? 'border-rose-400 focus:border-rose-500'
                    : 'border-[#D4D8E8] focus:border-[#0023BC]'
                }`}
              />
            </div>

            <div className="min-w-[210px] flex-1 sm:max-w-[250px]">
              <label
                htmlFor="marks-search-student"
                className="block text-[11px] font-semibold text-slate-500"
              >
                Search Student
              </label>
              <div className="relative mt-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="marks-search-student"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Name or admission no..."
                  className="h-9 w-full rounded-lg border border-[#D4D8E8] bg-slate-50/70 pl-9 pr-8 text-xs text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear student search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/30"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {totalMarksInvalid && (
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600">
              <AlertCircle className="h-3.5 w-3.5" />
              <span>Total marks must be between 1 and 500.</span>
            </p>
          )}
        </div>

        {isTeacher && teacherAssignedClasses.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <AlertCircle className="h-5 w-5" />
            </div>
            <h2 className="mt-3 font-display text-sm font-semibold text-[#000000]">
              No classes assigned to your teacher profile yet
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Ask your School Principal / Admin to assign one or more classes in HR Directory before
              entering exam marks.
            </p>
          </div>
        ) : scopedStudents.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#0023BC]">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <h2 className="mt-3 font-display text-sm font-semibold text-[#000000]">
              {isTeacher
                ? 'No students enrolled in your assigned classes yet'
                : `No students enrolled in ${activeSchool.name} yet`}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {isTeacher
                ? `Assigned classes: ${teacherAssignedClasses.join(', ')}. Enrolled students will appear here automatically.`
                : 'Switch to a pre-seeded campus (Al-Huda, Korangi, Gulshan, or Crescent) to enter and publish exam marks.'}
            </p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
              <Search className="h-5 w-5" />
            </div>
            <h2 className="mt-3 font-display text-sm font-semibold text-[#000000]">
              No matching students found
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {searchQuery.trim()
                ? `No student matched "${searchQuery.trim()}" in ${
                    selectedClass === 'All' ? 'all classes' : selectedClass
                  }${selectedSection !== 'All' ? ` · ${selectedSection}` : ''}.`
                : 'No students match the selected class and section filters.'}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#000000] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#171717]"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Clear Search</span>
                </button>
              )}
              {(selectedClass !== 'All' || selectedSection !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedClass('All');
                    setSelectedSection('All');
                  }}
                  className="inline-flex h-8 items-center rounded-lg border border-[#D4D8E8] bg-white px-3.5 text-xs font-semibold text-[#000000] transition-colors hover:bg-slate-50"
                >
                  Show All Classes
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto overscroll-x-contain">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                  <th className="py-3 pl-5 pr-4">Admission No</th>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Class &amp; Section</th>
                  <th className="px-4 py-3">Obtained Marks</th>
                  <th className="px-4 py-3 text-right">Percentage</th>
                  <th className="px-4 py-3">Grade</th>
                  <th className="py-3 pl-4 pr-5 text-right">Record Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rowEvaluations.map((row) => {
                  const isOutOfBounds = row.error !== null && row.rawVal.trim() !== '';

                  return (
                    <tr key={row.student.id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 pl-5 pr-4 font-mono text-xs font-medium text-slate-600 tabular-nums whitespace-nowrap">
                        {row.student.admissionNo}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#000000]">{row.student.name}</p>
                        <p className="text-xs text-slate-500">Guardian: {row.student.parentName}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                        {row.student.className} · {row.student.section}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min={0}
                            max={totalMarksInvalid ? 500 : parsedTotalMarks}
                            step="1"
                            aria-label={`Obtained marks for ${row.student.name}`}
                            value={row.rawVal}
                            onChange={(e) => handleScoreChange(row.student.id, e.target.value)}
                            placeholder="0"
                            className={`h-8 w-24 rounded-md border bg-white px-2.5 font-mono text-xs font-semibold text-[#000000] tabular-nums focus:outline-none ${
                              isOutOfBounds
                                ? 'border-rose-400 bg-rose-50/40 text-rose-700 focus:border-rose-500'
                                : 'border-[#D4D8E8] focus:border-[#0023BC]'
                            }`}
                          />
                          <span className="font-mono text-xs text-slate-400 tabular-nums">
                            / {totalMarksInvalid ? '—' : parsedTotalMarks}
                          </span>
                          {isOutOfBounds && (
                            <span className="text-[11px] font-medium text-rose-600 whitespace-nowrap">
                              {row.error}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-[#000000] tabular-nums whitespace-nowrap">
                        {row.percentage !== null ? `${row.percentage.toFixed(1)}%` : '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        {row.grade ? (
                          <span
                            className={`inline-flex items-center rounded-md px-2 py-0.5 font-mono text-xs font-semibold ring-1 ring-inset ${getGradeBadgeClasses(
                              row.grade
                            )}`}
                          >
                            {row.grade}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-3.5 pl-4 pr-5 text-right whitespace-nowrap">
                        {row.existing ? (
                          <span
                            className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
                              row.existing.status === 'Published'
                                ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/80'
                                : 'bg-amber-50 text-amber-700 ring-amber-200/80'
                            }`}
                          >
                            {row.existing.status}
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                            Not Saved
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
