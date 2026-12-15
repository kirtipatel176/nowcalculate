"use client";

import { useState } from "react";
import {
  Activity,
  Armchair,
  Bike,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Dumbbell,
  Footprints,
  Percent,
  Ruler,
  Settings2,
  Sigma,
  Weight,
  type LucideIcon,
} from "lucide-react";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import {
  CalculatorModeSelector,
  CalculatorToolbar,
} from "@/components/calculators/compact/calculator-toolbar";
import { Flame } from "lucide-react";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { ErrorMessage } from "@/components/shared/error-message";
import {
  ACTIVITY_LEVELS,
  calculateCalorieEquations,
  type ActivityLevelId,
  type CalorieFormulaId,
} from "@/calculators/health/calorie";
import { validateNumericInput } from "@/lib/validation/numeric";
import { cn } from "@/lib/utils";

const KG_PER_LB = 0.45359237;
const CM_PER_IN = 2.54;

const ACTIVITY_ICON_MAP: Record<ActivityLevelId, { icon: LucideIcon; color: string }> = {
  sedentary: { icon: Armchair, color: "#64748B" },
  light: { icon: Footprints, color: "#2563EB" },
  moderate: { icon: Bike, color: "#0E7490" },
  very: { icon: Dumbbell, color: "#EA580C" },
  extra: { icon: Activity, color: "#DC2626" },
};

const FORMULA_OPTIONS: readonly {
  id: CalorieFormulaId;
  label: string;
  description: string;
}[] = [
  {
    id: "mifflin-st-jeor",
    label: "Mifflin–St Jeor (1990)",
    description: "Recommended default for general adults (validated in ages 19–78).",
  },
  {
    id: "harris-benedict-1984",
    label: "Revised Harris–Benedict (1984)",
    description: "Roza–Shizgal revised BMR equation using weight, height, age, and sex.",
  },
  {
    id: "katch-mcardle",
    label: "Katch–McArdle",
    description: "Estimates RMR from lean body mass using body-fat % or direct LBM.",
  },
] as const;

function formatKcal(value: number): string {
  return value.toLocaleString(undefined, { maximumFractionDigits: 3 });
}

export function CalorieWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [unitSystem, setUnitSystem] = useState<"metric" | "imperial">("metric");
  const [formula, setFormula] = useState<CalorieFormulaId>("mifflin-st-jeor");
  const [showSettings, setShowSettings] = useState(false);

  const [sex, setSex] = useState<"male" | "female">("male");
  const [ageStr, setAgeStr] = useState("30");
  const [weightKgStr, setWeightKgStr] = useState("80");
  const [heightCmStr, setHeightCmStr] = useState("180");
  const [weightLbsStr, setWeightLbsStr] = useState("176.37");
  const [feetStr, setFeetStr] = useState("5");
  const [inchesStr, setInchesStr] = useState("10.87");
  const [activityId, setActivityId] = useState<ActivityLevelId>("moderate");

  const [katchMode, setKatchMode] = useState<"body-fat" | "lean-mass">("body-fat");
  const [bodyFatStr, setBodyFatStr] = useState("");
  const [lbmStr, setLbmStr] = useState("");

  const isKatch = formula === "katch-mcardle";
  const needsWeight = !isKatch || katchMode === "body-fat";
  const needsHeight = !isKatch;

  const vAge = validateNumericInput(ageStr, {
    required: true,
    allowDecimal: false,
    min: 18,
    max: 120,
    label: "Age",
  });
  const vWKg = validateNumericInput(weightKgStr, {
    required: needsWeight && unitSystem === "metric",
    min: 1,
    label: "Weight",
  });
  const vHCm = validateNumericInput(heightCmStr, {
    required: needsHeight && unitSystem === "metric",
    min: 30,
    label: "Height",
  });
  const vWLbs = validateNumericInput(weightLbsStr, {
    required: needsWeight && unitSystem === "imperial",
    min: 1,
    label: "Weight",
  });
  const vFt = validateNumericInput(feetStr, {
    required: needsHeight && unitSystem === "imperial",
    allowDecimal: false,
    min: 0,
    label: "Feet",
  });
  const vIn = validateNumericInput(inchesStr, {
    required: needsHeight && unitSystem === "imperial",
    min: 0,
    label: "Inches",
  });

  const vBf = validateNumericInput(bodyFatStr, {
    required: isKatch && katchMode === "body-fat",
    min: 0.1,
    max: 99.9,
    label: "Body-fat %",
  });
  const vLbm = validateNumericInput(lbmStr, {
    required: isKatch && katchMode === "lean-mass",
    min: 1,
    label: "Lean body mass",
  });

  const activity = ACTIVITY_LEVELS.find((a) => a.id === activityId) ?? ACTIVITY_LEVELS[2];

  const weightKg =
    unitSystem === "metric"
      ? vWKg.valid && vWKg.value !== null
        ? vWKg.value
        : 0
      : vWLbs.valid && vWLbs.value !== null
        ? vWLbs.value * KG_PER_LB
        : 0;
  const heightCm =
    unitSystem === "metric"
      ? vHCm.valid && vHCm.value !== null
        ? vHCm.value
        : 0
      : vFt.valid && vIn.valid
        ? ((vFt.value ?? 0) * 12 + (vIn.value ?? 0)) * CM_PER_IN
        : 0;

  const lbmKg =
    katchMode === "lean-mass" && vLbm.valid && vLbm.value !== null
      ? unitSystem === "metric"
        ? vLbm.value
        : vLbm.value * KG_PER_LB
      : undefined;

  const bodyFatPct =
    katchMode === "body-fat" && vBf.valid && vBf.value !== null ? vBf.value : undefined;

  const anthropometricsValid =
    (!needsWeight || (unitSystem === "metric" ? vWKg.valid : vWLbs.valid)) &&
    (!needsHeight || (unitSystem === "metric" ? vHCm.valid : vFt.valid && vIn.valid));

  const katchValid = !isKatch || (katchMode === "body-fat" ? vBf.valid : vLbm.valid);

  const canCompute = vAge.valid && anthropometricsValid && katchValid;

  const res = canCompute
    ? calculateCalorieEquations({
        formula,
        sex,
        ageYears: vAge.value ?? 30,
        weightKg,
        heightCm,
        activityMultiplier: activity.multiplier,
        bodyFatPercent: bodyFatPct,
        leanBodyMassKg: lbmKg,
      })
    : null;

  const data = res?.ok ? res.data : null;

  function handleReset() {
    setUnitSystem("metric");
    setFormula("mifflin-st-jeor");
    setSex("male");
    setAgeStr("30");
    setWeightKgStr("80");
    setHeightCmStr("180");
    setWeightLbsStr("176.37");
    setFeetStr("5");
    setInchesStr("10.87");
    setActivityId("moderate");
    setKatchMode("body-fat");
    setBodyFatStr("");
    setLbmStr("");
  }

  return (
    <div className="space-y-4">
      <CalculatorWorkspace
        toolbar={
          <CalculatorToolbar
            modeLabel="Measurement system"
            left={
              <CalculatorModeSelector
                label="Measurement system"
                value={unitSystem}
                onChange={setUnitSystem}
                options={[
                  { value: "metric", label: "Metric (kg, cm)" },
                  { value: "imperial", label: "US (lb, ft/in)" },
                ]}
              />
            }
          />
        }
        mobileSummary={
          <MobileLiveSummary
            primaryLabel="Maintenance calories"
            primaryTone="primary"
            primaryValue={data ? `${formatKcal(data.maintenanceCalories)} kcal/day` : "—"}
            metrics={
              data
                ? [
                    {
                      label: `Resting (${data.metricLabel})`,
                      value: `${formatKcal(data.restingCalories)} kcal/day`,
                    },
                  ]
                : []
            }
          />
        }
        inputs={
          <>
            <WorkspaceHeader
              icon="flame"
              iconColor="#EA580C"
              title="Calorie Calculator"
              subtitle="Estimate daily calories (TDEE) for your activity level"
              badge={{
                label: "Daily Energy",
                tone: "warning",
                Icon: Flame,
              }}
            />
            {/* Equation Sex (hidden for Katch-McArdle) */}
            {!isKatch ? (
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5">
                <span className="text-[14px] font-medium text-[var(--color-text-primary)]">
                  Sex (equation)
                </span>
                <div
                  role="radiogroup"
                  aria-label="Equation sex"
                  className="grid grid-cols-2 gap-1 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-1"
                >
                  {(["male", "female"] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      role="radio"
                      aria-checked={sex === s}
                      onClick={() => setSex(s)}
                      className={cn(
                        "min-h-[38px] rounded-[6px] px-3 text-[13px] font-medium capitalize transition-colors",
                        sex === s
                          ? "bg-[var(--color-surface)] text-[var(--color-primary)] shadow-xs"
                          : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Age */}
            <div className="space-y-1">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5">
                <div className="flex items-center gap-1.5">
                  <CalendarDays
                    size={16}
                    strokeWidth={2}
                    style={{ color: "#7C3AED" }}
                    aria-hidden="true"
                  />
                  <label
                    htmlFor="cal-age"
                    className="text-[14px] font-medium text-[var(--color-text-primary)]"
                  >
                    Age (18+)
                  </label>
                </div>
                <div className="flex min-h-[44px] w-[144px] items-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-selected-bg)]/45 px-2.5 focus-within:border-[var(--color-primary)] focus-within:bg-[var(--color-surface)] md:min-h-[40px]">
                  <input
                    id="cal-age"
                    type="text"
                    inputMode="numeric"
                    value={ageStr}
                    onChange={(e) => setAgeStr(e.target.value)}
                    className="w-full min-w-0 bg-transparent text-right text-[16px] font-semibold tabular-nums text-[var(--color-text-primary)] focus:outline-none"
                  />
                  <span className="ml-1 shrink-0 text-[12px] text-[var(--color-text-secondary)]">
                    yr
                  </span>
                </div>
              </div>
              {vAge.error ? <ErrorMessage message={vAge.error} /> : null}
            </div>

            {/* Weight */}
            {needsWeight ? (
              <div className="space-y-1">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5">
                  <div className="flex items-center gap-1.5">
                    <Weight
                      size={16}
                      strokeWidth={2}
                      style={{ color: "#0E7490" }}
                      aria-hidden="true"
                    />
                    <label
                      htmlFor={unitSystem === "metric" ? "cal-weight-kg" : "cal-weight-lbs"}
                      className="text-[14px] font-medium text-[var(--color-text-primary)]"
                    >
                      Weight
                    </label>
                  </div>
                  <div className="flex min-h-[44px] w-[144px] items-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-selected-bg)]/45 px-2.5 focus-within:border-[var(--color-primary)] focus-within:bg-[var(--color-surface)] md:min-h-[40px]">
                    <input
                      id={unitSystem === "metric" ? "cal-weight-kg" : "cal-weight-lbs"}
                      type="text"
                      inputMode="decimal"
                      value={unitSystem === "metric" ? weightKgStr : weightLbsStr}
                      onChange={(e) =>
                        unitSystem === "metric"
                          ? setWeightKgStr(e.target.value)
                          : setWeightLbsStr(e.target.value)
                      }
                      className="w-full min-w-0 bg-transparent text-right text-[16px] font-semibold tabular-nums text-[var(--color-text-primary)] focus:outline-none"
                    />
                    <span className="ml-1 shrink-0 text-[12px] text-[var(--color-text-secondary)]">
                      {unitSystem === "metric" ? "kg" : "lb"}
                    </span>
                  </div>
                </div>
                {(unitSystem === "metric" ? vWKg.error : vWLbs.error) ? (
                  <ErrorMessage message={(unitSystem === "metric" ? vWKg.error : vWLbs.error)!} />
                ) : null}
              </div>
            ) : null}

            {/* Height (hidden for Katch-McArdle) */}
            {needsHeight ? (
              <div className="space-y-1">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5">
                  <div className="flex items-center gap-1.5">
                    <Ruler
                      size={16}
                      strokeWidth={2}
                      style={{ color: "#2563EB" }}
                      aria-hidden="true"
                    />
                    <label
                      htmlFor={unitSystem === "metric" ? "cal-height-cm" : "cal-height-ft"}
                      className="text-[14px] font-medium text-[var(--color-text-primary)]"
                    >
                      Height
                    </label>
                  </div>

                  {unitSystem === "metric" ? (
                    <div className="flex min-h-[44px] w-[144px] items-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-selected-bg)]/45 px-2.5 focus-within:border-[var(--color-primary)] focus-within:bg-[var(--color-surface)] md:min-h-[40px]">
                      <input
                        id="cal-height-cm"
                        type="text"
                        inputMode="decimal"
                        value={heightCmStr}
                        onChange={(e) => setHeightCmStr(e.target.value)}
                        className="w-full min-w-0 bg-transparent text-right text-[16px] font-semibold tabular-nums text-[var(--color-text-primary)] focus:outline-none"
                      />
                      <span className="ml-1 shrink-0 text-[12px] text-[var(--color-text-secondary)]">
                        cm
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <div className="flex min-h-[44px] w-[68px] items-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-selected-bg)]/45 px-2 md:min-h-[40px]">
                        <input
                          id="cal-height-ft"
                          type="text"
                          inputMode="numeric"
                          aria-label="Height feet"
                          value={feetStr}
                          onChange={(e) => setFeetStr(e.target.value)}
                          className="w-full min-w-0 bg-transparent text-right text-[16px] font-semibold tabular-nums text-[var(--color-text-primary)] focus:outline-none"
                        />
                        <span className="ml-1 text-[12px] text-[var(--color-text-secondary)]">
                          ft
                        </span>
                      </div>
                      <div className="flex min-h-[44px] w-[70px] items-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-selected-bg)]/45 px-2 md:min-h-[40px]">
                        <input
                          id="cal-height-in"
                          type="text"
                          inputMode="decimal"
                          aria-label="Height inches"
                          value={inchesStr}
                          onChange={(e) => setInchesStr(e.target.value)}
                          className="w-full min-w-0 bg-transparent text-right text-[16px] font-semibold tabular-nums text-[var(--color-text-primary)] focus:outline-none"
                        />
                        <span className="ml-1 text-[12px] text-[var(--color-text-secondary)]">
                          in
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                {(unitSystem === "metric" ? vHCm.error : vFt.error || vIn.error) ? (
                  <ErrorMessage
                    message={(unitSystem === "metric" ? vHCm.error : vFt.error || vIn.error)!}
                  />
                ) : null}
              </div>
            ) : null}

            {/* Activity Level */}
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5">
              <div className="flex items-center gap-1.5">
                <Activity
                  size={16}
                  strokeWidth={2}
                  style={{ color: "#EA580C" }}
                  aria-hidden="true"
                />
                <label
                  htmlFor="cal-activity"
                  className="text-[14px] font-medium text-[var(--color-text-primary)]"
                >
                  Activity level
                </label>
              </div>
              <select
                id="cal-activity"
                value={activityId}
                onChange={(e) => setActivityId(e.target.value as ActivityLevelId)}
                className="min-h-[44px] w-auto max-w-[235px] rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[14px] font-medium text-[var(--color-text-primary)] focus:border-[var(--color-primary)] focus:outline-none md:min-h-[40px]"
              >
                {ACTIVITY_LEVELS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label} (×{a.multiplier})
                  </option>
                ))}
              </select>
            </div>

            {/* Collapsed Calculation Settings */}
            <div className="border-t border-[var(--color-border)] pt-2.5">
              <button
                type="button"
                aria-expanded={showSettings}
                onClick={() => setShowSettings((prev) => !prev)}
                className="flex min-h-[44px] w-full items-center justify-between rounded-[8px] px-2.5 py-2 text-[14px] font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-bg-page)]"
              >
                <span className="flex items-center gap-2">
                  <Settings2
                    size={16}
                    strokeWidth={2}
                    style={{ color: "#626575" }}
                    aria-hidden="true"
                  />
                  <span>Calculation settings</span>
                  {formula !== "mifflin-st-jeor" ? (
                    <span className="rounded-[6px] bg-[var(--color-selected-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-primary)]">
                      {formula === "harris-benedict-1984" ? "Harris–Benedict" : "Katch–McArdle"}
                    </span>
                  ) : null}
                </span>
                {showSettings ? (
                  <ChevronUp size={16} aria-hidden="true" />
                ) : (
                  <ChevronDown size={16} aria-hidden="true" />
                )}
              </button>

              {showSettings ? (
                <div className="mt-2.5 space-y-3 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3">
                  <div className="flex items-center gap-1.5">
                    <Sigma
                      size={16}
                      strokeWidth={2}
                      style={{ color: "#7C3AED" }}
                      aria-hidden="true"
                    />
                    <span className="text-[13px] font-semibold text-[var(--color-text-primary)]">
                      Resting energy equation
                    </span>
                  </div>

                  <div role="radiogroup" aria-label="Resting energy equation" className="space-y-2">
                    {FORMULA_OPTIONS.map((opt) => {
                      const active = formula === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setFormula(opt.id)}
                          className={cn(
                            "w-full rounded-[8px] border px-3 py-2 text-left transition-colors",
                            active
                              ? "border-[var(--color-primary)] bg-[var(--color-surface)]"
                              : "border-[var(--color-border)] bg-[var(--color-surface)]/70 hover:border-[var(--color-primary)]"
                          )}
                        >
                          <p
                            className={cn(
                              "text-[13px] font-semibold",
                              active
                                ? "text-[var(--color-primary)]"
                                : "text-[var(--color-text-primary)]"
                            )}
                          >
                            {opt.label}
                          </p>
                          <p className="mt-0.5 text-[12px] text-[var(--color-text-secondary)]">
                            {opt.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {isKatch ? (
                    <div className="space-y-2.5 border-t border-[var(--color-border)] pt-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] font-medium text-[var(--color-text-primary)]">
                          Body composition input
                        </span>
                        <select
                          aria-label="Body composition input type"
                          value={katchMode}
                          onChange={(e) => setKatchMode(e.target.value as "body-fat" | "lean-mass")}
                          className="min-h-[38px] rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 text-[13px]"
                        >
                          <option value="body-fat">Body-fat percentage (%)</option>
                          <option value="lean-mass">
                            Lean body mass ({unitSystem === "metric" ? "kg" : "lb"})
                          </option>
                        </select>
                      </div>

                      {katchMode === "body-fat" ? (
                        <div className="space-y-1">
                          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5">
                            <div className="flex items-center gap-1.5">
                              <Percent
                                size={16}
                                strokeWidth={2}
                                style={{ color: "#EA580C" }}
                                aria-hidden="true"
                              />
                              <label
                                htmlFor="cal-body-fat"
                                className="text-[14px] font-medium text-[var(--color-text-primary)]"
                              >
                                Body fat
                              </label>
                            </div>
                            <div className="flex min-h-[44px] w-[144px] items-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 md:min-h-[40px]">
                              <input
                                id="cal-body-fat"
                                type="text"
                                inputMode="decimal"
                                placeholder="e.g. 20"
                                value={bodyFatStr}
                                onChange={(e) => setBodyFatStr(e.target.value)}
                                className="w-full min-w-0 bg-transparent text-right text-[16px] font-semibold tabular-nums text-[var(--color-text-primary)] focus:outline-none"
                              />
                              <span className="ml-1 text-[12px] text-[var(--color-text-secondary)]">
                                %
                              </span>
                            </div>
                          </div>
                          {vBf.error ? <ErrorMessage message={vBf.error} /> : null}
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5">
                            <div className="flex items-center gap-1.5">
                              <Weight
                                size={16}
                                strokeWidth={2}
                                style={{ color: "#0E7490" }}
                                aria-hidden="true"
                              />
                              <label
                                htmlFor="cal-lbm"
                                className="text-[14px] font-medium text-[var(--color-text-primary)]"
                              >
                                Lean body mass
                              </label>
                            </div>
                            <div className="flex min-h-[44px] w-[144px] items-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 md:min-h-[40px]">
                              <input
                                id="cal-lbm"
                                type="text"
                                inputMode="decimal"
                                placeholder="e.g. 64"
                                value={lbmStr}
                                onChange={(e) => setLbmStr(e.target.value)}
                                className="w-full min-w-0 bg-transparent text-right text-[16px] font-semibold tabular-nums text-[var(--color-text-primary)] focus:outline-none"
                              />
                              <span className="ml-1 text-[12px] text-[var(--color-text-secondary)]">
                                {unitSystem === "metric" ? "kg" : "lb"}
                              </span>
                            </div>
                          </div>
                          {vLbm.error ? <ErrorMessage message={vLbm.error} /> : null}
                        </div>
                      )}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            {res && !res.ok ? <ErrorMessage message={res.error} /> : null}
          </>
        }
        results={
          <CalculatorResult
            primaryLabel="Estimated daily maintenance calories"
            primaryTone="primary"
            primaryValue={data ? `${formatKcal(data.maintenanceCalories)} kcal/day` : "—"}
            primarySubtext={data ? `${activity.label} (×${activity.multiplier})` : undefined}
            secondaryResults={
              data
                ? [
                    {
                      label: `Estimated resting energy (${data.metricLabel})`,
                      value: `${formatKcal(data.restingCalories)} kcal/day`,
                    },
                    {
                      label: "Selected activity factor",
                      value: `×${data.activityMultiplier}`,
                    },
                    {
                      label: "Expenditure above resting energy",
                      value: `${formatKcal(data.expenditureAboveResting)} kcal/day`,
                    },
                    {
                      label: "Selected calculation method",
                      value: data.selectedFormulaName,
                    },
                  ]
                : []
            }
            criticalNotice={
              criticalNotice ??
              "Estimates apply to general non-pregnant, non-lactating adults. Individual energy needs vary and cannot be guaranteed by prediction equations."
            }
            onReset={handleReset}
          />
        }
      />

      {/* Interactive 5-Level Activity Breakdown */}
      {data ? (
        <section
          aria-label="Daily calorie estimates by activity level"
          className="space-y-2.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 md:p-4"
        >
          <div>
            <h2 className="calc-section-heading">Maintenance Calories by Activity Level</h2>
            <p className="mt-0.5 text-[12px] text-[var(--color-text-secondary)] md:text-[13px]">
              Activity factors are approximate multipliers reflecting daily movement, occupation,
              and exercise together. Select a level to update the main result.
            </p>
          </div>

          <div className="space-y-1.5">
            {data.activityBreakdown.map((row) => {
              const isSelected = row.id === activityId;
              const iconCfg = ACTIVITY_ICON_MAP[row.id];
              const IconComp = iconCfg.icon;
              return (
                <button
                  key={row.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActivityId(row.id)}
                  className={cn(
                    "flex min-h-[48px] w-full items-center justify-between gap-3 rounded-[8px] border px-3 py-2 text-left transition-colors",
                    isSelected
                      ? "border-[var(--color-primary)] bg-[var(--color-selected-bg)]"
                      : "border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary)]"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <IconComp
                      size={18}
                      strokeWidth={2}
                      style={{ color: iconCfg.color }}
                      aria-hidden="true"
                      className="shrink-0"
                    />
                    <span className="min-w-0">
                      <span className="block text-[14px] font-semibold text-[var(--color-text-primary)]">
                        {row.label}{" "}
                        <span className="font-normal text-[var(--color-text-secondary)]">
                          (×{row.multiplier})
                        </span>
                      </span>
                      <span className="block text-[12px] text-[var(--color-text-secondary)]">
                        {row.description}
                      </span>
                    </span>
                  </span>

                  <span
                    className={cn(
                      "shrink-0 text-right text-[15px] font-semibold tabular-nums",
                      isSelected
                        ? "text-[var(--color-primary)]"
                        : "text-[var(--color-text-primary)]"
                    )}
                  >
                    {formatKcal(row.maintenanceCalories)}{" "}
                    <span className="text-[12px] font-normal text-[var(--color-text-secondary)]">
                      kcal/day
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Compact 3-Equation Comparison Table */}
      {data ? (
        <section
          aria-label="Formula comparison"
          className="space-y-2.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 md:p-4"
        >
          <h2 className="calc-section-heading">Equation Comparison</h2>
          <div className="space-y-1.5 md:hidden">
            {data.comparison.map((row) => (
              <div
                key={row.formulaId}
                className="flex items-center justify-between gap-3 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-[var(--color-text-primary)]">
                    {row.name}
                  </p>
                  <p className="text-[12px] text-[var(--color-text-secondary)]">
                    {row.restingCalories !== null
                      ? `${row.metricLabel}: ${formatKcal(row.restingCalories)} kcal/day`
                      : row.missingRequirement}
                  </p>
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  {row.maintenanceCalories !== null ? (
                    <span className="text-[14px] font-semibold text-[var(--color-primary)]">
                      {formatKcal(row.maintenanceCalories)} kcal/day
                    </span>
                  ) : (
                    <span className="text-[12px] text-[var(--color-text-secondary)]">—</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="hidden overflow-x-auto rounded-[8px] border border-[var(--color-border)] md:block">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-[var(--color-bg-page)] text-[var(--color-text-secondary)]">
                  <th className="px-3 py-2 font-medium">Formula</th>
                  <th className="px-3 py-2 font-medium">Estimated resting calories</th>
                  <th className="px-3 py-2 font-medium">
                    Estimated maintenance (×{data.activityMultiplier})
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] tabular-nums">
                {data.comparison.map((row) => (
                  <tr key={row.formulaId}>
                    <td className="px-3 py-2 font-medium text-[var(--color-text-primary)]">
                      {row.name}
                    </td>
                    <td className="px-3 py-2">
                      {row.restingCalories !== null
                        ? `${formatKcal(row.restingCalories)} kcal/day (${row.metricLabel})`
                        : row.missingRequirement}
                    </td>
                    <td className="px-3 py-2 font-medium text-[var(--color-primary)]">
                      {row.maintenanceCalories !== null
                        ? `${formatKcal(row.maintenanceCalories)} kcal/day`
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
