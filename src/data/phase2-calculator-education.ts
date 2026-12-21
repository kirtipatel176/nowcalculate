import type { CalculatorEducationalContent } from "@/types/calculator";

interface SimpleEduSpec {
  id: string;
  overview: string;
  howToUse: string[];
  formulaTitle: string;
  latex: string;
  variables: { symbol: string; meaning: string }[];
  explanation: string;
  assumptions: string;
  exampleTitle: string;
  exampleInputs: string;
  exampleSteps: string[];
  exampleAnswer: string;
  resultExplanation: string;
  limitations: string[];
  criticalNotice?: string;
  faqs: { question: string; answer: string }[];
  referenceTable?: CalculatorEducationalContent["referenceTable"];
  additionalExamples?: CalculatorEducationalContent["workedExamples"];
  additionalReferences?: CalculatorEducationalContent["references"];
  refUrl?: string;
  refLabel: string;
  refSource: string;
  methodologyNote: string;
}

function buildEdu(spec: SimpleEduSpec): CalculatorEducationalContent {
  return {
    id: spec.id,
    overview: spec.overview,
    howToUse: spec.howToUse,
    formula: {
      title: spec.formulaTitle,
      latex: spec.latex,
      variables: spec.variables,
      explanation: spec.explanation,
      assumptions: spec.assumptions,
    },
    referenceTable: spec.referenceTable,
    workedExamples: [
      {
        title: spec.exampleTitle,
        inputsSummary: spec.exampleInputs,
        steps: spec.exampleSteps,
        answer: spec.exampleAnswer,
      },
      ...(spec.additionalExamples ?? []),
    ],
    resultExplanation: spec.resultExplanation,
    limitations: spec.limitations,
    criticalNotice: spec.criticalNotice,
    faqs: spec.faqs,
    references: [
      { label: spec.refLabel, source: spec.refSource, url: spec.refUrl },
      ...(spec.additionalReferences ?? []),
    ],
    methodologyNote: spec.methodologyNote,
  };
}

export const PHASE2_CALCULATOR_EDUCATION: Record<string, CalculatorEducationalContent> = {
  "mortgage-calculator": buildEdu({
    id: "mortgage-calculator",
    overview:
      "Calculate monthly or periodic mortgage principal and interest (P&I) alongside property tax, home insurance, PMI, and HOA expenses, plus inspect the full amortization schedule.",
    howToUse: [
      "Enter the property purchase price and down payment amount or percentage.",
      "Specify the annual nominal interest rate, mortgage term in years, and payment frequency.",
      "Expand optional housing costs to add property tax, home insurance, PMI, HOA fees, or extra principal payments.",
    ],
    formulaTitle: "Standard Fixed-Rate Mortgage Payment",
    latex: "M = P \\frac{r(1+r)^n}{(1+r)^n - 1}",
    variables: [
      { symbol: "M", meaning: "Scheduled principal and interest payment per period." },
      { symbol: "P", meaning: "Financed loan principal (Home price minus down payment)." },
      { symbol: "r", meaning: "Periodic interest rate derived from annual nominal rate." },
      { symbol: "n", meaning: "Total number of payment periods over the loan term." },
    ],
    explanation:
      "Escrow items (property taxes, homeowners insurance, PMI, and HOA dues) are divided per payment period and added to P&I for total housing cost, without altering loan amortization.",
    assumptions:
      "Assumes fixed nominal interest rate with monthly compounding unless otherwise noted.",
    exampleTitle: "30-Year Fixed Mortgage",
    exampleInputs: "$400,000 home, 20% down ($80,000), 6.5% rate, 30 years",
    exampleSteps: [
      "Loan principal P = $400,000 − $80,000 = $320,000.",
      "Monthly rate r = 0.065 / 12 ≈ 0.00541667 over 360 months.",
      "M = $2,022.62 P&I per month before taxes and insurance.",
    ],
    exampleAnswer: "$2,022.62 / month (P&I)",
    resultExplanation:
      "Total estimated housing payment combines loan principal & interest with recurring property taxes, insurance, PMI, and HOA fees.",
    limitations: [
      "Property tax rates, insurance premiums, and PMI removal thresholds vary by lender and jurisdiction.",
      "Adjustable-rate mortgages (ARMs) will reset after the initial fixed period.",
    ],
    faqs: [
      {
        question: "Does property tax affect my loan amortization schedule?",
        answer:
          "No. Taxes, insurance, and HOA fees are separate housing expenses; only principal, interest, and extra principal payments affect loan payoff.",
      },
      {
        question: "When does extra principal payment help most?",
        answer:
          "Extra payments made early in the mortgage directly reduce principal and eliminate future compounding interest.",
      },
    ],
    refLabel: "CFPB Fixed-Rate Mortgage Amortization Standards",
    refSource: "Consumer Financial Protection Bureau",
    methodologyNote:
      "Reuses 500tools Decimal.js amortizing loan engine with PITI escrow separation.",
  }),

  "ratio-calculator": buildEdu({
    id: "ratio-calculator",
    overview:
      "Simplify ratios to lowest terms using Greatest Common Divisor, scale equivalent ratios, solve missing proportions via cross-multiplication, divide quantities in a ratio, and compare two ratios.",
    howToUse: [
      "Select a mode from the toolbar (Simplify, Equivalent, Solve Proportion, Divide Quantity, or Compare).",
      "Enter integer or decimal values for terms A and B (and C/D where required).",
      "Read the reduced ratio and step-by-step GCD or cross-multiplication breakdown.",
    ],
    formulaTitle: "Proportion Cross-Multiplication",
    latex: "\\frac{A}{B} = \\frac{C}{D} \\iff A \\times D = B \\times C",
    variables: [{ symbol: "A, B, C, D", meaning: "Numeric terms of the two equivalent ratios." }],
    explanation:
      "Terminating decimals are first scaled into exact integer fractions using BigInt arithmetic, then reduced by GCD(A, B).",
    assumptions: "Denominators and divisors cannot equal zero.",
    exampleTitle: "Simplify 12 : 18",
    exampleInputs: "A = 12, B = 18",
    exampleSteps: ["Find GCD(12, 18) = 6.", "Divide both sides by 6: 12÷6 = 2 and 18÷6 = 3."],
    exampleAnswer: "2 : 3",
    resultExplanation:
      "Simplified integer ratios preserve exact proportionality in lowest whole-number form.",
    limitations: ["0:0 ratios and division by zero are mathematically undefined."],
    faqs: [
      {
        question: "Can I simplify decimal ratios like 1.5 : 4.5?",
        answer: "Yes. Both sides are converted to exact rational integers first, giving 1 : 3.",
      },
    ],
    refLabel: "Euclid's Elements — Greatest Common Divisor & Proportion",
    refSource: "Classical Number Theory",
    methodologyNote: "Powered by exact BigInt rational scaling and Euclidean GCD reduction.",
  }),

  "volume-calculator": buildEdu({
    id: "volume-calculator",
    overview:
      "Compute exact 3D geometric volume across eight solid shapes—cube, rectangular prism, cylinder, sphere, cone, hemisphere, pyramid, and triangular prism—with automatic cubic unit conversions.",
    howToUse: [
      "Choose your 3D solid shape and measurement unit.",
      "Enter positive dimensions shown for the selected diagram.",
      "Inspect the volume in the chosen cubic unit alongside liters, cubic meters, cubic feet, and US gallons.",
    ],
    formulaTitle: "Cylinder & Sphere Volumes",
    latex: "V_{\\text{cylinder}} = \\pi r^2 h, \\qquad V_{\\text{sphere}} = \\frac{4}{3}\\pi r^3",
    variables: [
      { symbol: "r", meaning: "Radius of the circular cross-section or sphere." },
      { symbol: "h", meaning: "Perpendicular height of the solid." },
    ],
    explanation:
      "All linear dimensions are converted to meters before computing exact cubic conversions.",
    assumptions:
      "Uses standard international definitions (1 in = 2.54 cm, 1 US gal = 3.785411784 L).",
    exampleTitle: "Cylinder with r = 5 cm, h = 20 cm",
    exampleInputs: "Radius = 5 cm, Height = 20 cm",
    exampleSteps: [
      "V = π × 5² × 20 = 500π cm³ ≈ 1,570.7963 cm³.",
      "Divide cm³ by 1,000 for liters: 1.5708 L.",
    ],
    exampleAnswer: "1,570.7963 cm³ (1.5708 L)",
    resultExplanation:
      "Primary result uses your selected cubic unit; secondary cards show standard metric and imperial volume equivalents.",
    limitations: ["All dimensions must be strictly positive numbers."],
    faqs: [
      {
        question: "How does a cone compare to a cylinder of the same radius and height?",
        answer:
          "A cone holds exactly one-third the volume of a cylinder with the same base radius and height.",
      },
    ],
    refLabel: "NIST Handbook 44 — Geometric Volume Standards",
    refSource: "National Institute of Standards and Technology",
    methodologyNote: "Uses double-precision IEEE 754 π and exact NIST linear conversion factors.",
  }),

  "grade-calculator": buildEdu({
    id: "grade-calculator",
    overview:
      "Compute weighted course averages, raw points-based percentages, and the final examination score needed to reach your target grade.",
    howToUse: [
      "Select Weighted Grade, Points-Based Grade, or Required Final Exam Grade.",
      "Add assignments with scores and percentage weights (or total points).",
      "Review your calculated percentage grade or target exam requirement.",
    ],
    formulaTitle: "Weighted Grade & Required Final Exam Score",
    latex: "G = \\frac{\\sum (g_i w_i)}{\\sum w_i}, \\qquad F = \\frac{T - C(1 - w_f)}{w_f}",
    variables: [
      { symbol: "g_i, w_i", meaning: "Assignment percentage and its weight." },
      {
        symbol: "T, C, w_f",
        meaning: "Target grade, current coursework grade, and final exam weight fraction.",
      },
    ],
    explanation:
      "Weights do not need to sum to 100 in Weighted Mode because the sum is normalized by total entered weight.",
    assumptions: "Does not convert percentages to institution-specific letter scales or GPA.",
    exampleTitle: "Required Final Exam Grade",
    exampleInputs: "Current = 85%, Target = 90%, Final weight = 30%",
    exampleSteps: [
      "Coursework contributes 85 × 0.70 = 59.5 points.",
      "Needed from final = (90 − 59.5) / 0.30 = 101.67%.",
    ],
    exampleAnswer: "101.67%",
    resultExplanation:
      "Values above 100% indicate the target requires extra credit or higher prior coursework.",
    limitations: ["Coursework rules such as dropped lowest quizzes are not modeled automatically."],
    faqs: [
      {
        question: "What if the required final exam grade exceeds 100%?",
        answer:
          "That means the target percentage is mathematically unreachable on a standard 100-point final unless extra credit is available.",
      },
    ],
    refLabel: "Standard Weighted Arithmetic Mean",
    refSource: "Academic Grading Methodology",
    methodologyNote: "Exact Decimal.js weighted summation without rounding intermediate values.",
  }),

  "car-loan-calculator": buildEdu({
    id: "car-loan-calculator",
    overview:
      "Calculate your financed auto loan principal, monthly payment, total interest, and total vehicle cost after down payment, trade-in equity, trade-in loan payoff, sales tax, and registration fees.",
    howToUse: [
      "Enter vehicle price, down payment, and any trade-in value and remaining trade loan balance.",
      "Specify sales tax %, jurisdiction trade-in tax rule, registration fees, and other financed fees.",
      "Enter annual interest rate and term in months to inspect payment and schedule.",
    ],
    formulaTitle: "Financed Vehicle Principal",
    latex:
      "P_{\\text{loan}} = V + \\text{Tax} + \\text{Fees} - \\text{Down} - (\\text{Trade} - \\text{Payoff})",
    variables: [
      { symbol: "V", meaning: "Negotiated vehicle purchase price." },
      {
        symbol: "\\text{Trade} - \\text{Payoff}",
        meaning: "Net trade-in equity (may be negative if upside-down).",
      },
    ],
    explanation:
      "Some jurisdictions tax the full vehicle price while others tax the difference after deducting trade-in allowance. Toggle the trade-in tax credit setting to match your state or region.",
    assumptions: "Assumes fixed-rate monthly amortizing auto loan.",
    exampleTitle: "Auto Loan with Trade-In Credit",
    exampleInputs:
      "$35,000 car, $5,000 down, $4,000 trade-in, 7% tax on difference, $650 fees, 6.2% annual rate, 60 months",
    exampleSteps: [
      "Taxable base = $31,000 → Tax = $2,170.",
      "Financed principal = $35,000 + $2,170 + $650 fees − $9,000 = $28,820.",
    ],
    exampleAnswer: "$559.86 / month",
    additionalExamples: [{
      title: "Car loan EMI on an ₹8 lakh loan",
      inputsSummary: "₹10,00,000 on-road price, ₹2,00,000 down, 9% fixed annual rate for 60 months",
      steps: [
        "Choose INR. Set trade-in, extra tax and fees to zero because the price already includes charges.",
        "Borrow ₹10,00,000 − ₹2,00,000 = ₹8,00,000. The monthly rate is 9% ÷ 12 = 0.75%.",
        "The first payment covers ₹6,000 in interest and about ₹10,607 of principal. As the balance falls, more of each payment goes towards principal.",
      ],
      answer: "About ₹16,607 per month and ₹1,96,401 in total interest",
    }],
    resultExplanation:
      "Shows monthly payment, financed principal, total interest paid, and full out-of-pocket vehicle cost without double counting.",
    limitations: [
      "Dealer incentives, gap insurance, or early payoff penalties are not included unless entered under fees.",
    ],
    faqs: [
      {
        question: "Does a trade-in always reduce sales tax?",
        answer:
          "Not in every jurisdiction. Many US states reduce taxable price by trade-in value, whereas California and some others tax the full vehicle price.",
      },
    ],
    refLabel: "Truth in Lending Fixed Installment Formula",
    refSource: "Consumer Auto Finance Standards",
    methodologyNote:
      "Reuses verified amortizing loan engine with net trade-in and tax-base controls.",
  }),

  "sip-calculator": buildEdu({
    id: "sip-calculator",
    overview:
      "Project Systematic Investment Plan (SIP) wealth across monthly, weekly, quarterly, or annual installments with optional annual step-up and inflation adjustment.",
    howToUse: [
      "Enter regular contribution amount, frequency, expected annual return rate, and duration in years.",
      "Select nominal vs. effective return convention and beginning vs. end-of-period contribution timing.",
      "Optionally add annual step-up percentage or expected inflation rate.",
    ],
    formulaTitle: "Periodic SIP Future Value",
    latex: "FV = C \\times \\frac{(1+i)^n - 1}{i} \\times (1+i)_{\\text{begin}}",
    variables: [
      { symbol: "C", meaning: "Regular periodic SIP investment." },
      { symbol: "i", meaning: "Effective interest rate per investment period." },
      { symbol: "n", meaning: "Total number of contributions." },
    ],
    explanation:
      "Beginning-of-period deposits accrue one extra period of return compared to end-of-period deposits.",
    assumptions:
      "Assumes constant expected rate of return; real-world equity/mutual fund returns fluctuate.",
    exampleTitle: "10-Year Monthly SIP",
    exampleInputs: "₹10,000/month, 12% nominal p.a., 10 years, beginning of month",
    exampleSteps: [
      "Total invested = ₹12,00,000 over 120 months.",
      "Compound projection yields ₹23,23,391.",
    ],
    exampleAnswer: "₹23,23,391",
    resultExplanation:
      "Displays total invested capital, estimated wealth gain, and inflation-adjusted purchasing power.",
    criticalNotice:
      "Estimated SIP projections illustrate compound math under a constant assumed return and are not guaranteed investment results.",
    limitations: ["Excludes expense ratios, exit loads, and capital gains taxes."],
    faqs: [
      {
        question: "Why distinguish nominal vs. effective annual return?",
        answer:
          "12% nominal compounded monthly yields an effective annual return (EAR) of 12.68%, whereas an EAR of 12% uses a slightly lower monthly rate.",
      },
    ],
    refLabel: "Future Value of Annuity Due",
    refSource: "CFA Institute Time Value of Money",
    methodologyNote: "Powered by deterministic cash-flow simulation via Compound Interest engine.",
  }),

  "bmr-calculator": buildEdu({
    id: "bmr-calculator",
    overview:
      "Calculate your Basal Metabolic Rate (BMR) — daily resting energy expenditure — and compare Mifflin–St Jeor, Revised Harris–Benedict (1984), and Katch–McArdle equations side by side.",
    howToUse: [
      "Choose Mifflin–St Jeor (recommended default), Revised Harris–Benedict, or Katch–McArdle.",
      "Enter age, sex equation parameter, weight, and height (or body fat % for Katch–McArdle).",
      "Compare resting energy across formulas and view secondary activity-factor estimates.",
    ],
    formulaTitle: "Mifflin–St Jeor Resting Energy Equation",
    latex:
      "\\text{BMR} = 10W + 6.25H - 5A + s \\quad (s = +5\\ \\text{male},\\ -161\\ \\text{female})",
    variables: [
      { symbol: "W", meaning: "Body weight in kilograms (kg)." },
      { symbol: "H", meaning: "Height in centimeters (cm)." },
      { symbol: "A", meaning: "Age in years." },
    ],
    explanation:
      "Mifflin–St Jeor (1990) is widely cited by clinical dietetics guidelines as the most reliable predictive equation for non-obese and obese adults when indirect calorimetry is unavailable.",
    assumptions:
      "Adult population (20+ years); Katch–McArdle uses estimated lean body mass instead of sex and height.",
    exampleTitle: "30-Year-Old Male, 70 kg, 175 cm",
    exampleInputs: "W = 70 kg, H = 175 cm, A = 30 yr",
    exampleSteps: ["10(70) + 6.25(175) − 5(30) + 5 = 700 + 1093.75 − 150 + 5."],
    exampleAnswer: "1,649 kcal / day",
    resultExplanation:
      "Resting BMR represents calories expended at complete physical and digestive rest; the table below multiplies BMR by standard activity factors for maintenance estimation.",
    limitations: [
      "Predictive formulas carry ±10% individual metabolic variance vs. measured indirect calorimetry.",
    ],
    faqs: [
      {
        question: "How is BMR different from the Calorie Calculator?",
        answer:
          "BMR measures calories burned strictly at rest and compares resting-energy formulas, whereas the Calorie Calculator focuses on total daily expenditure and weight goals.",
      },
    ],
    refLabel: "Mifflin et al. (1990) & Roza & Shizgal (1984)",
    refSource: "American Journal of Clinical Nutrition",
    methodologyNote: "Reuses Calorie Calculator resting-energy engine with Decimal precision.",
  }),

  "square-footage-calculator": buildEdu({
    id: "square-footage-calculator",
    overview:
      "Measure total floor or surface area across multiple rectangular, triangular, and circular sections, subtract cutouts, add waste allowance, and estimate material cost.",
    howToUse: [
      "Select your measurement unit (ft, m, in, cm, or yd).",
      "Add one or more rooms, choose their shape, and optionally subtract excluded cutout areas.",
      "Enter waste percentage (commonly 10%) and cost per square unit.",
    ],
    formulaTitle: "Net Area & Material Quantity",
    latex:
      "A_{\\text{material}} = \\left(\\sum A_{\\text{room}} - A_{\\text{excluded}}\\right) \\times \\left(1 + \\frac{w}{100}\\right)",
    variables: [
      { symbol: "A_{\\text{room}}", meaning: "Gross area of each room shape." },
      { symbol: "w", meaning: "Waste allowance percentage for cuts and breakage." },
    ],
    explanation:
      "All shapes are converted via exact international linear factors before computing square feet, square meters, and square yards.",
    assumptions: "Assumes flat planar surfaces.",
    exampleTitle: "15 × 12 ft Living Room with 10% Waste",
    exampleInputs: "15 ft × 12 ft, 10% waste, $4.50 / sq ft",
    exampleSteps: [
      "Net area = 15 × 12 = 180 sq ft.",
      "With 10% waste = 198 sq ft → Cost = $891.00.",
    ],
    exampleAnswer: "180 sq ft (198 sq ft w/ waste)",
    resultExplanation:
      "Displays net floor area alongside total orderable material quantity and estimated cost.",
    limitations: [
      "Complex tile patterns (diagonal/herringbone) often require 15% waste instead of 10%.",
    ],
    faqs: [
      {
        question: "Why include excluded areas?",
        answer:
          "Subtracting kitchen islands, stairwells, or columns prevents over-ordering expensive flooring or tile.",
      },
    ],
    refLabel: "Shared Geometric Area Engine",
    refSource: "NIST Unit Conversion Standards",
    methodologyNote: "Reuses shared geometry engine with multi-area aggregation.",
  }),

  "fraction-calculator": buildEdu({
    id: "fraction-calculator",
    overview:
      "Add, subtract, multiply, divide, simplify, and convert proper, improper, and mixed fractions using exact BigInt rational arithmetic with calculation steps.",
    howToUse: [
      "Choose Fraction Operations (+ − × ÷), Simplify / Mixed, or Decimal to Fraction.",
      "Enter optional whole numbers, numerators, and non-zero denominators.",
      "View reduced improper fraction, mixed number, decimal equivalent, and GCD steps.",
    ],
    formulaTitle: "Exact Rational Addition & Division",
    latex:
      "\\frac{a}{b} + \\frac{c}{d} = \\frac{ad + bc}{bd}, \\qquad \\frac{a}{b} \\div \\frac{c}{d} = \\frac{ad}{bc}",
    variables: [
      { symbol: "a, c", meaning: "Integer numerators." },
      { symbol: "b, d", meaning: "Non-zero integer denominators." },
    ],
    explanation:
      "Results are always reduced by GCD(|numerator|, denominator|) with signs normalized to the numerator.",
    assumptions: "Terminating decimal conversion supports up to 15 decimal places.",
    exampleTitle: "Add 1/3 + 1/6",
    exampleInputs: "1/3 + 1/6",
    exampleSteps: ["Cross-multiply: (1×6 + 1×3)/(3×6) = 9/18.", "Reduce by GCD(9, 18) = 9 → 1/2."],
    exampleAnswer: "1/2 (0.5)",
    resultExplanation:
      "Shows exact reduced fraction, mixed number when |n| > d, and decimal value.",
    limitations: [
      "Repeating decimals without a finite digit termination cannot be parsed as finite decimal strings.",
    ],
    faqs: [
      {
        question: "Why use BigInt rational math instead of floating point?",
        answer:
          "BigInt integers prevent precision loss for large denominators so reductions remain mathematically exact.",
      },
    ],
    refLabel: "Euclidean Algorithm & Exact Rational Arithmetic",
    refSource: "Discrete Mathematics",
    methodologyNote: "Uses native JavaScript BigInt GCD reduction.",
  }),

  "hours-calculator": buildEdu({
    id: "hours-calculator",
    overview:
      "Calculate daily and weekly working hours across multiple shifts with clock-in/clock-out times, unpaid break deductions, overnight shift wrapping, and exact decimal hours.",
    howToUse: [
      "Enter clock-in and clock-out times in 24-hour format for each shift.",
      "Enter unpaid break duration in minutes and enable Overnight if a shift crosses midnight.",
      "Add or remove shifts to view total net working hours and decimal payroll hours.",
    ],
    formulaTitle: "Net Shift Duration",
    latex: "H_{\\text{net}} = \\frac{\\sum (t_{\\text{out}} - t_{\\text{in}} - b_i)}{60}",
    variables: [
      {
        symbol: "t_{\\text{out}} - t_{\\text{in}}",
        meaning: "Gross shift duration in integer minutes (+1440 if overnight).",
      },
      { symbol: "b_i", meaning: "Unpaid break minutes for shift i." },
    ],
    explanation:
      "Computes duration in integer minutes first to avoid floating-point rounding drift.",
    assumptions: "Does not apply jurisdiction-specific overtime thresholds automatically.",
    exampleTitle: "Two Standard Workdays",
    exampleInputs: "Mon 09:00–17:30 (30m break), Tue 09:00–17:00 (30m break)",
    exampleSteps: [
      "Mon net = 480 min (8.00 hrs).",
      "Tue net = 450 min (7.50 hrs). Total = 15h 30m.",
    ],
    exampleAnswer: "15h 30m (15.5 decimal hrs)",
    resultExplanation: "Displays HHh MMm format alongside decimal hours ready for timesheets.",
    limitations: ["Rejects unpaid breaks exceeding gross shift duration."],
    faqs: [
      {
        question: "How are overnight shifts handled?",
        answer:
          "When clock-out is earlier than clock-in (or Overnight is checked), 24 hours (1,440 minutes) is added cleanly.",
      },
    ],
    refLabel: "Integer-Minute Timecard Arithmetic",
    refSource: "Standard Payroll Timekeeping",
    methodologyNote: "Exact integer-minute aggregation across arbitrary shift rows.",
  }),

  "body-fat-calculator": buildEdu({
    id: "body-fat-calculator",
    overview:
      "Estimate body fat percentage, fat mass, and lean body mass using the Hodgdon & Beckett (1984) U.S. Navy circumference method.",
    howToUse: [
      "Choose male or female equation and Metric (cm/kg) or US (in/lb) units.",
      "Measure height, neck, waist (and hip for females) carefully per the anatomical guide.",
      "Optionally enter body weight to see estimated fat mass and lean body mass.",
    ],
    formulaTitle: "U.S. Navy Body Fat Equations (Inches)",
    latex: "\\%BF_{\\text{male}} = 86.010\\log_{10}(w - n) - 70.041\\log_{10}(h) + 36.76",
    variables: [
      { symbol: "w", meaning: "Waist circumference in inches." },
      { symbol: "n", meaning: "Neck circumference in inches." },
      { symbol: "h", meaning: "Height in inches." },
    ],
    explanation:
      "Female equation uses waist + hip − neck: %BF = 163.205 log10(w + hip − n) − 97.684 log10(h) − 78.387.",
    assumptions: "Derived on U.S. Navy adult cohorts; waist must exceed neck circumference.",
    exampleTitle: "Male Example (178 cm, 38 cm neck, 85 cm waist)",
    exampleInputs: "Height 178 cm, Neck 38 cm, Waist 85 cm, Weight 75 kg",
    exampleSteps: [
      "Convert to inches: h=70.08, n=14.96, w=33.46.",
      "Evaluate logarithmic regression → ~15.4% body fat.",
    ],
    exampleAnswer: "15.4% body fat",
    resultExplanation:
      "Estimates percentage body fat independently of BMI so muscular individuals are not misclassified by scale weight alone.",
    criticalNotice:
      "Circumference equations provide field estimates (~3–4% standard error vs. hydrostatic weighing) and are not clinical diagnoses.",
    limitations: ["Small tape tension differences noticeably affect logarithmic outputs."],
    faqs: [
      {
        question: "Why does the U.S. Navy method measure waist and neck?",
        answer:
          "Abdominal vs. neck circumference difference correlates strongly with subcutaneous and visceral adiposity relative to height.",
      },
    ],
    refLabel: "Hodgdon & Beckett (1984), NHRC Report 84-11",
    refSource: "U.S. Naval Health Research Center",
    methodologyNote: "Implements exact Hodgdon-Beckett logarithmic equations in inch space.",
  }),

  "pregnancy-due-date-calculator": buildEdu({
    id: "pregnancy-due-date-calculator",
    overview:
      "Estimate pregnancy Estimated Due Date (EDD), current gestational age in weeks and days, and trimester from Last Menstrual Period (LMP), conception date, or IVF transfer date.",
    howToUse: [
      "Choose LMP, Known Conception Date, or IVF Embryo Transfer Date.",
      "Enter the reference date and cycle length (for LMP) or embryo age (Day 3 or Day 5 for IVF).",
      "Review Estimated Due Date, gestational age, and trimester.",
    ],
    formulaTitle: "Naegele's Clinical Pregnancy Dating Rules",
    latex: "\\text{EDD}_{\\text{LMP}} = \\text{LMP} + 280 + (\\text{Cycle} - 28)\\ \\text{days}",
    variables: [
      { symbol: "\\text{LMP}", meaning: "First day of last menstrual period." },
      {
        symbol: "280",
        meaning: "40 standard gestational weeks from LMP (266 days from conception).",
      },
    ],
    explanation:
      "For IVF transfers, due date adds (266 − embryo age in days) to the transfer date.",
    assumptions: "Assumes regular menstrual cycles unless adjusted via conception/IVF date.",
    exampleTitle: "Standard 28-Day LMP",
    exampleInputs: "LMP = September 1, 2026, 28-day cycle",
    exampleSteps: ["Add 280 calendar days to 2026-09-01."],
    exampleAnswer: "June 8, 2027",
    resultExplanation: "Shows estimated delivery date, gestational age, and trimester.",
    criticalNotice:
      "Approximately 4% of births occur on the exact Estimated Due Date. Always rely on clinical first-trimester ultrasound and obstetric care.",
    limitations: [
      "Irregular cycles reduce LMP accuracy compared with early ultrasound crown-rump length.",
    ],
    faqs: [
      {
        question: "How is IVF Day-5 transfer calculated?",
        answer: "A Day-5 blastocyst transfer adds 261 days (266 − 5) to the embryo transfer date.",
      },
    ],
    refLabel: "ACOG Committee Opinion No. 700: Methods for Estimating the Due Date",
    refSource: "American College of Obstetricians and Gynecologists",
    methodologyNote: "Uses calendar-exact date arithmetic via date-fns.",
  }),

  "rd-calculator": buildEdu({
    id: "rd-calculator",
    overview:
      "Calculate Recurring Deposit (RD) maturity amount, total principal deposited, interest earned, and month-by-month growth schedule under bank quarterly or monthly compounding.",
    howToUse: [
      "Enter monthly deposit amount, annual interest rate, and tenure in months.",
      "Match the compounding frequency and deposit timing to your account terms.",
      "Review maturity value and inspect the monthly deposit schedule.",
    ],
    formulaTitle: "Installment-Level RD Compounding",
    latex: "M = \\sum_{k=1}^{N} P \\left(1 + \\frac{r}{m}\\right)^{m \\cdot t_k}",
    variables: [
      { symbol: "P", meaning: "Monthly recurring deposit installment." },
      { symbol: "m", meaning: "Compounding periods per year (4 = quarterly)." },
      { symbol: "t_k", meaning: "Fraction of years installment k remains deposited." },
    ],
    explanation:
      "Each monthly deposit compounds separately for its remaining tenure until maturity.",
    assumptions: "Excludes premature withdrawal penalties and TDS tax deductions.",
    exampleTitle: "36-Month ₹5,000 RD at 6.8%",
    exampleInputs: "₹5,000 at the start of each month, 6.8% per year for 36 months, compounded quarterly",
    exampleSteps: [
      "You deposit ₹5,000 × 36 = ₹1,80,000 in total.",
      "Each quarter earns 6.8% ÷ 4 = 1.7%. The first deposit grows for 12 quarters and the last for one third of a quarter.",
      "Add the 36 instalments with their individual growth factors. Together they earn ₹20,058.97 before tax.",
    ],
    exampleAnswer: "₹2,00,058.97 at maturity",
    resultExplanation: "Separates total cash deposited from compounded interest earned.",
    limitations: ["Individual banks may apply specific fractional-quarter day-count conventions."],
    faqs: [
      {
        question: "What changes if I deposit at the end of the month?",
        answer:
          "Each deposit earns one month less interest. The final instalment earns no interest because it arrives on the maturity date.",
      },
    ],
    refLabel: "Recurring deposit calculation",
    refSource: "Compound growth of individual instalments",
    methodologyNote: "Calculated via per-installment Decimal.js compounding.",
  }),

  "income-tax-calculator": buildEdu({
    id: "income-tax-calculator",
    overview:
      "Calculate estimated India Income Tax for FY 2024–25 (AY 2025–26) and FY 2025–26 (AY 2026–27) across New Regime (115BAC) and Old Regime including Section 87A rebate, surcharge, and 4% cess.",
    howToUse: [
      "Select Financial Year (FY 2025–26 or FY 2024–25) and Tax Regime (New or Old).",
      "Enter gross annual income, taxpayer type (salaried gets ₹75k New / ₹50k Old standard deduction), and TDS paid.",
      "Review slab-wise tax, Sec 87A rebate, surcharge, 4% Health & Education Cess, and net tax payable.",
    ],
    formulaTitle: "India Net Income Tax Liability",
    latex:
      "\\text{Tax} = (\\text{Slab Tax} - \\text{Rebate}_{87A} + \\text{Surcharge}) \\times 1.04",
    variables: [
      {
        symbol: "\\text{Rebate}_{87A}",
        meaning:
          "Up to ₹60,000 (FY25-26 New ≤₹12L), ₹25,000 (FY24-25 New ≤₹7L), or ₹12,500 (Old ≤₹5L).",
      },
      { symbol: "1.04", meaning: "4% Health and Education Cess applied to tax plus surcharge." },
    ],
    explanation:
      "Marginal relief is automatically evaluated just above Section 87A thresholds in New Regime.",
    assumptions:
      "Resident individual income taxable at normal slab rates (excludes special capital-gains/VDA rates).",
    exampleTitle: "Salaried Taxpayer ₹15,00,000 (FY 2025–26 New Regime)",
    exampleInputs: "Gross = ₹15,00,000, Salaried, FY 2025–26 New Regime",
    exampleSteps: [
      "Standard deduction = ₹75,000 → Taxable = ₹14,25,000.",
      "Slabs: 0–4L (0) + 4–8L (₹20,000) + 8–12L (₹40,000) + 12–14.25L @15% (₹33,750) = ₹93,750.",
      "Add 4% cess = ₹3,750 → Total tax = ₹97,500.",
    ],
    exampleAnswer: "₹97,500",
    resultExplanation:
      "Displays complete statutory slab breakdown and net tax payable after TDS credit.",
    criticalNotice:
      "Applies official statutory resident individual slabs for FY 2024–25 and FY 2025–26; capital gains and special-rate incomes require separate computation.",
    limitations: [
      "Does not calculate surcharge marginal relief above ₹50L or presumptive business schemes.",
    ],
    faqs: [
      {
        question: "What is the standard deduction under FY 2025–26 New Regime?",
        answer:
          "Salaried individuals and pensioners receive a ₹75,000 standard deduction under the New Tax Regime.",
      },
    ],
    refLabel: "Computation of Tax for Individual (AY 2025–26 and AY 2026–27, PDF)",
    refUrl: "https://incometaxindia.gov.in/Tutorials/79.Computation-of-Tax-for-Individual.pdf",
    refSource: "Income Tax Department, Government of India",
    methodologyNote: "The financial year is when you earn the income. For these years, the assessment year follows it. Select FY 2025–26 for income earned from April 2025 through March 2026.",
  }),

  "salary-calculator": buildEdu({
    id: "salary-calculator",
    overview:
      "Convert gross salary smoothly across annual, monthly, weekly, and hourly rates, plus optionally estimate India FY 2025–26 net take-home pay.",
    howToUse: [
      "Choose Universal Gross Conversion or India Net Take-Home estimate.",
      "Enter gross pay amount, pay frequency, weekly hours, annual weeks, bonuses, and deductions.",
      "Compare equivalent gross rates and estimated take-home pay.",
    ],
    formulaTitle: "Annualized & Hourly Equivalence",
    latex:
      "S_{\\text{annual}} = S_{\\text{hourly}} \\times H_{\\text{week}} \\times W_{\\text{year}} + B",
    variables: [
      { symbol: "H_{\\text{week}}", meaning: "Working hours per week." },
      { symbol: "W_{\\text{year}}", meaning: "Working weeks per year." },
      { symbol: "B", meaning: "Annual bonus." },
    ],
    explanation:
      "Keeps universal pay conversion strictly separate from country-specific payroll tax.",
    assumptions: "Standard 12 calendar months per year.",
    exampleTitle: "$75,000 Annual Salary Breakdown",
    exampleInputs: "$75,000 / year, 40 hrs/week, 52 weeks/year",
    exampleSteps: ["Monthly = $75,000 ÷ 12 = $6,250.00.", "Hourly = $75,000 ÷ (40 × 52) = $36.06."],
    exampleAnswer: "$6,250.00 / mo ($36.06 / hr)",
    resultExplanation:
      "Separates gross compensation metrics from estimated statutory income tax deductions.",
    limitations: [
      "Employer-side statutory contributions (CTC benefits) are not included unless entered.",
    ],
    faqs: [
      {
        question: "Are gross salary and take-home salary the same?",
        answer:
          "No. Gross salary is pre-tax compensation; take-home salary deducts income tax and employee payroll contributions.",
      },
    ],
    refLabel: "Payroll Compensation Equivalence",
    refSource: "Standard HR & Tax Integration",
    methodologyNote: "Reuses verified India Income Tax engine when India net pay is selected.",
  }),

  "time-duration-calculator": buildEdu({
    id: "time-duration-calculator",
    overview:
      "Compute the exact elapsed duration in hours, minutes, seconds, and decimal hours between two timestamps, supporting overnight wrap and multi-day date pairs.",
    howToUse: [
      "Enter start and end times down to the second (HH:MM:SS).",
      "Toggle Overnight wrap if crossing midnight, or enable Start/End dates for multi-day durations.",
      "Copy elapsed HH:MM:SS or decimal hours.",
    ],
    formulaTitle: "Elapsed Seconds Decomposition",
    latex:
      "h = \\lfloor \\Delta s / 3600 \\rfloor, \\quad m = \\lfloor (\\Delta s \\bmod 3600)/60 \\rfloor, \\quad s = \\Delta s \\bmod 60",
    variables: [
      { symbol: "\\Delta s", meaning: "Total elapsed seconds between start and end timestamps." },
    ],
    explanation:
      "Uses exact second-level arithmetic; supports multi-day spans via local calendar timestamps.",
    assumptions: "Single-day mode adds 86,400 seconds when wrapping past midnight.",
    exampleTitle: "08:30:00 to 17:45:30",
    exampleInputs: "Start 08:30:00, End 17:45:30",
    exampleSteps: ["Elapsed = 9 hours, 15 minutes, 30 seconds = 33,330 seconds."],
    exampleAnswer: "09:15:30 (9.2583 hrs)",
    resultExplanation:
      "Shows formatted clock duration alongside decimal hours and decimal minutes.",
    limitations: ["For whole calendar day counts, use the dedicated Date Calculator."],
    faqs: [
      {
        question: "How is this different from the Hours Calculator?",
        answer:
          "Time Duration measures exact elapsed clock seconds between two timestamps, while Hours Calculator aggregates weekly payroll shifts minus unpaid breaks.",
      },
    ],
    refLabel: "ISO 8601 Time Interval Arithmetic",
    refSource: "International Time Standards",
    methodologyNote: "Exact integer-second difference computation.",
  }),

  "average-calculator": buildEdu({
    id: "average-calculator",
    overview:
      "Calculate arithmetic mean, weighted mean, median, mode, minimum, maximum, range, sum, and count from pasted datasets or value-weight pairs.",
    howToUse: [
      "Choose Arithmetic Mean & Summary Stats or Weighted Mean.",
      "Paste numbers separated by commas, spaces, or newlines (up to 10,000 items).",
      "Inspect mean, median, mode(s), min, max, and range immediately.",
    ],
    formulaTitle: "Arithmetic Mean & Weighted Mean",
    latex:
      "\\bar{x} = \\frac{1}{N}\\sum_{i=1}^N x_i, \\qquad \\bar{x}_w = \\frac{\\sum w_i x_i}{\\sum w_i}",
    variables: [
      { symbol: "x_i", meaning: "Observed numeric dataset values." },
      { symbol: "w_i", meaning: "Non-negative weights for weighted averaging." },
    ],
    explanation:
      "Median takes the middle sorted value (or midpoint of the two middle values for even counts); mode detects all highest-frequency repeated values.",
    assumptions: "Ignores whitespace delimiters; rejects non-numeric tokens cleanly.",
    exampleTitle: "Dataset: 10, 20, 25, 25, 40",
    exampleInputs: "10, 20, 25, 25, 40",
    exampleSteps: ["Sum = 120, Count = 5 → Mean = 24.", "Median = 25, Mode = 25, Range = 30."],
    exampleAnswer: "Mean = 24, Median = 25",
    resultExplanation:
      "Comparing mean and median quickly reveals whether extreme outliers skew your dataset.",
    limitations: [
      "Maximum dataset length capped at 10,000 entries to protect browser responsiveness.",
    ],
    faqs: [
      {
        question: "What if no value repeats in my dataset?",
        answer:
          "When every value appears once, the dataset has no mode and 'No repeated mode' is displayed cleanly.",
      },
    ],
    refLabel: "Descriptive Statistics — Central Tendency",
    refSource: "NIST Engineering Statistics Handbook",
    methodologyNote: "Sorts dataset deterministically for exact median, mode, min, and max.",
  }),

  "standard-deviation-calculator": buildEdu({
    id: "standard-deviation-calculator",
    overview:
      "Compute numerically stable sample (s) or population (σ) standard deviation, variance, mean, and sum of squared deviations using Welford's one-pass algorithm.",
    howToUse: [
      "Select Sample (n − 1) for sample subsets or Population (N) when you have the entire population.",
      "Paste numeric values separated by commas, spaces, or newlines.",
      "Review standard deviation, variance, mean, and variance calculation steps.",
    ],
    formulaTitle: "Sample & Population Standard Deviation",
    latex:
      "s = \\sqrt{\\frac{\\sum (x_i - \\bar{x})^2}{n - 1}}, \\qquad \\sigma = \\sqrt{\\frac{\\sum (x_i - \\mu)^2}{N}}",
    variables: [
      { symbol: "s, \\sigma", meaning: "Sample and population standard deviations." },
      { symbol: "n, N", meaning: "Observation count (sample requires n ≥ 2)." },
    ],
    explanation:
      "Welford's online algorithm avoids catastrophic floating-point cancellation common in naive sum-of-squares formulas.",
    assumptions: "Bessel's correction (n − 1) gives an unbiased sample variance estimator.",
    exampleTitle: "Sample Standard Deviation",
    exampleInputs: "10, 12, 23, 23, 16, 23, 21, 16 (Sample)",
    exampleSteps: [
      "Mean = 18.0.",
      "Sum of squared deviations = 192.",
      "Variance = 192 / 7 = 27.4286 → s = 5.2372.",
    ],
    exampleAnswer: "s = 5.2372",
    resultExplanation: "Higher standard deviation indicates wider spread around the dataset mean.",
    limitations: [
      "Sample mode rejects single-value datasets (n < 2) because dividing by zero is undefined.",
    ],
    faqs: [
      {
        question: "Should I pick Sample or Population?",
        answer:
          "Use Sample (n − 1) when analyzing a subset sampled from a larger group; use Population (N) only when you have every single member.",
      },
    ],
    refLabel: "Welford (1962) / Knuth TAOCP Vol. 2",
    refSource: "Technometrics Numerical Variance Algorithm",
    methodologyNote: "Implemented via Welford one-pass recurrence.",
  }),

  "fd-calculator": buildEdu({
    id: "fd-calculator",
    overview:
      "Estimate cumulative Fixed Deposit (FD) maturity value and interest earned, or compute regular monthly/quarterly interest payouts for non-cumulative FDs.",
    howToUse: [
      "Enter deposit principal, annual interest rate, and tenure in years.",
      "Choose Cumulative (reinvested) or Monthly/Quarterly Interest Payout mode.",
      "Inspect maturity value, effective annual yield, and annual deposit schedule.",
    ],
    formulaTitle: "Cumulative Fixed Deposit Formula",
    latex: "A = P \\left(1 + \\frac{r}{m}\\right)^{m \\cdot t}",
    variables: [
      { symbol: "P", meaning: "Initial fixed deposit principal." },
      { symbol: "r, m", meaning: "Nominal annual interest rate and compounding periods per year." },
      { symbol: "t", meaning: "Deposit tenure in years." },
    ],
    explanation:
      "Non-cumulative payout FDs pay simple periodic interest directly without reinvesting interest.",
    assumptions: "Excludes TDS deductions and premature break penalties.",
    exampleTitle: "5-Year ₹1,00,000 FD at 7% (Quarterly)",
    exampleInputs: "P = ₹1,00,000, Rate = 7%, Tenure = 5 yr, Quarterly compounding",
    exampleSteps: [
      "Choose cumulative interest. The quarterly rate is 7% ÷ 4 = 1.75%, so the balance after one quarter is ₹1,01,750.",
      "Reinvest interest for 20 quarters. ₹1,00,000 × 1.0175²⁰ gives ₹1,41,477.82 before tax.",
      "Subtract the original deposit to get ₹41,477.82 in interest.",
    ],
    exampleAnswer: "₹1,41,477.82 at maturity",
    additionalExamples: [{
      title: "What if you take quarterly payouts?",
      inputsSummary: "Same ₹1,00,000 deposit and 7% rate for five years",
      steps: [
        "Each quarter pays ₹1,00,000 × 0.07 ÷ 4 = ₹1,750.",
        "Over 20 quarters you receive ₹35,000 in interest. The principal stays at ₹1,00,000.",
      ],
      answer: "₹6,477.82 less interest than reinvesting, assuming the same rate and no return on payouts",
    }],
    resultExplanation:
      "Distinguishes principal deposited from cumulative interest growth and effective annual yield.",
    limitations: [
      "Bank-specific fractional-day maturity rules can slightly vary interest by a few rupees.",
    ],
    faqs: [
      {
        question: "Which FD type pays higher total interest?",
        answer:
          "Cumulative FDs earn compound interest on reinvested interest, producing higher total return than periodic payout FDs.",
      },
    ],
    refLabel: "Compound Term Deposit Valuation",
    refSource: "Banking Deposit Standards",
    methodologyNote: "Uses Decimal.js cumulative and simple-payout conventions.",
  }),

  "gst-calculator": buildEdu({
    id: "gst-calculator",
    overview:
      "Add GST to tax-exclusive prices, extract pre-tax base price from GST-inclusive totals, or find tax amounts using custom or supported GST rates with CGST, SGST, and IGST breakdowns.",
    howToUse: [
      "Choose Add GST, Remove GST, or Find Tax Amount Only.",
      "Select Intra-State (CGST + SGST split 50/50) or Inter-State (IGST).",
      "Enter amount and select a preset GST slab or type a custom percentage.",
    ],
    formulaTitle: "Exclusive & Inclusive GST",
    latex:
      "\\text{Tax}_{\\text{excl}} = B \\times \\frac{r}{100}, \\qquad B_{\\text{incl}} = \\frac{T}{1 + r/100}",
    variables: [
      { symbol: "B, T", meaning: "Pre-tax base price and GST-inclusive total." },
      { symbol: "r", meaning: "GST tax rate percentage." },
    ],
    explanation:
      "For intra-state supplies in India, GST splits equally into Central GST (CGST) and State GST (SGST).",
    assumptions: "Standard ad-valorem GST rates without GST compensation cess.",
    exampleTitle: "Remove 18% GST from ₹11,800",
    exampleInputs: "Total = ₹11,800, Rate = 18%, Intra-State",
    exampleSteps: ["Base = 11,800 ÷ 1.18 = ₹10,000.", "GST = ₹1,800 (CGST ₹900 + SGST ₹900)."],
    exampleAnswer: "Base ₹10,000 + GST ₹1,800",
    additionalExamples: [{
      title: "Add 5% GST to an inter-state sale",
      inputsSummary: "₹2,400 before tax, assuming the supply qualifies for 5% GST",
      steps: [
        "Choose Add GST and Inter-State. IGST is ₹2,400 × 0.05 = ₹120.",
        "Add the tax once to the base amount. ₹2,400 + ₹120 = ₹2,520.",
      ],
      answer: "₹2,520 including ₹120 IGST",
    }],
    resultExplanation: "Displays exact base price, GST components, and gross invoice total.",
    limitations: [
      "The calculator does not determine your rate or include extra levies. Check the applicable notification for the supply and date.",
    ],
    faqs: [
      {
        question: "Which GST rate should I enter?",
        answer: "The changes effective from 22 September 2025 introduced two main rates of 5% and 18%, with 40% for selected supplies. Some items have other rates or different effective dates. Use the rate that applies to your invoice.",
      },
      {
        question: "Why isn't removing 18% GST the same as subtracting 18%?",
        answer:
          "18% is applied on the smaller base price, so an inclusive total is 118% of base; you must divide by 1.18.",
      },
    ],
    refLabel: "56th GST Council recommendations and effective dates",
    refSource: "Ministry of Finance, Government of India",
    refUrl: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2163555&lang=2&reg=3",
    methodologyNote: "Uses Decimal.js base-10 rounding for invoice accuracy.",
  }),

  "ideal-weight-calculator": buildEdu({
    id: "ideal-weight-calculator",
    overview:
      "Calculate and compare adult reference body weight across four clinical equations: Devine (1974), Robinson (1983), Miller (1983), and Hamwi (1964).",
    howToUse: [
      "Choose Devine (default) or an alternative reference formula, and select Metric or US units.",
      "Select sex equation parameter and enter adult height (minimum 5 ft / 152.4 cm).",
      "Compare all four formula outputs in kilograms and pounds.",
    ],
    formulaTitle: "Devine (1974) Ideal Body Weight",
    latex:
      "\\text{IBW}_{\\text{male}} = 50.0 + 2.3(\\text{in} - 60), \\quad \\text{IBW}_{\\text{female}} = 45.5 + 2.3(\\text{in} - 60)",
    variables: [{ symbol: "\\text{in}", meaning: "Adult height in inches (minimum 60 inches)." }],
    explanation:
      "All four equations calculate a baseline at 5 ft (60 inches) plus an incremental weight per additional inch.",
    assumptions: "Valid only for adults 60 inches (152.4 cm) and taller.",
    exampleTitle: "Male Height 175 cm (~68.9 inches)",
    exampleInputs: "Male, 175 cm (8.9 inches over 5 ft), Devine formula",
    exampleSteps: ["IBW = 50.0 + 2.3 × 8.9 = 70.47 kg."],
    exampleAnswer: "70.5 kg (155.4 lb)",
    resultExplanation:
      "Reference weights provide historical clinical benchmarks rather than mandatory individual weight targets.",
    criticalNotice:
      "Ideal body weight formulas were developed for pharmacokinetics and actuarial estimates and do not account for muscle mass, bone frame, or body composition.",
    limitations: ["Not applicable below 5 feet (152.4 cm) or for pediatric populations."],
    faqs: [
      {
        question: "Which ideal weight formula is most widely used clinically?",
        answer:
          "The Devine (1974) formula remains the most commonly cited clinical reference for adult dosing and baseline estimates.",
      },
    ],
    refLabel: "Devine (1974), Robinson (1983), Miller (1983), Hamwi (1964)",
    refSource: "Clinical Pharmacokinetics & Nutrition Literature",
    methodologyNote: "Strictly enforces height ≥ 60 inches domain without extrapolation.",
  }),

  "tip-calculator": buildEdu({
    id: "tip-calculator",
    overview:
      "Calculate gratuity tip amount, total bill, and exact per-person split across multiple diners with optional sales tax and before/after-tax tipping basis.",
    howToUse: [
      "Enter bill subtotal, party size, and tip percentage (or fixed tip amount).",
      "Optionally enter sales tax % and choose whether to tip before or after tax.",
      "Read per-person total, tip per person, and full bill breakdown.",
    ],
    formulaTitle: "Bill Split With Tip & Tax",
    latex: "\\text{Per Person} = \\frac{\\text{Subtotal} + \\text{Tax} + \\text{Tip}}{N}",
    variables: [{ symbol: "N", meaning: "Number of people splitting the bill equally." }],
    explanation:
      "When tipping before tax, tip % multiplies only the subtotal; after-tax tipping multiplies subtotal + tax.",
    assumptions: "Equal split across all N diners.",
    exampleTitle: "$85 Bill, 18% Tip, Split 2 Ways",
    exampleInputs: "Bill = $85, Tip = 18%, People = 2, No tax",
    exampleSteps: ["Tip = 85 × 0.18 = $15.30.", "Total = $100.30 → Per person = $50.15."],
    exampleAnswer: "$50.15 / person",
    resultExplanation: "Shows exact Decimal.js per-person totals and tip share.",
    limitations: ["Uneven itemized splits should be entered manually."],
    faqs: [
      {
        question: "Is tipping calculated before or after sales tax?",
        answer:
          "Etiquette commonly bases tip percentage on the pre-tax subtotal, though you can toggle After Tax whenever preferred.",
      },
    ],
    refLabel: "Exact Base-10 Gratuity Division",
    refSource: "Financial Decimal Standards",
    methodologyNote: "Powered by Decimal.js currency arithmetic.",
  }),

  "simple-interest-calculator": buildEdu({
    id: "simple-interest-calculator",
    overview:
      "Calculate Simple Interest (I = P × r × t), total repayment amount, or solve inversely for Principal, Rate, or Duration across years, months, or days.",
    howToUse: [
      "Select what to solve for: Interest, Principal, Rate, or Time Duration.",
      "Enter known values and pick Years, Months, or Days (Actual/365).",
      "View the solved target and total amount A = P + I.",
    ],
    formulaTitle: "Simple Interest Equation",
    latex: "I = P \\times r \\times t, \\qquad A = P + I",
    variables: [
      { symbol: "P", meaning: "Initial principal." },
      { symbol: "r", meaning: "Annual interest rate as a decimal." },
      { symbol: "t", meaning: "Duration in years (months ÷ 12 or days ÷ 365)." },
    ],
    explanation:
      "Simple interest accrues strictly on original principal with zero compounding on past interest.",
    assumptions: "Day counts use Actual/365 convention.",
    exampleTitle: "$10,000 at 5% for 3 Years",
    exampleInputs: "P = $10,000, r = 5%, t = 3 yr",
    exampleSteps: ["I = 10,000 × 0.05 × 3 = $1,500.", "A = 10,000 + 1,500 = $11,500."],
    exampleAnswer: "Interest = $1,500 (Total $11,500)",
    resultExplanation: "Clearly separates principal from non-compounded linear interest.",
    limitations: [
      "For compound growth or amortizing EMIs, use the Compound Interest or Loan Calculator.",
    ],
    faqs: [
      {
        question: "How are days converted into years?",
        answer: "Days are divided by 365 (Actual/365 convention) to compute exact simple interest.",
      },
    ],
    refLabel: "Simple Linear Interest Identity",
    refSource: "Standard Financial Mathematics",
    methodologyNote: "Uses Decimal.js with inverse division-by-zero protection.",
  }),

  "cgpa-calculator": buildEdu({
    id: "cgpa-calculator",
    overview:
      "Calculate your Cumulative Grade Point Average (CGPA) across multiple university semesters using credit-weighted SGPAs on a 10.0, 4.0, 4.3, or 5.0 scale.",
    howToUse: [
      "Select your university grade scale (10.0, 4.0, 4.3, or 5.0).",
      "Enter each semester's SGPA and credit hours, plus optional prior cumulative credits.",
      "Read your updated credit-weighted CGPA and total credits.",
      "For percentage conversion, select CGPA to percentage. Choose your scheme and enter the 10-point CGPA on your transcript or use the semester result.",
    ],
    formulaTitle: "Credit-Weighted Cumulative GPA",
    latex: "\\text{CGPA} = \\frac{\\sum (\\text{SGPA}_i \\times C_i)}{\\sum C_i}",
    variables: [
      { symbol: "\\text{SGPA}_i", meaning: "Grade point average for semester i." },
      { symbol: "C_i", meaning: "Credit hours completed in semester i." },
    ],
    explanation: "Each semester influences your CGPA strictly in proportion to its credit hours.",
    assumptions: "Assumes uniform credit weighting across included semesters.",
    exampleTitle: "Three Semesters on 10.0 Scale",
    exampleInputs: "Sem 1: 8.4 (22 cr), Sem 2: 8.8 (24 cr), Sem 3: 9.0 (22 cr)",
    exampleSteps: [
      "Total grade points = 184.8 + 211.2 + 198.0 = 594.0.",
      "Divide by 68 total credits = 8.735 → 8.74.",
    ],
    exampleAnswer: "8.74 / 10.0",
    additionalExamples: [{
      title: "Convert a CGPA of 8.74 to a percentage",
      inputsSummary: "Use the rule for your university and scheme year.",
      steps: [
        "VTU schemes from 2015, 2017 and 2018 use (8.74 − 0.75) × 10 = 79.9%.",
        "Anna University Departments under R-2015, R-2018 and R-2019 use 8.74 × 10 = 87.4%.",
      ],
      answer: "79.9% at VTU or 87.4% at Anna University under these schemes",
    }],
    referenceTable: {
      id: "cgpa-percentage",
      title: "CGPA to percentage by scheme",
      columns: ["CGPA", "VTU", "Anna University"],
      rows: [
        ["6.0", "52.5%", "60%"],
        ["7.0", "62.5%", "70%"],
        ["8.0", "72.5%", "80%"],
        ["8.5", "77.5%", "85%"],
        ["9.0", "82.5%", "90%"],
        ["10.0", "92.5%", "100%"],
      ],
    },
    resultExplanation: "Displays CGPA rounded to two decimal places plus total earned credits.",
    limitations: [
      "The VTU column applies only to the 2015, 2017 and 2018 schemes. Anna University figures apply only to University Departments under UG and PG regulations R-2015, R-2018 and R-2019.",
      "For other schemes, use the conversion on your transcript or ask your registrar.",
    ],
    faqs: [
      {
        question: "Can I multiply every CGPA by 10?",
        answer: "Only if your university specifies that rule for your programme and year. For example, the listed VTU schemes subtract 0.75 before multiplying by 10.",
      },
      {
        question: "Should I average my semester grades?",
        answer: "A simple average works when the semesters have equal credits. If one term has twice the credits of another, it carries twice the weight.",
      },
      {
        question: "How is CGPA Calculator different from GPA Calculator?",
        answer:
          "GPA Calculator computes a single term from individual course grades, whereas CGPA Calculator aggregates multiple semester SGPAs.",
      },
    ],
    refLabel: "CGPA standard formula for 2015, 2017 and 2018",
    refSource: "Visvesvaraya Technological University",
    refUrl: "https://vtu.ac.in/en/cgpa-standard-formula/",
    additionalReferences: [{
      label: "CGPA conversion for R-2015, R-2018 and R-2019 (PDF)",
      source: "Anna University, Office of the Additional Controller of Examinations (University Departments)",
      url: "https://acoe.annauniv.edu/download_forms/student_forms/CGPA_TO_PERCENTAGE_CONVERSION.pdf",
    }],
    methodologyNote: "Semester results are rounded to two decimal places. For official applications, use the CGPA printed on your transcript.",
  }),

  "area-calculator": buildEdu({
    id: "area-calculator",
    overview:
      "Calculate exact geometric surface area for squares, rectangles, triangles, circles, trapezoids, parallelograms, and ellipses with instant squared-unit conversions.",
    howToUse: [
      "Select a 2D shape and linear measurement unit.",
      "Enter the labeled dimensions shown in the diagram.",
      "Inspect area in your selected squared unit plus m², ft², in², and acres.",
    ],
    formulaTitle: "Ellipse & Trapezoid Area Formulas",
    latex: "A_{\\text{ellipse}} = \\pi a b, \\qquad A_{\\text{trapezoid}} = \\frac{a + b}{2} h",
    variables: [
      { symbol: "a, b", meaning: "Parallel bases (trapezoid) or semi-axes (ellipse)." },
      { symbol: "h", meaning: "Perpendicular height." },
    ],
    explanation:
      "Converts planar units consistently using international metric conversion definitions.",
    assumptions: "Strictly Euclidean flat 2D geometry.",
    exampleTitle: "10 m × 6 m Rectangle",
    exampleInputs: "Length = 10 m, Width = 6 m",
    exampleSteps: ["Area = 10 × 6 = 60 m².", "In square feet = 60 ÷ 0.3048² ≈ 645.8346 ft²."],
    exampleAnswer: "60 m² (645.83 ft²)",
    resultExplanation: "Focuses cleanly on mathematical geometry and area unit conversion.",
    limitations: [
      "For construction room flooring with waste and pricing, use the Square Footage Calculator.",
    ],
    faqs: [
      {
        question: "What are semi-major and semi-minor axes on an ellipse?",
        answer:
          "They are half of the longest and shortest diameters of the ellipse (analogous to two perpendicular radii).",
      },
    ],
    refLabel: "Euclidean Planar Geometry",
    refSource: "Standard Mathematical Reference",
    methodologyNote: "Powered by shared geometry engine.",
  }),

  "concrete-calculator": buildEdu({
    id: "concrete-calculator",
    overview:
      "Calculate concrete volume in cubic yards, cubic meters, and cubic feet for rectangular slabs, footings, and round columns, including waste allowance, cost, and optional bag count.",
    howToUse: [
      "Select Slab, Footing, or Round Column and choose your measurement unit.",
      "Enter dimensions, quantity, waste percentage (typically 10%), cost/yd³, and manufacturer bag yield (ft³/bag).",
      "Review net volume, volume with waste, estimated bag count, and cost.",
    ],
    formulaTitle: "Total Concrete Volume With Waste",
    latex:
      "V_{\\text{order}} = Q \\times V_{\\text{unit}} \\times \\left(1 + \\frac{w}{100}\\right)",
    variables: [
      { symbol: "Q", meaning: "Number of identical slabs, footings, or columns." },
      { symbol: "w", meaning: "Waste allowance percentage for uneven subgrade or spillage." },
    ],
    explanation:
      "Bag count divides total cubic feet (with waste) by your bag manufacturer's stated yield and rounds up.",
    assumptions:
      "Typical 80 lb pre-mixed concrete yields ~0.60 ft³/bag (check your actual bag label).",
    exampleTitle: "10 ft × 10 ft × 4 in Slab (+10% waste)",
    exampleInputs: "10 × 10 ft, 4 in (0.3333 ft) thick, 10% waste",
    exampleSteps: [
      "Net volume = 33.33 ft³ = 1.23 yd³.",
      "With 10% waste = 1.36 yd³ (62 bags at 0.60 ft³/bag).",
    ],
    exampleAnswer: "1.36 yd³ (1.038 m³)",
    resultExplanation: "Provides both ready-mix cubic yards/meters and bagged concrete estimates.",
    criticalNotice:
      "Verify structural mix strength (PSI/MPa) and reinforcement requirements with a structural engineer or building code.",
    limitations: ["Does not calculate rebar weight or subgrade gravel depth."],
    faqs: [
      {
        question: "How many cubic feet are in one cubic yard?",
        answer: "One cubic yard equals exactly 27 cubic feet (3 ft × 3 ft × 3 ft).",
      },
    ],
    refLabel: "Standard Cubic Volume Conversion (1 yd³ = 27 ft³)",
    refSource: "NIST Construction Standards",
    methodologyNote: "Reuses shared geometry engine.",
  }),

  "fuel-cost-calculator": buildEdu({
    id: "fuel-cost-calculator",
    overview:
      "Calculate trip fuel required and total fuel cost across kilometers or miles, supporting km/L, L/100 km, US MPG, and Imperial MPG efficiency standards.",
    howToUse: [
      "Enter one-way trip distance and unit (km or miles).",
      "Enter vehicle fuel efficiency (km/L, L/100 km, US MPG, or Imperial MPG) and local fuel price.",
      "Toggle round trip or multiple trips to see fuel quantity and total cost.",
    ],
    formulaTitle: "Fuel Consumption Cost",
    latex:
      "\\text{Cost} = \\left(\\frac{D_{\\text{total}}}{E_{\\text{km/L}}}\\right) \\times P_{\\text{liter}}",
    variables: [
      {
        symbol: "D_{\\text{total}}",
        meaning: "Total trip distance accounting for round-trip multiplier.",
      },
      { symbol: "E", meaning: "Normalized fuel efficiency." },
    ],
    explanation:
      "Uses exact constants: 1 US gal = 3.785411784 L, 1 Imperial gal = 4.54609 L, and 1 mile = 1.609344 km.",
    assumptions: "Assumes steady average fuel economy across the trip.",
    exampleTitle: "450 km Drive at 15 km/L",
    exampleInputs: "450 km one-way, 15 km/L efficiency, $1.45 / Liter",
    exampleSteps: ["Fuel needed = 450 ÷ 15 = 30 Liters.", "Total cost = 30 × $1.45 = $43.50."],
    exampleAnswer: "$43.50 (30.00 L)",
    resultExplanation:
      "Shows total fuel cost alongside required liters/gallons and cost per 100 km.",
    limitations: ["Excludes highway tolls, parking, and maintenance depreciation."],
    faqs: [
      {
        question: "Why distinguish US MPG from Imperial MPG?",
        answer:
          "A US gallon is 3.785 liters whereas an Imperial (UK) gallon is 4.546 liters (~20% larger).",
      },
    ],
    refLabel: "NIST & UK Weights and Measures Volume Constants",
    refSource: "Automotive Efficiency Standards",
    methodologyNote: "Exact international gallon and mile conversion factors.",
  }),

  "profit-margin-calculator": buildEdu({
    id: "profit-margin-calculator",
    overview:
      "Calculate gross profit, gross margin percentage, and markup percentage from cost and revenue, or solve for target selling price from desired margin or markup.",
    howToUse: [
      "Choose From Cost & Revenue, Target Gross Margin %, or Target Markup %.",
      "Enter product cost and either selling price, margin %, or markup %.",
      "Compare gross margin vs. markup clearly side by side.",
    ],
    formulaTitle: "Gross Margin vs. Markup",
    latex:
      "\\text{Margin} = \\frac{R - C}{R} \\times 100, \\qquad \\text{Markup} = \\frac{R - C}{C} \\times 100",
    variables: [
      { symbol: "R", meaning: "Selling price / Revenue." },
      { symbol: "C", meaning: "Cost of goods sold (COGS)." },
    ],
    explanation:
      "Margin divides profit by revenue (always < 100% when cost > 0), whereas markup divides profit by cost.",
    assumptions:
      "Gross margin reflects direct product cost before operating overhead and corporate taxes.",
    exampleTitle: "$60 Cost Sold for $100",
    exampleInputs: "Cost = $60, Revenue = $100",
    exampleSteps: ["Profit = $40.", "Margin = 40 / 100 = 40%. Markup = 40 / 60 = 66.67%."],
    exampleAnswer: "40% Margin (66.67% Markup)",
    resultExplanation:
      "Prevents costly pricing errors caused by confusing markup percentage with profit margin percentage.",
    limitations: ["Does not deduct fixed overhead, payment processing fees, or income taxes."],
    faqs: [
      {
        question: "Why is a 50% markup equal to a 33.33% margin?",
        answer:
          "On a $100 cost with 50% markup, you sell for $150; $50 profit divided by $150 revenue equals 33.33% margin.",
      },
    ],
    refLabel: "GAAP Gross Profit & Margin Definitions",
    refSource: "Managerial Accounting Standards",
    methodologyNote: "Uses Decimal.js accounting division.",
  }),

  "roi-calculator": buildEdu({
    id: "roi-calculator",
    overview:
      "Calculate Net Profit and Return on Investment (ROI %) across initial investment cost, exit proceeds, additional income (such as dividends or rent), and additional expenses.",
    howToUse: [
      "Enter initial investment cost and final proceeds (exit value).",
      "Optionally add income earned, additional fees/expenses, and holding years.",
      "Review net profit/loss, ROI %, and simple annualized ROI when duration is entered.",
    ],
    formulaTitle: "Return on Investment (ROI)",
    latex:
      "\\text{ROI} = \\frac{\\text{Proceeds} + \\text{Income} - (\\text{Initial} + \\text{Expenses})}{\\text{Initial} + \\text{Expenses}} \\times 100",
    variables: [
      {
        symbol: "\\text{Proceeds} + \\text{Income}",
        meaning: "Total gross cash returned from the investment.",
      },
      {
        symbol: "\\text{Initial} + \\text{Expenses}",
        meaning: "Total capital invested including fees.",
      },
    ],
    explanation: "Negative returns cleanly indicate investment losses.",
    assumptions:
      "Simple annualized ROI divides total ROI by years; use CAGR or IRR when time-value compounding across irregular cash flows is needed.",
    exampleTitle: "$10,000 Investment Returning $13,500 + $500 Income",
    exampleInputs: "Initial $10,000, Proceeds $13,500, Income $500, Expenses $200",
    exampleSteps: [
      "Total Cost = $10,200; Gross Return = $14,000.",
      "Net Profit = $3,800 → ROI = 3,800 / 10,200 = 37.25%.",
    ],
    exampleAnswer: "37.25% ROI",
    resultExplanation:
      "Measures total capital efficiency independently of holding length unless duration is specified.",
    limitations: [
      "Simple ROI does not account for interim cash-flow timing differences (unlike XIRR/IRR).",
    ],
    faqs: [
      {
        question: "How is ROI different from CAGR?",
        answer:
          "ROI measures total percentage return over the entire period, whereas CAGR measures smoothed annual compounded growth.",
      },
    ],
    refLabel: "Standard Investment Return Accounting",
    refSource: "Corporate Finance Institute Standards",
    methodologyNote: "Decimal.js net return over total cost basis.",
  }),

  "cagr-calculator": buildEdu({
    id: "cagr-calculator",
    overview:
      "Calculate the Compound Annual Growth Rate (CAGR), total cumulative return, and growth multiple between a starting value and an ending value over a multi-year period.",
    howToUse: [
      "Enter the positive beginning value and ending value.",
      "Enter the investment duration in years (fractional years supported).",
      "View smoothed annual CAGR % alongside total cumulative return and multiple.",
    ],
    formulaTitle: "Compound Annual Growth Rate",
    latex: "\\text{CAGR} = \\left(\\frac{V_{\\text{end}}}{V_{\\text{begin}}}\\right)^{1/t} - 1",
    variables: [
      { symbol: "V_{\\text{begin}}", meaning: "Starting portfolio or metric value (> 0)." },
      { symbol: "V_{\\text{end}}", meaning: "Ending value (≥ 0)." },
      { symbol: "t", meaning: "Duration in years (> 0)." },
    ],
    explanation:
      "CAGR represents the constant annual growth rate that takes Beginning Value to Ending Value.",
    assumptions: "Assumes zero intermediate deposits or withdrawals during the period.",
    exampleTitle: "7-Year Investment Growing $10,000 → $19,671.51",
    exampleInputs: "Begin $10,000, End $19,671.51, Duration 7 years",
    exampleSteps: ["Ratio = 1.967151.", "1.967151^(1/7) − 1 = 0.10145... ≈ 10.15%."],
    exampleAnswer: "10.15% CAGR",
    resultExplanation: "Smooths year-to-year market swings into one comparable annualized rate.",
    criticalNotice:
      "CAGR represents a smoothed geometric mean rate and hides year-to-year volatility and intermediate cash flows.",
    limitations: ["Undefined for negative beginning values or zero/negative duration."],
    faqs: [
      {
        question: "Can CAGR be negative?",
        answer:
          "Yes. If the ending value is lower than the beginning value (including $0 → -100%), CAGR is negative.",
      },
    ],
    refLabel: "Geometric Mean Annualized Growth Rate",
    refSource: "CFA Quantitative Methods",
    methodologyNote: "Direct geometric root computation with domain guards.",
  }),
  "stock-average-calculator": buildEdu({
    id: "stock-average-calculator",
    overview:
      "Calculate your weighted average share purchase price across multiple buy lots, including optional transaction charges, and estimate how many shares are needed to reach a target average.",
    howToUse: [
      "Enter the shares purchased, buy price per share, and any transaction charges for each lot.",
      "Use Add purchase for additional lots, or enable the target average option to solve for additional shares needed.",
      "Review the weighted average purchase price and total investment cost in the summary panel.",
    ],
    formulaTitle: "Weighted Average Purchase Price",
    latex:
      "\\text{Average Price} = \\frac{\\sum (\\text{Shares}_i \\times \\text{Price}_i + \\text{Charges}_i)}{\\sum \\text{Shares}_i}",
    explanation: "Divides total capital invested (including transaction charges) by total shares held.",
    assumptions: "Assumes all shares are for the same security without splits.",
    variables: [
      { symbol: "Shares_i", meaning: "Number of shares in purchase lot i" },
      { symbol: "Price_i", meaning: "Buy price per share in lot i" },
      { symbol: "Charges_i", meaning: "Brokerage or transaction fees" },
    ],
    exampleTitle: "Two Purchase Lots: 100 @ $50 and 50 @ $40",
    exampleInputs: "Lot 1: 100 × $50; Lot 2: 50 × $40",
    exampleSteps: [
      "Total cost = (100 × 50) + (50 × 40) = $7,000.",
      "Total shares = 100 + 50 = 150.",
      "Weighted average = $7,000 / 150 = $46.67 per share.",
    ],
    exampleAnswer: "$46.67 per share",
    resultExplanation:
      "Weighted average purchase price reflects your true break-even price per share before selling fees and taxes.",
    criticalNotice:
      "Average purchase price is a portfolio tracking metric and may differ from your tax cost basis under FIFO, LIFO, or specific-lot tax accounting.",
    limitations: [
      "Does not fetch live stock prices or account for dividend reinvestment or stock splits.",
    ],
    faqs: [
      {
        question: "Why is weighted average different from a simple average of prices?",
        answer:
          "A simple average treats every purchase equally, whereas a weighted average accounts for how many shares were bought at each price.",
      },
      {
        question: "Is average purchase price the same as tax cost basis?",
        answer:
          "Not always. Many tax jurisdictions require FIFO (First-In, First-Out) or specific-identification lot tracking when calculating capital gains.",
      },
    ],
    refLabel: "Weighted Average Cost Method",
    refSource: "Corporate Finance & Portfolio Accounting",
    methodologyNote: "Exact Decimal.js weighted-sum division across purchase lots.",
  }),
  "pace-calculator": buildEdu({
    id: "pace-calculator",
    overview:
      "Calculate running pace per kilometer or mile, average speed, and estimated finish time for any distance including 5K, 10K, half marathon, and marathon.",
    howToUse: [
      "Select Find pace, Find distance, or Find time.",
      "Enter your known values or pick a quick race distance preset.",
      "Read your pace per kilometer, pace per mile, and average speed in the live results.",
    ],
    formulaTitle: "Running Pace & Average Speed",
    latex: "\\text{Pace} = \\frac{\\text{Time}}{\\text{Distance}}, \\quad \\text{Speed} = \\frac{\\text{Distance}}{\\text{Time}}",
    explanation: "Pace is time per unit distance; speed is distance per hour.",
    assumptions: "Assumes steady pace over the full distance (1 mile = 1.609344 km).",
    variables: [
      { symbol: "Distance", meaning: "Total run or race distance (km or mi)" },
      { symbol: "Time", meaning: "Elapsed duration (hh:mm:ss)" },
      { symbol: "Pace", meaning: "Time per unit distance (min/km or min/mi)" },
    ],
    exampleTitle: "10 km Run in 55 Minutes",
    exampleInputs: "Distance = 10 km, Time = 0:55:00",
    exampleSteps: [
      "Pace per km = 55 min / 10 km = 5:30 min/km.",
      "Speed = 10 km / (55 / 60 h) = 10.91 km/h.",
    ],
    exampleAnswer: "5:30 min/km (10.91 km/h)",
    resultExplanation:
      "Pace measures time per unit distance (lower is faster), while speed measures distance per hour (higher is faster).",
    criticalNotice:
      "Pace projections assume a steady effort and do not account for elevation gain, weather, or fatigue.",
    limitations: ["Assumes constant pace over the entire distance."],
    faqs: [
      {
        question: "What is the difference between pace and speed?",
        answer:
          "Pace is minutes per kilometer or mile (e.g., 5:30 min/km), whereas speed is kilometers or miles per hour (e.g., 10.91 km/h).",
      },
      {
        question: "How long is a half marathon and full marathon?",
        answer:
          "A half marathon is 21.0975 km (13.1094 miles) and a full marathon is 42.195 km (26.2188 miles).",
      },
    ],
    refLabel: "World Athletics Standard Race Distances",
    refSource: "World Athletics Competition Rules",
    methodologyNote: "Exact SI conversion (1 mile = 1.609344 km).",
  }),
  "electricity-bill-calculator": buildEdu({
    id: "electricity-bill-calculator",
    overview:
      "Estimate your daily and monthly electricity consumption in kilowatt-hours (kWh) and projected utility bill from individual appliances, meter readings, or total units consumed.",
    howToUse: [
      "Choose From appliances, From meter, or From total kWh.",
      "Enter your utility rate per kWh, any fixed monthly charges, and applicable tax percentage.",
      "Review daily and monthly kWh usage alongside the estimated total bill.",
    ],
    formulaTitle: "Electrical Energy Consumption",
    latex: "\\text{Energy (kWh)} = \\frac{\\text{Watts} \\times \\text{Hours} \\times \\text{Days} \\times \\text{Quantity}}{1000}",
    explanation: "Converts appliance wattage and usage hours into kilowatt-hours.",
    assumptions: "Assumes a flat rate per kWh plus fixed charges and tax.",
    variables: [
      { symbol: "Watts", meaning: "Appliance power rating (W)" },
      { symbol: "Hours", meaning: "Daily usage duration (hours/day)" },
      { symbol: "Rate", meaning: "Utility tariff per kilowatt-hour (currency/kWh)" },
    ],
    exampleTitle: "1,500 W Air Conditioner Used 6 Hours/Day for 30 Days",
    exampleInputs: "1,500 W × 6 h/day × 30 days at $0.15/kWh",
    exampleSteps: [
      "Energy = (1,500 × 6 × 30) / 1,000 = 270 kWh.",
      "Energy charge = 270 × $0.15 = $40.50.",
    ],
    exampleAnswer: "270 kWh ($40.50 energy charge)",
    resultExplanation:
      "Total bill combines usage-based energy charges, fixed meter/service charges, and applicable taxes.",
    criticalNotice:
      "Utility tariffs vary by region, time-of-use, and tiered consumption slabs; always check your local utility bill for exact rates.",
    limitations: ["Uses a flat rate per kWh rather than multi-tier utility slabs."],
    faqs: [
      {
        question: "How do I convert watts to kilowatt-hours?",
        answer:
          "Multiply watts by the number of hours used and divide by 1,000 to get kilowatt-hours (kWh).",
      },
      {
        question: "Why does my actual bill differ from appliance estimates?",
        answer:
          "Appliances such as refrigerators and air conditioners cycle their compressors on and off, so actual draw may be lower than peak nameplate wattage.",
      },
    ],
    refLabel: "Kilowatt-Hour Energy Billing Standard",
    refSource: "International Electrotechnical Commission (IEC)",
    methodologyNote: "Decimal.js kWh aggregation and billing calculation.",
  }),
  "attendance-calculator": buildEdu({
    id: "attendance-calculator",
    overview:
      "Track your current class attendance percentage and calculate how many consecutive classes you need to attend to reach your target or how many classes you can miss.",
    howToUse: [
      "Enter total classes held and classes attended.",
      "Set your required attendance percentage (for example, 75%).",
      "Check how many consecutive classes you need or can safely miss.",
    ],
    formulaTitle: "Attendance Percentage",
    latex: "\\text{Attendance \\%} = \\frac{\\text{Classes Attended}}{\\text{Total Classes Held}} \\times 100",
    explanation: "Divides attended classes by total classes held and multiplies by 100.",
    assumptions: "Assumes all class sessions carry equal weight.",
    variables: [
      { symbol: "A", meaning: "Classes attended" },
      { symbol: "T", meaning: "Total classes held" },
      { symbol: "r", meaning: "Required attendance ratio (e.g., 0.75)" },
    ],
    exampleTitle: "28 Attended Out of 40 Classes (75% Target)",
    exampleInputs: "Total = 40, Attended = 28, Target = 75%",
    exampleSteps: [
      "Current attendance = (28 / 40) × 100 = 70%.",
      "Classes needed = ceil((0.75 × 40 − 28) / (1 − 0.75)) = ceil(2 / 0.25) = 8 consecutive classes.",
    ],
    exampleAnswer: "Attend the next 8 classes to reach 36 out of 48, exactly 75%.",
    additionalExamples: [{
      title: "How many classes can I miss at 80%?",
      inputsSummary: "32 attended out of 40 held, with a 75% target",
      steps: [
        "Miss two classes and attendance becomes 32 ÷ 42 = 76.19%.",
        "Miss a third and it falls to 32 ÷ 43 = 74.42%.",
      ],
      answer: "You can miss the next two classes and stay above 75%.",
    }],
    referenceTable: {
      id: "attendance-75",
      title: "75% attendance for a fixed class total",
      columns: ["Total", "Attend at least", "Miss at most"],
      rows: [20, 30, 40, 50, 60, 75, 80, 100, 120].map((total) => {
        const minimum = Math.ceil(total * 0.75);
        return [String(total), String(minimum), String(total - minimum)];
      }),
    },
    resultExplanation:
      "Use the table for a fixed course length. Its absence allowance includes classes you already missed. The calculator uses classes held so far and increases the total with each new class.",
    criticalNotice:
      "Institutional attendance policies may treat excused absences, medical leave, or lab sessions separately.",
    limitations: ["Assumes each class session carries equal weight."],
    faqs: [
      {
        question: "Can I miss a class if I am exactly at 75%?",
        answer: "One absence takes you below 75%. If you have attended 30 of 40 classes, attend the next three before missing one. You will then have 33 out of 44, exactly 75%.",
      },
      {
        question: "What if there are fewer classes left than I need?",
        answer: "Even perfect attendance for the remaining classes would leave you below target. Check your course policy for make-up sessions or excused absences.",
      },
      {
        question: "How are partial class counts handled?",
        answer:
          "Classes needed are rounded up to the next whole class so you are guaranteed to meet or exceed the target, while classes you can miss are rounded down.",
      },
      {
        question: "What if my target is 100% and I already missed a class?",
        answer:
          "Mathematically, once a class is missed, 100% attendance cannot be reached by attending future classes.",
      },
    ],
    refLabel: "Ratio & Integer Threshold Rounding",
    refSource: "Standard Academic Attendance Policy Math",
    methodologyNote: "Exact integer ceiling/floor threshold calculation.",
  }),
};
