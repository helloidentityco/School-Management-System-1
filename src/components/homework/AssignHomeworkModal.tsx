import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Eye,
  FileText,
  Lock,
  NotebookPen,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  DEFAULT_CLASS_OPTION,
  DEFAULT_SUBJECTS,
  ROLE_META,
  formatIsoDateReadable,
  getTodayIsoDate,
  isAdminRole,
  normalizeClassLabel,
  normalizeSectionName,
} from '../../lib/types';
import {
  TEACHER_NO_CLASSES_MESSAGE,
  canAssignHomeworkToClass,
  resolveAssignableClassesForHomework,
  resolveAssignableSubjectsForHomework,
  resolveTeacherAssignedSections,
} from '../../lib/homework-access';
import { formatFileSize, validateAndReadPdfFile } from '../../lib/pdf-utils';
import { SubjectSelect } from '../ui/SubjectSelect';
import { ClassSelectOptions } from '../ui/ClassSelectOptions';
import { SectionSelectWithAdd } from '../ui/SectionSelectWithAdd';
import { PdfPreviewDocument, PdfPreviewModal } from './PdfPreviewModal';

interface AssignHomeworkModalProps {
  open: boolean;
  onClose: () => void;
}

interface AttachedPdfState {
  fileName: string;
  fileSize: number;
  dataUrl: string;
}

export function AssignHomeworkModal({ open, onClose }: AssignHomeworkModalProps) {
  const {
    currentUser,
    currentStaffMember,
    staffMembers,
    classSectionsBySchool,
    activeSchool,
    activeRole,
    activeStudents,
    availableSubjects,
    getSectionsForClass,
    createHomework,
    hasCampusPermission,
  } = useTenant();

  const isTeacher = activeRole === 'TEACHER';
  const campusClasses = useMemo(() => {
    const campusMap = classSectionsBySchool[activeSchool.id];
    return campusMap ? Object.keys(campusMap) : undefined;
  }, [classSectionsBySchool, activeSchool.id]);

  const allowedClasses = useMemo(
    () =>
      resolveAssignableClassesForHomework({
        role: activeRole,
        schoolId: activeSchool.id,
        staffMember: currentStaffMember,
        staffMembers,
        currentUser,
        campusClasses,
      }),
    [activeRole, activeSchool.id, currentStaffMember, staffMembers, currentUser, campusClasses]
  );

  const teacherAssignedSections = useMemo(
    () => resolveTeacherAssignedSections(activeRole, activeSchool.id, currentStaffMember),
    [activeRole, activeSchool.id, currentStaffMember]
  );

  const isTeacherWithoutClasses = isTeacher && allowedClasses.length === 0;

  const defaultClass = useMemo(() => {
    if (allowedClasses.length === 0) return '';
    if (isTeacher) {
      return allowedClasses[0];
    }
    const first = activeStudents[0]?.className;
    if (first) {
      const normalized = normalizeClassLabel(first);
      if (allowedClasses.includes(normalized)) return normalized;
    }
    return allowedClasses[0] ?? DEFAULT_CLASS_OPTION;
  }, [activeStudents, isTeacher, allowedClasses]);

  const todayIso = getTodayIsoDate();

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState(availableSubjects[0] ?? DEFAULT_SUBJECTS[0]);
  const [className, setClassName] = useState<string>(defaultClass);
  const [section, setSection] = useState<string>(
    () =>
      teacherAssignedSections[0] ?? getSectionsForClass(defaultClass)[0] ?? 'Section A'
  );
  const [dueDate, setDueDate] = useState(todayIso);
  const [dateWarning, setDateWarning] = useState('');
  const [instructions, setInstructions] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [attachedPdf, setAttachedPdf] = useState<AttachedPdfState | null>(null);
  const [pdfError, setPdfError] = useState('');
  const [isDraggingPdf, setIsDraggingPdf] = useState(false);
  const [isReadingPdf, setIsReadingPdf] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<PdfPreviewDocument | null>(null);
  const [error, setError] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const subjectScope = useMemo(
    () =>
      resolveAssignableSubjectsForHomework({
        role: activeRole,
        schoolId: activeSchool.id,
        className,
        staffMember: currentStaffMember,
        availableSubjects,
      }),
    [activeRole, activeSchool.id, className, currentStaffMember, availableSubjects]
  );

  const sectionOptions = useMemo(() => {
    if (isTeacher && teacherAssignedSections.length > 0) {
      return teacherAssignedSections;
    }
    return className ? getSectionsForClass(className) : [];
  }, [isTeacher, teacherAssignedSections, getSectionsForClass, className]);

  const wasOpenRef = useRef(false);

  useEffect(() => {
    const justOpened = open && !wasOpenRef.current;
    wasOpenRef.current = open;
    if (!justOpened) return;
    const currentToday = getTodayIsoDate();
    setError('');
    setDateWarning('');
    setPdfError('');
    setTitle('');
    setSubject(availableSubjects[0] ?? DEFAULT_SUBJECTS[0]);
    setClassName(defaultClass);
    const classSecs =
      isTeacher && teacherAssignedSections.length > 0
        ? teacherAssignedSections
        : getSectionsForClass(defaultClass);
    const matchingSec = activeStudents.find(
      (s) =>
        s.className === defaultClass &&
        classSecs.some(
          (sec) => sec.toLowerCase() === normalizeSectionName(s.section).toLowerCase()
        )
    )?.section;
    setSection(matchingSec ? normalizeSectionName(matchingSec) : classSecs[0] ?? 'Section A');
    setDueDate(currentToday);
    setInstructions('');
    setAttachmentName('');
    setAttachedPdf(null);
    setIsDraggingPdf(false);
    setIsReadingPdf(false);
    setPreviewDoc(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [
    open,
    defaultClass,
    activeStudents,
    availableSubjects,
    isTeacher,
    teacherAssignedSections,
    getSectionsForClass,
  ]);

  useEffect(() => {
    if (!open) return;
    if (isTeacher) {
      if (allowedClasses.length === 0) {
        if (className !== '') setClassName('');
        return;
      }
      if (allowedClasses.length === 1) {
        if (className !== allowedClasses[0]) setClassName(allowedClasses[0]);
        return;
      }
      const normalizedCurrent = className ? normalizeClassLabel(className) : '';
      if (!allowedClasses.includes(normalizedCurrent)) {
        setClassName(allowedClasses[0]);
      }
      return;
    }

    if (allowedClasses.length > 0) {
      const normalizedCurrent = className ? normalizeClassLabel(className) : '';
      if (!normalizedCurrent || !allowedClasses.includes(normalizedCurrent)) {
        setClassName(defaultClass);
      }
    }
  }, [open, isTeacher, allowedClasses, className, defaultClass]);

  useEffect(() => {
    if (!open) return;
    const validSubjects = subjectScope.subjects;
    if (
      validSubjects.length > 0 &&
      !validSubjects.some((s) => s.toLowerCase() === subject.trim().toLowerCase())
    ) {
      setSubject(validSubjects[0]);
    }
  }, [open, subjectScope.subjects, subject]);

  useEffect(() => {
    if (
      sectionOptions.length > 0 &&
      !sectionOptions.some(
        (sec) => sec.toLowerCase() === normalizeSectionName(section).toLowerCase()
      )
    ) {
      setSection(sectionOptions[0]);
    }
  }, [sectionOptions, section]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  const defaultAssigner =
    activeRole === 'TEACHER'
      ? currentStaffMember?.name ?? currentUser?.name ?? ROLE_META.TEACHER.personaName
      : activeSchool.adminName;

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const currentToday = getTodayIsoDate();
    const nextVal = e.target.value;
    if (nextVal !== currentToday) {
      setDueDate(currentToday);
      setDateWarning(
        `Date is locked to Today (${formatIsoDateReadable(currentToday)}). Past or other dates cannot be selected.`
      );
      return;
    }
    setDueDate(currentToday);
    setDateWarning('');
    setError('');
  };

  const processPdfFile = async (file: File | null | undefined) => {
    if (!file) return;
    setPdfError('');
    setIsReadingPdf(true);
    const result = await validateAndReadPdfFile(file);
    setIsReadingPdf(false);

    if (!result.ok) {
      setPdfError(result.error);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setAttachedPdf({
      fileName: result.fileName,
      fileSize: result.fileSize,
      dataUrl: result.dataUrl,
    });
    if (!attachmentName.trim()) {
      setAttachmentName(result.fileName);
    }
    setError('');
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    void processPdfFile(file);
  };

  const handleDropPdf = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingPdf(false);
    const file = e.dataTransfer.files?.[0];
    void processPdfFile(file);
  };

  const handleRemovePdf = () => {
    if (attachedPdf && attachmentName.trim() === attachedPdf.fileName) {
      setAttachmentName('');
    }
    setAttachedPdf(null);
    setPdfError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const currentToday = getTodayIsoDate();

    if (isTeacherWithoutClasses) {
      setError(TEACHER_NO_CLASSES_MESSAGE);
      return;
    }
    if (!canAssignHomeworkToClass(activeRole, className, allowedClasses)) {
      setError(
        isTeacher
          ? 'You can only assign homework to your assigned class(es).'
          : 'Selected class is not available in the active campus.'
      );
      return;
    }
    if (
      isTeacher &&
      teacherAssignedSections.length > 0 &&
      !teacherAssignedSections.some(
        (sec) => sec.toLowerCase() === normalizeSectionName(section).toLowerCase()
      )
    ) {
      setError('You can only assign homework to your assigned section(s).');
      return;
    }
    if (title.trim().length < 3) {
      setError('Enter a clear homework title (at least 3 characters).');
      return;
    }
    if (dueDate !== currentToday) {
      setDueDate(currentToday);
      setError(`Homework date must be today (${currentToday}). Past or future dates are not allowed.`);
      return;
    }
    if (instructions.trim().length < 8) {
      setError('Provide assignment instructions (at least 8 characters).');
      return;
    }

    const res = createHomework({
      schoolId: activeSchool.id,
      className: normalizeClassLabel(className),
      section,
      subject,
      title: title.trim(),
      instructions: instructions.trim(),
      dueDate: currentToday,
      attachmentName: attachmentName.trim() || attachedPdf?.fileName || undefined,
      attachmentFileName: attachedPdf?.fileName,
      attachmentFileSize: attachedPdf?.fileSize,
      attachmentDataUrl: attachedPdf?.dataUrl,
      assignedBy: defaultAssigner,
    });

    if (!res.ok) {
      setError(res.error ?? 'Unable to publish homework.');
      return;
    }

    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="assign-homework-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-[#000000]/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#0023BC]">
              <NotebookPen className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="assign-homework-title"
                className="font-display text-base font-bold text-[#000000]"
              >
                Assign Daily Homework
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Publish today&apos;s assignment to students in{' '}
                <span className="font-semibold text-[#000000]">{activeSchool.name}</span>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#000000]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 px-6 py-5">
          {isTeacherWithoutClasses && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs font-medium text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
              <span>{TEACHER_NO_CLASSES_MESSAGE}</span>
            </div>
          )}

          <div>
            <label htmlFor="hw-title" className="block text-xs font-semibold text-[#000000]">
              Assignment Title <span className="text-rose-600">*</span>
            </label>
            <input
              id="hw-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder="e.g., Chapter 6 Quadratic Equations Practice Set"
              className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-sm text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="hw-subject" className="block text-xs font-semibold text-[#000000]">
                Subject
              </label>
              <SubjectSelect
                id="hw-subject"
                value={subject}
                onChange={setSubject}
                size="md"
                disabled={isTeacherWithoutClasses}
                allowedSubjects={
                  subjectScope.isRestrictedToTeacherSubjects ? subjectScope.subjects : undefined
                }
                allowAdd={
                  isAdminRole(activeRole) ||
                  hasCampusPermission('academics') ||
                  !subjectScope.isRestrictedToTeacherSubjects
                }
                className="mt-1"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="hw-due" className="block text-xs font-semibold text-[#000000]">
                  Assignment Date <span className="text-rose-600">*</span>
                </label>
                <span className="inline-flex items-center gap-1 rounded bg-[#B8F00F] px-1.5 py-0.5 text-[10px] font-bold text-[#000000] whitespace-nowrap">
                  <Lock className="h-2.5 w-2.5 stroke-[2.5]" />
                  <span>Today Only</span>
                </span>
              </div>
              <input
                id="hw-due"
                type="date"
                value={dueDate}
                min={todayIso}
                max={todayIso}
                onChange={handleDateChange}
                className="mt-1 block h-9 w-full rounded-lg border border-[#0023BC]/40 bg-[#EEF2FF]/60 px-3 font-mono text-xs font-semibold text-[#000000] tabular-nums focus:border-[#0023BC] focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Locked to {formatIsoDateReadable(todayIso)} (today only)
              </p>
              {dateWarning && (
                <p className="mt-1 flex items-start gap-1 text-[11px] font-medium text-amber-700">
                  <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
                  <span>{dateWarning}</span>
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="hw-class" className="block text-xs font-semibold text-[#000000]">
                Class
              </label>
              <select
                id="hw-class"
                value={className}
                onChange={(e) => {
                  setClassName(e.target.value);
                  setError('');
                }}
                disabled={isTeacherWithoutClasses}
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-sm text-[#000000] focus:border-[#0023BC] focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 dark:disabled:border-slate-700 dark:disabled:bg-slate-800/60 dark:disabled:text-slate-500"
              >
                {isTeacherWithoutClasses ? (
                  <option value="">No assigned classes</option>
                ) : (
                  <ClassSelectOptions allowedClasses={allowedClasses} />
                )}
              </select>
              {isTeacher && allowedClasses.length > 0 && (
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Scoped to your assigned {allowedClasses.length === 1 ? 'class' : 'classes'} in{' '}
                  {activeSchool.name}.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="hw-section" className="block text-xs font-semibold text-[#000000]">
                Section
              </label>
              <SectionSelectWithAdd
                id="hw-section"
                ariaLabel="Section"
                classNameValue={className}
                value={section}
                onChange={setSection}
                disabled={isTeacherWithoutClasses}
                allowedSectionsOverride={
                  isTeacher && teacherAssignedSections.length > 0
                    ? teacherAssignedSections
                    : undefined
                }
                size="sm"
                className="mt-1"
                selectClassName="block h-9 w-full min-w-0 rounded-lg border border-[#D4D8E8] bg-white px-3 text-sm text-[#000000] focus:border-[#0023BC] focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 dark:disabled:border-slate-700 dark:disabled:bg-slate-800/60 dark:disabled:text-slate-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="hw-instructions" className="block text-xs font-semibold text-[#000000]">
              Instructions <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="hw-instructions"
              rows={3}
              value={instructions}
              onChange={(e) => {
                setInstructions(e.target.value);
                setError('');
              }}
              placeholder="List exercises, textbook page numbers, and submission guidelines..."
              className="mt-1 block w-full rounded-lg border border-[#D4D8E8] px-3 py-2 text-sm text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
            />
          </div>

          {/* Resource Label + Real PDF Worksheet Upload */}
          <div className="space-y-3 rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-4">
            <div>
              <label htmlFor="hw-attachment" className="block text-xs font-semibold text-[#000000]">
                Attachment / Resource Label{' '}
                <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <input
                id="hw-attachment"
                type="text"
                value={attachmentName}
                onChange={(e) => setAttachmentName(e.target.value)}
                placeholder="e.g., Grade8-Worksheet-Ch6.pdf or Reference Slides"
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-sm text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="block text-xs font-semibold text-[#000000]">
                  Upload PDF Worksheet{' '}
                  <span className="font-normal text-slate-500">(optional · .pdf up to 2 MB)</span>
                </span>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileInputChange}
                className="sr-only"
                aria-label="Upload PDF worksheet"
              />

              {attachedPdf ? (
                <div className="mt-1.5 flex flex-col gap-2.5 rounded-lg border border-[#0023BC]/30 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#EEF2FF] text-[#0023BC]">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p
                        className="truncate text-xs font-semibold text-[#000000]"
                        title={attachedPdf.fileName}
                      >
                        {attachedPdf.fileName}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                        PDF · {formatFileSize(attachedPdf.fileSize)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewDoc({
                          fileName: attachedPdf.fileName,
                          fileSize: attachedPdf.fileSize,
                          dataUrl: attachedPdf.dataUrl,
                          subtitle: `Teacher Worksheet · ${subject}`,
                        })
                      }
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-[#D4D8E8] bg-white px-2.5 text-[11px] font-semibold text-[#000000] transition-colors hover:bg-slate-50 whitespace-nowrap"
                    >
                      <Eye className="h-3.5 w-3.5 text-[#0023BC]" />
                      <span>Preview</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-[#D4D8E8] bg-white px-2.5 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Replace</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleRemovePdf}
                      aria-label="Remove attached PDF"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-rose-200 bg-rose-50 text-rose-600 transition-colors hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingPdf(true);
                  }}
                  onDragLeave={() => setIsDraggingPdf(false)}
                  onDrop={handleDropPdf}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`mt-1.5 flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-dashed px-3.5 py-3 transition-colors ${
                    isDraggingPdf
                      ? 'border-[#0023BC] bg-[#EEF2FF]'
                      : 'border-[#BFC7DC] bg-white hover:border-[#0023BC] hover:bg-[#EEF2FF]/40'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#EEF2FF] text-[#0023BC]">
                      <Upload className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#000000]">
                        {isReadingPdf ? 'Reading PDF file...' : 'Click to attach PDF or drag & drop'}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Accepts .pdf worksheets only · Max 2 MB
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex h-7 shrink-0 items-center rounded-md bg-[#B8F00F] px-2.5 text-[11px] font-bold text-[#000000] whitespace-nowrap">
                    Browse PDF
                  </span>
                </div>
              )}

              {pdfError && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{pdfError}</span>
                </p>
              )}
            </div>
          </div>

          {error && (
            <p className="flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 items-center rounded-lg border border-[#D4D8E8] bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isReadingPdf || isTeacherWithoutClasses}
              title={isTeacherWithoutClasses ? TEACHER_NO_CLASSES_MESSAGE : undefined}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white hover:bg-[#001B91] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <NotebookPen className="h-3.5 w-3.5" />
              <span>Publish Homework</span>
            </button>
          </div>
        </form>
      </div>

      <PdfPreviewModal document={previewDoc} onClose={() => setPreviewDoc(null)} />
    </div>
  );
}
