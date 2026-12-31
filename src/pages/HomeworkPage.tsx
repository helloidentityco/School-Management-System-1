import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Circle,
  Download,
  Eye,
  FileCheck2,
  FileText,
  NotebookPen,
  Paperclip,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import {
  HomeworkItem,
  StudentHomeworkSubmission,
  formatIsoDateReadable,
  formatNumber,
  getTodayIsoDate,
  isAdminRole,
  isMainSchool,
  normalizeSectionName,
} from '../lib/types';
import {
  TEACHER_NO_CLASSES_MESSAGE,
  isHomeworkInUserScope,
  resolveAssignableClassesForHomework,
  resolveTeacherAssignedSections,
} from '../lib/homework-access';
import { formatFileSize, validateAndReadPdfFile } from '../lib/pdf-utils';
import { CampusLevelBadge } from '../components/ui/BrandMark';
import { SubjectSelect } from '../components/ui/SubjectSelect';
import { ClassSelectOptions } from '../components/ui/ClassSelectOptions';
import { SectionSelectWithAdd } from '../components/ui/SectionSelectWithAdd';
import { AssignHomeworkModal } from '../components/homework/AssignHomeworkModal';
import { PdfPreviewDocument, PdfPreviewModal } from '../components/homework/PdfPreviewModal';

type DueBadgeState = 'Due Today' | 'Upcoming' | 'Due Soon' | 'Past Due';

function getDueBadgeState(dueDate: string): DueBadgeState {
  const today = new Date(`${getTodayIsoDate()}T00:00:00`).getTime();
  const due = new Date(`${dueDate}T00:00:00`).getTime();
  const diffDays = Math.round((due - today) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return 'Past Due';
  if (diffDays === 0) return 'Due Today';
  if (diffDays <= 2) return 'Due Soon';
  return 'Upcoming';
}

function getDueBadgeClasses(state: DueBadgeState): string {
  if (state === 'Past Due') return 'bg-rose-50 text-rose-700 ring-rose-200/80';
  if (state === 'Due Today') return 'bg-[#B8F00F] text-[#000000] font-bold ring-[#000000]/15';
  if (state === 'Due Soon') return 'bg-amber-50 text-amber-700 ring-amber-200/80';
  return 'bg-emerald-50 text-emerald-700 ring-emerald-200/80';
}

export function HomeworkPage() {
  const {
    schools,
    activeSchool,
    activeRole,
    hasPermission,
    hasCampusPermission,
    activeStudents,
    activeHomeworkItems,
    homeworkItems,
    studentSubmissions,
    activeStudentSubmissions,
    currentUser,
    currentStudent,
    currentStaffMember,
    staffMembers,
    classSectionsBySchool,
    getSectionsForClass,
    toggleHomeworkComplete,
    submitStudentHomeworkPdf,
    removeStudentHomeworkPdf,
  } = useTenant();

  const isTeacher = activeRole === 'TEACHER';
  const campusClasses = useMemo(() => {
    const campusMap = classSectionsBySchool[activeSchool.id];
    return campusMap ? Object.keys(campusMap) : undefined;
  }, [classSectionsBySchool, activeSchool.id]);

  const hasAcademicsAssociateAccess = hasCampusPermission('academics');
  const allowedClasses = useMemo(
    () =>
      resolveAssignableClassesForHomework({
        role: activeRole,
        schoolId: activeSchool.id,
        staffMember: currentStaffMember,
        staffMembers,
        currentUser,
        campusClasses,
        allowCampusAssociate: hasAcademicsAssociateAccess,
      }),
    [
      activeRole,
      activeSchool.id,
      currentStaffMember,
      staffMembers,
      currentUser,
      campusClasses,
      hasAcademicsAssociateAccess,
    ]
  );

  const teacherAssignedSections = useMemo(
    () => resolveTeacherAssignedSections(activeRole, activeSchool.id, currentStaffMember),
    [activeRole, activeSchool.id, currentStaffMember]
  );

  const isTeacherWithoutClasses = isTeacher && allowedClasses.length === 0;

  const scopedHomeworkItems = useMemo(
    () =>
      activeHomeworkItems.filter((hw) =>
        isHomeworkInUserScope(
          hw,
          activeRole,
          activeSchool.id,
          allowedClasses,
          teacherAssignedSections,
          hasAcademicsAssociateAccess
        )
      ),
    [
      activeHomeworkItems,
      activeRole,
      activeSchool.id,
      allowedClasses,
      teacherAssignedSections,
      hasAcademicsAssociateAccess,
    ]
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<PdfPreviewDocument | null>(null);
  const [uploadErrors, setUploadErrors] = useState<Record<string, string>>({});
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const studentFileInputsRef = useRef<Record<string, HTMLInputElement | null>>({});

  // Teacher / Admin filters
  const [selectedClass, setSelectedClass] = useState<string>('All');
  const [selectedSection, setSelectedSection] = useState<string>('All');
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Student filters
  const [parentSubject, setParentSubject] = useState<string>('All');
  const [parentStatusFilter, setParentStatusFilter] = useState<'All' | 'Pending' | 'Completed'>(
    'All'
  );

  const canAccess =
    isAdminRole(activeRole) ||
    hasPermission('homework') ||
    hasAcademicsAssociateAccess ||
    activeRole === 'TEACHER' ||
    activeRole === 'STUDENT_PARENT';

  useEffect(() => {
    setSelectedClass('All');
    setSelectedSection('All');
    setSelectedSubject('All');
    setSearchQuery('');
  }, [activeSchool.id]);

  useEffect(() => {
    if (isTeacher && selectedClass !== 'All' && !allowedClasses.includes(selectedClass)) {
      setSelectedClass('All');
    }
  }, [isTeacher, selectedClass, allowedClasses]);

  const extraSectionsForFilter = useMemo(() => {
    if (isTeacher && teacherAssignedSections.length > 0) {
      return [];
    }
    const pool =
      selectedClass === 'All'
        ? scopedHomeworkItems
        : scopedHomeworkItems.filter((h) => h.className === selectedClass);
    const fromStu =
      selectedClass === 'All'
        ? activeStudents
        : activeStudents.filter((s) => s.className === selectedClass);
    return [...pool.map((h) => h.section), ...fromStu.map((s) => s.section)];
  }, [scopedHomeworkItems, activeStudents, selectedClass, isTeacher, teacherAssignedSections]);

  useEffect(() => {
    if (selectedSection === 'All') return;
    const allowed =
      isTeacher && teacherAssignedSections.length > 0
        ? teacherAssignedSections
        : getSectionsForClass(selectedClass === 'All' ? 'ALL' : selectedClass);
    const combined = [...allowed, ...extraSectionsForFilter];
    if (
      !combined.some(
        (sec) =>
          normalizeSectionName(sec).toLowerCase() ===
          normalizeSectionName(selectedSection).toLowerCase()
      )
    ) {
      setSelectedSection('All');
    }
  }, [
    selectedClass,
    selectedSection,
    isTeacher,
    teacherAssignedSections,
    getSectionsForClass,
    extraSectionsForFilter,
  ]);

  const homeworkSubjects = useMemo(() => {
    return Array.from(new Set(scopedHomeworkItems.map((h) => h.subject))).sort();
  }, [scopedHomeworkItems]);

  const submissionsByHomework = useMemo(() => {
    const grouped: Record<string, StudentHomeworkSubmission[]> = {};
    for (const sub of Object.values(activeStudentSubmissions)) {
      if (!grouped[sub.homeworkId]) {
        grouped[sub.homeworkId] = [];
      }
      grouped[sub.homeworkId].push(sub);
    }
    for (const list of Object.values(grouped)) {
      list.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
    }
    return grouped;
  }, [activeStudentSubmissions]);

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
              Homework Tracker is scoped to Teachers, School Admins &amp; Students
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Your current role does not have access to this module.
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
   * INDIVIDUAL STUDENT HOMEWORK TRACKER (WITH PDF UPLOAD & WORKSHEET VIEWER)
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

    const studentHomeworkAll = homeworkItems
      .filter(
        (hw) =>
          hw.schoolId === currentStudent.schoolId &&
          hw.className === currentStudent.className &&
          normalizeSectionName(hw.section).toLowerCase() ===
            normalizeSectionName(currentStudent.section).toLowerCase()
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const parentSubjects = [
      'All',
      ...Array.from(new Set(studentHomeworkAll.map((h) => h.subject))).sort(),
    ];

    const completedTotal = studentHomeworkAll.filter((hw) =>
      hw.completedStudentIds.includes(currentStudent.id)
    ).length;
    const pendingTotal = studentHomeworkAll.length - completedTotal;
    const uploadedPdfCount = studentHomeworkAll.filter(
      (hw) => Boolean(studentSubmissions[`${hw.id}_${currentStudent.id}`])
    ).length;

    const visibleStudentHomework = studentHomeworkAll.filter((hw) => {
      const isDone = hw.completedStudentIds.includes(currentStudent.id);
      const matchesSubj = parentSubject === 'All' || hw.subject === parentSubject;
      const matchesStatus =
        parentStatusFilter === 'All' ||
        (parentStatusFilter === 'Completed' && isDone) ||
        (parentStatusFilter === 'Pending' && !isDone);
      return matchesSubj && matchesStatus;
    });

    const handleStudentPdfSelected = async (hw: HomeworkItem, file: File | null | undefined) => {
      if (!file) return;
      setUploadErrors((prev) => {
        const next = { ...prev };
        delete next[hw.id];
        return next;
      });
      setUploadingId(hw.id);
      const readRes = await validateAndReadPdfFile(file);
      setUploadingId(null);

      const inputEl = studentFileInputsRef.current[hw.id];
      if (inputEl) inputEl.value = '';

      if (!readRes.ok) {
        setUploadErrors((prev) => ({ ...prev, [hw.id]: readRes.error }));
        return;
      }

      const saveRes = submitStudentHomeworkPdf({
        homeworkId: hw.id,
        studentId: currentStudent.id,
        schoolId: currentStudent.schoolId,
        studentName: currentStudent.name,
        admissionNo: currentStudent.admissionNo,
        fileName: readRes.fileName,
        fileSize: readRes.fileSize,
        dataUrl: readRes.dataUrl,
      });

      if (!saveRes.ok) {
        setUploadErrors((prev) => ({
          ...prev,
          [hw.id]: saveRes.error ?? 'Failed to save PDF submission.',
        }));
      }
    };

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold text-[#0023BC]">
                Student Homework &amp; PDF Submissions
              </p>
              <CampusLevelBadge isMain={isMainSchool(studentCampus)} />
            </div>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#000000]">
              {currentStudent.name}
            </h1>
            <p className="mt-1 text-xs text-slate-600">
              {currentStudent.className} · {currentStudent.section} · {studentCampus.name}
            </p>
          </div>
        </div>

        {/* Student Homework KPIs */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Total Assigned</p>
            <p className="mt-2 font-display text-2xl font-bold text-[#000000] tabular-nums">
              {formatNumber(studentHomeworkAll.length)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {currentStudent.className} · {currentStudent.section}
            </p>
          </div>
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Pending Tasks</p>
            <p className="mt-2 font-display text-2xl font-bold text-amber-700 tabular-nums">
              {formatNumber(pendingTotal)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Awaiting completion</p>
          </div>
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Completed</p>
            <p className="mt-2 font-display text-2xl font-bold text-emerald-700 tabular-nums">
              {formatNumber(completedTotal)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Marked done by you</p>
          </div>
          <div className="rounded-xl border border-[#D4D8E8] bg-white p-5">
            <p className="text-xs font-medium text-slate-500">PDFs Uploaded</p>
            <p className="mt-2 font-display text-2xl font-bold text-[#0023BC] tabular-nums">
              {formatNumber(uploadedPdfCount)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Solved homework PDFs</p>
          </div>
        </div>

        {/* Filter Bar + Homework List */}
        <div className="rounded-xl border border-[#D4D8E8] bg-white overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
            <div className="inline-flex items-center gap-1 rounded-lg border border-[#D4D8E8] bg-slate-50 p-1">
              {(['All', 'Pending', 'Completed'] as const).map((statusOpt) => {
                const active = parentStatusFilter === statusOpt;
                return (
                  <button
                    key={statusOpt}
                    type="button"
                    onClick={() => setParentStatusFilter(statusOpt)}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-white text-[#000000] shadow-xs'
                        : 'text-slate-600 hover:text-[#000000]'
                    }`}
                  >
                    {statusOpt}
                  </button>
                );
              })}
            </div>

            <select
              aria-label="Filter homework by subject"
              value={parentSubject}
              onChange={(e) => setParentSubject(e.target.value)}
              className="h-9 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none"
            >
              {parentSubjects.map((subj) => (
                <option key={subj} value={subj}>
                  {subj === 'All' ? 'All Subjects' : subj}
                </option>
              ))}
            </select>
          </div>

          {visibleStudentHomework.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#0023BC]">
                <NotebookPen className="h-5 w-5" />
              </div>
              <h2 className="mt-3 font-display text-sm font-semibold text-[#000000]">
                No homework items match this filter
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Assignments published by teachers for {currentStudent.className} ·{' '}
                {currentStudent.section} will appear here immediately.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {visibleStudentHomework.map((item) => {
                const isCompleted = item.completedStudentIds.includes(currentStudent.id);
                const dueState = getDueBadgeState(item.dueDate);
                const submission = studentSubmissions[`${item.id}_${currentStudent.id}`];
                const cardUploadError = uploadErrors[item.id];
                const isUploading = uploadingId === item.id;

                return (
                  <div
                    key={item.id}
                    className={`p-5 space-y-4 ${isCompleted ? 'bg-slate-50/50' : 'bg-white'}`}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center rounded-md bg-[#EEF2FF] px-2 py-0.5 text-xs font-semibold text-[#0023BC]">
                            {item.subject}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
                              isCompleted
                                ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/80'
                                : getDueBadgeClasses(dueState)
                            }`}
                          >
                            {isCompleted ? 'Completed' : dueState}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-500 tabular-nums">
                            <CalendarClock className="h-3.5 w-3.5 text-slate-400" />
                            Date {formatIsoDateReadable(item.dueDate)}
                          </span>
                        </div>

                        <h3
                          className={`font-display text-base font-semibold ${
                            isCompleted ? 'text-slate-500 line-through' : 'text-[#000000]'
                          }`}
                        >
                          {item.title}
                        </h3>

                        <p className="text-sm leading-relaxed text-slate-600">{item.instructions}</p>

                        <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs text-slate-500">
                          <span>Assigned by {item.assignedBy}</span>

                          {item.attachmentDataUrl && item.attachmentFileName ? (
                            <div className="inline-flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewDoc({
                                    fileName: item.attachmentFileName!,
                                    fileSize: item.attachmentFileSize,
                                    dataUrl: item.attachmentDataUrl!,
                                    subtitle: `Teacher Worksheet · ${item.subject} (${item.assignedBy})`,
                                  })
                                }
                                className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#0023BC]/30 bg-[#EEF2FF] px-2.5 text-[11px] font-semibold text-[#0023BC] transition-colors hover:bg-[#DCE4FF] whitespace-nowrap"
                              >
                                <FileText className="h-3.5 w-3.5" />
                                <span>
                                  View Worksheet PDF
                                  {item.attachmentFileSize
                                    ? ` (${formatFileSize(item.attachmentFileSize)})`
                                    : ''}
                                </span>
                              </button>
                              <a
                                href={item.attachmentDataUrl}
                                download={item.attachmentFileName}
                                className="inline-flex h-7 items-center gap-1 rounded-md border border-[#D4D8E8] bg-white px-2 text-[11px] font-semibold text-[#000000] transition-colors hover:bg-slate-50 whitespace-nowrap"
                              >
                                <Download className="h-3 w-3" />
                                <span>Download</span>
                              </a>
                            </div>
                          ) : (
                            item.attachmentName && (
                              <span className="inline-flex items-center gap-1 rounded-md border border-[#D4D8E8] bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700">
                                <Paperclip className="h-3 w-3 text-slate-400" />
                                <span>{item.attachmentName}</span>
                              </span>
                            )
                          )}
                        </div>
                      </div>

                      {/* Right Actions: Completion Toggle + Upload Homework PDF */}
                      <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end shrink-0">
                        <input
                          ref={(el) => {
                            studentFileInputsRef.current[item.id] = el;
                          }}
                          type="file"
                          accept=".pdf,application/pdf"
                          className="sr-only"
                          aria-label={`Upload solved homework PDF for ${item.title}`}
                          onChange={(e) => {
                            void handleStudentPdfSelected(item, e.target.files?.[0]);
                          }}
                        />

                        {!submission && (
                          <button
                            type="button"
                            disabled={isUploading}
                            onClick={() => studentFileInputsRef.current[item.id]?.click()}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-3.5 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] disabled:opacity-60 whitespace-nowrap"
                          >
                            <Upload className="h-3.5 w-3.5 stroke-[2.5]" />
                            <span>{isUploading ? 'Uploading PDF...' : 'Upload Homework PDF'}</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => toggleHomeworkComplete(item.id, currentStudent.id)}
                          className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                            isCompleted
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'border-[#000000] bg-[#000000] text-white hover:bg-[#171717]'
                          }`}
                        >
                          {isCompleted ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Completed</span>
                            </>
                          ) : (
                            <>
                              <Circle className="h-3.5 w-3.5" />
                              <span>Mark as Completed</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {cardUploadError && (
                      <p className="flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{cardUploadError}</span>
                      </p>
                    )}

                    {/* Student Uploaded PDF Submission Bar */}
                    {submission && (
                      <div className="flex flex-col gap-3 rounded-xl border border-[#0023BC]/25 bg-[#F4F6FC] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0023BC] text-white">
                            <FileCheck2 className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[#000000]">
                              Your Submitted PDF:{' '}
                              <span className="font-mono text-[#0023BC]">{submission.fileName}</span>
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                              {formatFileSize(submission.fileSize)} · Uploaded{' '}
                              {formatIsoDateReadable(submission.submittedAt)}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewDoc({
                                fileName: submission.fileName,
                                fileSize: submission.fileSize,
                                dataUrl: submission.dataUrl,
                                subtitle: `Your Submission · ${item.title}`,
                              })
                            }
                            className="inline-flex h-8 items-center gap-1 rounded-md bg-[#0023BC] px-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#001B91] whitespace-nowrap"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>View PDF</span>
                          </button>
                          <a
                            href={submission.dataUrl}
                            download={submission.fileName}
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-[#D4D8E8] bg-white px-2.5 text-[11px] font-semibold text-[#000000] transition-colors hover:bg-slate-50 whitespace-nowrap"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>Download</span>
                          </a>
                          <button
                            type="button"
                            disabled={isUploading}
                            onClick={() => studentFileInputsRef.current[item.id]?.click()}
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-[#D4D8E8] bg-white px-2.5 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
                          >
                            <RefreshCw className="h-3 w-3" />
                            <span>Replace</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeStudentHomeworkPdf(item.id, currentStudent.id)}
                            aria-label={`Remove uploaded PDF for ${item.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-rose-200 bg-rose-50 text-rose-600 transition-colors hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <PdfPreviewModal document={previewDoc} onClose={() => setPreviewDoc(null)} />
      </div>
    );
  }

  /* ============================================================================
   * TEACHER & SCHOOL ADMIN HOMEWORK MANAGEMENT VIEW
   * ========================================================================== */
  const filteredHomework = scopedHomeworkItems
    .filter((hw) => {
      const matchesClass = selectedClass === 'All' || hw.className === selectedClass;
      const matchesSec =
        selectedSection === 'All' ||
        normalizeSectionName(hw.section).toLowerCase() ===
          normalizeSectionName(selectedSection).toLowerCase();
      const matchesSubj = selectedSubject === 'All' || hw.subject === selectedSubject;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        hw.title.toLowerCase().includes(q) ||
        hw.subject.toLowerCase().includes(q) ||
        hw.instructions.toLowerCase().includes(q) ||
        hw.assignedBy.toLowerCase().includes(q);
      return matchesClass && matchesSec && matchesSubj && matchesSearch;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const todayCount = scopedHomeworkItems.filter(
    (h) => getDueBadgeState(h.dueDate) === 'Due Today'
  ).length;
  const upcomingCount = scopedHomeworkItems.filter(
    (h) =>
      getDueBadgeState(h.dueDate) === 'Upcoming' || getDueBadgeState(h.dueDate) === 'Due Soon'
  ).length;
  const scopedHomeworkIds = new Set(scopedHomeworkItems.map((h) => h.id));
  const totalPdfSubmissions = Object.values(activeStudentSubmissions).filter((sub) =>
    scopedHomeworkIds.has(sub.homeworkId)
  ).length;
  const totalCompletions = scopedHomeworkItems.reduce(
    (sum, h) => sum + h.completedStudentIds.length,
    0
  );

  const getSectionStudentCount = (hw: HomeworkItem): number =>
    activeStudents.filter(
      (s) =>
        s.className === hw.className &&
        normalizeSectionName(s.section).toLowerCase() ===
          normalizeSectionName(hw.section).toLowerCase()
    ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold text-[#0023BC]">
              {activeRole === 'TEACHER' ? 'Faculty Assignments' : 'Academic Oversight'}
            </p>
            <CampusLevelBadge isMain={isMainSchool(activeSchool)} />
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#000000]">
            Homework Uploading &amp; Tracking
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Publish daily homework with PDF worksheets and review student PDF submissions across{' '}
            <span className="font-semibold text-[#000000]">{activeSchool.name}</span>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-4 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
          <span>Assign Homework</span>
        </button>
      </div>

      {isTeacherWithoutClasses && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
          <span>{TEACHER_NO_CLASSES_MESSAGE}</span>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Total Assignments</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-[#000000] tabular-nums">
            {formatNumber(scopedHomeworkItems.length)}
          </p>
        </div>
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Published Today / Active</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-[#0023BC] tabular-nums">
            {formatNumber(todayCount + upcomingCount)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            {formatNumber(todayCount)} assigned today
          </p>
        </div>
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Student PDF Submissions</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-[#000000] tabular-nums">
            {formatNumber(totalPdfSubmissions)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">Uploaded solved PDFs</p>
        </div>
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Logged Completions</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-emerald-700 tabular-nums">
            {formatNumber(totalCompletions)}
          </p>
        </div>
      </div>

      {/* Filter Toolbar + List */}
      <div className="rounded-xl border border-[#D4D8E8] bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title or subject..."
                className="h-9 w-52 rounded-lg border border-[#D4D8E8] bg-white pl-8 pr-3 text-xs text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by class"
              value={selectedClass}
              disabled={isTeacherWithoutClasses}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="h-9 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 dark:disabled:border-slate-700 dark:disabled:bg-slate-800/60 dark:disabled:text-slate-500"
            >
              {isTeacherWithoutClasses ? (
                <option value="All">No assigned classes</option>
              ) : (
                <ClassSelectOptions
                  includeAll
                  allValue="All"
                  allLabel={isTeacher ? 'All Assigned Classes' : 'All Classes'}
                  allowedClasses={allowedClasses}
                />
              )}
            </select>

            <SectionSelectWithAdd
              ariaLabel="Filter by section"
              classNameValue={selectedClass === 'All' ? 'ALL' : selectedClass}
              value={selectedSection}
              onChange={setSelectedSection}
              includeAllOption
              allOptionValue="All"
              allOptionLabel="All Sections"
              extraSections={extraSectionsForFilter}
              allowedSectionsOverride={
                isTeacher && teacherAssignedSections.length > 0
                  ? teacherAssignedSections
                  : undefined
              }
              size="sm"
            />

            <SubjectSelect
              ariaLabel="Filter by subject"
              value={selectedSubject}
              onChange={setSelectedSubject}
              includeAllOption
              extraSubjects={homeworkSubjects}
            />
          </div>

          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {formatNumber(filteredHomework.length)}{' '}
            {filteredHomework.length === 1 ? 'assignment' : 'assignments'}
          </span>
        </div>

        {filteredHomework.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#0023BC]">
              <NotebookPen className="h-5 w-5" />
            </div>
            <h2 className="mt-3 font-display text-sm font-semibold text-[#000000]">
              {isTeacherWithoutClasses
                ? 'No assigned classes yet'
                : 'No homework found for these filters'}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {isTeacherWithoutClasses
                ? TEACHER_NO_CLASSES_MESSAGE
                : `Click "Assign Homework" to publish today's assignment for ${activeSchool.name}.`}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredHomework.map((hw) => {
              const dueState = getDueBadgeState(hw.dueDate);
              const sectionCount = getSectionStudentCount(hw);
              const doneCount = hw.completedStudentIds.length;
              const hwSubmissions = submissionsByHomework[hw.id] ?? [];

              return (
                <div key={hw.id} className="p-5 space-y-4 hover:bg-slate-50/40">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-md bg-[#EEF2FF] px-2 py-0.5 text-xs font-semibold text-[#0023BC]">
                          {hw.subject}
                        </span>
                        <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                          {hw.className} · {hw.section}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${getDueBadgeClasses(
                            dueState
                          )}`}
                        >
                          {dueState}
                        </span>
                      </div>

                      <h3 className="font-display text-base font-semibold text-[#000000]">
                        {hw.title}
                      </h3>

                      <p className="text-sm leading-relaxed text-slate-600">{hw.instructions}</p>

                      <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs text-slate-500">
                        <span>Assigned by {hw.assignedBy}</span>
                        <span>·</span>
                        <span className="font-mono tabular-nums">
                          Posted {formatIsoDateReadable(hw.createdAt)}
                        </span>

                        {hw.attachmentDataUrl && hw.attachmentFileName ? (
                          <div className="inline-flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewDoc({
                                  fileName: hw.attachmentFileName!,
                                  fileSize: hw.attachmentFileSize,
                                  dataUrl: hw.attachmentDataUrl!,
                                  subtitle: `Teacher Worksheet · ${hw.subject} (${hw.className} ${hw.section})`,
                                })
                              }
                              className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#0023BC]/30 bg-[#EEF2FF] px-2.5 text-[11px] font-semibold text-[#0023BC] transition-colors hover:bg-[#DCE4FF] whitespace-nowrap"
                            >
                              <FileText className="h-3.5 w-3.5" />
                              <span>
                                View / Download Worksheet PDF
                                {hw.attachmentFileSize
                                  ? ` (${formatFileSize(hw.attachmentFileSize)})`
                                  : ''}
                              </span>
                            </button>
                            <a
                              href={hw.attachmentDataUrl}
                              download={hw.attachmentFileName}
                              aria-label={`Download ${hw.attachmentFileName}`}
                              className="inline-flex h-7 items-center gap-1 rounded-md border border-[#D4D8E8] bg-white px-2 text-[11px] font-semibold text-[#000000] transition-colors hover:bg-slate-50 whitespace-nowrap"
                            >
                              <Download className="h-3 w-3" />
                              <span>Download</span>
                            </a>
                          </div>
                        ) : (
                          hw.attachmentName && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-[#D4D8E8] bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700">
                              <Paperclip className="h-3 w-3 text-slate-400" />
                              <span>{hw.attachmentName}</span>
                            </span>
                          )
                        )}
                      </div>
                    </div>

                    <div className="flex flex-row flex-wrap items-center gap-4 lg:flex-col lg:items-end lg:gap-2 shrink-0">
                      <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] px-3 py-1.5 font-mono text-xs font-semibold text-[#000000] tabular-nums">
                        <CalendarClock className="h-3.5 w-3.5 text-slate-400" />
                        <span>Date {formatIsoDateReadable(hw.dueDate)}</span>
                      </div>
                      <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 tabular-nums">
                        <Users className="h-3.5 w-3.5 text-emerald-600" />
                        <span>
                          {formatNumber(doneCount)}
                          {sectionCount > 0 ? ` / ${formatNumber(sectionCount)}` : ''} completed
                        </span>
                      </div>
                      {hwSubmissions.length > 0 && (
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0023BC] tabular-nums">
                          <FileCheck2 className="h-3.5 w-3.5" />
                          <span>
                            {formatNumber(hwSubmissions.length)}{' '}
                            {hwSubmissions.length === 1 ? 'PDF submission' : 'PDF submissions'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Student Uploaded PDF Submissions (Visible to Teacher & School/Branch Admin) */}
                  {hwSubmissions.length > 0 && (
                    <div className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-[#000000]">
                          Student PDF Submissions ({formatNumber(hwSubmissions.length)})
                        </p>
                        <span className="text-[11px] text-slate-500">
                          Click View PDF or Download to inspect
                        </span>
                      </div>

                      <div className="mt-2.5 divide-y divide-[#D4D8E8]/70 overflow-hidden rounded-lg border border-[#D4D8E8] bg-white">
                        {hwSubmissions.map((sub) => (
                          <div
                            key={sub.key}
                            className="flex flex-col gap-2.5 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-semibold text-[#000000]">
                                  {sub.studentName}
                                </span>
                                <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                                  {sub.admissionNo}
                                </span>
                                <span className="text-slate-300">·</span>
                                <span className="truncate font-mono text-[11px] font-medium text-[#0023BC]">
                                  {sub.fileName}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                                {formatFileSize(sub.fileSize)} · Submitted{' '}
                                {formatIsoDateReadable(sub.submittedAt)}
                              </p>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewDoc({
                                    fileName: sub.fileName,
                                    fileSize: sub.fileSize,
                                    dataUrl: sub.dataUrl,
                                    subtitle: `Student Submission · ${sub.studentName} (${sub.admissionNo})`,
                                  })
                                }
                                className="inline-flex h-8 items-center gap-1 rounded-md bg-[#0023BC] px-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#001B91] whitespace-nowrap"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                <span>View PDF</span>
                              </button>
                              <a
                                href={sub.dataUrl}
                                download={sub.fileName}
                                className="inline-flex h-8 items-center gap-1 rounded-md border border-[#D4D8E8] bg-white px-2.5 text-[11px] font-semibold text-[#000000] transition-colors hover:bg-slate-50 whitespace-nowrap"
                              >
                                <Download className="h-3.5 w-3.5" />
                                <span>Download</span>
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <AssignHomeworkModal open={modalOpen} onClose={() => setModalOpen(false)} />
      <PdfPreviewModal document={previewDoc} onClose={() => setPreviewDoc(null)} />
    </div>
  );
}
