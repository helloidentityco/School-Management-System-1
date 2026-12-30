'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Loader2,
  LogIn,
  LogOut,
  MapPin,
  ShieldAlert,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  computeWorkedDurationLabel,
  formatShiftWindowPKT,
  formatTime12PKT,
  getCurrentKarachiDateIso,
  getCurrentKarachiHHMM,
  normalizeGraceMinutes,
  normalizeShiftEndTime,
  normalizeShiftStartTime,
} from '../../lib/attendance-utils';
import {
  clampGeofenceRadius,
  formatGeolocationErrorMessage,
  isGeofenceConfigured,
} from '../../lib/geofence-utils';
import { isDriverStaffRecord } from '../../lib/types';

/**
 * Mobile-friendly self-attendance card for school employees
 * (teachers/staff linked to `currentStaffMember` inside `activeSchool.id`).
 * HR-created Driver accounts are strictly exempt from Campus GPS geofencing.
 * `STUDENT_PARENT` and `SUPER_ADMIN` roles are never rendered or eligible.
 */
export function MobileSelfAttendanceCard() {
  const {
    activeRole,
    activeSchool,
    currentStaffMember,
    isDriverSession,
    activeEmployeeAttendance,
    recordSelfGpsAttendance,
  } = useTenant();

  const [busyAction, setBusyAction] = useState<'CHECK_IN' | 'CHECK_OUT' | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [nowHHMM, setNowHHMM] = useState<string | null>(null);
  const [todayPKT, setTodayPKT] = useState<string>('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncTime = () => {
      setNowHHMM(getCurrentKarachiHHMM());
      setTodayPKT(getCurrentKarachiDateIso());
    };
    syncTime();
    const timer = window.setInterval(syncTime, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const todayRecord = useMemo(() => {
    if (!currentStaffMember) return null;
    return (
      activeEmployeeAttendance.find(
        (rec) =>
          rec.schoolId === activeSchool.id &&
          rec.staffId === currentStaffMember.id &&
          rec.date === todayPKT
      ) ?? null
    );
  }, [activeEmployeeAttendance, activeSchool.id, currentStaffMember, todayPKT]);

  const isLinkedInActiveSchool = Boolean(
    currentStaffMember && currentStaffMember.schoolId === activeSchool.id
  );

  // Strict RBAC gate: only hide for non-employee roles (Student/Parent and Platform Super Admin).
  if (activeRole === 'STUDENT_PARENT' || activeRole === 'SUPER_ADMIN') {
    return null;
  }

  // Always render card for Teacher/Staff views even when account is not yet linked to an HR record.
  if (!isLinkedInActiveSchool || !currentStaffMember) {
    return (
      <div className="block w-full rounded-xl border border-amber-200 bg-white p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0023BC] text-[#B8F00F]">
              <MapPin className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-sm font-bold text-[#000000]">
                Mobile Self-Attendance (GPS)
              </h2>
              <p className="text-[11px] text-slate-500">{activeSchool.name}</p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center rounded-md bg-amber-50 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-800 ring-1 ring-inset ring-amber-200 whitespace-nowrap">
            Not Linked
          </span>
        </div>

        <div
          role="status"
          className="mt-3.5 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-900"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>
            Attendance unavailable — your account is not linked to an active staff record in this
            school. Ask Admin to match your email in HR &amp; Staff.
          </span>
        </div>
      </div>
    );
  }

  const isDriver = isDriverSession || isDriverStaffRecord(currentStaffMember);
  const geofence = activeSchool.attendanceGeofence;
  const configured = isGeofenceConfigured(geofence);
  const enabled = Boolean(geofence?.enabled && configured);
  const radiusMeters = clampGeofenceRadius(geofence?.radiusMeters);

  const shiftStart = normalizeShiftStartTime(currentStaffMember.shiftStartTime);
  const shiftEnd = normalizeShiftEndTime(currentStaffMember.shiftEndTime);
  const graceMinutes = normalizeGraceMinutes(currentStaffMember.graceMinutes);

  const liveDuration = todayRecord?.checkInTime
    ? computeWorkedDurationLabel(
        todayRecord.checkInTime,
        todayRecord.checkOutTime ?? nowHHMM ?? undefined
      )
    : null;

  const canCheckIn = (isDriver || enabled) && !todayRecord?.checkInTime && busyAction === null;
  const canCheckOut = (isDriver || enabled) && !todayRecord?.checkOutTime && busyAction === null;

  const handleGpsAction = (action: 'CHECK_IN' | 'CHECK_OUT') => {
    setFeedback(null);

    if (isDriver) {
      setBusyAction(action);
      const res = recordSelfGpsAttendance({ action });
      if (res.ok) {
        setFeedback({
          type: 'success',
          message:
            action === 'CHECK_IN'
              ? `Checked in (${res.status}) at ${formatTime12PKT(res.timePKT)} PKT · Driver GPS-Exempt.`
              : `Checked out at ${formatTime12PKT(res.timePKT)} PKT · Driver GPS-Exempt.`,
        });
      } else {
        setFeedback({
          type: 'error',
          message: res.error || 'Could not record Driver attendance.',
        });
      }
      setBusyAction(null);
      return;
    }

    if (!configured || !enabled) {
      setFeedback({
        type: 'error',
        message: !configured
          ? 'Campus GPS location is not configured yet. Ask your School Admin to set campus coordinates.'
          : 'Mobile GPS attendance is currently disabled for this campus.',
      });
      return;
    }

    if (
      typeof window === 'undefined' ||
      typeof navigator === 'undefined' ||
      !navigator.geolocation
    ) {
      setFeedback({
        type: 'error',
        message: 'GPS geolocation is not supported on this device/browser.',
      });
      return;
    }

    setBusyAction(action);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const res = recordSelfGpsAttendance({
          action,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracyMeters: position.coords.accuracy,
        });

        if (res.ok) {
          setFeedback({
            type: 'success',
            message:
              action === 'CHECK_IN'
                ? `Checked in (${res.status}) at ${formatTime12PKT(res.timePKT)} PKT · ${
                    res.distanceMeters ?? 0
                  }m from campus.`
                : `Checked out at ${formatTime12PKT(res.timePKT)} PKT · ${
                    res.distanceMeters ?? 0
                  }m from campus.`,
          });
        } else {
          setFeedback({
            type: 'error',
            message: res.error || 'Could not verify campus location.',
          });
        }
        setBusyAction(null);
      },
      (geoError) => {
        setFeedback({
          type: 'error',
          message: formatGeolocationErrorMessage(geoError),
        });
        setBusyAction(null);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  return (
    <div className="block w-full rounded-xl border border-[#C7D2FE] bg-white p-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0023BC] text-[#B8F00F]">
            <MapPin className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold text-[#000000]">
              {isDriver ? 'Driver Self-Attendance' : 'Mobile Self-Attendance (GPS)'}
            </h2>
            <p className="text-[11px] text-slate-500">
              {activeSchool.name}
              {!isDriver && geofence?.label ? ` · ${geofence.label}` : ''}
            </p>
          </div>
        </div>
        <span
          className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 font-mono text-[10px] font-bold whitespace-nowrap ${
            isDriver
              ? 'bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-200'
              : enabled
              ? 'bg-[#B8F00F] text-[#000000]'
              : 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200'
          }`}
        >
          {isDriver
            ? 'Driver · GPS Exempt'
            : enabled
            ? `GPS · ${radiusMeters}m`
            : 'Campus GPS Not Configured'}
        </span>
      </div>

      {/* Shift & Today Summary */}
      <div className="mt-3.5 rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#000000] tabular-nums">
            <Clock className="h-3 w-3 text-[#0023BC]" />
            {formatShiftWindowPKT(shiftStart, shiftEnd)}
          </span>
          <span className="font-mono text-[10px] font-semibold text-slate-600 tabular-nums">
            Grace: {graceMinutes}m
          </span>
        </div>

        <div className="mt-2.5 grid grid-cols-3 gap-2">
          <div className="rounded-md border border-[#D4D8E8] bg-white px-2.5 py-2">
            <p className="text-[10px] font-semibold text-slate-500">Status</p>
            <p
              className={`mt-0.5 font-mono text-xs font-bold ${
                todayRecord?.status === 'Present'
                  ? 'text-emerald-700'
                  : todayRecord?.status === 'Late'
                  ? 'text-orange-700'
                  : todayRecord?.status === 'Absent'
                  ? 'text-rose-700'
                  : todayRecord?.status === 'On Leave'
                  ? 'text-amber-700'
                  : 'text-slate-600'
              }`}
            >
              {todayRecord?.status ?? 'Pending'}
            </p>
          </div>

          <div className="rounded-md border border-[#D4D8E8] bg-white px-2.5 py-2">
            <p className="text-[10px] font-semibold text-slate-500">Check-In (PKT)</p>
            <p className="mt-0.5 font-mono text-xs font-bold text-[#000000] tabular-nums">
              {todayRecord?.checkInTime ? formatTime12PKT(todayRecord.checkInTime) : '—'}
            </p>
          </div>

          <div className="rounded-md border border-[#D4D8E8] bg-white px-2.5 py-2">
            <p className="text-[10px] font-semibold text-slate-500">Check-Out (PKT)</p>
            <p className="mt-0.5 font-mono text-xs font-bold text-[#000000] tabular-nums">
              {todayRecord?.checkOutTime ? formatTime12PKT(todayRecord.checkOutTime) : '—'}
            </p>
            {todayRecord?.autoCheckedOut && (
              <span
                title="System Auto Check-Out (05:00 PM PKT)"
                className="mt-1 inline-flex items-center rounded bg-slate-100 px-1 py-0.5 font-mono text-[9px] font-bold text-slate-600 ring-1 ring-inset ring-slate-200 whitespace-nowrap"
              >
                Auto {formatTime12PKT(todayRecord.checkOutTime)}
              </span>
            )}
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-600 tabular-nums">
          <span>
            {liveDuration
              ? `Worked: ${liveDuration}${todayRecord?.checkOutTime ? '' : ' (live)'}`
              : `Date: ${todayPKT} (PKT)`}
          </span>
          {isDriver || (todayRecord?.remarks && /gps exempt/i.test(todayRecord.remarks)) ? (
            <span className="font-bold text-emerald-700">GPS Exempt</span>
          ) : (
            todayRecord?.source === 'MOBILE_GPS' &&
            todayRecord.distanceMeters !== undefined && (
              <span className="font-bold text-[#0023BC]">
                Verified · {todayRecord.distanceMeters}m
              </span>
            )
          )}
        </div>
      </div>

      {/* Action Buttons (Mobile Touch-Friendly) */}
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => handleGpsAction('CHECK_IN')}
          disabled={!canCheckIn}
          className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-[#0023BC] px-3 text-xs font-bold text-white transition-colors hover:bg-[#001B91] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
        >
          {busyAction === 'CHECK_IN' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogIn className="h-4 w-4 text-[#B8F00F]" />
          )}
          <span>
            {todayRecord?.checkInTime
              ? 'Checked In'
              : busyAction === 'CHECK_IN'
              ? isDriver
                ? 'Saving Check-In…'
                : 'Verifying GPS…'
              : isDriver
              ? 'Check In (GPS Exempt)'
              : 'Check In (GPS)'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleGpsAction('CHECK_OUT')}
          disabled={!canCheckOut}
          className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-[#000000] bg-[#000000] px-3 text-xs font-bold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-200 disabled:text-slate-500"
        >
          {busyAction === 'CHECK_OUT' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogOut className="h-4 w-4 text-[#B8F00F]" />
          )}
          <span>
            {todayRecord?.autoCheckedOut
              ? `Auto Out ${formatTime12PKT(todayRecord.checkOutTime)}`
              : todayRecord?.checkOutTime
              ? 'Checked Out'
              : busyAction === 'CHECK_OUT'
              ? isDriver
                ? 'Saving Check-Out…'
                : 'Verifying GPS…'
              : isDriver
              ? 'Check Out (GPS Exempt)'
              : 'Check Out (GPS)'}
          </span>
        </button>
      </div>

      {/* Inline Feedback */}
      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`mt-3 flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
          ) : (
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Subtle hint when disabled/unconfigured (non-Driver only) */}
      {!feedback && !isDriver && !enabled && (
        <p className="mt-2.5 text-[11px] text-slate-500">
          {!configured
            ? 'Campus GPS coordinates have not been set by your School Admin yet.'
            : 'Mobile GPS self-attendance is paused for this campus.'}
        </p>
      )}
    </div>
  );
}
