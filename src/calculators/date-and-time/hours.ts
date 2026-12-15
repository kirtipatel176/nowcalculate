import type { CalcOutcome } from "@/calculators/mathematics/percentage";

export interface WorkShiftInput {
  label: string;
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  breakMinutes: number;
  overnight?: boolean;
}

export interface ShiftResultRow {
  label: string;
  grossMinutes: number;
  breakMinutes: number;
  netMinutes: number;
  netDecimalHours: number;
}

export interface HoursSummaryOutput {
  shifts: readonly ShiftResultRow[];
  totalGrossMinutes: number;
  totalBreakMinutes: number;
  totalNetMinutes: number;
  totalHoursPart: number;
  totalMinutesPart: number;
  totalDecimalHours: number;
}

export function parseTimeToMinutes(hhmm: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (!Number.isInteger(h) || !Number.isInteger(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    return null;
  }
  return h * 60 + m;
}

export function formatMinutesHm(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

export function calculateWorkHours(
  shifts: readonly WorkShiftInput[]
): CalcOutcome<HoursSummaryOutput> {
  if (shifts.length === 0) {
    return { ok: false, error: "Add at least one work shift." };
  }

  const rows: ShiftResultRow[] = [];
  let totalGrossMinutes = 0;
  let totalBreakMinutes = 0;
  let totalNetMinutes = 0;

  for (const shift of shifts) {
    const startMin = parseTimeToMinutes(shift.startTime);
    const endMin = parseTimeToMinutes(shift.endTime);
    if (startMin === null || endMin === null) {
      return { ok: false, error: `${shift.label || "Shift"}: Enter valid HH:MM times.` };
    }
    if (!Number.isFinite(shift.breakMinutes) || shift.breakMinutes < 0) {
      return { ok: false, error: `${shift.label || "Shift"}: Break minutes cannot be negative.` };
    }

    let gross = endMin - startMin;
    if (shift.overnight || gross < 0) {
      gross = endMin + 24 * 60 - startMin;
    }

    const brk = Math.round(shift.breakMinutes);
    if (brk > gross) {
      return {
        ok: false,
        error: `${shift.label || "Shift"}: Unpaid break (${brk} min) exceeds gross shift duration (${gross} min).`,
      };
    }

    const net = gross - brk;
    rows.push({
      label: shift.label,
      grossMinutes: gross,
      breakMinutes: brk,
      netMinutes: net,
      netDecimalHours: Math.round((net / 60) * 10000) / 10000,
    });
    totalGrossMinutes += gross;
    totalBreakMinutes += brk;
    totalNetMinutes += net;
  }

  return {
    ok: true,
    data: {
      shifts: rows,
      totalGrossMinutes,
      totalBreakMinutes,
      totalNetMinutes,
      totalHoursPart: Math.floor(totalNetMinutes / 60),
      totalMinutesPart: totalNetMinutes % 60,
      totalDecimalHours: Math.round((totalNetMinutes / 60) * 10000) / 10000,
    },
  };
}
