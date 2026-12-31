import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  Building2,
  Bus,
  Calendar,
  Camera,
  CheckCircle2,
  CreditCard,
  Dices,
  Eye,
  EyeOff,
  GraduationCap,
  Hash,
  IdCard,
  KeyRound,
  Lock,
  Mail,
  Phone,
  RefreshCw,
  Trash2,
  Upload,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  ALL_CLASS_OPTIONS,
  DEFAULT_CLASS_OPTION,
  DEFAULT_CLASS_SECTIONS,
  DEFAULT_DEMO_PASSWORD,
  StudentGender,
  StudentRecord,
  canViewFinancials,
  formatDriverSelectOption,
  formatNumber,
  formatPKR,
  generateRandomStudentPassword,
  generateUniqueStudentRollNumber,
  getPlanStudentCap,
  getStudentContactPhone,
  getStudentFatherName,
  getTodayIsoDate,
  normalizeClassLabel,
  normalizeSectionName,
  suggestStudentLoginId,
} from '../../lib/types';
import { formatPhotoSize, processPassportPhotoFile } from '../../lib/photo-utils';
import { ClassSelectOptions } from '../ui/ClassSelectOptions';
import { SectionSelectWithAdd } from '../ui/SectionSelectWithAdd';
import { StudentIdCardModal } from './StudentIdCardModal';

interface AddStudentModalProps {
  open: boolean;
  onClose: () => void;
  defaultClassName?: string;
  defaultSection?: string;
  onCreated?: (student: StudentRecord) => void;
}

function getInitials(name: string): string {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function AddStudentModal({
  open,
  onClose,
  defaultClassName,
  defaultSection,
  onCreated,
}: AddStudentModalProps) {
  const {
    activeRole,
    activeSchool,
    activeDrivers,
    plans,
    students,
    linkedChildren,
    authAccounts,
    getSectionsForClass,
    addStudent,
    openBillingModal,
    hasCampusPermission,
  } = useTenant();

  const showFinancials = canViewFinancials(activeRole) || hasCampusPermission('fees');
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState('');
  const [admissionNo, setAdmissionNo] = useState('');
  const [className, setClassName] = useState<string>(
    defaultClassName ? normalizeClassLabel(defaultClassName) : DEFAULT_CLASS_OPTION
  );
  const [section, setSection] = useState(defaultSection || DEFAULT_CLASS_SECTIONS[0]);
  const [fatherName, setFatherName] = useState('');
  const [motherName, setMotherName] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');
  const [loginId, setLoginId] = useState('');
  const [loginIdTouched, setLoginIdTouched] = useState(false);
  const [password, setPassword] = useState(DEFAULT_DEMO_PASSWORD);
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<StudentGender | ''>('');
  const [assignedDriverId, setAssignedDriverId] = useState('');
  const [monthlyFee, setMonthlyFee] = useState('');
  const [admissionDate, setAdmissionDate] = useState(getTodayIsoDate());
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [photoSizeBytes, setPhotoSizeBytes] = useState<number>(0);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [capReachedError, setCapReachedError] = useState(false);

  // Post-enrollment confirmation + quick ID card action
  const [enrolledStudent, setEnrolledStudent] = useState<StudentRecord | null>(null);
  const [showIdCard, setShowIdCard] = useState(false);

  const campusStudents = useMemo(
    () => students.filter((s) => s.schoolId === activeSchool.id),
    [students, activeSchool.id]
  );

  const sortedCampusDrivers = useMemo(
    () =>
      [...activeDrivers].sort((a, b) => {
        if (a.status !== b.status) return a.status === 'ACTIVE' ? -1 : 1;
        return a.driverName.localeCompare(b.driverName);
      }),
    [activeDrivers]
  );

  const allTakenLoginIds = useMemo(
    () => [
      ...authAccounts.map((a) => a.email.toLowerCase()),
      ...students.map((s) => s.loginId.toLowerCase()),
    ],
    [authAccounts, students]
  );

  const planCap = useMemo(() => getPlanStudentCap(activeSchool, plans), [activeSchool, plans]);
  const currentEnrolledCount = Math.max(activeSchool.stats.studentsCount, campusStudents.length);
  const isAtCapacity = planCap.limit !== null && currentEnrolledCount >= planCap.limit;

  const isDuplicateLoginId = useMemo(() => {
    const trimmed = loginId.trim().toLowerCase();
    if (!trimmed) return false;
    return allTakenLoginIds.includes(trimmed);
  }, [loginId, allTakenLoginIds]);

  const resetFormFields = () => {
    const nextAdm = generateUniqueStudentRollNumber(students, linkedChildren, activeSchool.id);
    const initialClass =
      defaultClassName && (ALL_CLASS_OPTIONS as readonly string[]).includes(defaultClassName)
        ? defaultClassName
        : defaultClassName
        ? normalizeClassLabel(defaultClassName)
        : DEFAULT_CLASS_OPTION;
    const classSections = getSectionsForClass(initialClass);
    const cleanedDefaultSec = defaultSection ? normalizeSectionName(defaultSection) : '';
    const initialSection =
      cleanedDefaultSec &&
      classSections.some((sec) => sec.toLowerCase() === cleanedDefaultSec.toLowerCase())
        ? classSections.find((sec) => sec.toLowerCase() === cleanedDefaultSec.toLowerCase())!
        : classSections[0] ?? DEFAULT_CLASS_SECTIONS[0];

    setName('');
    setAdmissionNo(nextAdm);
    setClassName(initialClass);
    setSection(initialSection);
    setFatherName('');
    setMotherName('');
    setGuardianName('');
    setGuardianEmail('');
    setLoginId(suggestStudentLoginId('', nextAdm, activeSchool, allTakenLoginIds));
    setLoginIdTouched(false);
    setPassword(DEFAULT_DEMO_PASSWORD);
    setShowPassword(false);
    setPhone('');
    setGender('');
    setAssignedDriverId('');
    setMonthlyFee('');
    setAdmissionDate(getTodayIsoDate());
    setPhotoUrl(undefined);
    setPhotoSizeBytes(0);
    setPhotoError(null);
    setPhotoLoading(false);
    setError(null);
    setCapReachedError(false);
    setEnrolledStudent(null);
    setShowIdCard(false);
    if (photoInputRef.current) {
      photoInputRef.current.value = '';
    }
  };

  // Reset form cleanly whenever modal opens (do not wipe confirmation state while open)
  useEffect(() => {
    if (!open) {
      setEnrolledStudent(null);
      setShowIdCard(false);
      return;
    }
    const nextAdm = generateUniqueStudentRollNumber(students, linkedChildren, activeSchool.id);
    const initialClass =
      defaultClassName && (ALL_CLASS_OPTIONS as readonly string[]).includes(defaultClassName)
        ? defaultClassName
        : defaultClassName
        ? normalizeClassLabel(defaultClassName)
        : DEFAULT_CLASS_OPTION;
    const classSections = getSectionsForClass(initialClass);
    const cleanedDefaultSec = defaultSection ? normalizeSectionName(defaultSection) : '';
    const initialSection =
      cleanedDefaultSec &&
      classSections.some((sec) => sec.toLowerCase() === cleanedDefaultSec.toLowerCase())
        ? classSections.find((sec) => sec.toLowerCase() === cleanedDefaultSec.toLowerCase())!
        : classSections[0] ?? DEFAULT_CLASS_SECTIONS[0];

    setName('');
    setAdmissionNo(nextAdm);
    setClassName(initialClass);
    setSection(initialSection);
    setFatherName('');
    setMotherName('');
    setGuardianName('');
    setGuardianEmail('');
    setLoginId(suggestStudentLoginId('', nextAdm, activeSchool, allTakenLoginIds));
    setLoginIdTouched(false);
    setPassword(DEFAULT_DEMO_PASSWORD);
    setShowPassword(false);
    setPhone('');
    setGender('');
    setAssignedDriverId('');
    setMonthlyFee('');
    setAdmissionDate(getTodayIsoDate());
    setPhotoUrl(undefined);
    setPhotoSizeBytes(0);
    setPhotoError(null);
    setPhotoLoading(false);
    setError(null);
    setCapReachedError(false);
    setEnrolledStudent(null);
    setShowIdCard(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, activeSchool.id, defaultClassName, defaultSection]);

  // Auto-update Login ID suggestion as name/admissionNo changes until manually edited
  useEffect(() => {
    if (!open || loginIdTouched || enrolledStudent) return;
    setLoginId(suggestStudentLoginId(name, admissionNo, activeSchool, allTakenLoginIds));
  }, [open, name, admissionNo, activeSchool, allTakenLoginIds, loginIdTouched, enrolledStudent]);

  // Close on Escape (only if ID card preview is not on top)
  useEffect(() => {
    if (!open || showIdCard) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, showIdCard, onClose]);

  if (!open) return null;

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    setPhotoLoading(true);
    const result = await processPassportPhotoFile(file);
    setPhotoLoading(false);
    if (!result.ok || !result.dataUrl) {
      setPhotoError(result.error ?? 'Could not process the selected photo.');
      if (photoInputRef.current) photoInputRef.current.value = '';
      return;
    }
    setPhotoUrl(result.dataUrl);
    setPhotoSizeBytes(result.byteSize ?? 0);
  };

  const handleRemovePhoto = () => {
    setPhotoUrl(undefined);
    setPhotoSizeBytes(0);
    setPhotoError(null);
    if (photoInputRef.current) {
      photoInputRef.current.value = '';
    }
  };

  const handleResuggestLoginId = () => {
    setLoginIdTouched(false);
    setLoginId(suggestStudentLoginId(name, admissionNo, activeSchool, allTakenLoginIds));
    if (error) setError(null);
  };

  const handleGeneratePassword = () => {
    setPassword(generateRandomStudentPassword());
    setShowPassword(true);
    if (error) setError(null);
  };

  const handleOpenUpgrade = () => {
    onClose();
    openBillingModal();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCapReachedError(false);

    if (!name.trim()) {
      setError('Please enter the student full name.');
      return;
    }
    if (!fatherName.trim()) {
      setError('Please enter the Father Name.');
      return;
    }
    if (!motherName.trim()) {
      setError('Please enter the Mother Name.');
      return;
    }
    const cleanedGuardianEmail = guardianEmail.trim().toLowerCase();
    if (cleanedGuardianEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedGuardianEmail)) {
      setError('Please provide a valid Guardian Email address or leave it blank.');
      return;
    }
    const cleanedPhone = phone.trim();
    if (!cleanedPhone || cleanedPhone.replace(/\D/g, '').length < 7) {
      setError('Please enter a valid Contact Phone number (e.g., +92 300 4128901).');
      return;
    }
    if (gender !== 'Male' && gender !== 'Female') {
      setError('Please select the student gender (Male or Female).');
      return;
    }
    let resolvedMonthlyFee = 0;
    if (showFinancials) {
      const parsedMonthlyFee = Number(monthlyFee);
      if (!monthlyFee.trim() || !Number.isFinite(parsedMonthlyFee) || parsedMonthlyFee <= 0) {
        setError('Please enter a valid Monthly Tuition Fee greater than PKR 0.');
        return;
      }
      resolvedMonthlyFee = Math.round(parsedMonthlyFee);
    }
    const cleanedLoginId = loginId.trim().toLowerCase();
    if (!cleanedLoginId || cleanedLoginId.length < 3 || /\s/.test(cleanedLoginId)) {
      setError('Please enter a valid Student Login ID (at least 3 characters, no spaces).');
      return;
    }
    if (isDuplicateLoginId) {
      setError(`Student Login ID "${cleanedLoginId}" is already in use. Choose a unique Login ID.`);
      return;
    }
    if (password.trim().length < 4) {
      setError('Student portal password must be at least 4 characters.');
      return;
    }

    const guaranteedId = generateUniqueStudentRollNumber(
      students,
      linkedChildren,
      activeSchool.id
    );

    const result = addStudent({
      schoolId: activeSchool.id,
      name: name.trim(),
      admissionNo: admissionNo.trim().toUpperCase() || guaranteedId,
      className,
      section,
      fatherName: fatherName.trim(),
      motherName: motherName.trim(),
      guardianName: guardianName.trim() || undefined,
      guardianEmail: cleanedGuardianEmail || undefined,
      loginId: cleanedLoginId,
      password: password.trim(),
      phone: cleanedPhone,
      contactPhone: cleanedPhone,
      gender,
      assignedDriverId: assignedDriverId || null,
      monthlyFee: resolvedMonthlyFee,
      photoUrl,
      admissionDate: admissionDate || getTodayIsoDate(),
    });

    if (!result.ok || !result.student) {
      setError(result.error ?? 'Could not enroll student. Please check your details.');
      setCapReachedError(Boolean(result.capReached));
      return;
    }

    if (onCreated) {
      onCreated(result.student);
    }
    setEnrolledStudent(result.student);
  };

  const previewMonthlyFee = Number(monthlyFee);
  const validPreviewMonthlyFee = Number.isFinite(previewMonthlyFee) && previewMonthlyFee > 0;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000]/45 p-2 sm:p-4 backdrop-blur-[2px]"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-student-modal-title"
      >
        <div
          className="flex max-h-[90dvh] w-[95vw] sm:w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#D4D8E8] bg-white shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex shrink-0 items-start justify-between border-b border-[#D4D8E8] px-4 sm:px-6 py-3.5 sm:py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] text-[#0023BC]">
                {enrolledStudent ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                ) : (
                  <UserPlus className="h-5 w-5" />
                )}
              </div>
              <div>
                <h2
                  id="add-student-modal-title"
                  className="text-base font-semibold tracking-tight text-[#000000]"
                >
                  {enrolledStudent ? 'Student Enrolled Successfully' : 'Enroll New Student'}
                </h2>
                <p className="text-xs text-slate-500">
                  {enrolledStudent
                    ? `Assigned unique ID ${enrolledStudent.admissionNo} at ${activeSchool.name}`
                    : `Adds student to ${activeSchool.name} and syncs instantly with Attendance, Marks & ID Card`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close enrollment modal"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Campus & Plan Capacity Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4D8E8] bg-[#F4F6FC] px-6 py-2.5 text-xs">
            <div className="flex items-center gap-2 text-slate-600">
              <Building2 className="h-3.5 w-3.5 text-[#0023BC]" />
              <span className="font-medium text-[#000000]">{activeSchool.name}</span>
              <span className="rounded border border-[#C7D2FE] bg-[#EEF2FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#0023BC]">
                {activeSchool.parentSchoolId === null ? 'Main School' : 'Branch Campus'}
              </span>
            </div>
            <div className="flex items-center gap-2 tabular-nums">
              <span className="text-slate-500">Plan Capacity:</span>
              <span
                className={`font-semibold ${
                  isAtCapacity ? 'text-amber-700' : 'text-[#000000]'
                }`}
              >
                {formatNumber(currentEnrolledCount)} /{' '}
                {planCap.limit !== null ? formatNumber(planCap.limit) : 'Unlimited'}
              </span>
            </div>
          </div>

          {enrolledStudent ? (
            /* Post-Enrollment Confirmation + Quick Generate ID Card View */
            <div className="overflow-y-auto px-6 py-6">
              <div className="rounded-xl border border-[#C7D2FE] bg-[#F4F6FC] p-5">
                <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                  <div className="h-[110px] w-[88px] shrink-0 overflow-hidden rounded-xl border-2 border-[#0023BC] bg-[#EEF2FF]">
                    {enrolledStudent.photoUrl ? (
                      <img
                        src={enrolledStudent.photoUrl}
                        alt={`${enrolledStudent.name} passport photo`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#0023BC] text-lg font-extrabold text-white">
                        {getInitials(enrolledStudent.name)}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 text-center sm:text-left">
                    <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                      <span className="rounded-md bg-[#B8F00F] px-2 py-0.5 font-mono text-xs font-extrabold tabular-nums text-[#000000]">
                        {enrolledStudent.admissionNo}
                      </span>
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        Active · Synced
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-bold text-[#000000]">
                      {enrolledStudent.name}
                    </h3>
                    <p className="text-xs font-medium text-slate-600">
                      {enrolledStudent.className} · {enrolledStudent.section} ·{' '}
                      {enrolledStudent.gender} · Father: {getStudentFatherName(enrolledStudent)}
                    </p>

                    <div className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
                      <div className="rounded-lg border border-[#D4D8E8] bg-white px-3 py-2">
                        <span className="block text-[10px] uppercase tracking-wider text-slate-500">
                          Portal Login ID
                        </span>
                        <span className="truncate block font-mono font-semibold text-[#000000]">
                          {enrolledStudent.loginId}
                        </span>
                      </div>
                      <div className="rounded-lg border border-[#D4D8E8] bg-white px-3 py-2">
                        <span className="block text-[10px] uppercase tracking-wider text-slate-500">
                          Emergency Contact
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-[#000000]">
                          {getStudentContactPhone(enrolledStudent)}
                        </span>
                      </div>
                      {showFinancials && (
                        <div className="rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] px-3 py-2">
                          <span className="block text-[10px] uppercase tracking-wider text-[#0023BC]">
                            Monthly Fee
                          </span>
                          <span className="font-mono font-bold tabular-nums text-[#000000]">
                            {formatPKR(enrolledStudent.monthlyFee)}/mo
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#D4D8E8] pt-4">
                <button
                  type="button"
                  onClick={resetFormFields}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-white px-3.5 py-2 text-xs font-semibold text-[#000000] transition-colors hover:bg-[#F4F6FC]"
                >
                  <UserPlus className="h-3.5 w-3.5 text-[#0023BC]" />
                  Enroll Another Student
                </button>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowIdCard(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#B8F00F] px-4 py-2 text-xs font-bold text-[#000000] shadow-xs transition-colors hover:bg-[#A6DB09]"
                  >
                    <IdCard className="h-4 w-4" />
                    Generate ID Card
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg bg-[#0023BC] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#001B91]"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Enrollment Form Body */
            <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5">
              {isAtCapacity && (
                <div className="mb-4 flex flex-col gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-2.5 text-xs text-amber-900">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <div>
                      <p className="font-semibold">Student enrollment limit reached</p>
                      <p className="mt-0.5 text-amber-800">
                        Your active plan ({planCap.planLabel}) allows up to{' '}
                        {planCap.limit !== null ? formatNumber(planCap.limit) : 'unlimited'} students.
                        Upgrade to Growth or Enterprise Multi-Campus to add more students.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenUpgrade}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#0023BC] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#001B91]"
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    Upgrade Plan
                  </button>
                </div>
              )}

              {error && (
                <div className="mb-4 flex flex-col gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <span>{error}</span>
                  </div>
                  {capReachedError && (
                    <button
                      type="button"
                      onClick={handleOpenUpgrade}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                    >
                      <CreditCard className="h-3.5 w-3.5" />
                      View Plans
                    </button>
                  )}
                </div>
              )}

              {/* Passport-Size Student Photo Upload Box */}
              <div className="mb-5 rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-4">
                <div className="flex flex-col items-center gap-4 sm:flex-row">
                  {/* 35:45 Passport Preview Frame */}
                  <div className="relative h-[126px] w-[100px] shrink-0 overflow-hidden rounded-xl border-2 border-dashed border-[#0023BC]/45 bg-white shadow-xs">
                    {photoUrl ? (
                      <img
                        src={photoUrl}
                        alt="Student passport preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center p-2 text-center text-slate-400">
                        <Camera className="h-6 w-6 text-[#0023BC]/60" />
                        <span className="mt-1.5 text-[10px] font-semibold leading-tight text-slate-500">
                          Passport Photo
                        </span>
                        <span className="mt-0.5 text-[9px] text-slate-400">35×45 mm</span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 text-center sm:text-left">
                    <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                      <h3 className="text-xs font-bold text-[#000000]">
                        Student Passport Photo
                      </h3>
                      <span className="rounded bg-[#EEF2FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#0023BC]">
                        Used on Official ID Card
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-600">
                      Upload a clear front-facing portrait (<code className="font-mono">JPG</code>,{' '}
                      <code className="font-mono">PNG</code>, or{' '}
                      <code className="font-mono">WEBP</code>). Auto-cropped to passport size for
                      Student ID Cards.
                    </p>

                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoChange}
                      className="hidden"
                      id="stu-passport-photo-input"
                    />

                    <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                      <button
                        type="button"
                        disabled={photoLoading}
                        onClick={() => photoInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0023BC] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#001B91] disabled:opacity-60"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        {photoLoading
                          ? 'Processing...'
                          : photoUrl
                          ? 'Change Photo'
                          : 'Upload Passport Photo'}
                      </button>

                      {photoUrl && (
                        <>
                          <button
                            type="button"
                            onClick={handleRemovePhoto}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove
                          </button>
                          {photoSizeBytes > 0 && (
                            <span className="text-[11px] font-medium tabular-nums text-emerald-700">
                              Ready · {formatPhotoSize(photoSizeBytes)}
                            </span>
                          )}
                        </>
                      )}
                    </div>

                    {photoError && (
                      <p className="mt-2 text-[11px] font-medium text-rose-600">{photoError}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Student Full Name */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="stu-full-name"
                    className="mb-1.5 block text-xs font-semibold text-[#000000]"
                  >
                    Student Full Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="stu-full-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="e.g., Maryam Siddiqui"
                      className="w-full rounded-lg border border-[#D4D8E8] bg-white py-2 pl-9 pr-3 text-sm text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
                    />
                  </div>
                </div>

                {/* Locked Auto-Assigned Student ID */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label
                      htmlFor="stu-admission-no"
                      className="text-xs font-semibold text-[#000000]"
                    >
                      Admission No / Roll ID <span className="text-rose-500">*</span>
                    </label>
                    <span className="inline-flex items-center gap-1 rounded bg-[#B8F00F] px-1.5 py-0.5 text-[10px] font-extrabold text-[#000000]">
                      <Lock className="h-2.5 w-2.5" />
                      Auto-Assigned
                    </span>
                  </div>
                  <div className="relative">
                    <Hash className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0023BC]" />
                    <input
                      id="stu-admission-no"
                      type="text"
                      required
                      readOnly
                      tabIndex={-1}
                      aria-readonly="true"
                      value={admissionNo}
                      className="w-full cursor-not-allowed rounded-lg border border-[#C7D2FE] bg-[#F4F6FC] py-2 pl-9 pr-9 font-mono text-sm font-bold tabular-nums text-[#0023BC] focus:outline-none"
                    />
                    <Lock className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Auto-assigned unique Student ID (locked to prevent duplicates).
                  </p>
                </div>

                {/* Admission Date */}
                <div>
                  <label
                    htmlFor="stu-admission-date"
                    className="mb-1.5 block text-xs font-semibold text-[#000000]"
                  >
                    Admission Date
                  </label>
                  <div className="relative">
                    <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="stu-admission-date"
                      type="date"
                      value={admissionDate}
                      onChange={(e) => setAdmissionDate(e.target.value)}
                      className="w-full rounded-lg border border-[#D4D8E8] bg-white py-2 pl-9 pr-3 text-sm text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
                    />
                  </div>
                </div>

                {/* Class */}
                <div>
                  <label
                    htmlFor="stu-class"
                    className="mb-1.5 block text-xs font-semibold text-[#000000]"
                  >
                    Class <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <GraduationCap className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <select
                      id="stu-class"
                      value={className}
                      onChange={(e) => {
                        const nextClass = e.target.value;
                        setClassName(nextClass);
                        const nextSections = getSectionsForClass(nextClass);
                        if (
                          !nextSections.some(
                            (sec) => sec.toLowerCase() === section.toLowerCase()
                          )
                        ) {
                          setSection(nextSections[0] ?? DEFAULT_CLASS_SECTIONS[0]);
                        }
                      }}
                      className="w-full rounded-lg border border-[#D4D8E8] bg-white py-2 pl-9 pr-3 text-sm text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
                    >
                      <ClassSelectOptions />
                    </select>
                  </div>
                </div>

                {/* Section */}
                <div>
                  <label
                    htmlFor="stu-section"
                    className="mb-1.5 block text-xs font-semibold text-[#000000]"
                  >
                    Section <span className="text-rose-500">*</span>
                  </label>
                  <SectionSelectWithAdd
                    id="stu-section"
                    ariaLabel="Student Section"
                    classNameValue={className}
                    value={section}
                    onChange={setSection}
                    size="md"
                  />
                </div>

                {/* Row 1: Father Name * | Mother Name * */}
                <div>
                  <label
                    htmlFor="stu-father-name"
                    className="mb-1.5 block text-xs font-semibold text-[#000000]"
                  >
                    Father Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="stu-father-name"
                      type="text"
                      required
                      value={fatherName}
                      onChange={(e) => {
                        setFatherName(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="e.g., Imran Siddiqui"
                      className="w-full rounded-lg border border-[#D4D8E8] bg-white py-2 pl-9 pr-3 text-sm text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="stu-mother-name"
                    className="mb-1.5 block text-xs font-semibold text-[#000000]"
                  >
                    Mother Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="stu-mother-name"
                      type="text"
                      required
                      value={motherName}
                      onChange={(e) => {
                        setMotherName(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="e.g., Amina Siddiqui"
                      className="w-full rounded-lg border border-[#D4D8E8] bg-white py-2 pl-9 pr-3 text-sm text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
                    />
                  </div>
                </div>

                {/* Row 2: Guardian Name (optional) | Guardian Email (optional) */}
                <div>
                  <label
                    htmlFor="stu-guardian-name"
                    className="mb-1.5 block text-xs font-semibold text-[#000000]"
                  >
                    Guardian Name <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="stu-guardian-name"
                      type="text"
                      value={guardianName}
                      onChange={(e) => {
                        setGuardianName(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="e.g., Tariq Siddiqui (if applicable)"
                      className="w-full rounded-lg border border-[#D4D8E8] bg-white py-2 pl-9 pr-3 text-sm text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="stu-guardian-email"
                    className="mb-1.5 block text-xs font-semibold text-[#000000]"
                  >
                    Guardian Email <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="stu-guardian-email"
                      type="email"
                      value={guardianEmail}
                      onChange={(e) => {
                        setGuardianEmail(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="guardian@example.com"
                      className="w-full rounded-lg border border-[#D4D8E8] bg-white py-2 pl-9 pr-3 text-sm text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
                    />
                  </div>
                </div>

                {/* Mandatory Contact Phone */}
                <div>
                  <label
                    htmlFor="stu-phone"
                    className="mb-1.5 block text-xs font-semibold text-[#000000]"
                  >
                    Contact Phone <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="stu-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="+92 300 4128901"
                      className="w-full rounded-lg border border-[#D4D8E8] bg-white py-2 pl-9 pr-3 text-sm text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
                    />
                  </div>
                </div>

                {/* Mandatory Gender */}
                <div>
                  <label
                    htmlFor="stu-gender"
                    className="mb-1.5 block text-xs font-semibold text-[#000000]"
                  >
                    Gender <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="stu-gender"
                    required
                    value={gender}
                    onChange={(e) => {
                      setGender(e.target.value as StudentGender | '');
                      if (error) setError(null);
                    }}
                    className="w-full rounded-lg border border-[#D4D8E8] bg-white px-3 py-2 text-sm text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                {/* Transport / Van & Driver Assignment (optional) */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="stu-transport-driver"
                    className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#000000]"
                  >
                    <Bus className="h-3.5 w-3.5 text-[#0023BC]" />
                    <span>
                      Transport / Van &amp; Driver{' '}
                      <span className="font-normal text-slate-400">(optional)</span>
                    </span>
                  </label>
                  <select
                    id="stu-transport-driver"
                    value={assignedDriverId}
                    onChange={(e) => {
                      setAssignedDriverId(e.target.value);
                      if (error) setError(null);
                    }}
                    className="w-full rounded-lg border border-[#D4D8E8] bg-white px-3 py-2 text-sm text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
                  >
                    <option value="">No School Transport / Self Pick-up</option>
                    {sortedCampusDrivers.map((drv) => (
                      <option key={drv.id} value={drv.id}>
                        {formatDriverSelectOption(drv)}
                        {drv.status === 'INACTIVE' ? ' [Inactive]' : ''}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Link this student to a campus School Van or Outsourced pick &amp; drop van for
                    dispersal coordination.
                  </p>
                </div>

                {/* Mandatory Monthly Tuition Fee (PKR) — Principal / Super Admin Only */}
                {showFinancials && (
                <div className="sm:col-span-2 rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="stu-monthly-fee"
                      className="flex items-center gap-1.5 text-xs font-bold text-[#000000]"
                    >
                      <Banknote className="h-3.5 w-3.5 text-[#0023BC]" />
                      <span>
                        Monthly Tuition Fee (PKR) <span className="text-rose-500">*</span>
                      </span>
                    </label>
                    <span className="inline-flex items-center gap-1 rounded bg-[#000000] px-2 py-0.5 text-[10px] font-bold text-white">
                      <Lock className="h-2.5 w-2.5" />
                      <span>Principal-Only · Auto-Fetched in Fee Vouchers</span>
                    </span>
                  </div>
                  <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
                    <div className="relative flex-1">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs font-bold text-slate-500">
                        PKR
                      </span>
                      <input
                        id="stu-monthly-fee"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        autoComplete="off"
                        required
                        value={monthlyFee}
                        onWheel={(e) => e.currentTarget.blur()}
                        onChange={(e) => {
                          setMonthlyFee(e.target.value.replace(/\D/g, ''));
                          if (error) setError(null);
                        }}
                        placeholder="e.g., 5500"
                        className="no-spinner w-full rounded-lg border border-[#D4D8E8] bg-white py-2 pl-12 pr-3 font-mono text-sm font-bold text-[#000000] tabular-nums placeholder:font-normal placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
                      />
                    </div>
                    {validPreviewMonthlyFee && (
                      <span className="inline-flex h-9 shrink-0 items-center rounded-lg bg-[#B8F00F] px-3 font-mono text-xs font-bold text-[#000000] tabular-nums whitespace-nowrap">
                        {formatPKR(Math.round(previewMonthlyFee))} / month
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-500">
                    Saved exclusively for Campus Administration and automatically populated when
                    generating this student&apos;s monthly Fee Voucher. Hidden from Student Portals.
                  </p>
                </div>
                )}
              </div>

              {/* Student Portal Login Credentials Section */}
              <div className="mt-5 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF]/60 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <KeyRound className="h-4 w-4 text-[#0023BC]" />
                    <h3 className="text-xs font-semibold text-[#000000]">
                      Student Portal Login Credentials
                    </h3>
                  </div>
                  <span className="text-[11px] font-medium text-[#0023BC]">
                    Individual Student Access
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-600">
                  Creates a dedicated student account so this learner can sign in at{' '}
                  <code className="font-mono text-[#001B91]">/login</code> to view only their own
                  attendance, marks, homework, and leaves.
                </p>

                <div className="mt-3.5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="stu-login-id"
                        className="text-xs font-semibold text-[#000000]"
                      >
                        Student Login ID / Email <span className="text-rose-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={handleResuggestLoginId}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0023BC] hover:text-[#001B91]"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Re-suggest
                      </button>
                    </div>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="stu-login-id"
                        type="text"
                        required
                        value={loginId}
                        onChange={(e) => {
                          setLoginIdTouched(true);
                          setLoginId(e.target.value.toLowerCase());
                          if (error) setError(null);
                        }}
                        placeholder="maryam.siddiqui@alhuda.edu.pk"
                        className={`w-full rounded-lg border bg-white py-2 pl-9 pr-3 font-mono text-xs text-[#000000] placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                          isDuplicateLoginId
                            ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15'
                            : 'border-[#D4D8E8] focus:border-[#0023BC] focus:ring-[#0023BC]/15'
                        }`}
                      />
                    </div>
                    {isDuplicateLoginId ? (
                      <p className="mt-1 text-[11px] font-medium text-rose-600">
                        This Login ID is already taken. Enter a unique ID.
                      </p>
                    ) : (
                      <p className="mt-1 text-[11px] text-slate-500">
                        Must be unique across all platform accounts.
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="stu-portal-password"
                        className="text-xs font-semibold text-[#000000]"
                      >
                        Student Password <span className="text-rose-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={handleGeneratePassword}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0023BC] hover:text-[#001B91]"
                      >
                        <Dices className="h-3 w-3" />
                        Random
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="stu-portal-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="Minimum 4 characters"
                        className="w-full rounded-lg border border-[#D4D8E8] bg-white py-2 pl-9 pr-10 font-mono text-xs text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-[#000000]"
                      >
                        {showPassword ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Default:{' '}
                      <code className="font-mono text-slate-700">{DEFAULT_DEMO_PASSWORD}</code>{' '}
                      (editable)
                    </p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#D4D8E8] pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-[#D4D8E8] bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#000000]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isDuplicateLoginId || photoLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#B8F00F] px-4 py-2 text-xs font-bold text-[#000000] shadow-xs transition-colors hover:bg-[#A6DB09] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Enroll Student
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Quick Official Student ID Card Preview right after enrollment */}
      <StudentIdCardModal
        student={showIdCard ? enrolledStudent : null}
        onClose={() => setShowIdCard(false)}
      />
    </>
  );
}
