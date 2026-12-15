import { addDays, differenceInCalendarDays, format } from "date-fns";
import { parseStrictIsoDate } from "@/lib/calculation/date-utils";
import type { CalcOutcome } from "@/calculators/mathematics/percentage";

export type PregnancyDatingMethod = "lmp" | "conception" | "ivf";

export interface PregnancyDueDateInput {
  method: PregnancyDatingMethod;
  referenceDateIso: string;
  cycleLengthDays?: number; // default 28 for LMP
  embryoAgeDays?: 3 | 5; // for IVF
  asOfDateIso?: string;
}

export interface PregnancyDueDateOutput {
  dueDateIso: string;
  dueDateFormatted: string;
  gestationalDays: number;
  gestationalWeeks: number;
  gestationalRemainderDays: number;
  trimester: 1 | 2 | 3;
  conceptionEstimatedIso: string;
}

export function calculatePregnancyDueDate(
  input: PregnancyDueDateInput
): CalcOutcome<PregnancyDueDateOutput> {
  const refDate = parseStrictIsoDate(input.referenceDateIso);
  if (!refDate) {
    return { ok: false, error: "Enter a valid reference date (YYYY-MM-DD)." };
  }

  const cycleLen = input.cycleLengthDays ?? 28;
  if (input.method === "lmp" && (!Number.isFinite(cycleLen) || cycleLen < 20 || cycleLen > 45)) {
    return { ok: false, error: "Menstrual cycle length must be between 20 and 45 days." };
  }

  let dueDate: Date;
  let lmpEquivalentDate: Date;

  if (input.method === "lmp") {
    const cycleOffset = Math.round(cycleLen - 28);
    lmpEquivalentDate = addDays(refDate, cycleOffset);
    dueDate = addDays(refDate, 280 + cycleOffset);
  } else if (input.method === "conception") {
    lmpEquivalentDate = addDays(refDate, -14);
    dueDate = addDays(refDate, 266);
  } else {
    const embryoAge = input.embryoAgeDays ?? 5;
    dueDate = addDays(refDate, 266 - embryoAge);
    lmpEquivalentDate = addDays(dueDate, -280);
  }

  const asOf = input.asOfDateIso ? parseStrictIsoDate(input.asOfDateIso) : new Date();
  const safeAsOf = asOf ?? new Date();
  const rawGestationalDays = differenceInCalendarDays(safeAsOf, lmpEquivalentDate);
  const gestationalDays = Math.max(0, Math.min(300, rawGestationalDays));
  const gestationalWeeks = Math.floor(gestationalDays / 7);
  const gestationalRemainderDays = gestationalDays % 7;

  const trimester: 1 | 2 | 3 = gestationalWeeks < 14 ? 1 : gestationalWeeks < 28 ? 2 : 3;

  return {
    ok: true,
    data: {
      dueDateIso: format(dueDate, "yyyy-MM-dd"),
      dueDateFormatted: format(dueDate, "MMMM d, yyyy"),
      gestationalDays,
      gestationalWeeks,
      gestationalRemainderDays,
      trimester,
      conceptionEstimatedIso: format(addDays(dueDate, -266), "yyyy-MM-dd"),
    },
  };
}
