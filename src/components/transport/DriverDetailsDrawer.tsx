import { useEffect, useMemo, useState } from 'react';
import {
  Banknote,
  Building2,
  Bus,
  Edit3,
  Lock,
  MapPin,
  Phone,
  Receipt,
  ShieldCheck,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  DriverRecord,
  canViewFinancials,
  formatNumber,
  formatPKR,
  getDriverTransportLabel,
  isAdminRole,
  isEligibleForDriverPayslip,
  isMainSchool,
  isStudentAssignedToTeacher,
  normalizeDriverTransportType,
} from '../../lib/types';
import {
  formatClassSectionBreakdown,
  getDriverBreakdownForStudents,
} from '../../lib/transport-utils';
import { CampusLevelBadge } from '../ui/BrandMark';
import { DriverPayslipModal } from './DriverPayslipModal';

interface DriverDetailsDrawerProps {
  driver: DriverRecord | null;
  onClose: () => void;
  onEdit?: (driver: DriverRecord) => void;
  onOpenPayslip?: (driver: DriverRecord) => void;
}

export function DriverDetailsDrawer({
  driver,
  onClose,
  onEdit,
  onOpenPayslip,
}: DriverDetailsDrawerProps) {
  const {
    activeRole,
    activeSchool,
    activeStudents,
    activeDrivers,
    currentStaffMember,
    assignStudentToDriver,
    hasCampusPermission,
  } = useTenant();

  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [assignError, setAssignError] = useState<string | null>(null);
  const [localPayslipOpen, setLocalPayslipOpen] = useState(false);

  useEffect(() => {
    setSelectedStudentId('');
    setAssignError(null);
    setLocalPayslipOpen(false);
  }, [driver?.id]);

  useEffect(() => {
    if (!driver) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [driver, onClose]);

  const canManage = isAdminRole(activeRole) || hasCampusPermission('transport');
  const showFinancials = canViewFinancials(activeRole) || hasCampusPermission('payroll');
  const isTeacher = activeRole === 'TEACHER';

  const driverVehicleMap = useMemo(() => {
    const map = new Map<string, DriverRecord>();
    for (const drv of activeDrivers) {
      map.set(drv.id, drv);
    }
    return map;
  }, [activeDrivers]);

  const { visibleAssignedStudents, assignableStudents, breakdownLabel } = useMemo(() => {
    if (!driver) {
      return { visibleAssignedStudents: [], assignableStudents: [], breakdownLabel: '' };
    }

    const assigned = activeStudents
      .filter((stu) => stu.assignedDriverId === driver.id)
      .sort((a, b) => a.name.localeCompare(b.name));

    const scopedAssigned = isTeacher
      ? assigned.filter((stu) => isStudentAssignedToTeacher(stu, currentStaffMember))
      : assigned;

    const availableToAssign = canManage
      ? activeStudents
          .filter((stu) => stu.assignedDriverId !== driver.id)
          .sort((a, b) => a.name.localeCompare(b.name))
      : [];

    const breakdown = getDriverBreakdownForStudents(scopedAssigned);

    return {
      visibleAssignedStudents: scopedAssigned,
      assignableStudents: availableToAssign,
      breakdownLabel: formatClassSectionBreakdown(breakdown),
    };
  }, [driver, activeStudents, isTeacher, currentStaffMember, canManage]);

  // Strict RBAC guard: teachers cannot inspect a van carrying zero students from their classes
  if (!driver) return null;
  if (isTeacher && visibleAssignedStudents.length === 0) return null;

  const transportType = normalizeDriverTransportType(driver.transportType, driver.vanType);
  const isSchoolVan = transportType === 'SCHOOL_VAN';
  const canOpenDriverPayslip = showFinancials && isEligibleForDriverPayslip(driver);

  const handleOpenPayslip = () => {
    if (!canOpenDriverPayslip) return;
    if (onOpenPayslip) {
      onClose();
      onOpenPayslip(driver);
    } else {
      setLocalPayslipOpen(true);
    }
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAssignError(null);
    if (!selectedStudentId) {
      setAssignError('Please select a student to assign to this vehicle.');
      return;
    }
    const res = assignStudentToDriver(selectedStudentId, driver.id);
    if (!res.ok) {
      setAssignError(res.error ?? 'Could not assign student to driver.');
      return;
    }
    setSelectedStudentId('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#000000]/45 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="driver-details-drawer-title"
    >
      <div
        className="flex h-[100dvh] sm:h-full w-full max-w-2xl flex-col border-l border-[#D4D8E8] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 sm:gap-4 border-b border-[#D4D8E8] px-4 sm:px-6 py-3.5 sm:py-4">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                isSchoolVan
                  ? 'bg-[#0023BC] text-[#B8F00F]'
                  : 'bg-[#000000] text-[#B8F00F]'
              }`}
            >
              {isSchoolVan ? <Bus className="h-5 w-5" /> : <Users className="h-5 w-5" />}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="driver-details-drawer-title"
                  className="font-display text-lg font-bold text-[#000000]"
                >
                  {driver.driverName}
                </h2>
                <span
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                    isSchoolVan
                      ? 'bg-[#0023BC] text-white'
                      : 'bg-[#000000] text-[#B8F00F]'
                  }`}
                >
                  {getDriverTransportLabel(driver)}
                </span>
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                    driver.status === 'ACTIVE'
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200'
                      : 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200'
                  }`}
                >
                  {driver.status === 'ACTIVE' ? 'Active' : 'Inactive'}
                </span>
              </div>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <span className="font-mono font-bold text-[#000000] tabular-nums">
                  {driver.vehicleNumber}
                </span>
                <span aria-hidden="true">·</span>
                <span>{driver.vanName}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                  <Phone className="h-3 w-3 text-[#0023BC]" />
                  {driver.contactNo}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {canOpenDriverPayslip && (
              <button
                type="button"
                onClick={handleOpenPayslip}
                className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#B8F00F] px-2.5 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap"
              >
                <Receipt className="h-3.5 w-3.5" />
                <span>Payslip</span>
              </button>
            )}
            {canManage && onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(driver);
                }}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#D4D8E8] bg-white px-2.5 text-xs font-semibold text-[#000000] transition-colors hover:border-[#0023BC] hover:bg-[#EEF2FF] hover:text-[#0023BC]"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close driver details"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-[#000000]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Vehicle & Route Summary */}
          <section className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Building2 className="h-3.5 w-3.5 text-[#0023BC]" />
                <span className="text-xs font-bold text-[#000000]">{activeSchool.name}</span>
                <CampusLevelBadge isMain={isMainSchool(activeSchool)} />
              </div>
              <div className="flex flex-col items-end gap-0.5">
                <span className="font-mono text-xs font-bold text-[#0023BC] tabular-nums">
                  {formatNumber(visibleAssignedStudents.length)} assigned student
                  {visibleAssignedStudents.length === 1 ? '' : 's'}
                </span>
                {breakdownLabel && (
                  <span className="text-[11px] font-medium text-slate-600">{breakdownLabel}</span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
              <div>
                <p className="text-slate-500">Transport Type</p>
                <p className="mt-0.5 font-semibold text-[#000000]">
                  {isSchoolVan ? 'School Van (School-Managed)' : 'Outsourced (Parent-Managed)'}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Van &amp; Registration</p>
                <p className="mt-0.5 font-semibold text-[#000000]">
                  {driver.vanName} ·{' '}
                  <span className="font-mono tabular-nums">{driver.vehicleNumber}</span>
                </p>
              </div>
              <div>
                <p className="text-slate-500">Pick &amp; Drop Route</p>
                <p className="mt-0.5 flex items-center gap-1 font-medium text-[#000000]">
                  <MapPin className="h-3 w-3 shrink-0 text-[#0023BC]" />
                  <span>{driver.routeArea || 'Campus Pick & Drop'}</span>
                </p>
              </div>
            </div>

            {/* Monthly Salary Card — strictly restricted to Principal, Super Admin & Payroll-permitted Associate Admins */}
            {showFinancials && (
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#0023BC]/20 bg-white px-3.5 py-2.5">
                {isSchoolVan ? (
                  <>
                    <div className="flex items-center gap-2">
                      <Banknote className="h-4 w-4 shrink-0 text-[#0023BC]" />
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wide text-[#0023BC]">
                          Driver Monthly Salary
                        </p>
                        {(driver.monthlySalary ?? 0) > 0 ? (
                          <p className="font-mono text-sm font-bold text-[#000000] tabular-nums">
                            {formatPKR(driver.monthlySalary ?? 0)}{' '}
                            <span className="text-[11px] font-medium text-slate-500">/ month</span>
                          </p>
                        ) : (
                          <p className="text-xs font-semibold text-amber-800">
                            Not Set — click Edit to enter PKR salary
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded bg-[#000000] px-2 py-0.5 text-[10px] font-bold text-white">
                        <Lock className="h-2.5 w-2.5" />
                        <span>Principal-Only</span>
                      </span>
                      {canOpenDriverPayslip && (
                        <button
                          type="button"
                          onClick={handleOpenPayslip}
                          className="inline-flex items-center gap-1 rounded-md bg-[#B8F00F] px-2.5 py-1 text-[11px] font-bold text-[#000000] transition-colors hover:bg-[#A6DB09]"
                        >
                          <Receipt className="h-3 w-3" />
                          <span>Generate Payslip</span>
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-[#000000]" />
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-600">
                          Outsourced · Parent Managed
                        </p>
                        <p className="text-xs font-semibold text-[#000000]">
                          Zero school salary applies (PKR 0)
                        </p>
                      </div>
                    </div>
                    <span className="rounded bg-[#000000] px-2 py-0.5 font-mono text-[10px] font-bold text-[#B8F00F]">
                      Parent-Managed
                    </span>
                  </>
                )}
              </div>
            )}
          </section>

          {/* Teacher Scope Notice */}
          {isTeacher && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-4 py-3 text-xs text-[#000000]">
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#0023BC]" />
              <span>
                <strong>Teacher Class Scope:</strong> Showing students assigned to this vehicle from
                your assigned classes &amp; sections only.
              </span>
            </div>
          )}

          {/* Assign Student Control (SCHOOL_ADMIN & Transport-permitted SCHOOL_ASSOCIATE_ADMIN) */}
          {canManage && (
            <section className="rounded-xl border border-[#D4D8E8] bg-white p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#000000]">
                Assign Student to This Van
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Select any student in {activeSchool.name} to link or transfer them to{' '}
                <span className="font-mono font-semibold text-[#000000]">
                  {driver.vehicleNumber}
                </span>
                .
              </p>

              <form
                onSubmit={handleAssignSubmit}
                className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center"
              >
                <select
                  value={selectedStudentId}
                  onChange={(e) => {
                    setSelectedStudentId(e.target.value);
                    if (assignError) setAssignError(null);
                  }}
                  aria-label="Select student to assign"
                  className="h-9 flex-1 rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
                >
                  <option value="">
                    {assignableStudents.length > 0
                      ? 'Choose a student...'
                      : 'All campus students are already assigned to this van'}
                  </option>
                  {assignableStudents.map((stu) => {
                    const currentDriver = stu.assignedDriverId
                      ? driverVehicleMap.get(stu.assignedDriverId)
                      : null;
                    return (
                      <option key={stu.id} value={stu.id}>
                        {stu.name} ({stu.admissionNo}) — {stu.className} · {stu.section}{' '}
                        {currentDriver
                          ? `[Currently: ${currentDriver.vehicleNumber}]`
                          : '[Self Pick-up]'}
                      </option>
                    );
                  })}
                </select>
                <button
                  type="submit"
                  disabled={!selectedStudentId}
                  className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#B8F00F] px-3.5 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Assign Student</span>
                </button>
              </form>
              {assignError && (
                <p className="mt-2 text-[11px] font-medium text-rose-600">{assignError}</p>
              )}
            </section>
          )}

          {/* Assigned Students Roster */}
          <section className="overflow-hidden rounded-xl border border-[#D4D8E8] bg-white">
            <div className="flex items-center justify-between border-b border-[#D4D8E8] bg-[#F4F6FC] px-4 py-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#000000]">
                Assigned Students ({formatNumber(visibleAssignedStudents.length)})
              </h3>
              <span className="font-mono text-[11px] font-semibold text-slate-500">
                {driver.vehicleNumber}
              </span>
            </div>

            {visibleAssignedStudents.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <p className="text-xs font-semibold text-[#000000]">
                  {isTeacher
                    ? 'No students from your assigned classes are assigned to this van.'
                    : 'No students assigned to this vehicle yet.'}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  {canManage
                    ? 'Use the selector above or edit a student profile to assign pick & drop.'
                    : 'Only students in your assigned classes/sections appear here.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#D4D8E8] bg-slate-50 text-[11px] font-bold text-slate-600">
                      <th className="px-4 py-2.5">Student Name</th>
                      <th className="px-4 py-2.5">Class &amp; Section</th>
                      <th className="px-4 py-2.5">Vehicle / Van</th>
                      <th className="px-4 py-2.5">Driver</th>
                      {canManage && <th className="px-4 py-2.5 text-right">Action</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6EAF5] text-xs">
                    {visibleAssignedStudents.map((stu) => (
                      <tr key={stu.id} className="hover:bg-[#F4F6FC]/60">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#000000]">{stu.name}</p>
                          <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                            {stu.admissionNo}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-[#000000]">{stu.className}</p>
                          <p className="text-[11px] text-slate-500">{stu.section}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-mono font-bold text-[#0023BC] tabular-nums">
                            {driver.vehicleNumber}
                          </p>
                          <p className="text-[11px] text-slate-500">{driver.vanName}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-[#000000]">{driver.driverName}</p>
                          {driver.routeArea && (
                            <p className="text-[11px] text-slate-500">{driver.routeArea}</p>
                          )}
                        </td>
                        {canManage && (
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => assignStudentToDriver(stu.id, null)}
                              title={`Remove ${stu.name} from ${driver.vehicleNumber}`}
                              className="inline-flex h-7 items-center gap-1 rounded-md border border-[#D4D8E8] bg-white px-2 text-[11px] font-semibold text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                            >
                              <UserMinus className="h-3 w-3" />
                              <span>Remove</span>
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
      {canOpenDriverPayslip && !onOpenPayslip && (
        <DriverPayslipModal
          driver={localPayslipOpen ? driver : null}
          onClose={() => setLocalPayslipOpen(false)}
        />
      )}
    </div>
  );
}
