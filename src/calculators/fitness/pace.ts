export type PaceMode = "find-pace" | "find-distance" | "find-time";
export type DistanceUnit = "km" | "mi";

export interface PaceCalculationResult {
  distanceKm: number;
  distanceMiles: number;
  totalSeconds: number;
  paceSecondsPerKm: number;
  paceSecondsPerMile: number;
  speedKmh: number;
  speedMph: number;
  formattedTime: string;
  formattedPacePerKm: string;
  formattedPacePerMile: string;
}

const KM_PER_MILE = 1.609344;

export function formatDurationSeconds(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "0:00";
  const rounded = Math.round(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function calculatePace(params: {
  mode: PaceMode;
  distance: number;
  distanceUnit: DistanceUnit;
  hours: number;
  minutes: number;
  seconds: number;
  paceMinutes: number;
  paceSeconds: number;
  paceUnit: DistanceUnit;
}): PaceCalculationResult {
  const safeDistance = Math.max(0, Number.isFinite(params.distance) ? params.distance : 0);
  const inputSeconds =
    Math.max(0, params.hours || 0) * 3600 +
    Math.max(0, params.minutes || 0) * 60 +
    Math.max(0, params.seconds || 0);
  const inputPaceSec = Math.max(0, params.paceMinutes || 0) * 60 + Math.max(0, params.paceSeconds || 0);

  let distanceKm =
    params.distanceUnit === "km" ? safeDistance : safeDistance * KM_PER_MILE;
  let totalSeconds = inputSeconds;

  if (params.mode === "find-time") {
    const pacePerKm =
      params.paceUnit === "km" ? inputPaceSec : inputPaceSec / KM_PER_MILE;
    totalSeconds = distanceKm * pacePerKm;
  } else if (params.mode === "find-distance") {
    const pacePerKm =
      params.paceUnit === "km" ? inputPaceSec : inputPaceSec / KM_PER_MILE;
    distanceKm = pacePerKm > 0 ? totalSeconds / pacePerKm : 0;
  }

  const distanceMiles = distanceKm / KM_PER_MILE;
  const paceSecondsPerKm = distanceKm > 0 ? totalSeconds / distanceKm : 0;
  const paceSecondsPerMile = distanceMiles > 0 ? totalSeconds / distanceMiles : 0;
  const hoursElapsed = totalSeconds / 3600;
  const speedKmh = hoursElapsed > 0 ? distanceKm / hoursElapsed : 0;
  const speedMph = hoursElapsed > 0 ? distanceMiles / hoursElapsed : 0;

  return {
    distanceKm,
    distanceMiles,
    totalSeconds,
    paceSecondsPerKm,
    paceSecondsPerMile,
    speedKmh,
    speedMph,
    formattedTime: formatDurationSeconds(totalSeconds),
    formattedPacePerKm: formatDurationSeconds(paceSecondsPerKm),
    formattedPacePerMile: formatDurationSeconds(paceSecondsPerMile),
  };
}
