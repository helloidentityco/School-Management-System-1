'use client';

import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Crosshair,
  Loader2,
  MapPin,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { isAdminRole } from '../../lib/types';
import {
  DEFAULT_GEOFENCE_RADIUS_METERS,
  DEFAULT_MAX_ACCURACY_METERS,
  MAX_ACCURACY_METERS,
  MAX_GEOFENCE_RADIUS_METERS,
  MIN_ACCURACY_METERS,
  MIN_GEOFENCE_RADIUS_METERS,
  clampGeofenceRadius,
  clampMaxAccuracyMeters,
  formatGeolocationErrorMessage,
  isGeofenceConfigured,
  isValidCoordinatePair,
} from '../../lib/geofence-utils';

interface CampusGeofenceModalProps {
  open: boolean;
  onClose: () => void;
}

export function CampusGeofenceModal({ open, onClose }: CampusGeofenceModalProps) {
  const { activeSchool, activeRole, updateSchoolAttendanceGeofence } = useTenant();

  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState('');
  const [latInput, setLatInput] = useState('');
  const [lngInput, setLngInput] = useState('');
  const [radiusInput, setRadiusInput] = useState(String(DEFAULT_GEOFENCE_RADIUS_METERS));
  const [maxAccuracyInput, setMaxAccuracyInput] = useState(String(DEFAULT_MAX_ACCURACY_METERS));
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const cfg = activeSchool.attendanceGeofence;
    setEnabled(Boolean(cfg?.enabled));
    setLabel(cfg?.label ?? '');
    if (cfg && isValidCoordinatePair(cfg.latitude, cfg.longitude)) {
      setLatInput(String(cfg.latitude));
      setLngInput(String(cfg.longitude));
    } else {
      setLatInput('');
      setLngInput('');
    }
    setRadiusInput(String(clampGeofenceRadius(cfg?.radiusMeters ?? DEFAULT_GEOFENCE_RADIUS_METERS)));
    setMaxAccuracyInput(
      String(clampMaxAccuracyMeters(cfg?.maxAccuracyMeters ?? DEFAULT_MAX_ACCURACY_METERS))
    );
    setLocating(false);
    setError(null);
    setStatusMessage(null);
  }, [open, activeSchool.id, activeSchool.attendanceGeofence]);

  if (!open || !isAdminRole(activeRole)) return null;

  const savedCfg = activeSchool.attendanceGeofence;
  const savedConfigured = isGeofenceConfigured(savedCfg);
  const summaryLabel = !savedConfigured
    ? 'Not Configured'
    : savedCfg?.enabled
    ? `Configured · ${clampGeofenceRadius(savedCfg.radiusMeters)}m radius`
    : 'Disabled';

  const handleUseCurrentLocation = () => {
    setError(null);
    setStatusMessage(null);

    if (
      typeof window === 'undefined' ||
      typeof navigator === 'undefined' ||
      !navigator.geolocation
    ) {
      setError('Geolocation is not supported by this browser. Enter coordinates manually.');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(6));
        const lng = Number(position.coords.longitude.toFixed(6));
        const acc = Math.round(position.coords.accuracy);
        setLatInput(String(lat));
        setLngInput(String(lng));
        setStatusMessage(`Captured current coordinates (${lat}, ${lng} · ±${acc}m accuracy).`);
        setLocating(false);
      },
      (geoError) => {
        setError(formatGeolocationErrorMessage(geoError));
        setLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    const parsedLat = Number(latInput.trim());
    const parsedLng = Number(lngInput.trim());
    const hasCoords = latInput.trim() !== '' && lngInput.trim() !== '';

    if (enabled && !hasCoords) {
      setError('Campus latitude and longitude are required when enabling GPS attendance.');
      return;
    }

    if (hasCoords && !isValidCoordinatePair(parsedLat, parsedLng)) {
      setError('Enter valid coordinates (Latitude -90..90, Longitude -180..180, not 0,0).');
      return;
    }

    const radiusMeters = clampGeofenceRadius(radiusInput);
    const maxAccuracyMeters = clampMaxAccuracyMeters(maxAccuracyInput);

    const result = updateSchoolAttendanceGeofence(activeSchool.id, {
      enabled,
      latitude: hasCoords ? Number(parsedLat.toFixed(6)) : 0,
      longitude: hasCoords ? Number(parsedLng.toFixed(6)) : 0,
      radiusMeters,
      maxAccuracyMeters,
      label: label.trim() || undefined,
    });

    if (!result.ok) {
      setError(result.error || 'Could not save campus GPS settings.');
      return;
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000]/60 p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="campus-geofence-title"
    >
      <div className="flex max-h-[90dvh] w-[95vw] sm:w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white shadow-xl">
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 px-4 sm:px-6 py-3.5 sm:py-4">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0023BC] text-[#B8F00F]">
              <MapPin className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="campus-geofence-title"
                  className="font-display text-base font-bold text-[#000000]"
                >
                  Campus GPS Attendance
                </h2>
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 font-mono text-[10px] font-bold whitespace-nowrap ${
                    savedConfigured && savedCfg?.enabled
                      ? 'bg-[#B8F00F] text-[#000000]'
                      : savedConfigured
                      ? 'bg-[#EEF2FF] text-[#0023BC]'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {summaryLabel}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Per-campus geofence for{' '}
                <strong className="text-[#000000]">{activeSchool.name}</strong> · Teachers &amp; Staff
                only (Drivers exempt)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Campus GPS settings"
            className="inline-flex h-10 w-10 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-[#000000]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5">
          {/* Enable Toggle */}
          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#C7D2FE] bg-[#F4F6FC] px-4 py-3">
            <div>
              <p className="text-xs font-bold text-[#000000]">Enable Mobile GPS Attendance</p>
              <p className="text-[11px] text-slate-600">
                Allow teachers &amp; staff to Check In / Check Out inside the campus radius.
              </p>
            </div>
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="h-4 w-4 rounded border-[#D4D8E8] accent-[#0023BC]"
            />
          </label>

          {/* Optional Label */}
          <div>
            <label
              htmlFor="geofence-label"
              className="block text-xs font-semibold text-[#000000]"
            >
              Campus Gate / Location Label (Optional)
            </label>
            <input
              id="geofence-label"
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g., Main Gate, Block A Courtyard"
              className="mt-1.5 h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 text-xs text-[#000000] placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none"
            />
          </div>

          {/* Coordinates + Capture Button */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#000000]">Campus Coordinates</span>
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={locating}
                className="inline-flex h-10 sm:h-8 items-center gap-1.5 rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] px-3 text-xs font-bold text-[#0023BC] transition-colors hover:bg-[#0023BC] hover:text-white disabled:opacity-60 whitespace-nowrap"
              >
                {locating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Crosshair className="h-3.5 w-3.5" />
                )}
                <span>{locating ? 'Locating…' : 'Use Current Location'}</span>
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="geofence-lat"
                  className="block text-[11px] font-medium text-slate-500"
                >
                  Campus Latitude
                </label>
                <input
                  id="geofence-lat"
                  type="number"
                  step="any"
                  value={latInput}
                  onChange={(e) => setLatInput(e.target.value)}
                  placeholder="31.520370"
                  className="mt-1 h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs text-[#000000] tabular-nums placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="geofence-lng"
                  className="block text-[11px] font-medium text-slate-500"
                >
                  Campus Longitude
                </label>
                <input
                  id="geofence-lng"
                  type="number"
                  step="any"
                  value={lngInput}
                  onChange={(e) => setLngInput(e.target.value)}
                  placeholder="74.358749"
                  className="mt-1 h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs text-[#000000] tabular-nums placeholder:text-slate-400 focus:border-[#0023BC] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Radius & Accuracy */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="geofence-radius"
                className="block text-xs font-semibold text-[#000000]"
              >
                Allowed Radius (meters)
              </label>
              <input
                id="geofence-radius"
                type="number"
                min={MIN_GEOFENCE_RADIUS_METERS}
                max={MAX_GEOFENCE_RADIUS_METERS}
                value={radiusInput}
                onChange={(e) => setRadiusInput(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs text-[#000000] tabular-nums focus:border-[#0023BC] focus:outline-none"
              />
              <p className="mt-1 text-[10px] text-slate-500">
                Range: {MIN_GEOFENCE_RADIUS_METERS}m – {MAX_GEOFENCE_RADIUS_METERS}m (default{' '}
                {DEFAULT_GEOFENCE_RADIUS_METERS}m)
              </p>
            </div>
            <div>
              <label
                htmlFor="geofence-max-accuracy"
                className="block text-xs font-semibold text-[#000000]"
              >
                Max GPS Accuracy (meters)
              </label>
              <input
                id="geofence-max-accuracy"
                type="number"
                min={MIN_ACCURACY_METERS}
                max={MAX_ACCURACY_METERS}
                value={maxAccuracyInput}
                onChange={(e) => setMaxAccuracyInput(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-lg border border-[#D4D8E8] bg-white px-3 font-mono text-xs text-[#000000] tabular-nums focus:border-[#0023BC] focus:outline-none"
              />
              <p className="mt-1 text-[10px] text-slate-500">
                Blocks weak fixes beyond ±{clampMaxAccuracyMeters(maxAccuracyInput)}m
              </p>
            </div>
          </div>

          {/* Inline Status / Error Feedback */}
          {statusMessage && (
            <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span>{statusMessage}</span>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <p className="text-[11px] text-slate-500">
            Admin manual overrides remain active on the attendance sheet. Payroll remains strictly
            non-automatic.
          </p>

          {/* Footer Buttons */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-11 sm:h-9 items-center justify-center rounded-lg border border-[#D4D8E8] bg-white px-4 text-xs font-semibold text-[#000000] hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex h-11 sm:h-9 items-center justify-center gap-1.5 rounded-lg bg-[#0023BC] px-4 text-xs font-bold text-white hover:bg-[#001B91]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#B8F00F]" />
              <span>Save Campus GPS</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
