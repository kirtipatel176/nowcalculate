import type { CalcOutcome } from "@/calculators/mathematics/percentage";

export type IdealWeightFormulaId = "devine" | "robinson" | "miller" | "hamwi";

export interface IdealWeightOutput {
  selectedFormula: IdealWeightFormulaId;
  selectedKg: number;
  selectedLb: number;
  heightInches: number;
  allFormulas: {
    id: IdealWeightFormulaId;
    name: string;
    year: number;
    kg: number;
    lb: number;
  }[];
}

const FORMULA_PARAMS: Record<
  IdealWeightFormulaId,
  {
    name: string;
    year: number;
    maleBase: number;
    maleSlope: number;
    femaleBase: number;
    femaleSlope: number;
  }
> = {
  devine: {
    name: "Devine (1974)",
    year: 1974,
    maleBase: 50.0,
    maleSlope: 2.3,
    femaleBase: 45.5,
    femaleSlope: 2.3,
  },
  robinson: {
    name: "Robinson (1983)",
    year: 1983,
    maleBase: 52.0,
    maleSlope: 1.9,
    femaleBase: 49.0,
    femaleSlope: 1.7,
  },
  miller: {
    name: "Miller (1983)",
    year: 1983,
    maleBase: 56.2,
    maleSlope: 1.41,
    femaleBase: 53.1,
    femaleSlope: 1.36,
  },
  hamwi: {
    name: "Hamwi (1964)",
    year: 1964,
    maleBase: 48.0,
    maleSlope: 2.7,
    femaleBase: 45.5,
    femaleSlope: 2.2,
  },
};

export function calculateIdealWeight(input: {
  formula: IdealWeightFormulaId;
  sex: "male" | "female";
  heightCm: number;
}): CalcOutcome<IdealWeightOutput> {
  if (!Number.isFinite(input.heightCm) || input.heightCm <= 0) {
    return { ok: false, error: "Height must be greater than zero." };
  }
  const heightInches = input.heightCm / 2.54;
  if (heightInches < 60) {
    return {
      ok: false,
      error:
        "These adult ideal-weight equations apply only to heights of 5 ft (152.4 cm) or taller.",
    };
  }
  if (heightInches > 100) {
    return { ok: false, error: "Height exceeds 100 inches (254 cm) supported range." };
  }

  const inchesOver5Ft = heightInches - 60;
  const KG_TO_LB = 2.2046226218;

  const allFormulas = (Object.keys(FORMULA_PARAMS) as IdealWeightFormulaId[]).map((id) => {
    const p = FORMULA_PARAMS[id];
    const kg =
      input.sex === "male"
        ? p.maleBase + p.maleSlope * inchesOver5Ft
        : p.femaleBase + p.femaleSlope * inchesOver5Ft;
    return {
      id,
      name: p.name,
      year: p.year,
      kg,
      lb: kg * KG_TO_LB,
    };
  });

  const chosen = allFormulas.find((f) => f.id === input.formula)!;
  return {
    ok: true,
    data: {
      selectedFormula: input.formula,
      selectedKg: chosen.kg,
      selectedLb: chosen.lb,
      heightInches,
      allFormulas,
    },
  };
}
