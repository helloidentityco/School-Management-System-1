import { useEffect, useRef } from 'react';
import {
  Building2,
  Download,
  IdCard,
  MapPin,
  Phone,
  Printer,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  StudentRecord,
  getStudentContactPhone,
  getStudentFatherName,
  isMainSchool,
} from '../../lib/types';
import { downloadStudentIdCardPdf } from '../../lib/student-id-card-pdf';

interface StudentIdCardModalProps {
  student: StudentRecord | null;
  onClose: () => void;
}

function getInitials(name: string): string {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function StudentIdCardModal({ student, onClose }: StudentIdCardModalProps) {
  const { activeSchool, parentSchool, schools, showToast } = useTenant();
  const printTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (!student) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [student, onClose]);

  useEffect(() => {
    return () => {
      document.body.classList.remove('printing-id-card');
      if (printTimeoutRef.current !== null) {
        window.clearTimeout(printTimeoutRef.current);
      }
    };
  }, []);

  if (!student) return null;

  const campus = schools.find((s) => s.id === student.schoolId) ?? activeSchool;
  const resolvedParentSchool =
    campus.parentSchoolId !== null
      ? schools.find((s) => s.id === campus.parentSchoolId) ?? parentSchool
      : null;
  const mainCampusFlag = isMainSchool(campus);

  const handlePrint = () => {
    document.body.classList.add('printing-id-card');

    const cleanup = () => {
      document.body.classList.remove('printing-id-card');
      window.removeEventListener('afterprint', cleanup);
      if (printTimeoutRef.current !== null) {
        window.clearTimeout(printTimeoutRef.current);
        printTimeoutRef.current = null;
      }
    };

    window.addEventListener('afterprint', cleanup);
    window.print();
    printTimeoutRef.current = window.setTimeout(cleanup, 1200);
  };

  const handleDownloadPdf = () => {
    try {
      const result = downloadStudentIdCardPdf(
        student,
        campus,
        resolvedParentSchool?.name ?? null
      );
      showToast({
        title: 'Student ID Card PDF downloaded',
        description: `Saved ${result.fileName} (${Math.max(1, Math.round(result.byteSize / 1024))} KB).`,
        variant: 'success',
      });
    } catch {
      showToast({
        title: 'Could not generate PDF',
        description: 'Please try Print ID Card or retry the PDF download.',
        variant: 'warning',
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#000000]/55 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-id-card-modal-title"
    >
      <div
        className="flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Chrome Header (hidden on print) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#D4D8E8] bg-[#F4F6FC] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C7D2FE] bg-[#0023BC] text-white">
              <IdCard className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="student-id-card-modal-title"
                className="text-base font-bold tracking-tight text-[#000000]"
              >
                Official Student ID Card
              </h2>
              <p className="text-xs text-slate-600">
                {student.name} · <span className="font-mono font-semibold text-[#0023BC]">{student.admissionNo}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0023BC] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#001B91]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print ID Card
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#B8F00F] px-3.5 py-2 text-xs font-bold text-[#000000] shadow-xs transition-colors hover:bg-[#A6DB09]"
            >
              <Download className="h-3.5 w-3.5" />
              Download PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Student ID Card modal"
              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-[#000000]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Preview Stage */}
        <div className="overflow-y-auto bg-[#EEF2FF]/60 p-5 sm:p-7">
          {/* Printable Official Student ID Card */}
          <div
            id="student-id-card-printable"
            className="print-paper-surface mx-auto w-full max-w-[580px] overflow-hidden rounded-2xl border-2 border-[#0023BC] bg-white shadow-lg"
          >
            {/* Card Royal Blue Header */}
            <div className="bg-[#0023BC] px-5 py-4 text-white">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      <Building2 className="h-3 w-3 text-[#B8F00F]" />
                      {mainCampusFlag ? 'Main School' : 'Branch Campus'}
                    </span>
                  </div>
                  <h3 className="mt-2 truncate text-lg font-extrabold tracking-tight text-white">
                    {campus.name}
                  </h3>
                  <p className="mt-0.5 truncate text-[11px] text-indigo-100">
                    {resolvedParentSchool
                      ? `${resolvedParentSchool.name} · ${campus.city}`
                      : `${campus.city} · Official Academic Campus`}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#B8F00F]" />
                    <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-white">
                      Student Identity Card
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Lime Green Signature Divider */}
            <div className="h-1.5 w-full bg-[#B8F00F]" />

            {/* Card Body */}
            <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-[136px_1fr]">
              {/* Left Portrait Column */}
              <div className="flex flex-col items-center">
                <div className="relative h-[164px] w-[132px] overflow-hidden rounded-xl border-2 border-[#0023BC] bg-[#EEF2FF] shadow-xs">
                  {student.photoUrl ? (
                    <img
                      src={student.photoUrl}
                      alt={`${student.name} passport photo`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#EEF2FF] to-[#DDE5FF] p-2 text-center">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#B8F00F] bg-[#0023BC] text-xl font-extrabold text-white shadow-xs">
                        {getInitials(student.name)}
                      </div>
                      <span className="mt-2 text-[9px] font-bold uppercase tracking-wider text-[#0023BC]">
                        Passport Photo
                      </span>
                    </div>
                  )}
                </div>

                {/* Active Student Badge */}
                <div className="mt-2.5 w-[132px] rounded-md bg-[#B8F00F] px-2 py-1 text-center text-[10px] font-extrabold uppercase tracking-wider text-[#000000]">
                  ACTIVE STUDENT
                </div>

                {/* Highlighted Roll Number Chip */}
                <div className="mt-2 w-[132px] rounded-md border border-[#C7D2FE] bg-[#F4F6FC] px-2 py-1 text-center font-mono text-xs font-extrabold tabular-nums text-[#0023BC]">
                  {student.admissionNo}
                </div>
              </div>

              {/* Right Details Column — 5 Exact Official Fields */}
              <div className="flex flex-col justify-center">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Student Full Name
                  </p>
                  <p className="mt-0.5 text-xl font-extrabold leading-tight tracking-tight text-[#000000]">
                    {student.name}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-4 border-t border-[#D4D8E8] pt-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Student ID / Roll No
                      </p>
                      <p className="mt-1 font-mono text-sm font-extrabold tabular-nums text-[#0023BC]">
                        {student.admissionNo}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Gender
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#000000]">
                        {student.gender || 'Not Specified'}
                      </p>
                    </div>

                    <div>
                      <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        <User className="h-3 w-3 text-[#0023BC]" />
                        Father Name
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#000000]">
                        {getStudentFatherName(student)}
                      </p>
                    </div>

                    <div>
                      <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        <Phone className="h-3 w-3 text-[#0023BC]" />
                        Emergency Contact
                      </p>
                      <p className="mt-1 font-mono text-xs font-bold tabular-nums text-[#000000]">
                        {getStudentContactPhone(student)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Official Footer & Principal Signature Line */}
            <div className="flex flex-wrap items-end justify-between gap-4 border-t border-[#D4D8E8] bg-[#F4F6FC] px-5 py-3.5">
              <div className="space-y-0.5 text-[11px] text-slate-600">
                <p className="flex items-center gap-1.5 font-semibold text-[#000000]">
                  <MapPin className="h-3 w-3 text-[#0023BC]" />
                  {campus.name} · {campus.city}
                </p>
                <p className="tabular-nums text-[10px] text-slate-500">
                  Campus Office: {campus.phone} · If found, please return to School Office.
                </p>
              </div>

              <div className="min-w-[155px] text-center">
                <div className="mb-1 border-b border-dashed border-slate-400 pt-4" />
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#000000]">
                  Principal Signature & Stamp
                </p>
                <p className="text-[10px] font-medium text-slate-500">{campus.adminName}</p>
              </div>
            </div>
          </div>

          <p className="no-print mt-4 text-center text-[11px] text-slate-500">
            Click <strong>Print ID Card</strong> for clean print output or{' '}
            <strong>Download PDF</strong> to save{' '}
            <code className="font-mono font-semibold text-[#0023BC]">
              Student-ID-Card-{student.admissionNo.replace(/[^A-Za-z0-9_-]/g, '-')}.pdf
            </code>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
