import type { CalcOutcome } from "@/calculators/mathematics/percentage";

export interface TimeDurationInput {
  startTime: string; // HH:MM or HH:MM:SS
  endTime: string;
  startDateIso?: string;
  endDateIso?: string;
  overnightWrap: boolean;
}

export interface TimeDurationOutput {
  totalSeconds: number;
  hours: number;
  minutes: number;
  seconds: number;
  decimalHours: number;
  decimalMinutes: number;
  formattedHms: string;
}

export function parseHmsToSeconds(raw: string): number | null {
  const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(raw.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  const sec = Number(m[3] ?? "0");
  if (
    !Number.isInteger(h) ||
    !Number.isInteger(min) ||
    !Number.isInteger(sec) ||
    h < 0 ||
    h > 23 ||
    min < 0 ||
    min > 59 ||
    sec < 0 ||
    sec > 59
  ) {
    return null;
  }
  return h * 3600 + min * 60 + sec;
}

export function calculateTimeDuration(input: TimeDurationInput): CalcOutcome<TimeDurationOutput> {
  const sSec = parseHmsToSeconds(input.startTime);
  const eSec = parseHmsToSeconds(input.endTime);
  if (sSec === null || eSec === null) {
    return { ok: false, error: "Enter valid times in HH:MM or HH:MM:SS format." };
  }

  let totalSeconds = 0;

  if (input.startDateIso && input.endDateIso) {
    const startTs = new Date(
      `${input.startDateIso}T${String(Math.floor(sSec / 3600)).padStart(2, "0")}:${String(Math.floor((sSec % 3600) / 60)).padStart(2, "0")}:${String(sSec % 60).padStart(2, "0")}`
    ).getTime();
    const endTs = new Date(
      `${input.endDateIso}T${String(Math.floor(eSec / 3600)).padStart(2, "0")}:${String(Math.floor((eSec % 3600) / 60)).padStart(2, "0")}:${String(eSec % 60).padStart(2, "0")}`
    ).getTime();
    if (!Number.isFinite(startTs) || !Number.isFinite(endTs)) {
      return { ok: false, error: "Invalid start or end date." };
    }
    if (endTs < startTs) {
      return { ok: false, error: "End date and time must be on or after start date and time." };
    }
    totalSeconds = Math.round((endTs - startTs) / 1000);
  } else {
    totalSeconds = eSec - sSec;
    if (totalSeconds < 0) {
      if (input.overnightWrap) {
        totalSeconds += 86400;
      } else {
        return {
          ok: false,
          error: "End time is earlier than start time. Enable Overnight wrap if crossing midnight.",
        };
      }
    }
  }

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    ok: true,
    data: {
      totalSeconds,
      hours,
      minutes,
      seconds,
      decimalHours: totalSeconds / 3600,
      decimalMinutes: totalSeconds / 60,
      formattedHms: `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`,
    },
  };
}
