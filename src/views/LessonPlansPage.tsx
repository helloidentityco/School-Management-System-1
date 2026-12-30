'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  Eye,
  Layers,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  ShieldAlert,
  User,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import {
  LESSON_PLAN_STATUSES,
  LessonPlan,
  LessonPlanStatus,
  canCreateLessonPlans,
  canEditLessonPlan,
  canManageLessonPlans,
  formatIsoDateReadable,
  formatNumber,
  isMainSchool,
  isTeacherLessonPlanOwner,
  normalizeAssignedClasses,
  normalizeAssignedSections,
  normalizeClassLabel,
  normalizeSectionName,
} from '../lib/types';
import { formatFileSize } from '../lib/pdf-utils';
import { CampusLevelBadge } from '../components/ui/BrandMark';
import { SubjectSelect } from '../components/ui/SubjectSelect';
import { ClassSelectOptions } from '../components/ui/ClassSelectOptions';
import { SectionSelectWithAdd } from '../components/ui/SectionSelectWithAdd';
import { CreateLessonPlanModal } from '../components/lessons/CreateLessonPlanModal';
import { EditLessonPlanModal } from '../components/lessons/EditLessonPlanModal';
import { PdfViewerDocument, PdfViewerModal } from '../components/lessons/PdfViewerModal';

function getStatusBadgeClasses(status: LessonPlanStatus): string {
  if (status === 'Completed') return 'bg-emerald-50 text-emerald-700 ring-emerald-200/80';
  if (status === 'In Progress') return 'bg-[#EEF2FF] text-[#001B91] ring-[#C7D2FE]';
  return 'bg-slate-100 text-slate-700 ring-slate-200/80';
}

function formatLastEditedMeta(iso?: string): string | null {
  if (!iso) return null;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function LessonPlansPage() {
  const {
    activeSchool,
    activeRole,
    hasPermission,
    activeLessonPlans,
    currentUser,
    currentStaffMember,
    getSectionsForClass,
    updateLessonPlanStatus,
    reviewLessonPlan,
  } = useTenant();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<LessonPlan | null>(null);
  const [previewDoc, setPreviewDoc] = useState<PdfViewerDocument | null>(null);
  const [selectedClass, setSelectedClass] = useState<string>('All');
  const [selectedSection, setSelectedSection] = useState<string>('All');
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<'All' | LessonPlanStatus>('All');
  const [reviewFilter, setReviewFilter] = useState<'All' | 'Needs Review' | 'Reviewed'>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const isTeacher = activeRole === 'TEACHER';
  const isLessonPlanManager = canManageLessonPlans(activeRole);
  const isStaffAdminReadOnly = activeRole === 'STAFF_ADMIN';
  const canCreate = canCreateLessonPlans(activeRole);
  const canAccess = canCreate || isStaffAdminReadOnly || hasPermission('lesson_plans');

  const teacherAssignedClasses = useMemo(
    () => (isTeacher ? normalizeAssignedClasses(currentStaffMember?.assignedClasses) : []),
    [isTeacher, currentStaffMember]
  );
  const teacherAssignedSections = useMemo(
    () => (isTeacher ? normalizeAssignedSections(currentStaffMember?.assignedSections) : []),
    [isTeacher, currentStaffMember]
  );

  const scopedLessonPlans = useMemo(() => {
    if (!isTeacher) return activeLessonPlans;
    return activeLessonPlans.filter((plan) => {
      if (isTeacherLessonPlanOwner(plan, { currentUser, currentStaffMember })) {
        return true;
      }
      if (teacherAssignedClasses.length === 0) return false;
      if (!teacherAssignedClasses.includes(normalizeClassLabel(plan.className))) return false;
      if (teacherAssignedSections.length > 0) {
        const planSecLower = normalizeSectionName(plan.section).toLowerCase();
        return teacherAssignedSections.some((sec) => sec.toLowerCase() === planSecLower);
      }
      return true;
    });
  }, [
    activeLessonPlans,
    isTeacher,
    currentUser,
    currentStaffMember,
    teacherAssignedClasses,
    teacherAssignedSections,
  ]);

  useEffect(() => {
    setSelectedClass('All');
    setSelectedSection('All');
    setSelectedSubject('All');
    setSelectedStatus('All');
    setReviewFilter('All');
    setSearchQuery('');
    setEditingPlan(null);
  }, [activeSchool.id, activeRole]);

  const extraSectionsForFilter = useMemo(() => {
    if (isTeacher && teacherAssignedSections.length > 0) return [];
    return scopedLessonPlans
      .filter(
        (p) =>
          selectedClass === 'All' ||
          p.className === selectedClass ||
          normalizeClassLabel(p.className) === selectedClass
      )
      .map((p) => p.section);
  }, [scopedLessonPlans, selectedClass, isTeacher, teacherAssignedSections]);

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

  const lessonPlanSubjects = useMemo(
    () => Array.from(new Set(scopedLessonPlans.map((p) => p.subject))).sort(),
    [scopedLessonPlans]
  );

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
              Lesson Plans are restricted to Teachers &amp; School Admins
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Your current role does not have access to lesson plans.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/dashboard"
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

  const filteredPlans = scopedLessonPlans
    .filter((plan) => {
      const normalizedGroup = normalizeClassLabel(plan.className);
      const matchesClass =
        selectedClass === 'All' ||
        plan.className === selectedClass ||
        normalizedGroup === selectedClass;
      const matchesSection =
        selectedSection === 'All' ||
        normalizeSectionName(plan.section).toLowerCase() ===
          normalizeSectionName(selectedSection).toLowerCase();
      const matchesSubject = selectedSubject === 'All' || plan.subject === selectedSubject;
      const matchesStatus = selectedStatus === 'All' || plan.status === selectedStatus;
      const matchesReview =
        !isLessonPlanManager ||
        reviewFilter === 'All' ||
        (reviewFilter === 'Reviewed' && plan.adminReviewed) ||
        (reviewFilter === 'Needs Review' && !plan.adminReviewed);
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        plan.topic.toLowerCase().includes(q) ||
        plan.subject.toLowerCase().includes(q) ||
        plan.className.toLowerCase().includes(q) ||
        plan.section.toLowerCase().includes(q) ||
        plan.teacherName.toLowerCase().includes(q) ||
        plan.weekLabel.toLowerCase().includes(q);
      return (
        matchesClass &&
        matchesSection &&
        matchesSubject &&
        matchesStatus &&
        matchesReview &&
        matchesQuery
      );
    })
    .sort((a, b) => a.targetDate.localeCompare(b.targetDate));

  const plannedCount = scopedLessonPlans.filter((p) => p.status === 'Planned').length;
  const inProgressCount = scopedLessonPlans.filter((p) => p.status === 'In Progress').length;
  const completedCount = scopedLessonPlans.filter((p) => p.status === 'Completed').length;
  const reviewedCount = scopedLessonPlans.filter((p) => p.adminReviewed).length;

  const handleMarkReviewed = (planId: string) => {
    const note = noteDrafts[planId] ?? '';
    reviewLessonPlan(planId, note);
    setNoteDrafts((prev) => {
      const next = { ...prev };
      delete next[planId];
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold text-[#0023BC]">
              {isTeacher ? 'Faculty Curriculum Pacing' : 'Academic Quality & Planning'}
            </p>
            <CampusLevelBadge isMain={isMainSchool(activeSchool)} />
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#000000]">
            {isTeacher ? 'Teacher Lesson Plans' : 'Lesson Plans & Admin Review'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {isTeacher
              ? `Author and update your weekly lesson plans, attach PDF guides, track syllabus delivery, and review admin feedback in ${activeSchool.name}.`
              : isStaffAdminReadOnly
              ? `Read-only syllabus overview across ${activeSchool.name}. Creating, editing, and reviewing lesson plans is restricted to Teachers and Principals.`
              : `Create and update campus lesson plans, inspect faculty plans with PDF attachments across ${activeSchool.name}, and record principal review notes.`}
          </p>
        </div>

        {canCreate && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-4 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap self-start sm:self-auto"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>Create Lesson Plan</span>
          </button>
        )}
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Total Plans</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-[#000000] tabular-nums">
            {formatNumber(scopedLessonPlans.length)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">{plannedCount} planned</p>
        </div>
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">In Progress</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-[#0023BC] tabular-nums">
            {formatNumber(inProgressCount)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">Active classroom delivery</p>
        </div>
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Completed</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-emerald-700 tabular-nums">
            {formatNumber(completedCount)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">Syllabus units delivered</p>
        </div>
        <div className="rounded-xl border border-[#D4D8E8] bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Admin Reviewed</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-[#000000] tabular-nums">
            {formatNumber(reviewedCount)} / {formatNumber(scopedLessonPlans.length)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            {formatNumber(scopedLessonPlans.length - reviewedCount)} awaiting review
          </p>
        </div>
      </div>

      {/* Filters + Plans List */}
      <div className="rounded-xl border border-[#D4D8E8] bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search topic, teacher, week..."
                className="h-9 w-52 rounded-lg border border-[#D4D8E8] bg-white pl-8 pr-3 text-xs text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by class"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="h-9 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none"
            >
              <ClassSelectOptions
                includeAll
                allValue="All"
                allLabel={isTeacher ? 'All Assigned Classes' : 'All Classes'}
                allowedClasses={isTeacher ? teacherAssignedClasses : undefined}
              />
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
              extraSubjects={lessonPlanSubjects}
            />

            <select
              aria-label="Filter by status"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as 'All' | LessonPlanStatus)}
              className="h-9 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none"
            >
              <option value="All">All Statuses</option>
              {LESSON_PLAN_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            {isLessonPlanManager && (
              <div className="inline-flex items-center rounded-lg border border-[#D4D8E8] bg-slate-50 p-0.5">
                {(['All', 'Needs Review', 'Reviewed'] as const).map((opt) => {
                  const active = reviewFilter === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setReviewFilter(opt)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-white text-[#000000] shadow-xs'
                          : 'text-slate-600 hover:text-[#000000]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {formatNumber(filteredPlans.length)}{' '}
            {filteredPlans.length === 1 ? 'lesson plan' : 'lesson plans'}
          </span>
        </div>

        {filteredPlans.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#0023BC]">
              <BookOpen className="h-5 w-5" />
            </div>
            <h2 className="mt-3 font-display text-sm font-semibold text-[#000000]">
              No lesson plans match your filters
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Click &ldquo;Create Lesson Plan&rdquo; to outline an upcoming syllabus unit for{' '}
              {activeSchool.name}.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredPlans.map((plan) => {
              const canEditThisPlan = canEditLessonPlan(plan, {
                role: activeRole,
                activeSchoolId: activeSchool.id,
                currentUser,
                currentStaffMember,
              });
              const editedMeta = formatLastEditedMeta(plan.lastEditedAt || plan.updatedAt);

              return (
                <div key={plan.id} className="p-5 space-y-4">
                  {/* Top Metadata Row */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-md bg-[#EEF2FF] px-2 py-0.5 text-xs font-semibold text-[#0023BC]">
                          {plan.subject}
                        </span>
                        <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                          {plan.className} · {plan.section}
                        </span>
                        <span className="inline-flex items-center rounded-md border border-[#D4D8E8] bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600">
                          {plan.weekLabel}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${getStatusBadgeClasses(
                            plan.status
                          )}`}
                        >
                          {plan.status}
                        </span>
                      </div>

                      <h3 className="font-display text-base font-semibold text-[#000000]">
                        {plan.topic}
                      </h3>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <User className="h-3.5 w-3.5 text-slate-400" />
                          <span>{plan.teacherName}</span>
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          <span>Target {formatIsoDateReadable(plan.targetDate)}</span>
                        </span>
                        {editedMeta && (
                          <>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
                              <span>
                                Edited {editedMeta}
                                {plan.lastEditedBy ? ` by ${plan.lastEditedBy}` : ''}
                              </span>
                            </span>
                          </>
                        )}
                      </div>

                      {/* Attached PDF Action Bar */}
                      {(plan.attachmentDataUrl || plan.attachmentFileName) && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewDoc({
                                fileName: plan.attachmentFileName || 'lesson-plan.pdf',
                                fileSize: plan.attachmentFileSize,
                                dataUrl: plan.attachmentDataUrl,
                                subtitle: `Lesson Plan · ${plan.subject} (${plan.className} · ${plan.section})`,
                              })
                            }
                            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#0023BC]/30 bg-[#EEF2FF] px-3 text-xs font-semibold text-[#0023BC] transition-colors hover:bg-[#0023BC] hover:text-white whitespace-nowrap"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>
                              View PDF: {plan.attachmentFileName || 'Lesson Plan Attachment'}
                              {plan.attachmentFileSize
                                ? ` (${formatFileSize(plan.attachmentFileSize)})`
                                : ''}
                            </span>
                          </button>
                          {plan.attachmentDataUrl && plan.attachmentFileName && (
                            <a
                              href={plan.attachmentDataUrl}
                              download={plan.attachmentFileName}
                              className="inline-flex h-8 items-center gap-1 rounded-md border border-[#D4D8E8] bg-white px-2.5 text-xs font-semibold text-[#000000] transition-colors hover:bg-slate-50 whitespace-nowrap"
                            >
                              <Download className="h-3.5 w-3.5" />
                              <span>Download</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Right Action & Admin Review Status Area */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {canEditThisPlan && (
                        <button
                          type="button"
                          onClick={() => setEditingPlan(plan)}
                          aria-label={`Edit lesson plan: ${plan.topic}`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#0023BC]/30 bg-[#EEF2FF] px-3 text-xs font-semibold text-[#0023BC] transition-colors hover:bg-[#0023BC] hover:text-white whitespace-nowrap"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                      )}
                      {plan.adminReviewed ? (
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200/80 whitespace-nowrap">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Reviewed by Admin</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-200/80 whitespace-nowrap">
                          <Clock className="h-3.5 w-3.5" />
                          <span>Pending Review</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Objectives & Teaching Method */}
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="rounded-lg border border-slate-100 bg-[#F4F6FC] p-3.5">
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        <ClipboardList className="h-3.5 w-3.5 text-slate-400" />
                        <span>Learning Objectives</span>
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                        {plan.objectives}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-100 bg-[#F4F6FC] p-3.5">
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                        <span>Teaching Method &amp; Activities</span>
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                        {plan.teachingMethod}
                      </p>
                    </div>
                  </div>

                  {plan.resources && (
                    <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        <Layers className="h-3.5 w-3.5 text-slate-400" />
                        <span>Resources &amp; Homework Notes</span>
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                        {plan.resources}
                      </p>
                    </div>
                  )}

                  {/* Admin Feedback Note (visible when reviewed) */}
                  {plan.adminReviewed && plan.adminNote && (
                    <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200/80 bg-emerald-50/50 px-3.5 py-2.5 text-xs text-emerald-900">
                      <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <div>
                        <span className="font-semibold">Admin Review Note: </span>
                        <span>{plan.adminNote}</span>
                      </div>
                    </div>
                  )}

                  {/* Delivery Progress Controls (Teacher for own/assigned plans & Principal/Super Admin) */}
                  {canEditThisPlan && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                      <span className="text-xs font-medium text-slate-500">
                        Update delivery progress:
                      </span>
                      <div
                        role="group"
                        aria-label={`Update status for ${plan.topic}`}
                        className="inline-flex flex-wrap items-center gap-1.5"
                      >
                        {LESSON_PLAN_STATUSES.map((st) => {
                          const active = plan.status === st;
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => updateLessonPlanStatus(plan.id, st)}
                              aria-pressed={active}
                              className={`rounded-md border px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                                active
                                  ? st === 'Completed'
                                    ? 'border-emerald-600 bg-emerald-600 text-white'
                                    : st === 'In Progress'
                                    ? 'border-[#0023BC] bg-[#0023BC] text-white'
                                    : 'border-[#000000] bg-[#000000] text-white'
                                  : 'border-[#D4D8E8] bg-white text-slate-600 hover:bg-slate-50 hover:text-[#000000]'
                              }`}
                            >
                              {st}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {isLessonPlanManager && (
                    <div className="flex flex-col gap-2.5 border-t border-slate-100 pt-3 sm:flex-row sm:items-center">
                      <input
                        type="text"
                        value={noteDrafts[plan.id] ?? ''}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({ ...prev, [plan.id]: e.target.value }))
                        }
                        placeholder={
                          plan.adminReviewed
                            ? 'Add updated feedback note (optional)...'
                            : 'Optional principal feedback note before marking reviewed...'
                        }
                        className="h-9 flex-1 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleMarkReviewed(plan.id)}
                        className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
                          plan.adminReviewed
                            ? 'border border-[#D4D8E8] bg-white text-[#000000] hover:bg-slate-50'
                            : 'bg-[#000000] text-white hover:bg-[#171717]'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        <span>{plan.adminReviewed ? 'Update Review Note' : 'Mark Reviewed'}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <CreateLessonPlanModal open={modalOpen} onClose={() => setModalOpen(false)} />
      <EditLessonPlanModal
        open={Boolean(editingPlan)}
        plan={editingPlan}
        onClose={() => setEditingPlan(null)}
      />
      <PdfViewerModal document={previewDoc} onClose={() => setPreviewDoc(null)} />
    </div>
  );
}
