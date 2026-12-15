"use client";

import { useState } from "react";
import { GraduationCap, Plus, Trash2 } from "lucide-react";
import { WorkspaceHeader } from "@/components/calculators/compact/workspace-header";
import { CalculatorResult } from "@/components/calculators/calculator-result";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import {
  CalculatorModeSelector,
  CalculatorToolbar,
} from "@/components/calculators/compact/calculator-toolbar";
import { MobileLiveSummary } from "@/components/calculators/compact/mobile-live-summary";
import { ErrorMessage } from "@/components/shared/error-message";
import { NumericInput } from "@/components/shared/numeric-input";
import { UnitSelect } from "@/components/shared/unit-select";
import {
  calculateCumulativeGpa,
  calculateGpa,
  calculateTargetGpa,
  getScaleMax,
  SCALE_GRADE_MAPS,
  type CourseStatus,
  type GpaScaleId,
} from "@/calculators/education/gpa";
import { validateNumericInput } from "@/lib/validation/numeric";

type GpaMode = "semester" | "cumulative" | "target";

interface CourseDraft {
  id: string;
  name: string;
  grade: string;
  numericPoint: string;
  credits: string;
  status: CourseStatus;
  includeInGpa: boolean;
}

const DEFAULT_COURSES: CourseDraft[] = [
  {
    id: "c1",
    name: "Course A",
    grade: "A",
    numericPoint: "4.0",
    credits: "3",
    status: "graded",
    includeInGpa: true,
  },
  {
    id: "c2",
    name: "Course B",
    grade: "B",
    numericPoint: "3.0",
    credits: "4",
    status: "graded",
    includeInGpa: true,
  },
  {
    id: "c3",
    name: "Course C",
    grade: "C",
    numericPoint: "2.0",
    credits: "2",
    status: "graded",
    includeInGpa: true,
  },
];

export function GpaWorkspace({ criticalNotice }: { criticalNotice?: string }) {
  const [mode, setMode] = useState<GpaMode>("semester");
  const [scale, setScale] = useState<GpaScaleId>("4.0");
  const [customMaxStr, setCustomMaxStr] = useState("4.0");
  const [courses, setCourses] = useState<CourseDraft[]>(DEFAULT_COURSES);

  // Cumulative GPA inputs
  const [prevGpaStr, setPrevGpaStr] = useState("3.0");
  const [prevCreditsStr, setPrevCreditsStr] = useState("60");
  const [useExactPrevPoints, setUseExactPrevPoints] = useState(false);
  const [prevPointsStr, setPrevPointsStr] = useState("180");

  // Target GPA inputs
  const [currGpaStr, setCurrGpaStr] = useState("3.0");
  const [completedCreditsStr, setCompletedCreditsStr] = useState("60");
  const [futureCreditsStr, setFutureCreditsStr] = useState("15");
  const [targetGpaStr, setTargetGpaStr] = useState("3.2");

  const vCustomMax = validateNumericInput(customMaxStr, {
    required: scale === "custom",
    min: 0.1,
    max: 100,
    label: "Scale maximum",
  });
  const scaleMax = getScaleMax(scale, vCustomMax.value ?? 4.0);
  const isNumericScale = scale === "10.0" || scale === "custom";
  const gradeOptions = isNumericScale ? [] : Object.keys(SCALE_GRADE_MAPS[scale]);

  const semesterOutcome = calculateGpa(
    courses.map((c) => ({
      name: c.name,
      grade: isNumericScale ? undefined : c.grade,
      numericGradePoint: isNumericScale ? Number(c.numericPoint) : undefined,
      credits: Number(c.credits),
      status: c.status,
      includeInGpa: c.includeInGpa,
    })),
    { scale, scaleMax }
  );

  let primaryLabel = "Semester GPA";
  let primaryValue = "—";
  let primaryTone: "primary" | "positive" | "negative" = "primary";
  let primarySubtext: string | undefined;
  let errorMsg: string | null = null;
  let secondaryResults: { label: string; value: string; tone?: "positive" | "negative" }[] = [];

  if (mode === "semester") {
    if (semesterOutcome.ok) {
      primaryLabel = "Semester GPA";
      primaryValue = semesterOutcome.data.gpa.toFixed(2);
      primarySubtext = `Out of ${scaleMax.toFixed(1)} scale`;
      secondaryResults = [
        { label: "GPA-eligible credits", value: String(semesterOutcome.data.totalCredits) },
        {
          label: "Total quality points",
          value: semesterOutcome.data.totalQualityPoints.toFixed(2),
        },
        { label: "Courses included", value: String(semesterOutcome.data.includedCourseCount) },
      ];
    } else errorMsg = semesterOutcome.error;
  } else if (mode === "cumulative") {
    const vPrevC = validateNumericInput(prevCreditsStr, {
      required: true,
      min: 0,
      label: "Previous credits",
    });
    const vPrevG = validateNumericInput(prevGpaStr, {
      required: !useExactPrevPoints,
      min: 0,
      max: scaleMax,
      label: "Previous GPA",
    });
    const vPrevP = validateNumericInput(prevPointsStr, {
      required: useExactPrevPoints,
      min: 0,
      label: "Previous quality points",
    });
    if (semesterOutcome.ok && vPrevC.valid && (useExactPrevPoints ? vPrevP.valid : vPrevG.valid)) {
      const cumRes = calculateCumulativeGpa({
        previousCredits: vPrevC.value ?? 0,
        previousGpa: !useExactPrevPoints ? (vPrevG.value ?? 0) : undefined,
        previousQualityPoints: useExactPrevPoints ? (vPrevP.value ?? 0) : undefined,
        currentCredits: semesterOutcome.data.totalCredits,
        currentQualityPoints: semesterOutcome.data.totalQualityPoints,
        scaleMax,
      });
      if (cumRes.ok) {
        primaryLabel = "Cumulative GPA";
        primaryValue = cumRes.data.cumulativeGpa.toFixed(2);
        primarySubtext = cumRes.data.isApproximate
          ? "Approximate (from rounded previous GPA)"
          : `Out of ${scaleMax.toFixed(1)} scale`;
        secondaryResults = [
          { label: "Semester GPA", value: semesterOutcome.data.gpa.toFixed(2) },
          { label: "Total credits", value: String(cumRes.data.totalCredits) },
          { label: "Total quality points", value: cumRes.data.totalQualityPoints.toFixed(2) },
        ];
      } else errorMsg = cumRes.error;
    } else {
      errorMsg =
        (!semesterOutcome.ok ? semesterOutcome.error : null) ||
        vPrevC.error ||
        vPrevG.error ||
        vPrevP.error;
    }
  } else if (mode === "target") {
    const vCurr = validateNumericInput(currGpaStr, {
      required: true,
      min: 0,
      max: scaleMax,
      label: "Current GPA",
    });
    const vComp = validateNumericInput(completedCreditsStr, {
      required: true,
      min: 0,
      label: "Completed credits",
    });
    const vFut = validateNumericInput(futureCreditsStr, {
      required: true,
      min: 0.1,
      label: "Future credits",
    });
    const vTarg = validateNumericInput(targetGpaStr, {
      required: true,
      min: 0,
      max: scaleMax,
      label: "Target GPA",
    });
    if (vCurr.valid && vComp.valid && vFut.valid && vTarg.valid) {
      const tRes = calculateTargetGpa({
        currentGpa: vCurr.value ?? 0,
        completedCredits: vComp.value ?? 0,
        futureCredits: vFut.value ?? 1,
        targetGpa: vTarg.value ?? 0,
        scaleMax,
      });
      if (tRes.ok) {
        primaryLabel = "Required future GPA";
        primaryValue = tRes.data.requiredFutureGpa.toFixed(2);
        primaryTone = tRes.data.isAchievable ? "positive" : "negative";
        primarySubtext = !tRes.data.isAchievable
          ? `Exceeds ${scaleMax.toFixed(1)} maximum — not achievable with ${futureCreditsStr} credits`
          : tRes.data.isAlreadyReached
            ? "Target already reached"
            : `Achievable on ${scaleMax.toFixed(1)} scale`;
        secondaryResults = [
          {
            label: "Status",
            value: tRes.data.isAchievable ? "Achievable" : "Not achievable",
            tone: tRes.data.isAchievable ? "positive" : "negative",
          },
          { label: "Scale maximum", value: scaleMax.toFixed(1) },
        ];
      } else errorMsg = tRes.error;
    } else {
      errorMsg = vCurr.error || vComp.error || vFut.error || vTarg.error;
    }
  }

  return (
    <CalculatorWorkspace
      toolbar={
        <CalculatorToolbar
          modeLabel="GPA mode"
          left={
            <CalculatorModeSelector
              label="GPA calculation mode"
              value={mode}
              onChange={setMode}
              columnsOnMobile={3}
              options={[
                { value: "semester", label: "Semester" },
                { value: "cumulative", label: "Cumulative" },
                { value: "target", label: "Target GPA" },
              ]}
            />
          }
          right={
            <select
              id="gpa-scale"
              aria-label="Grading scale"
              value={scale}
              onChange={(e) => setScale(e.target.value as GpaScaleId)}
              className="min-h-[44px] rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[13px] font-medium text-[var(--color-text-primary)] md:min-h-[38px]"
            >
              <option value="4.0">4.0 scale (example)</option>
              <option value="4.3">4.3 scale (example)</option>
              <option value="5.0">5.0 scale (example)</option>
              <option value="10.0">10-point scale</option>
              <option value="custom">Custom scale</option>
            </select>
          }
        />
      }
      mobileSummary={
        <MobileLiveSummary
          primaryLabel={primaryLabel}
          primaryTone={primaryTone}
          primaryValue={primaryValue}
        />
      }
      inputs={
        <>
          <WorkspaceHeader
            icon="graduation-cap"
            iconColor="#9333EA"
            title="GPA Calculator"
            subtitle="Calculate term and cumulative grade point average"
            badge={{
              label: "Grade Scale",
              tone: "indigo",
              Icon: GraduationCap,
            }}
          />
          {scale === "custom" ? (
            <NumericInput
              id="gpa-custom-max"
              label="Custom scale maximum"
              value={customMaxStr}
              onChange={(e) => setCustomMaxStr(e.target.value)}
              error={vCustomMax.error}
            />
          ) : null}

          {mode === "cumulative" ? (
            <div className="space-y-2.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-3">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <NumericInput
                  id="gpa-prev-credits"
                  label="Previous credits"
                  value={prevCreditsStr}
                  onChange={(e) => setPrevCreditsStr(e.target.value)}
                />
                {useExactPrevPoints ? (
                  <NumericInput
                    id="gpa-prev-points"
                    label="Previous quality points"
                    value={prevPointsStr}
                    onChange={(e) => setPrevPointsStr(e.target.value)}
                  />
                ) : (
                  <NumericInput
                    id="gpa-prev-gpa"
                    label="Previous GPA"
                    value={prevGpaStr}
                    onChange={(e) => setPrevGpaStr(e.target.value)}
                  />
                )}
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 text-[12px] text-[var(--color-text-secondary)]">
                <input
                  type="checkbox"
                  checked={useExactPrevPoints}
                  onChange={(e) => setUseExactPrevPoints(e.target.checked)}
                  className="h-4 w-4 accent-[var(--color-primary)]"
                />
                <span>Use exact previous quality points instead of rounded GPA</span>
              </label>
            </div>
          ) : null}

          {mode === "target" ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <NumericInput
                id="gpa-curr"
                label="Current GPA"
                value={currGpaStr}
                onChange={(e) => setCurrGpaStr(e.target.value)}
              />
              <NumericInput
                id="gpa-comp-credits"
                label="Completed credits"
                value={completedCreditsStr}
                onChange={(e) => setCompletedCreditsStr(e.target.value)}
              />
              <NumericInput
                id="gpa-fut-credits"
                label="Planned future credits"
                value={futureCreditsStr}
                onChange={(e) => setFutureCreditsStr(e.target.value)}
              />
              <NumericInput
                id="gpa-target-val"
                label="Desired cumulative GPA"
                value={targetGpaStr}
                onChange={(e) => setTargetGpaStr(e.target.value)}
              />
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-[var(--color-text-primary)]">
                  Courses ({courses.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCourses((prev) => [
                      ...prev,
                      {
                        id: `c-${Date.now()}`,
                        name: `Course ${prev.length + 1}`,
                        grade: "B+",
                        numericPoint: "3.3",
                        credits: "3",
                        status: "graded",
                        includeInGpa: true,
                      },
                    ])
                  }
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-[6px] border border-[var(--color-border)] px-2.5 text-[12px] font-medium text-[var(--color-primary)]"
                >
                  <Plus size={14} aria-hidden="true" />
                  Add course
                </button>
              </div>

              {courses.map((course, idx) => (
                <div
                  key={course.id}
                  className="space-y-2 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-bg-page)] p-2.5"
                >
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1.2fr_1fr_0.8fr_auto] sm:items-end">
                    <div className="space-y-1">
                      <label
                        htmlFor={`gpa-name-${idx}`}
                        className="block text-[12px] font-medium text-[var(--color-text-secondary)]"
                      >
                        Course
                      </label>
                      <input
                        id={`gpa-name-${idx}`}
                        type="text"
                        value={course.name}
                        placeholder={`Course ${idx + 1}`}
                        onChange={(e) =>
                          setCourses((prev) =>
                            prev.map((c) =>
                              c.id === course.id ? { ...c, name: e.target.value } : c
                            )
                          )
                        }
                        className="min-h-[40px] w-full rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[14px] text-[var(--color-text-primary)]"
                      />
                    </div>

                    {isNumericScale ? (
                      <NumericInput
                        id={`gpa-pt-${idx}`}
                        label="Grade pt"
                        value={course.numericPoint}
                        onChange={(e) =>
                          setCourses((prev) =>
                            prev.map((c) =>
                              c.id === course.id ? { ...c, numericPoint: e.target.value } : c
                            )
                          )
                        }
                      />
                    ) : (
                      <UnitSelect
                        id={`gpa-grade-${idx}`}
                        label="Grade"
                        value={course.grade}
                        onChange={(e) =>
                          setCourses((prev) =>
                            prev.map((c) =>
                              c.id === course.id ? { ...c, grade: e.target.value } : c
                            )
                          )
                        }
                        options={gradeOptions.map((g) => ({
                          value: g,
                          label: `${g} (${SCALE_GRADE_MAPS[scale as "4.0" | "4.3" | "5.0"][g]})`,
                        }))}
                      />
                    )}

                    <NumericInput
                      id={`gpa-cred-${idx}`}
                      label="Credits"
                      value={course.credits}
                      onChange={(e) =>
                        setCourses((prev) =>
                          prev.map((c) =>
                            c.id === course.id ? { ...c, credits: e.target.value } : c
                          )
                        )
                      }
                    />

                    {courses.length > 1 ? (
                      <button
                        type="button"
                        aria-label={`Remove ${course.name || `course ${idx + 1}`}`}
                        onClick={() => setCourses((prev) => prev.filter((c) => c.id !== course.id))}
                        className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:text-[var(--color-error)]"
                      >
                        <Trash2 size={15} />
                      </button>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                    <select
                      aria-label={`Status for ${course.name || `course ${idx + 1}`}`}
                      value={course.status}
                      onChange={(e) => {
                        const nextStatus = e.target.value as CourseStatus;
                        const defaultInc = nextStatus === "graded" || nextStatus === "repeated";
                        setCourses((prev) =>
                          prev.map((c) =>
                            c.id === course.id
                              ? { ...c, status: nextStatus, includeInGpa: defaultInc }
                              : c
                          )
                        );
                      }}
                      className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-[12px] text-[var(--color-text-secondary)]"
                    >
                      <option value="graded">Graded</option>
                      <option value="pass-fail">Pass / Fail</option>
                      <option value="withdrawn">Withdrawn</option>
                      <option value="incomplete">Incomplete</option>
                      <option value="repeated">Repeated</option>
                      <option value="transfer">Transfer credit</option>
                    </select>

                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-[var(--color-text-secondary)]">
                      <input
                        type="checkbox"
                        checked={course.includeInGpa}
                        onChange={(e) =>
                          setCourses((prev) =>
                            prev.map((c) =>
                              c.id === course.id ? { ...c, includeInGpa: e.target.checked } : c
                            )
                          )
                        }
                        className="h-3.5 w-3.5 accent-[var(--color-primary)]"
                      />
                      <span>Include in GPA</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}

          {errorMsg ? <ErrorMessage message={errorMsg} /> : null}
        </>
      }
      results={
        <CalculatorResult
          primaryLabel={primaryLabel}
          primaryTone={primaryTone}
          primaryValue={primaryValue}
          primarySubtext={primarySubtext}
          secondaryResults={secondaryResults}
          criticalNotice={
            criticalNotice ??
            "Example grading scales shown. Your institution determines official GPA policies, grade points, and repeat/transfer rules."
          }
          onReset={() => {
            setMode("semester");
            setScale("4.0");
            setCourses(DEFAULT_COURSES);
          }}
        />
      }
    />
  );
}
