import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Banknote,
  Building2,
  Bus,
  Hash,
  Lock,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  DriverRecord,
  DriverStatus,
  DriverTransportType,
  VAN_NAME_PRESETS,
  canViewFinancials,
  formatPKR,
  isMainSchool,
  normalizeDriverTransportType,
  toLegacyVanType,
} from '../../lib/types';
import { CampusLevelBadge } from '../ui/BrandMark';

interface AddDriverModalProps {
  open: boolean;
  onClose: () => void;
  editingDriver?: DriverRecord | null;
}

export function AddDriverModal({ open, onClose, editingDriver = null }: AddDriverModalProps) {
  const { activeRole, activeSchool, addDriver, updateDriver, hasCampusPermission } = useTenant();

  const showFinancials = canViewFinancials(activeRole) || hasCampusPermission('payroll');

  const [driverName, setDriverName] = useState('');
  const [contactNo, setContactNo] = useState('');
  const [transportType, setTransportType] = useState<DriverTransportType>('SCHOOL_VAN');
  const [vanName, setVanName] = useState('Toyota HiAce');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [routeArea, setRouteArea] = useState('');
  const [monthlySalary, setMonthlySalary] = useState('');
  const [status, setStatus] = useState<DriverStatus>('ACTIVE');
  const [error, setError] = useState<string | null>(null);

  const isEditing = Boolean(editingDriver);

  useEffect(() => {
    if (!open) return;
    if (editingDriver) {
      const normalizedType = normalizeDriverTransportType(
        editingDriver.transportType,
        editingDriver.vanType
      );
      setDriverName(editingDriver.driverName);
      setContactNo(editingDriver.contactNo);
      setTransportType(normalizedType);
      setVanName(editingDriver.vanName);
      setVehicleNumber(editingDriver.vehicleNumber);
      setRouteArea(editingDriver.routeArea ?? '');
      setMonthlySalary(
        normalizedType === 'SCHOOL_VAN' && (editingDriver.monthlySalary ?? 0) > 0
          ? String(editingDriver.monthlySalary)
          : ''
      );
      setStatus(editingDriver.status);
    } else {
      setDriverName('');
      setContactNo('');
      setTransportType('SCHOOL_VAN');
      setVanName('Suzuki Bolan');
      setVehicleNumber('');
      setRouteArea('');
      setMonthlySalary('');
      setStatus('ACTIVE');
    }
    setError(null);
  }, [open, editingDriver]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  const parsedSalary = Number(monthlySalary);
  const hasValidSalaryPreview =
    showFinancials &&
    transportType === 'SCHOOL_VAN' &&
    monthlySalary.trim().length > 0 &&
    Number.isFinite(parsedSalary) &&
    parsedSalary > 0;

  const handleSelectTransportType = (nextType: DriverTransportType) => {
    setTransportType(nextType);
    if (nextType === 'OUTSOURCED') {
      setMonthlySalary('');
    }
    if (error) setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (driverName.trim().length < 2) {
      setError('Please enter the driver full name (at least 2 characters).');
      return;
    }
    if (contactNo.trim().length < 7) {
      setError('Please enter a valid contact number (e.g., +92 300 1234567 or 0300-1234567).');
      return;
    }
    if (!vanName.trim()) {
      setError('Please specify the van name or model.');
      return;
    }
    if (vehicleNumber.trim().length < 3) {
      setError('Please enter the vehicle registration number (e.g., KHI-4821).');
      return;
    }

    let resolvedSalary: number | undefined;
    if (transportType === 'OUTSOURCED') {
      resolvedSalary = 0;
    } else if (showFinancials) {
      if (!monthlySalary.trim() || !Number.isFinite(parsedSalary) || parsedSalary <= 0) {
        setError('Please enter a valid Monthly Salary greater than PKR 0 for a School Van driver.');
        return;
      }
      resolvedSalary = Math.round(parsedSalary);
    }

    const legacyVanType = toLegacyVanType(transportType);

    if (editingDriver) {
      updateDriver(editingDriver.id, {
        driverName: driverName.trim(),
        contactNo: contactNo.trim(),
        transportType,
        vanType: legacyVanType,
        vanName: vanName.trim(),
        vehicleNumber: vehicleNumber.trim().toUpperCase(),
        routeArea: routeArea.trim(),
        ...(resolvedSalary !== undefined ? { monthlySalary: resolvedSalary } : {}),
        status,
      });
    } else {
      addDriver({
        schoolId: activeSchool.id,
        driverName: driverName.trim(),
        contactNo: contactNo.trim(),
        transportType,
        vanType: legacyVanType,
        vanName: vanName.trim(),
        vehicleNumber: vehicleNumber.trim().toUpperCase(),
        routeArea: routeArea.trim() || undefined,
        ...(resolvedSalary !== undefined ? { monthlySalary: resolvedSalary } : {}),
        status,
      });
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000]/50 p-2 sm:p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-driver-modal-title"
    >
      <div
        className="flex max-h-[90dvh] w-[95vw] sm:w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 sm:gap-4 border-b border-[#D4D8E8] px-4 sm:px-6 py-3.5 sm:py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0023BC] text-[#B8F00F]">
              <Bus className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="add-driver-modal-title"
                className="font-display text-base font-bold tracking-tight text-[#000000]"
              >
                {isEditing ? 'Edit Driver & Vehicle Details' : 'Add Driver & Pick/Drop Vehicle'}
              </h2>
              <p className="text-xs text-slate-500">
                Record school-managed or outsourced parent-managed pick &amp; drop drivers scoped to{' '}
                {activeSchool.name}.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-[#000000]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Active Campus Scope Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4D8E8] bg-[#F4F6FC] px-6 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-slate-600">
            <Building2 className="h-3.5 w-3.5 text-[#0023BC]" />
            <span className="font-semibold text-[#000000]">{activeSchool.name}</span>
            <CampusLevelBadge isMain={isMainSchool(activeSchool)} />
          </div>
          <span className="text-[11px] font-medium text-slate-500">
            Isolated to this campus roster
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-5 overflow-y-auto px-6 py-5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Driver Name & Contact No */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="driver-name"
                className="mb-1.5 block text-xs font-semibold text-[#000000]"
              >
                Driver Name <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="driver-name"
                  type="text"
                  required
                  value={driverName}
                  onChange={(e) => {
                    setDriverName(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="e.g., Muhammad Saleem"
                  className="h-10 w-full rounded-lg border border-[#D4D8E8] bg-white pl-9 pr-3 text-sm text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="driver-contact"
                className="mb-1.5 block text-xs font-semibold text-[#000000]"
              >
                Contact No <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="driver-contact"
                  type="tel"
                  required
                  value={contactNo}
                  onChange={(e) => {
                    setContactNo(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="+92 300 2458910"
                  className="h-10 w-full rounded-lg border border-[#D4D8E8] bg-white pl-9 pr-3 font-mono text-sm text-[#000000] placeholder:text-slate-400 tabular-nums focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
                />
              </div>
            </div>
          </div>

          {/* Transport Type Selector (School Van vs Outsourced) */}
          <div>
            <span className="mb-2 block text-xs font-semibold text-[#000000]">
              Transport Type (School Van vs Outsourced){' '}
              <span className="text-rose-600">*</span>
            </span>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleSelectTransportType('SCHOOL_VAN')}
                aria-pressed={transportType === 'SCHOOL_VAN'}
                className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                  transportType === 'SCHOOL_VAN'
                    ? 'border-[#0023BC] bg-[#EEF2FF] ring-1 ring-inset ring-[#0023BC]'
                    : 'border-[#D4D8E8] bg-white hover:border-slate-300'
                }`}
              >
                <div
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    transportType === 'SCHOOL_VAN'
                      ? 'bg-[#0023BC] text-[#B8F00F]'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <Bus className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-xs font-bold text-[#000000]">School Van</p>
                    <span className="rounded bg-[#0023BC] px-1.5 py-0.5 text-[10px] font-bold text-white">
                      School-Managed
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-slate-600">
                    School-owned or directly operated campus fleet vehicle
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectTransportType('OUTSOURCED')}
                aria-pressed={transportType === 'OUTSOURCED'}
                className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                  transportType === 'OUTSOURCED'
                    ? 'border-[#000000] bg-[#F7FDE6] ring-1 ring-inset ring-[#000000]'
                    : 'border-[#D4D8E8] bg-white hover:border-slate-300'
                }`}
              >
                <div
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    transportType === 'OUTSOURCED'
                      ? 'bg-[#000000] text-[#B8F00F]'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <Users className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-xs font-bold text-[#000000]">Outsourced</p>
                    <span className="rounded bg-[#000000] px-1.5 py-0.5 text-[10px] font-bold text-[#B8F00F]">
                      Parent-Managed
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-slate-600">
                    Third-party or parent-arranged pick &amp; drop van (no school salary)
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Monthly Salary (PKR) — strictly restricted to Principal, Super Admin, and Payroll-permitted Associate Admins */}
          {showFinancials && (
            transportType === 'SCHOOL_VAN' ? (
              <div className="rounded-xl border border-[#D4D8E8] bg-[#F4F6FC] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="driver-monthly-salary"
                    className="flex items-center gap-1.5 text-xs font-bold text-[#000000]"
                  >
                    <Banknote className="h-3.5 w-3.5 text-[#0023BC]" />
                    <span>
                      Monthly Salary (PKR) <span className="text-rose-600">*</span>
                    </span>
                  </label>
                  <span className="inline-flex items-center gap-1 rounded bg-[#000000] px-2 py-0.5 text-[10px] font-bold text-white">
                    <Lock className="h-2.5 w-2.5" />
                    <span>Principal-Only · School Van Payroll</span>
                  </span>
                </div>
                <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs font-bold text-slate-500">
                      PKR
                    </span>
                    <input
                      id="driver-monthly-salary"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      autoComplete="off"
                      required
                      value={monthlySalary}
                      onWheel={(e) => e.currentTarget.blur()}
                      onChange={(e) => {
                        setMonthlySalary(e.target.value.replace(/\D/g, ''));
                        if (error) setError(null);
                      }}
                      placeholder="e.g., 32000"
                      className="no-spinner h-10 w-full rounded-lg border border-[#D4D8E8] bg-white pl-12 pr-3 font-mono text-sm font-bold text-[#000000] tabular-nums placeholder:font-normal placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
                    />
                  </div>
                  {hasValidSalaryPreview && (
                    <span className="inline-flex h-10 shrink-0 items-center rounded-lg bg-[#B8F00F] px-3 font-mono text-xs font-bold text-[#000000] tabular-nums whitespace-nowrap">
                      {formatPKR(Math.round(parsedSalary))} / month
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  Type the exact monthly salary in PKR. Strictly confidential to the School Principal
                  &amp; Payroll-permitted Associate Admins—hidden from unauthorized staff and Teachers.
                </p>
              </div>
            ) : (
              <div className="flex items-start gap-3 rounded-xl border border-[#D9F285] bg-[#F7FDE6] px-4 py-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#000000]" />
                <div className="min-w-0 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-[#000000]">Outsourced · Parent Managed</span>
                    <span className="rounded bg-[#000000] px-2 py-0.5 font-mono text-[10px] font-bold text-[#B8F00F] tabular-nums">
                      PKR 0 School Salary
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600">
                    Outsourced vans are contracted directly by parents. Monthly salary is locked at
                    zero and excluded from school payroll.
                  </p>
                </div>
              </div>
            )
          )}

          {/* Van Name / Model + Vehicle Number */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="driver-van-name"
                className="mb-1.5 block text-xs font-semibold text-[#000000]"
              >
                Van Name / Model <span className="text-rose-600">*</span>
              </label>
              <input
                id="driver-van-name"
                type="text"
                required
                value={vanName}
                onChange={(e) => {
                  setVanName(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="e.g., Suzuki Bolan, Toyota HiAce"
                className="h-10 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-sm text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
              />
              {/* Quick Vehicle Model Presets */}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {VAN_NAME_PRESETS.map((preset) => {
                  const isActive = vanName.trim().toLowerCase() === preset.toLowerCase();
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setVanName(preset);
                        if (error) setError(null);
                      }}
                      className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors ${
                        isActive
                          ? 'border-[#0023BC] bg-[#0023BC] text-white'
                          : 'border-[#D4D8E8] bg-[#F4F6FC] text-slate-700 hover:border-[#0023BC] hover:text-[#0023BC]'
                      }`}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="driver-vehicle-num"
                className="mb-1.5 block text-xs font-semibold text-[#000000]"
              >
                Vehicle Number <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <Hash className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="driver-vehicle-num"
                  type="text"
                  required
                  value={vehicleNumber}
                  onChange={(e) => {
                    setVehicleNumber(e.target.value.toUpperCase());
                    if (error) setError(null);
                  }}
                  placeholder="KHI-4821"
                  className="h-10 w-full rounded-lg border border-[#D4D8E8] bg-white pl-9 pr-3 font-mono text-sm font-semibold uppercase text-[#000000] placeholder:font-normal placeholder:normal-case placeholder:text-slate-400 tabular-nums focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">
                Registration plate number (auto-uppercased, e.g., KHI-7421, LHR-908).
              </p>
            </div>
          </div>

          {/* Optional Route & Status */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="sm:col-span-8">
              <label
                htmlFor="driver-route"
                className="mb-1.5 block text-xs font-semibold text-[#000000]"
              >
                Pick &amp; Drop Route / Area{' '}
                <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="driver-route"
                  type="text"
                  value={routeArea}
                  onChange={(e) => setRouteArea(e.target.value)}
                  placeholder="e.g., Korangi Sector 5 -> Main Gate"
                  className="h-10 w-full rounded-lg border border-[#D4D8E8] bg-white pl-9 pr-3 text-sm text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
                />
              </div>
            </div>

            <div className="sm:col-span-4">
              <label
                htmlFor="driver-status"
                className="mb-1.5 block text-xs font-semibold text-[#000000]"
              >
                Status
              </label>
              <select
                id="driver-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as DriverStatus)}
                className="h-10 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-sm font-medium text-[#000000] focus:border-[#0023BC] focus:outline-none focus:ring-2 focus:ring-[#0023BC]/15"
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 border-t border-[#D4D8E8] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 items-center rounded-lg border border-[#D4D8E8] bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-[#000000]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#B8F00F] px-5 text-xs font-bold text-[#000000] transition-colors hover:bg-[#A6DB09]"
            >
              {isEditing ? (
                <>
                  <Save className="h-3.5 w-3.5" />
                  <span>Save Changes</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Add Driver</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
