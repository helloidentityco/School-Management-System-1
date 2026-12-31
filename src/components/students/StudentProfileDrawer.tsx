import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Banknote,
  Building2,
  Bus,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Dices,
  Eye,
  EyeOff,
  GraduationCap,
  Hash,
  IdCard,
  KeyRound,
  Lock,
  Mail,
  Pencil,
  Phone,
  RotateCcw,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  DEFAULT_CLASS_SECTIONS,
  StudentGender,
  StudentRecord,
  canViewFinancials,
  computeGradeFromPercentage,
  formatDriverSelectOption,
  formatIsoDateReadable,
  formatPKR,
  generateRandomStudentPassword,
  getDriverTransportLabel,
  getStudentContactPhone,
  getStudentFatherName,
  isAdminRole,
  normalizeClassLabel,
} from '../../lib/types';
import { processPassportPhotoFile } from '../../lib/photo-utils';
import { ClassSelectOptions } from '../ui/ClassSelectOptions';
import { SectionSelectWithAdd } from '../ui/SectionSelectWithAdd';
import { StudentIdCardModal } from './StudentIdCardModal';

interface StudentProfileDrawerProps {
  student: StudentRecord | null;
  onClose: () => void;
  onGenerateIdCard?: (student: StudentRecord) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function StudentProfileDrawer({
  student,
  onClose,
  onGenerateIdCard,
}: StudentProfileDrawerProps) {
  const {
    activeRole,
    activeSchool,
    activeDrivers,
    activeStudentAttendance,
    activeExamMarks,
    getSectionsForClass,
    resetStudentPassword,
    updateStudentDetails,
    showToast,
    hasCampusPermission,
  } = useTenant();

  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [resetError, setResetError] = useState<string | null>(null);

  // Inline Edit Details (Class, Section, Family, Contact Phone, Gender & Principal-only Monthly Fee)
  const [editingDetails, setEditingDetails] = useState(false);
  const [classNameInput, setClassNameInput] = useState('');
  const [sectionInput, setSectionInput] = useState('');
  const [fatherNameInput, setFatherNameInput] = useState('');
  const [motherNameInput, setMotherNameInput] = useState('');
  const [guardianNameInput, setGuardianNameInput] = useState('');
  const [guardianEmailInput, setGuardianEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [genderInput, setGenderInput] = useState<StudentGender | ''>('');
  const [driverIdInput, setDriverIdInput] = useState('');
  const [monthlyFeeInput, setMonthlyFeeInput] = useState('');
  const [detailsError, setDetailsError] = useState<string | null>(null);

  // Passport Photo update state
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  // Local fallback ID Card modal when parent doesn't supply onGenerateIdCard
  const [localIdCardOpen, setLocalIdCardOpen] = useState(false);

  useEffect(() => {
    setShowPassword(false);
    setCopied(false);
    setResetOpen(false);
    setNewPasswordInput('');
    setResetError(null);
    setEditingDetails(false);
    setClassNameInput(student ? normalizeClassLabel(student.className) : '');
    setSectionInput(student?.section ?? DEFAULT_CLASS_SECTIONS[0]);
    setFatherNameInput(student?.fatherName ?? student?.parentName ?? '');
    setMotherNameInput(student?.motherName ?? '');
    setGuardianNameInput(student?.guardianName ?? '');
    setGuardianEmailInput(student?.guardianEmail ?? student?.parentEmail ?? '');
    setPhoneInput(student?.contactPhone ?? student?.phone ?? '');
    setGenderInput(student?.gender ?? '');
    setDriverIdInput(student?.assignedDriverId ?? '');
    setMonthlyFeeInput(student ? String(student.monthlyFee || '') : '');
    setDetailsError(null);
    setPhotoError(null);
    setPhotoUploading(false);
    setLocalIdCardOpen(false);
  }, [
    student?.id,
    student?.className,
    student?.section,
    student?.fatherName,
    student?.motherName,
    student?.guardianName,
    student?.guardianEmail,
    student?.parentName,
    student?.parentEmail,
    student?.contactPhone,
    student?.phone,
    student?.gender,
    student?.assignedDriverId,
    student?.monthlyFee,
  ]);

  useEffect(() => {
    if (!student || localIdCardOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [student, localIdCardOpen, onClose]);

  const attendanceStats = useMemo(() => {
    if (!student) {
      return { total: 0, present: 0, late: 0, leave: 0, absent: 0, rate: null as number | null };
    }
    const records = activeStudentAttendance.filter((r) => r.studentId === student.id);
    const present = records.filter((r) => r.status === 'Present').length;
    const late = records.filter((r) => r.status === 'Late').length;
    const leave = records.filter((r) => r.status === 'Leave').length;
    const absent = records.filter((r) => r.status === 'Absent').length;
    const total = records.length;
    const rate = total > 0 ? Math.round(((present + late) / total) * 100) : null;
    return { total, present, late, leave, absent, rate };
  }, [student, activeStudentAttendance]);

  const studentMarks = useMemo(() => {
    if (!student) return { published: [], draftCount: 0, averagePct: null as number | null };
    const all = activeExamMarks.filter((m) => m.studentId === student.id);
    const published = all.filter((m) => m.status === 'Published');
    const draftCount = all.length - published.length;
    const averagePct =
      published.length > 0
        ? Math.round(
            published.reduce(
              (acc, item) =>
                acc + (item.totalMarks > 0 ? (item.obtainedMarks / item.totalMarks) * 100 : 0),
              0
            ) / published.length
          )
        : null;
    return { published, draftCount, averagePct };
  }, [student, activeExamMarks]);

  const sortedCampusDrivers = useMemo(
    () =>
      [...activeDrivers].sort((a, b) => {
        if (a.status !== b.status) return a.status === 'ACTIVE' ? -1 : 1;
        return a.driverName.localeCompare(b.driverName);
      }),
    [activeDrivers]
  );

  if (!student) return null;

  const isSchoolAdmin = isAdminRole(activeRole) || hasCampusPermission('students');
  const showFinancials = canViewFinancials(activeRole) || hasCampusPermission('fees');
  const assignedDriver = student.assignedDriverId
    ? activeDrivers.find((d) => d.id === student.assignedDriverId) ?? null
    : null;

  const handleOpenIdCard = () => {
    if (onGenerateIdCard) {
      onGenerateIdCard(student);
    } else {
      setLocalIdCardOpen(true);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    setPhotoUploading(true);
    const res = await processPassportPhotoFile(file);
    setPhotoUploading(false);
    if (photoInputRef.current) photoInputRef.current.value = '';
    if (!res.ok || !res.dataUrl) {
      setPhotoError(res.error ?? 'Could not process image.');
      return;
    }
    const saveRes = updateStudentDetails(student.id, { photoUrl: res.dataUrl });
    if (!saveRes.ok) {
      setPhotoError(saveRes.error ?? 'Could not save student photo.');
    }
  };

  const handleRemovePhoto = () => {
    setPhotoError(null);
    updateStudentDetails(student.id, { photoUrl: null });
  };

  const handleSaveDetails = (e: React.FormEvent) => {
    e.preventDefault();
    setDetailsError(null);
    const cleanedFatherName = fatherNameInput.trim();
    if (!cleanedFatherName) {
      setDetailsError('Please enter the Father Name.');
      return;
    }
    const cleanedMotherName = motherNameInput.trim();
    if (!cleanedMotherName) {
      setDetailsError('Please enter the Mother Name.');
      return;
    }
    const cleanedGuardianEmail = guardianEmailInput.trim().toLowerCase();
    if (cleanedGuardianEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedGuardianEmail)) {
      setDetailsError('Please enter a valid Guardian Email address or leave it blank.');
      return;
    }
    const cleanedPhone = phoneInput.trim();
    if (!cleanedPhone || cleanedPhone.replace(/\D/g, '').length < 7) {
      setDetailsError('Please enter a valid Contact Phone number (at least 7 digits).');
      return;
    }
    if (genderInput !== 'Male' && genderInput !== 'Female' && genderInput !== 'Other') {
      setDetailsError('Please select a gender.');
      return;
    }
    let validatedFee: number | undefined;
    if (showFinancials) {
      const parsedFee = Number(monthlyFeeInput);
      if (!monthlyFeeInput.trim() || !Number.isFinite(parsedFee) || parsedFee <= 0) {
        setDetailsError('Please enter a valid Monthly Tuition Fee greater than PKR 0.');
        return;
      }
      validatedFee = Math.round(parsedFee);
    }
    const res = updateStudentDetails(student.id, {
      className: classNameInput || student.className,
      section: sectionInput || student.section,
      fatherName: cleanedFatherName,
      motherName: cleanedMotherName,
      guardianName: guardianNameInput.trim(),
      guardianEmail: cleanedGuardianEmail,
      phone: cleanedPhone,
      contactPhone: cleanedPhone,
      gender: genderInput,
      assignedDriverId: driverIdInput || null,
      ...(showFinancials && validatedFee !== undefined ? { monthlyFee: validatedFee } : {}),
    });
    if (!res.ok) {
      setDetailsError(res.error ?? 'Could not update student details.');
      return;
    }
    setEditingDetails(false);
  };

  const handleCopyCredentials = async () => {
    const text = `Student: ${student.name} (${student.admissionNo})\nLogin ID: ${student.loginId}\nPassword: ${student.password}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
    setCopied(true);
    showToast({
      title: 'Credentials copied',
      description: `Copied Login ID (${student.loginId}) and password for ${student.name}.`,
      variant: 'info',
    });
    window.setTimeout(() => setCopied(false), 2500);
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    const res = resetStudentPassword(student.id, newPasswordInput);
    if (!res.ok) {
      setResetError(res.error ?? 'Could not reset password.');
      return;
    }
    setResetOpen(false);
    setNewPasswordInput('');
    setShowPassword(true);
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex justify-end bg-[#000000]/40 backdrop-blur-[2px]"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-drawer-title"
      >
        <div
          className="flex h-[100dvh] sm:h-full w-full max-w-lg flex-col border-l border-[#D4D8E8] bg-white shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Header */}
          <div className="shrink-0 border-b border-[#D4D8E8] px-4 sm:px-6 py-4 sm:py-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3.5">
                {/* Passport-Size Student Photo / Initials Portrait */}
                <div className="flex flex-col items-center gap-1.5">
                  <div className="relative h-[74px] w-[60px] shrink-0 overflow-hidden rounded-xl border-2 border-[#0023BC] bg-[#EEF2FF] shadow-xs">
                    {student.photoUrl ? (
                      <img
                        src={student.photoUrl}
                        alt={`${student.name} passport photo`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#EEF2FF] text-sm font-bold text-[#0023BC]">
                        {getInitials(student.name)}
                      </div>
                    )}
                  </div>
                  {isSchoolAdmin && (
                    <div className="flex items-center gap-1">
                      <input
                        ref={photoInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={photoUploading}
                        onClick={() => photoInputRef.current?.click()}
                        title={student.photoUrl ? 'Change passport photo' : 'Upload passport photo'}
                        className="inline-flex items-center gap-1 rounded border border-[#C7D2FE] bg-[#EEF2FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#0023BC] hover:bg-[#DDE5FF] disabled:opacity-50"
                      >
                        <Camera className="h-2.5 w-2.5" />
                        {photoUploading ? '...' : student.photoUrl ? 'Edit' : 'Photo'}
                      </button>
                      {student.photoUrl && (
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          title="Remove passport photo"
                          className="rounded border border-rose-200 bg-white p-0.5 text-rose-500 hover:bg-rose-50"
                        >
                          <Trash2 className="h-2.5 w-2.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      id="student-drawer-title"
                      className="text-base font-semibold text-[#000000]"
                    >
                      {student.name}
                    </h2>
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      {student.status}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#0023BC]">
                      <Hash className="h-3 w-3" />
                      {student.admissionNo}
                    </span>
                    <span>·</span>
                    <span>
                      {student.className} · {student.section}
                    </span>
                  </div>
                  <div className="mt-2.5">
                    <button
                      type="button"
                      onClick={handleOpenIdCard}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#B8F00F] px-3 py-1.5 text-xs font-bold text-[#000000] shadow-xs transition-colors hover:bg-[#A6DB09]"
                    >
                      <IdCard className="h-3.5 w-3.5" />
                      Generate ID Card
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close student profile"
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {photoError && (
              <p className="mt-2 text-[11px] font-medium text-rose-600">{photoError}</p>
            )}
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {/* Enrollment & Guardian Info */}
            <section className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Enrollment & Contact Details
                </h3>
                {isSchoolAdmin && !editingDetails && (
                  <button
                    type="button"
                    onClick={() => {
                      setClassNameInput(normalizeClassLabel(student.className));
                      setSectionInput(student.section || DEFAULT_CLASS_SECTIONS[0]);
                      setFatherNameInput(student.fatherName ?? student.parentName ?? '');
                      setMotherNameInput(student.motherName ?? '');
                      setGuardianNameInput(student.guardianName ?? '');
                      setGuardianEmailInput(student.guardianEmail ?? student.parentEmail ?? '');
                      setPhoneInput(student.contactPhone ?? student.phone ?? '');
                      setGenderInput(student.gender ?? '');
                      setDriverIdInput(student.assignedDriverId ?? '');
                      setMonthlyFeeInput(String(student.monthlyFee || ''));
                      setDetailsError(null);
                      setEditingDetails(true);
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-[#C7D2FE] bg-white px-2 py-1 text-[11px] font-semibold text-[#0023BC] transition-colors hover:bg-[#EEF2FF]"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit Details
                  </button>
                )}
              </div>

              <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <User className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0023BC]" />
                  <div>
                    <dt className="text-slate-500">Father Name</dt>
                    <dd className="font-medium text-[#000000]">{getStudentFatherName(student)}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <User className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0023BC]" />
                  <div>
                    <dt className="text-slate-500">Mother Name</dt>
                    <dd className="font-medium text-[#000000]">
                      {student.motherName || 'Not provided'}
                    </dd>
                  </div>
                </div>
                {student.guardianName && (
                  <div className="flex items-start gap-2">
                    <User className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0023BC]" />
                    <div>
                      <dt className="text-slate-500">Guardian Name</dt>
                      <dd className="font-medium text-[#000000]">{student.guardianName}</dd>
                    </div>
                  </div>
                )}
                {(student.guardianEmail || student.parentEmail) && (
                  <div className="flex items-start gap-2">
                    <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0023BC]" />
                    <div className="min-w-0">
                      <dt className="text-slate-500">Guardian Email</dt>
                      <dd className="truncate font-medium text-[#000000]">
                        {student.guardianEmail || student.parentEmail}
                      </dd>
                    </div>
                  </div>
                )}
                <div className="flex items-start gap-2">
                  <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0023BC]" />
                  <div>
                    <dt className="text-slate-500">Contact Phone</dt>
                    <dd className="font-mono font-medium tabular-nums text-[#000000]">
                      {getStudentContactPhone(student)}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <GraduationCap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0023BC]" />
                  <div>
                    <dt className="text-slate-500">Gender</dt>
                    <dd className="font-medium text-[#000000]">
                      {student.gender || 'Not specified'}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0023BC]" />
                  <div>
                    <dt className="text-slate-500">Admission Date</dt>
                    <dd className="font-medium text-[#000000]">
                      {student.admissionDate
                        ? formatIsoDateReadable(student.admissionDate)
                        : 'Pre-seeded Record'}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0023BC]" />
                  <div>
                    <dt className="text-slate-500">Campus</dt>
                    <dd className="font-medium text-[#000000]">{activeSchool.name}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2 sm:col-span-2">
                  <Bus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0023BC]" />
                  <div className="min-w-0">
                    <dt className="text-slate-500">Transport / Van &amp; Driver</dt>
                    {assignedDriver ? (
                      <dd className="font-medium text-[#000000]">
                        <span className="font-mono font-bold text-[#0023BC] tabular-nums">
                          {assignedDriver.vehicleNumber}
                        </span>{' '}
                        ({assignedDriver.vanName}) — {assignedDriver.driverName}{' '}
                        <span
                          className={`ml-1 inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            assignedDriver.transportType === 'SCHOOL_VAN'
                              ? 'bg-[#0023BC] text-white'
                              : 'bg-[#000000] text-[#B8F00F]'
                          }`}
                        >
                          {getDriverTransportLabel(assignedDriver)}
                        </span>
                        {assignedDriver.routeArea && (
                          <span className="mt-0.5 block text-[11px] text-slate-500">
                            Route: {assignedDriver.routeArea}
                          </span>
                        )}
                      </dd>
                    ) : (
                      <dd className="font-medium text-slate-600">
                        No School Transport / Self Pick-up
                      </dd>
                    )}
                  </div>
                </div>
              </dl>

              {showFinancials && (
                <div className="mt-3.5 flex items-center justify-between gap-2 rounded-lg border border-[#0023BC]/20 bg-white px-3.5 py-2.5">
                  <div className="flex items-center gap-2">
                    <Banknote className="h-4 w-4 shrink-0 text-[#0023BC]" />
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wide text-[#0023BC]">
                        Monthly Tuition Fee
                      </p>
                      {student.monthlyFee > 0 ? (
                        <p className="font-mono text-sm font-bold text-[#000000] tabular-nums">
                          {formatPKR(student.monthlyFee)}{' '}
                          <span className="text-[11px] font-medium text-slate-500">/ month</span>
                        </p>
                      ) : (
                        <p className="text-xs font-semibold text-amber-800">
                          Not Set — click Edit Details
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded bg-[#000000] px-2 py-0.5 text-[10px] font-bold text-white whitespace-nowrap">
                    <Lock className="h-2.5 w-2.5" />
                    <span>Principal-Only</span>
                  </span>
                </div>
              )}

              {isSchoolAdmin && editingDetails && (
                <form
                  onSubmit={handleSaveDetails}
                  className="mt-4 space-y-3 rounded-lg border border-[#C7D2FE] bg-white p-3"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="drawer-edit-class"
                        className="mb-1 block text-[11px] font-semibold text-[#000000]"
                      >
                        Class <span className="text-rose-500">*</span>
                      </label>
                      <select
                        id="drawer-edit-class"
                        value={classNameInput}
                        onChange={(e) => {
                          const nextCls = e.target.value;
                          setClassNameInput(nextCls);
                          const secs = getSectionsForClass(nextCls);
                          if (!secs.some((sec) => sec.toLowerCase() === sectionInput.toLowerCase())) {
                            setSectionInput(secs[0] ?? DEFAULT_CLASS_SECTIONS[0]);
                          }
                          if (detailsError) setDetailsError(null);
                        }}
                        className="h-9 w-full rounded-md border border-[#D4D8E8] bg-white px-2.5 text-xs font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none"
                      >
                        <ClassSelectOptions />
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="drawer-edit-section"
                        className="mb-1 block text-[11px] font-semibold text-[#000000]"
                      >
                        Section <span className="text-rose-500">*</span>
                      </label>
                      <SectionSelectWithAdd
                        id="drawer-edit-section"
                        ariaLabel="Student Section"
                        classNameValue={classNameInput}
                        value={sectionInput}
                        onChange={(sec) => {
                          setSectionInput(sec);
                          if (detailsError) setDetailsError(null);
                        }}
                        size="sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="drawer-edit-father-name"
                        className="mb-1 block text-[11px] font-semibold text-[#000000]"
                      >
                        Father Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="drawer-edit-father-name"
                        type="text"
                        required
                        value={fatherNameInput}
                        onChange={(e) => {
                          setFatherNameInput(e.target.value);
                          if (detailsError) setDetailsError(null);
                        }}
                        placeholder="e.g., Imran Siddiqui"
                        className="h-8 w-full rounded-md border border-[#D4D8E8] px-2.5 text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="drawer-edit-mother-name"
                        className="mb-1 block text-[11px] font-semibold text-[#000000]"
                      >
                        Mother Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="drawer-edit-mother-name"
                        type="text"
                        required
                        value={motherNameInput}
                        onChange={(e) => {
                          setMotherNameInput(e.target.value);
                          if (detailsError) setDetailsError(null);
                        }}
                        placeholder="e.g., Amina Siddiqui"
                        className="h-8 w-full rounded-md border border-[#D4D8E8] px-2.5 text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="drawer-edit-guardian-name"
                        className="mb-1 block text-[11px] font-semibold text-[#000000]"
                      >
                        Guardian Name <span className="font-normal text-slate-400">(optional)</span>
                      </label>
                      <input
                        id="drawer-edit-guardian-name"
                        type="text"
                        value={guardianNameInput}
                        onChange={(e) => {
                          setGuardianNameInput(e.target.value);
                          if (detailsError) setDetailsError(null);
                        }}
                        placeholder="Optional guardian name"
                        className="h-8 w-full rounded-md border border-[#D4D8E8] px-2.5 text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="drawer-edit-guardian-email"
                        className="mb-1 block text-[11px] font-semibold text-[#000000]"
                      >
                        Guardian Email <span className="font-normal text-slate-400">(optional)</span>
                      </label>
                      <input
                        id="drawer-edit-guardian-email"
                        type="email"
                        value={guardianEmailInput}
                        onChange={(e) => {
                          setGuardianEmailInput(e.target.value);
                          if (detailsError) setDetailsError(null);
                        }}
                        placeholder="guardian@example.com"
                        className="h-8 w-full rounded-md border border-[#D4D8E8] px-2.5 text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="drawer-edit-phone"
                        className="mb-1 block text-[11px] font-semibold text-[#000000]"
                      >
                        Contact Phone <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="drawer-edit-phone"
                        type="tel"
                        required
                        value={phoneInput}
                        onChange={(e) => {
                          setPhoneInput(e.target.value);
                          if (detailsError) setDetailsError(null);
                        }}
                        placeholder="+92 300 4128901"
                        className="h-8 w-full rounded-md border border-[#D4D8E8] px-2.5 text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="drawer-edit-gender"
                        className="mb-1 block text-[11px] font-semibold text-[#000000]"
                      >
                        Gender <span className="text-rose-500">*</span>
                      </label>
                      <select
                        id="drawer-edit-gender"
                        required
                        value={genderInput}
                        onChange={(e) => {
                          setGenderInput(e.target.value as StudentGender | '');
                          if (detailsError) setDetailsError(null);
                        }}
                        className="h-8 w-full rounded-md border border-[#D4D8E8] bg-white px-2.5 text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
                      >
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="drawer-edit-driver"
                        className="mb-1 block text-[11px] font-semibold text-[#000000]"
                      >
                        Transport / Van &amp; Driver
                      </label>
                      <select
                        id="drawer-edit-driver"
                        value={driverIdInput}
                        onChange={(e) => {
                          setDriverIdInput(e.target.value);
                          if (detailsError) setDetailsError(null);
                        }}
                        className="h-8 w-full rounded-md border border-[#D4D8E8] bg-white px-2.5 text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
                      >
                        <option value="">No School Transport / Self Pick-up</option>
                        {sortedCampusDrivers.map((drv) => (
                          <option key={drv.id} value={drv.id}>
                            {formatDriverSelectOption(drv)}
                            {drv.status === 'INACTIVE' ? ' [Inactive]' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                    {showFinancials && (
                    <div className="sm:col-span-2">
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <label
                          htmlFor="drawer-edit-monthly-fee"
                          className="text-[11px] font-semibold text-[#000000]"
                        >
                          Monthly Tuition Fee (PKR) <span className="text-rose-500">*</span>
                        </label>
                        <span className="inline-flex items-center gap-1 rounded bg-[#000000] px-1.5 py-0.5 text-[9px] font-bold text-white">
                          <Lock className="h-2.5 w-2.5" />
                          <span>Principal-Only</span>
                        </span>
                      </div>
                      <div className="relative">
                        <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-[11px] font-bold text-slate-500">
                          PKR
                        </span>
                        <input
                          id="drawer-edit-monthly-fee"
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          autoComplete="off"
                          required
                          value={monthlyFeeInput}
                          onWheel={(e) => e.currentTarget.blur()}
                          onChange={(e) => {
                            setMonthlyFeeInput(e.target.value.replace(/\D/g, ''));
                            if (detailsError) setDetailsError(null);
                          }}
                          placeholder="e.g., 5500"
                          className="no-spinner h-8 w-full rounded-md border border-[#D4D8E8] bg-white pl-10 pr-2.5 font-mono text-xs font-bold text-[#000000] tabular-nums placeholder:font-normal placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none"
                        />
                      </div>
                    </div>
                    )}
                  </div>
                  {detailsError && (
                    <p className="text-[11px] font-medium text-rose-600">{detailsError}</p>
                  )}
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDetails(false);
                        setDetailsError(null);
                      }}
                      className="h-8 rounded-md border border-[#D4D8E8] px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="h-8 rounded-md bg-[#0023BC] px-3 text-xs font-semibold text-white hover:bg-[#001B91]"
                    >
                      Save Details
                    </button>
                  </div>
                </form>
              )}
            </section>

            {/* Student Portal Login Credentials */}
            <section className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF]/50 p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-[#0023BC]" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">
                    Student Portal Login Credentials
                  </h3>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCopyCredentials}
                    className="inline-flex items-center gap-1 rounded-md border border-[#C7D2FE] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0023BC] transition-colors hover:bg-[#EEF2FF]"
                  >
                    {copied ? (
                      <Check className="h-3 w-3 text-emerald-600" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    <span>{copied ? 'Copied' : 'Copy Credentials'}</span>
                  </button>
                  {isSchoolAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setResetOpen((prev) => !prev);
                        setNewPasswordInput(generateRandomStudentPassword());
                        setResetError(null);
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-[#D4D8E8] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#000000] transition-colors hover:bg-slate-50"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reset Password</span>
                    </button>
                  )}
                </div>
              </div>

              <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                <div className="rounded-lg border border-[#D4D8E8] bg-white px-3 py-2">
                  <dt className="text-[11px] text-slate-500">Login ID</dt>
                  <dd className="mt-0.5 truncate font-mono font-semibold text-[#000000]">
                    {student.loginId}
                  </dd>
                </div>
                <div className="rounded-lg border border-[#D4D8E8] bg-white px-3 py-2">
                  <dt className="text-[11px] text-slate-500">Password</dt>
                  <dd className="mt-0.5 flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-[#000000]">
                      {showPassword ? student.password : '••••••••'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="rounded p-0.5 text-slate-400 hover:text-[#0023BC]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </dd>
                </div>
              </dl>

              {isSchoolAdmin && resetOpen && (
                <form
                  onSubmit={handleResetSubmit}
                  className="mt-3 space-y-2.5 rounded-lg border border-[#C7D2FE] bg-white p-3"
                >
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="drawer-reset-password"
                      className="text-[11px] font-semibold text-[#000000]"
                    >
                      Set New Student Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setNewPasswordInput(generateRandomStudentPassword())}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0023BC] hover:underline"
                    >
                      <Dices className="h-3 w-3" />
                      Generate Random
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      id="drawer-reset-password"
                      type="text"
                      value={newPasswordInput}
                      onChange={(e) => {
                        setNewPasswordInput(e.target.value);
                        if (resetError) setResetError(null);
                      }}
                      placeholder="Enter new password (min 4 chars)"
                      className="h-8 min-w-[160px] flex-1 rounded-md border border-[#D4D8E8] px-2.5 font-mono text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setResetOpen(false)}
                      className="h-8 rounded-md border border-[#D4D8E8] px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="h-8 rounded-md bg-[#0023BC] px-3 text-xs font-semibold text-white hover:bg-[#001B91]"
                    >
                      Save Password
                    </button>
                  </div>
                  {resetError && (
                    <p className="text-[11px] font-medium text-rose-600">{resetError}</p>
                  )}
                </form>
              )}
            </section>

            {/* Attendance Summary */}
            <section className="rounded-xl border border-[#D4D8E8] bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ClipboardCheck className="h-4 w-4 text-[#0023BC]" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">
                    Attendance Summary
                  </h3>
                </div>
                <span className="text-xs font-semibold tabular-nums text-[#0023BC]">
                  {attendanceStats.rate !== null ? `${attendanceStats.rate}% Rate` : 'No logs yet'}
                </span>
              </div>

              {attendanceStats.total === 0 ? (
                <p className="rounded-lg border border-dashed border-[#D4D8E8] bg-[#F4F6FC] px-3 py-4 text-center text-xs text-slate-500">
                  No attendance marked yet for this student. Mark daily attendance in Student
                  Attendance.
                </p>
              ) : (
                <div className="grid grid-cols-4 gap-2 text-center tabular-nums">
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-2 py-2.5">
                    <p className="text-base font-bold text-emerald-700">
                      {attendanceStats.present}
                    </p>
                    <p className="text-[10px] font-medium text-emerald-700">Present</p>
                  </div>
                  <div className="rounded-lg border border-amber-200 bg-amber-50/70 px-2 py-2.5">
                    <p className="text-base font-bold text-amber-700">{attendanceStats.late}</p>
                    <p className="text-[10px] font-medium text-amber-700">Late</p>
                  </div>
                  <div className="rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] px-2 py-2.5">
                    <p className="text-base font-bold text-[#0023BC]">{attendanceStats.leave}</p>
                    <p className="text-[10px] font-medium text-[#0023BC]">Leave</p>
                  </div>
                  <div className="rounded-lg border border-rose-200 bg-rose-50/70 px-2 py-2.5">
                    <p className="text-base font-bold text-rose-700">{attendanceStats.absent}</p>
                    <p className="text-[10px] font-medium text-rose-700">Absent</p>
                  </div>
                </div>
              )}
            </section>

            {/* Published Marks */}
            <section className="rounded-xl border border-[#D4D8E8] bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-[#0023BC]" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#000000]">
                    Published Exam Results
                  </h3>
                </div>
                {studentMarks.averagePct !== null && (
                  <span className="rounded-full border border-[#C7D2FE] bg-[#EEF2FF] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#0023BC]">
                    Avg {studentMarks.averagePct}% (
                    {computeGradeFromPercentage(studentMarks.averagePct)})
                  </span>
                )}
              </div>

              {studentMarks.published.length === 0 ? (
                <p className="rounded-lg border border-dashed border-[#D4D8E8] bg-[#F4F6FC] px-3 py-4 text-center text-xs text-slate-500">
                  No published exam marks yet.
                  {studentMarks.draftCount > 0
                    ? ` (${studentMarks.draftCount} draft ${
                        studentMarks.draftCount === 1 ? 'score' : 'scores'
                      } pending publish)`
                    : ' Upload marks in Marks & Results.'}
                </p>
              ) : (
                <div className="divide-y divide-[#D4D8E8] rounded-lg border border-[#D4D8E8]">
                  {studentMarks.published.map((mark) => {
                    const pct =
                      mark.totalMarks > 0
                        ? Math.round((mark.obtainedMarks / mark.totalMarks) * 100)
                        : 0;
                    const grade = computeGradeFromPercentage(pct);
                    return (
                      <div
                        key={mark.id}
                        className="flex items-center justify-between px-3 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#000000]">{mark.subject}</p>
                          <p className="text-[11px] text-slate-500">{mark.examName}</p>
                        </div>
                        <div className="flex items-center gap-2.5 tabular-nums">
                          <span className="font-semibold text-[#000000]">
                            {mark.obtainedMarks} / {mark.totalMarks}
                          </span>
                          <span className="rounded border border-[#C7D2FE] bg-[#EEF2FF] px-1.5 py-0.5 text-[11px] font-semibold text-[#0023BC]">
                            {grade}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Footer Shortcuts */}
          <div className="flex items-center justify-between gap-2 border-t border-[#D4D8E8] bg-[#F4F6FC] px-6 py-3.5">
            <Link
              to="/dashboard/attendance/students"
              onClick={onClose}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-white px-3 py-2 text-xs font-semibold text-[#000000] transition-colors hover:border-[#C7D2FE] hover:bg-[#EEF2FF] hover:text-[#0023BC]"
            >
              <ClipboardCheck className="h-3.5 w-3.5" />
              Attendance
            </Link>
            <Link
              to="/dashboard/marks"
              onClick={onClose}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0023BC] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#001B91]"
            >
              <Award className="h-3.5 w-3.5" />
              Marks
            </Link>
            <button
              type="button"
              onClick={handleOpenIdCard}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#B8F00F] px-3 py-2 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09]"
            >
              <IdCard className="h-3.5 w-3.5" />
              ID Card
            </button>
          </div>
        </div>
      </div>

      {!onGenerateIdCard && (
        <StudentIdCardModal
          student={localIdCardOpen ? student : null}
          onClose={() => setLocalIdCardOpen(false)}
        />
      )}
    </>
  );
}
