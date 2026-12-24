import { AttendanceGeofenceConfig } from './types';

export const DEFAULT_GEOFENCE_RADIUS_METERS = 100;
export const MIN_GEOFENCE_RADIUS_METERS = 25;
export const MAX_GEOFENCE_RADIUS_METERS = 500;
export const DEFAULT_MAX_ACCURACY_METERS = 150;
export const MIN_ACCURACY_METERS = 20;
export const MAX_ACCURACY_METERS = 500;

export type GeofenceFailureReason =
  | 'DISABLED'
  | 'UNCONFIGURED'
  | 'LOW_ACCURACY'
  | 'OUTSIDE_RADIUS';

export interface GeofenceVerificationResult {
  allowed: boolean;
  distanceMeters: number;
  reason?: GeofenceFailureReason;
  message: string;
}

const EARTH_RADIUS_METERS = 6371000;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Validates latitude/longitude bounds strictly (NaN-safe). */
export function isValidCoordinatePair(lat: unknown, lng: unknown): boolean {
  const latNum = Number(lat);
  const lngNum = Number(lng);
  if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) return false;
  if (latNum < -90 || latNum > 90) return false;
  if (lngNum < -180 || lngNum > 180) return false;
  // Treat (0, 0) as unset/invalid default placeholder
  if (latNum === 0 && lngNum === 0) return false;
  return true;
}

/** Clamps radius to a safe campus range (25m..500m). */
export function clampGeofenceRadius(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return DEFAULT_GEOFENCE_RADIUS_METERS;
  return Math.min(MAX_GEOFENCE_RADIUS_METERS, Math.max(MIN_GEOFENCE_RADIUS_METERS, Math.round(num)));
}

/** Clamps max GPS accuracy threshold (20m..500m). */
export function clampMaxAccuracyMeters(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return DEFAULT_MAX_ACCURACY_METERS;
  return Math.min(MAX_ACCURACY_METERS, Math.max(MIN_ACCURACY_METERS, Math.round(num)));
}

/** Backward-compatible hydration normalizer for per-school attendanceGeofence records. */
export function normalizeAttendanceGeofence(
  raw?: Partial<AttendanceGeofenceConfig> | null
): AttendanceGeofenceConfig | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const hasCoords = isValidCoordinatePair(raw.latitude, raw.longitude);
  const latitude = hasCoords ? Number(Number(raw.latitude).toFixed(6)) : 0;
  const longitude = hasCoords ? Number(Number(raw.longitude).toFixed(6)) : 0;
  const radiusMeters = clampGeofenceRadius(raw.radiusMeters);
  const maxAccuracyMeters = clampMaxAccuracyMeters(raw.maxAccuracyMeters);
  const label = typeof raw.label === 'string' && raw.label.trim() ? raw.label.trim() : undefined;
  const updatedAt =
    typeof raw.updatedAt === 'string' && raw.updatedAt.trim() ? raw.updatedAt.trim() : undefined;

  return {
    enabled: Boolean(raw.enabled),
    latitude,
    longitude,
    radiusMeters,
    maxAccuracyMeters,
    ...(label ? { label } : {}),
    ...(updatedAt ? { updatedAt } : {}),
  };
}

/** True when a school/branch has valid coordinates and a positive radius saved. */
export function isGeofenceConfigured(
  geofence?: Partial<AttendanceGeofenceConfig> | null
): boolean {
  if (!geofence) return false;
  if (!isValidCoordinatePair(geofence.latitude, geofence.longitude)) return false;
  const radius = Number(geofence.radiusMeters);
  return Number.isFinite(radius) && radius > 0;
}

/**
 * Pure, NaN-safe Haversine great-circle distance calculation between two GPS coordinates.
 * Returns rounded integer meters (returns Infinity if any coordinate is invalid).
 */
export function computeDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  if (
    !Number.isFinite(lat1) ||
    !Number.isFinite(lng1) ||
    !Number.isFinite(lat2) ||
    !Number.isFinite(lng2)
  ) {
    return Number.POSITIVE_INFINITY;
  }

  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const rLat1 = toRadians(lat1);
  const rLat2 = toRadians(lat2);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(rLat1) * Math.cos(rLat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const clampedA = Math.min(1, Math.max(0, a));
  const c = 2 * Math.atan2(Math.sqrt(clampedA), Math.sqrt(1 - clampedA));
  const meters = EARTH_RADIUS_METERS * c;
  return Number.isFinite(meters) ? Math.max(0, Math.round(meters)) : Number.POSITIVE_INFINITY;
}

/**
 * Verifies a user's live GPS fix against the active campus geofence.
 * Enforces enabled state, valid configuration, accuracy threshold, and allowed radius.
 */
export function verifyCampusGeofence(
  userLat: number,
  userLng: number,
  accuracyMeters: number | null | undefined,
  geofence?: Partial<AttendanceGeofenceConfig> | null
): GeofenceVerificationResult {
  if (!geofence || !isGeofenceConfigured(geofence)) {
    return {
      allowed: false,
      distanceMeters: 0,
      reason: 'UNCONFIGURED',
      message: 'Campus GPS location is not configured yet. Ask your School Admin to set campus coordinates.',
    };
  }

  if (!geofence.enabled) {
    return {
      allowed: false,
      distanceMeters: 0,
      reason: 'DISABLED',
      message: 'Mobile GPS attendance is currently disabled for this campus.',
    };
  }

  if (!isValidCoordinatePair(userLat, userLng)) {
    return {
      allowed: false,
      distanceMeters: 0,
      reason: 'LOW_ACCURACY',
      message: 'Could not read valid GPS coordinates. Please retry outdoors with location enabled.',
    };
  }

  const radiusMeters = clampGeofenceRadius(geofence.radiusMeters);
  const maxAccuracy = clampMaxAccuracyMeters(geofence.maxAccuracyMeters);
  const distanceMeters = computeDistanceMeters(
    userLat,
    userLng,
    Number(geofence.latitude),
    Number(geofence.longitude)
  );

  const acc = Number(accuracyMeters);
  if (Number.isFinite(acc) && acc > maxAccuracy) {
    return {
      allowed: false,
      distanceMeters,
      reason: 'LOW_ACCURACY',
      message: `GPS signal too weak (±${Math.round(acc)}m accuracy, max allowed ±${maxAccuracy}m) — retry outdoors.`,
    };
  }

  if (!Number.isFinite(distanceMeters) || distanceMeters > radiusMeters) {
    const shownDistance = Number.isFinite(distanceMeters) ? `${distanceMeters}m` : 'unknown distance';
    return {
      allowed: false,
      distanceMeters: Number.isFinite(distanceMeters) ? distanceMeters : 0,
      reason: 'OUTSIDE_RADIUS',
      message: `Outside campus radius — ${shownDistance} away (Allowed: ${radiusMeters}m).`,
    };
  }

  return {
    allowed: true,
    distanceMeters,
    message: `Verified on campus (${distanceMeters}m from center, within ${radiusMeters}m radius).`,
  };
}

/** Converts a browser GeolocationPositionError code into a clear, actionable message. */
export function formatGeolocationErrorMessage(error: GeolocationPositionError | null | undefined): string {
  if (!error) {
    return 'Unable to access device location. Please check browser permissions and retry.';
  }
  switch (error.code) {
    case 1:
      return 'Location permission denied. Allow location access in your browser settings and retry.';
    case 2:
      return 'GPS position unavailable. Move outdoors or enable high-accuracy location and retry.';
    case 3:
      return 'GPS request timed out. Move to an open area with better signal and retry.';
    default:
      return error.message || 'Unable to fetch device location. Please retry.';
  }
}
