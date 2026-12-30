'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Eye,
  FileText,
  Pencil,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  ClassOption,
  DEFAULT_CLASS_OPTION,
  DEFAULT_SUBJECTS,
  LESSON_PLAN_STATUSES,
  LessonPlan,
  LessonPlanStatus,
  canManageLessonPlans,
  normalizeAssignedClasses,
  normalizeAssignedSections,
  normalizeClassLabel,
  normalizeSectionName,
} from '../../lib/types';
import { formatFileSize, validateAndReadPdfFile } from '../../lib/pdf-utils';
import { SubjectSelect } from '../ui/SubjectSelect';
import { ClassSelectOptions } from '../ui/ClassSelectOptions';
import { SectionSelectWithAdd } from '../ui/SectionSelectWithAdd';
import { PdfViewerDocument, PdfViewerModal } from './PdfViewerModal';

interface EditLessonPlanModalProps {
  open: boolean;
  plan: LessonPlan | null;
  onClose: () => void;
}

interface AttachedPdfState {
  fileName: string;
  fileSize?: number;
  dataUrl: string;
  isNewUpload?: boolean;
}

function formatEditedTimestamp(iso?: string): string | null {
  if (!iso) return null;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function EditLessonPlanModal({ open, plan, onClose }: EditLessonPlanModalProps) {
  const {
    currentStaffMember,
    activeSchool,
    activeRole,
    availableSubjects,
    getSectionsForClass,
    updateLessonPlan,
  } = useTenant();

  const isTeacher = activeRole === 'TEACHER';
  const isManager = canManageLessonPlans(activeRole);
  const teacherAssignedClasses = useMemo(
    () => (isTeacher ? normalizeAssignedClasses(currentStaffMember?.assignedClasses) : []),
    [isTeacher, currentStaffMember]
  );
  const teacherAssignedSections = useMemo(
    () => (isTeacher ? normalizeAssignedSections(currentStaffMember?.assignedSections) : []),
    [isTeacher, currentStaffMember]
  );

  const [className, setClassName] = useState<ClassOption>(DEFAULT_CLASS_OPTION);
  const [section, setSection] = useState<string>('Section A');
  const [subject, setSubject] = useState<string>(availableSubjects[0] ?? DEFAULT_SUBJECTS[0]);
  const [weekLabel, setWeekLabel] = useState<string>('');
  const [targetDate, setTargetDate] = useState<string>('');
  const [topic, setTopic] = useState<string>('');
  const [objectives, setObjectives] = useState<string>('');
  const [teachingMethod, setTeachingMethod] = useState<string>('');
  const [resources, setResources] = useState<string>('');
  const [status, setStatus] = useState<LessonPlanStatus>('Planned');
  const [attachedPdf, setAttachedPdf] = useState<AttachedPdfState | null>(null);
  const [removeAttachment, setRemoveAttachment] = useState<boolean>(false);
  const [pdfError, setPdfError] = useState<string>('');
  const [isDraggingPdf, setIsDraggingPdf] = useState<boolean>(false);
  const [isReadingPdf, setIsReadingPdf] = useState<boolean>(false);
  const [previewDoc, setPreviewDoc] = useState<PdfViewerDocument | null>(null);
  const [error, setError] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open || !plan) return;
    const normalizedPlanClass = normalizeClassLabel(plan.className);
    const nextClass =
      isTeacher &&
      teacherAssignedClasses.length > 0 &&
      !teacherAssignedClasses.includes(normalizedPlanClass)
        ? teacherAssignedClasses[0]
        : normalizedPlanClass;

    setError('');
    setPdfError('');
    setClassName(nextClass);
    setSection(normalizeSectionName(plan.section) || plan.section || 'Section A');
    setSubject(plan.subject || availableSubjects[0] || DEFAULT_SUBJECTS[0]);
    setWeekLabel(plan.weekLabel || '');
    setTargetDate(plan.targetDate || '');
    setTopic(plan.topic || '');
    setObjectives(plan.objectives || '');
    setTeachingMethod(plan.teachingMethod || '');
    setResources(plan.resources ?? '');
    setStatus(plan.status);
    setRemoveAttachment(false);
    setIsDraggingPdf(false);
    setIsReadingPdf(false);
    setPreviewDoc(null);

    if (plan.attachmentDataUrl && plan.attachmentFileName) {
      setAttachedPdf({
        fileName: plan.attachmentFileName,
        fileSize: plan.attachmentFileSize,
        dataUrl: plan.attachmentDataUrl,
        isNewUpload: false,
      });
    } else {
      setAttachedPdf(null);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [open, plan, isTeacher, teacherAssignedClasses, availableSubjects]);

  const sectionOptions = useMemo(() => {
    if (isTeacher && teacherAssignedSections.length > 0) {
      return teacherAssignedSections;
    }
    const baseSections = getSectionsForClass(className);
    if (
      plan?.section &&
      !baseSections.some(
        (sec) => sec.toLowerCase() === normalizeSectionName(plan.section).toLowerCase()
      )
    ) {
      return [...baseSections, normalizeSectionName(plan.section) || plan.section];
    }
    return baseSections;
  }, [isTeacher, teacherAssignedSections, getSectionsForClass, className, plan?.section]);

  useEffect(() => {
    if (!open) return;
    if (
      sectionOptions.length > 0 &&
      !sectionOptions.some(
        (sec) => sec.toLowerCase() === normalizeSectionName(section).toLowerCase()
      )
    ) {
      setSection(sectionOptions[0]);
    }
  }, [open, sectionOptions, section]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open || !plan) return null;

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
      isNewUpload: true,
    });
    setRemoveAttachment(false);
    setError('');
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    void processPdfFile(e.target.files?.[0]);
  };

  const handleDropPdf = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingPdf(false);
    void processPdfFile(e.dataTransfer.files?.[0]);
  };

  const handleRemovePdf = () => {
    setAttachedPdf(null);
    setRemoveAttachment(true);
    setPdfError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isTeacher && teacherAssignedClasses.length === 0) {
      setError('No classes are assigned to your profile yet. Ask your Principal / Admin to assign classes.');
      return;
    }
    if (isTeacher && !teacherAssignedClasses.includes(normalizeClassLabel(className))) {
      setError('You can only assign lesson plans to your assigned class(es).');
      return;
    }
    if (
      isTeacher &&
      teacherAssignedSections.length > 0 &&
      !teacherAssignedSections.some(
        (sec) => sec.toLowerCase() === normalizeSectionName(section).toLowerCase()
      )
    ) {
      setError('You can only assign lesson plans to your assigned section(s).');
      return;
    }
    if (weekLabel.trim().length < 2) {
      setError('Specify a week label (e.g., Week 15).');
      return;
    }
    if (!targetDate) {
      setError('Select a target delivery date.');
      return;
    }
    if (topic.trim().length < 3) {
      setError('Enter a lesson topic (at least 3 characters).');
      return;
    }
    if (objectives.trim().length < 8) {
      setError('Describe the learning objectives (at least 8 characters).');
      return;
    }
    if (teachingMethod.trim().length < 5) {
      setError('Enter the planned teaching method or classroom activity.');
      return;
    }

    const res = updateLessonPlan(plan.id, {
      className,
      section,
      subject,
      weekLabel: weekLabel.trim(),
      targetDate,
      topic: topic.trim(),
      objectives: objectives.trim(),
      teachingMethod: teachingMethod.trim(),
      resources: resources.trim() || undefined,
      status,
      removeAttachment,
      attachmentFileName: attachedPdf?.isNewUpload ? attachedPdf.fileName : undefined,
      attachmentFileSize: attachedPdf?.isNewUpload ? attachedPdf.fileSize : undefined,
      attachmentDataUrl: attachedPdf?.isNewUpload ? attachedPdf.dataUrl : undefined,
    });

    if (!res.ok) {
      setError(res.error ?? 'Unable to update lesson plan.');
      return;
    }

    onClose();
  };

  const formattedEditedAt = formatEditedTimestamp(plan.lastEditedAt || plan.updatedAt);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-lesson-plan-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-[#000000]/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#B8F00F] text-[#000000]">
              <Pencil className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="edit-lesson-plan-title"
                className="font-display text-base font-bold text-[#000000]"
              >
                Edit Lesson Plan
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {isManager ? 'Campus Governance Edit' : 'Faculty Update'} · Author:{' '}
                <span className="font-semibold text-[#000000]">{plan.teacherName}</span> ·{' '}
                {activeSchool.name}
              </p>
              {formattedEditedAt && (
                <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                  Last edited {formattedEditedAt}
                  {plan.lastEditedBy ? ` by ${plan.lastEditedBy}` : ''}
                </p>
              )}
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
          {/* Class Group & Section */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="edit-lp-class" className="block text-xs font-semibold text-[#000000]">
                Class <span className="text-rose-600">*</span>
              </label>
              <select
                id="edit-lp-class"
                value={isTeacher && teacherAssignedClasses.length === 0 ? '' : className}
                onChange={(e) => setClassName(normalizeClassLabel(e.target.value))}
                disabled={isTeacher && teacherAssignedClasses.length === 0}
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20 disabled:bg-slate-50 disabled:text-slate-400"
              >
                {isTeacher && teacherAssignedClasses.length === 0 ? (
                  <option value="">No assigned classes</option>
                ) : (
                  <ClassSelectOptions
                    allowedClasses={isTeacher ? teacherAssignedClasses : undefined}
                  />
                )}
              </select>
            </div>

            <div>
              <label htmlFor="edit-lp-section" className="block text-xs font-semibold text-[#000000]">
                Section <span className="text-rose-600">*</span>
              </label>
              <SectionSelectWithAdd
                id="edit-lp-section"
                ariaLabel="Section"
                classNameValue={className}
                value={section}
                onChange={setSection}
                extraSections={
                  isTeacher && teacherAssignedSections.length > 0 ? [] : [plan.section]
                }
                allowedSectionsOverride={
                  isTeacher && teacherAssignedSections.length > 0
                    ? teacherAssignedSections
                    : undefined
                }
                size="sm"
                className="mt-1"
                selectClassName="block h-9 w-full min-w-0 rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="edit-lp-subject" className="block text-xs font-semibold text-[#000000]">
                Subject
              </label>
              <SubjectSelect
                id="edit-lp-subject"
                value={subject}
                onChange={setSubject}
                extraSubjects={plan.subject ? [plan.subject] : []}
                className="mt-1"
                selectClassName="block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              />
            </div>

            <div>
              <label htmlFor="edit-lp-week" className="block text-xs font-semibold text-[#000000]">
                Week Label <span className="text-rose-600">*</span>
              </label>
              <input
                id="edit-lp-week"
                type="text"
                value={weekLabel}
                onChange={(e) => {
                  setWeekLabel(e.target.value);
                  setError('');
                }}
                placeholder="e.g., Week 15"
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-sm text-[#000000] focus:border-[#0023BC] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="edit-lp-date" className="block text-xs font-semibold text-[#000000]">
                Target Date <span className="text-rose-600">*</span>
              </label>
              <input
                id="edit-lp-date"
                type="date"
                value={targetDate}
                onChange={(e) => {
                  setTargetDate(e.target.value);
                  setError('');
                }}
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="edit-lp-topic" className="block text-xs font-semibold text-[#000000]">
                Lesson Topic <span className="text-rose-600">*</span>
              </label>
              <input
                id="edit-lp-topic"
                type="text"
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value);
                  setError('');
                }}
                placeholder="e.g., Solving Simultaneous Linear Equations Graphically"
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-sm text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              />
            </div>

            <div>
              <label htmlFor="edit-lp-status" className="block text-xs font-semibold text-[#000000]">
                Delivery Status
              </label>
              <select
                id="edit-lp-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as LessonPlanStatus)}
                className="mt-1 block h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-semibold text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
              >
                {LESSON_PLAN_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="edit-lp-objectives" className="block text-xs font-semibold text-[#000000]">
              Learning Objectives <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="edit-lp-objectives"
              rows={3}
              value={objectives}
              onChange={(e) => {
                setObjectives(e.target.value);
                setError('');
              }}
              placeholder="What will students be able to explain, solve, or demonstrate by the end of the week?"
              className="mt-1 block w-full rounded-lg border border-[#D4D8E8] px-3 py-2 text-sm text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
            />
          </div>

          <div>
            <label htmlFor="edit-lp-method" className="block text-xs font-semibold text-[#000000]">
              Teaching Method &amp; Activities <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="edit-lp-method"
              rows={2}
              value={teachingMethod}
              onChange={(e) => {
                setTeachingMethod(e.target.value);
                setError('');
              }}
              placeholder="e.g., Guided board walkthrough, paired graphing lab, and 10-min exit quiz"
              className="mt-1 block w-full rounded-lg border border-[#D4D8E8] px-3 py-2 text-sm text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
            />
          </div>

          <div>
            <label htmlFor="edit-lp-resources" className="block text-xs font-semibold text-[#000000]">
              Resources &amp; Homework Notes{' '}
              <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <textarea
              id="edit-lp-resources"
              rows={2}
              value={resources}
              onChange={(e) => {
                setResources(e.target.value);
                setError('');
              }}
              placeholder="Textbook chapters, lab apparatus, worksheets, or follow-up homework reminders..."
              className="mt-1 block w-full rounded-lg border border-[#D4D8E8] px-3 py-2 text-sm text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
            />
          </div>

          {/* Lesson Plan PDF Attachment */}
          <div className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-4">
            <span className="block text-xs font-semibold text-[#000000]">
              Lesson Plan PDF{' '}
              <span className="font-normal text-slate-500">(optional · .pdf up to 2 MB)</span>
            </span>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileInputChange}
              className="sr-only"
              aria-label="Upload replacement lesson plan PDF"
            />

            {attachedPdf ? (
              <div className="mt-2 flex flex-col gap-2.5 rounded-lg border border-[#0023BC]/30 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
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
                      PDF
                      {typeof attachedPdf.fileSize === 'number' && attachedPdf.fileSize > 0
                        ? ` · ${formatFileSize(attachedPdf.fileSize)}`
                        : ''}
                      {attachedPdf.isNewUpload ? ' · New upload' : ' · Current attachment'}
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
                        subtitle: `Lesson Plan PDF · ${subject} (${className})`,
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
                    aria-label="Remove attached lesson plan PDF"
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
                className={`mt-2 flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-dashed px-3.5 py-3 transition-colors ${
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
                      {isReadingPdf ? 'Reading PDF file...' : 'Click to upload PDF or drag & drop'}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {removeAttachment
                        ? 'Previous PDF removed · upload a replacement or save without PDF'
                        : 'Syllabus guides, slides, or handouts · .pdf up to 2 MB'}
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
              disabled={isReadingPdf}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-semibold text-white hover:bg-[#001B91] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>

      <PdfViewerModal document={previewDoc} onClose={() => setPreviewDoc(null)} />
    </div>
  );
}
