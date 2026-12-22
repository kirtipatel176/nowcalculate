import { learningGuide } from "./learning-guides";
import type { CalculatorEducationalContent } from "@/types/calculator";
import { CONVERTER_EDUCATION } from "./converter-education";
import { PHASE2_CALCULATOR_EDUCATION } from "./phase2-calculator-education";

const CALCULATOR_ONLY_EDUCATION: Record<string, CalculatorEducationalContent> = {
  ...PHASE2_CALCULATOR_EDUCATION,
  "basic-calculator": {
    id: "basic-calculator",
    overview:
      "Perform everyday addition, subtraction, multiplication, division, sign changes, and contextual percentage calculations with exact decimal arithmetic in your browser.",
    howToUse: [
      "Click keypad digits or type directly using your keyboard number keys.",
      "Select an arithmetic operator (+, −, ×, ÷) or press % for percentage math.",
      "Press = or Enter to evaluate the full expression respecting operator precedence.",
      "Use Copy to copy the displayed answer or AC / Escape to clear.",
    ],
    formula: {
      title: "Order of Operations & Contextual Percentage",
      latex:
        "a + b \\times c = a + (b \\times c), \\qquad A \\pm P\\% = A \\pm \\left(A \\times \\frac{P}{100}\\right)",
      variables: [
        { symbol: "a, b, c", meaning: "Real decimal numbers entered into the expression." },
        { symbol: "P", meaning: "Percentage operand applied to the preceding value." },
        { symbol: "A", meaning: "Base amount being increased or decreased by P%." },
      ],
      explanation:
        "Multiplication and division execute before addition and subtraction. When % follows + or −, the percentage is computed relative to the left-hand base operand; standalone N% evaluates to N ÷ 100.",
      assumptions:
        "All arithmetic runs using arbitrary-precision decimal logic (Decimal.js) to eliminate binary floating-point drift such as 0.1 + 0.2 = 0.30000000000000004.",
    },
    workedExamples: [
      {
        title: "Operator Precedence",
        inputsSummary: "2 + 3 × 4",
        steps: [
          "Step 1: Evaluate multiplication first: 3 × 4 = 12.",
          "Step 2: Add the left operand: 2 + 12 = 14.",
        ],
        answer: "14",
      },
      {
        title: "Contextual Percentage Markup",
        inputsSummary: "200 + 10%",
        steps: [
          "Step 1: Compute 10% of the base 200: 200 × (10 ÷ 100) = 20.",
          "Step 2: Add 20 to 200: 200 + 20 = 220.",
        ],
        answer: "220",
      },
    ],
    resultExplanation:
      "The upper line displays your pending expression and equals sign after evaluation, while the main display shows the current entry or exact decimal answer without scientific-notation surprises for standard values.",
    referenceTable: {
      id: "basic-ops-table",
      title: "Operator Behavior & Keyboard Mapping",
      columns: ["Key / Button", "Operation", "Precedence / Behavior"],
      rows: [
        ["× or *", "Multiplication", "Evaluated before + and −"],
        ["÷ or /", "Division", "Evaluated before + and −; divisor cannot be 0"],
        ["% after + / −", "Contextual Percent", "200 + 10% = 220; 200 − 10% = 180"],
        ["% standalone or ×/÷", "Decimal Percent", "10% = 0.1; 50 × 20% = 10"],
        ["±", "Negate Entry", "Toggles the sign of the current number"],
      ],
    },
    limitations: [
      "Division by zero triggers a controlled Error state; press AC or enter a digit to reset.",
      "Supports standard four-function expressions without nested parentheses; use the Scientific Calculator for parentheses, powers, logarithms, or trigonometry.",
      "Session history clears when you refresh or leave the page; no calculations are saved on a server.",
    ],
    faqs: [
      {
        question: "Why does 0.1 + 0.2 equal exactly 0.3 here?",
        answer:
          "Standard JavaScript binary floating point yields 0.30000000000000004. This calculator evaluates numbers in base-10 decimal arithmetic using Decimal.js so tenths add cleanly.",
      },
      {
        question: "How does the % key work when adding or subtracting?",
        answer:
          "When % follows + or −, it calculates that percentage of the preceding total (for example, 200 + 10% equals 220). Standalone numbers convert directly by dividing by 100.",
      },
      {
        question: "Does this calculator follow PEMDAS order of operations?",
        answer: "Yes. Pressing 2 + 3 × 4 = computes 3 × 4 first and then adds 2, returning 14.",
      },
      {
        question: "Can I type with my physical keyboard?",
        answer:
          "Yes. Focus the calculator card and use digits 0–9, ., +, -, *, /, %, Enter or =, Backspace, and Escape to clear.",
      },
      {
        question: "When should I switch to the Scientific Calculator?",
        answer:
          "Use the Scientific Calculator whenever your expression requires parentheses, exponents, square roots, factorials, logarithms, or trigonometric functions.",
      },
    ],
    references: [
      {
        label: "IEEE 754 Decimal Arithmetic Concepts",
        source: "General Decimal Arithmetic Specification",
        note: "Base-10 rounding and exact representation principles.",
      },
    ],
    methodologyNote:
      "Parsed deterministically via a tokenizer and recursive-descent decimal evaluator without dynamic code evaluation.",
  },

  "percentage-calculator": {
    id: "percentage-calculator",
    overview:
      "Compute what a given percentage of a number equals, express any part as a percentage of a whole, and measure percentage increase or decrease between two values.",
    howToUse: [
      "Enter a percentage or part value (X) and a whole reference number (Y) in the top panel.",
      "Read both X% of Y and X as a percentage of Y simultaneously in the result cards.",
      "Use the Percentage Change panel below to enter an initial value and a new value.",
      "Click the Copy icon beside any output to copy the formatted number.",
    ],
    formula: {
      title: "Percentage of a Number",
      latex: "R = \\left(\\frac{P}{100}\\right) \\times N",
      variables: [
        { symbol: "R", meaning: "Calculated result amount." },
        { symbol: "P", meaning: "Percentage rate (parts per hundred)." },
        { symbol: "N", meaning: "Base or original total amount." },
      ],
      explanation:
        "Divide the percentage by 100 to convert per-hundred into a decimal multiplier, then multiply by the original number.",
      assumptions: "For ratio calculations (X ÷ Y × 100), the whole value Y must not equal zero.",
    },
    secondaryFormula: {
      title: "Percentage Change Formula",
      latex:
        "\\%\\ \\text{Change} = \\frac{V_{\\text{new}} - V_{\\text{old}}}{|V_{\\text{old}}|} \\times 100",
      variables: [
        { symbol: "V_{\\text{new}}", meaning: "Ending or updated measurement." },
        { symbol: "V_{\\text{old}}", meaning: "Starting baseline value (non-zero)." },
      ],
      explanation:
        "Divides the signed difference by the absolute initial baseline so positive values indicate percentage increase and negative values indicate percentage decrease.",
    },
    workedExamples: [
      {
        title: "Calculate 20% of 1,500",
        inputsSummary: "Percentage (P) = 20%, Original number (N) = 1,500",
        steps: [
          "Step 1: Convert 20% to decimal: 20 ÷ 100 = 0.20.",
          "Step 2: Multiply by the base amount: 0.20 × 1,500 = 300.",
        ],
        answer: "300",
      },
      {
        title: "Percentage Change from 120 to 150",
        inputsSummary: "Initial value = 120, New value = 150",
        steps: [
          "Step 1: Subtract initial from new: 150 − 120 = 30.",
          "Step 2: Divide by |120|: 30 ÷ 120 = 0.25.",
          "Step 3: Multiply by 100: 0.25 × 100 = 25% increase.",
        ],
        answer: "25% increase",
      },
    ],
    resultExplanation:
      "Percentage of a value expresses a proportional slice in the same unit as the base number. Percentage change expresses relative growth or decline independently of scale, while percentage points measure arithmetic differences between two percentages.",
    referenceTable: {
      id: "percentage-equivalents",
      title: "Common Percentage, Decimal & Fraction Equivalents",
      columns: ["Percentage", "Decimal", "Reduced Fraction"],
      initialRowsCount: 5,
      rows: [
        ["10%", "0.10", "1/10"],
        ["25%", "0.25", "1/4"],
        ["50%", "0.50", "1/2"],
        ["75%", "0.75", "3/4"],
        ["100%", "1.00", "1"],
        ["5%", "0.05", "1/20"],
        ["12.5%", "0.125", "1/8"],
        ["33.33%", "0.3333...", "1/3"],
      ],
    },
    limitations: [
      "Ratio and percentage-change calculations are undefined when the denominator (Whole or Initial value) is 0.",
      "Do not confuse percentage change (relative growth) with percentage-point difference (e.g., an interest rate rising from 4% to 6% is +2 percentage points, or a +50% relative increase).",
      "Avoid rounding intermediate decimals before multiplying by large totals.",
    ],
    faqs: [
      {
        question: "What is a percentage?",
        answer:
          "A percentage is a dimensionless ratio expressed out of 100 parts (from Latin per centum), making proportions across different totals directly comparable.",
      },
      {
        question: "How do I calculate a percentage manually?",
        answer:
          "To find P% of N, divide P by 100 and multiply by N. To express part A out of whole B as a percentage, compute (A ÷ B) × 100.",
      },
      {
        question: "Can percentages exceed 100%?",
        answer:
          "Yes. When the measured quantity is larger than the reference baseline—such as 150% growth or 3 out of 2 units—the percentage exceeds 100%.",
      },
      {
        question: "How do I convert a decimal into a percentage?",
        answer:
          "Multiply the decimal by 100 (move the decimal point two places right) and append the % sign. For example, 0.375 equals 37.5%.",
      },
      {
        question: "What is the difference between percentage and percentage change?",
        answer:
          "A percentage describes a static proportion of a whole, whereas percentage change compares a new value relative to its starting value over time.",
      },
    ],
    references: [
      {
        label: "ISO 80000-1: Quantities and Units (Dimensionless Ratios)",
        source: "International Organization for Standardization",
        note: "Defines percent as 0.01 for dimensionless ratios.",
      },
    ],
    methodologyNote:
      "Evaluated using exact base-10 Decimal.js division and multiplication prior to display normalization.",
  },

  "emi-calculator": {
    id: "emi-calculator",
    overview:
      "The EMI Calculator shows how much you need to pay every month for a loan, how much of your payment goes toward interest versus the amount you borrowed, and how extra payments or different interest methods change your total borrowing cost.",
    howToUse: [
      "Choose whether your lender uses Reducing Balance (standard) or Flat Rate interest.",
      "Enter how much money you want to borrow, the yearly interest rate, and how long you will take to repay.",
      "Open Advanced options if you want to include a down payment, processing fees, extra payments, or interest rate changes.",
      "Review your monthly EMI, the automatic Reducing Balance vs. Flat Rate comparison, and your downloadable repayment schedule.",
    ],
    formula: {
      title: "Reducing-Balance Monthly EMI Formula",
      latex: "\\text{EMI} = \\frac{P \\times r \\times (1 + r)^n}{(1 + r)^n - 1}",
      variables: [
        { symbol: "P", meaning: "Actual loan amount borrowed (after any down payment)." },
        {
          symbol: "r",
          meaning: "Monthly interest rate (Annual interest percentage ÷ 1200).",
          unit: "decimal/mo",
        },
        { symbol: "n", meaning: "Total number of monthly payments.", unit: "months" },
      ],
      explanation:
        "Under reducing balance, interest is charged each month only on the remaining loan balance. Early payments contain more interest, while later payments repay more of the loan amount.",
      assumptions: "When the annual interest rate is 0%, the formula simplifies to EMI = P ÷ n.",
    },
    secondaryFormula: {
      title: "Flat-Rate EMI Formula",
      latex:
        "\\text{Total Interest} = P \\times R \\times T, \\qquad \\text{EMI} = \\frac{P + \\text{Total Interest}}{n}",
      variables: [
        { symbol: "P", meaning: "Original loan amount borrowed." },
        { symbol: "R", meaning: "Annual interest rate in decimal form (Rate% ÷ 100)." },
        { symbol: "T", meaning: "Loan duration in years (n ÷ 12)." },
      ],
      explanation:
        "Under flat-rate interest, interest is calculated on the original loan amount for the entire loan duration rather than the shrinking balance.",
    },
    workedExamples: [
      {
        title: "₹10,00,000 Loan at 10% for 5 Years (60 Months)",
        inputsSummary: "Loan amount = ₹10,00,000, Annual rate = 10%, Duration = 60 months",
        steps: [
          "Reducing Balance: Monthly rate r = 10 ÷ 1200 = 0.0083333.",
          "Reducing Balance EMI = 10,00,000 × r × (1+r)^60 ÷ ((1+r)^60 − 1) = ₹21,247.04/month (Total interest: ₹2,74,822.68).",
          "Flat Rate: Total interest = 10,00,000 × 0.10 × 5 = ₹5,00,000.",
          "Flat Rate EMI = (10,00,000 + 5,00,000) ÷ 60 = ₹25,000.00/month.",
        ],
        answer: "₹21,247.04/mo (Reducing) vs. ₹25,000.00/mo (Flat)",
      },
    ],
    resultExplanation:
      "Your monthly EMI is the fixed amount due each month. Comparing Reducing Balance and Flat Rate shows why the same quoted interest percentage can produce very different total borrowing costs.",
    referenceTable: {
      id: "emi-sample-matrix",
      title: "Monthly Reducing-Balance EMI per ₹1,00,000 Borrowed",
      columns: ["Annual Rate", "1 Year (12 mo)", "3 Years (36 mo)", "5 Years (60 mo)"],
      rows: [
        ["8.0%", "₹8,698.84", "₹3,133.64", "₹2,027.64"],
        ["10.0%", "₹8,791.59", "₹3,226.72", "₹2,124.70"],
        ["12.0%", "₹8,884.88", "₹3,321.43", "₹2,224.44"],
        ["14.0%", "₹8,978.71", "₹3,417.76", "₹2,326.83"],
      ],
    },
    criticalNotice:
      "Estimate only: reflects principal, interest, and any fees you enter. Always check your lender's official loan agreement for taxes, insurance, or early-settlement rules.",
    limitations: [
      "Common mistake: Confusing a flat-rate quote with a reducing-balance quote — a 10% flat rate for 5 years costs nearly as much as an 18.67% actual yearly reducing-balance rate.",
      "Common mistake: Confusing a flat-rate loan with a fixed-rate loan. Fixed-rate simply means the interest rate does not change; it can still use reducing balance.",
      "Assumes timely monthly payments; late fees, moratoriums, and lender-specific daily accrual conventions are not modeled.",
    ],
    faqs: [
      {
        question: "What is EMI?",
        answer:
          "EMI stands for Equated Monthly Installment. It is the fixed amount you pay your lender every month until your loan is fully repaid.",
      },
      {
        question: "How do I calculate my monthly EMI?",
        answer:
          "Enter the amount you want to borrow, your lender's yearly interest rate, and how long you will take to repay. The calculator applies the standard reducing-balance or flat-rate formula automatically.",
      },
      {
        question: "What is reducing balance interest?",
        answer:
          "With reducing balance interest, interest each month is calculated only on the loan amount you still owe. As you repay the loan, the interest portion shrinks over time.",
      },
      {
        question: "What is flat-rate interest?",
        answer:
          "With flat-rate interest, interest is calculated on your original starting loan amount for the entire duration, even as your balance decreases. This makes the true borrowing cost much higher than the quoted rate suggests.",
      },
      {
        question: "What happens if I pay extra every month?",
        answer:
          "On a reducing-balance loan, extra payments directly reduce the remaining loan amount. This lowers future interest charges and lets you either finish your loan sooner or reduce your monthly EMI.",
      },
      {
        question: "Can my monthly EMI change?",
        answer:
          "Yes, if you have a changing (floating) interest rate or if you make an extra payment and ask your lender to lower your monthly EMI instead of shortening the duration.",
      },
      {
        question: "How much interest will I pay?",
        answer:
          "Total interest depends on the amount you borrow, the interest rate, the loan duration, and whether interest is reducing-balance or flat-rate. Check the 'Total interest you pay' result card above for the exact figure.",
      },
    ],
    references: [
      {
        label: "Standard Level-Payment Annuity Amortization Formula",
        source: "Consumer Credit & Fixed-Rate Amortization Conventions",
        note: "34-digit Decimal.js precision with currency-specific half-up rounding and final-installment balance reconciliation.",
      },
    ],
    methodologyNote:
      "Uses Decimal.js precision for compounding factors and reconciles the final payment so the remaining loan balance reaches zero.",
  },

  "loan-calculator": {
    id: "loan-calculator",
    overview:
      "The Loan Calculator helps you work out your regular loan payment, how much you may be able to borrow for a given budget, how long it will take to pay off a loan, or the implied interest rate across different repayment frequencies and loan structures.",
    howToUse: [
      "Select what you want to calculate: your loan payment, how much you can borrow, how long it will take to repay, or your loan interest rate.",
      "Enter the known loan details, such as loan amount, interest rate, duration, and how often you will make payments.",
      "Choose how you want to repay your loan (regular equal payments, pay interest first, balloon payment, pay everything at the end, or flat rate).",
      "Open Advanced options to add processing fees, extra payments, or interest compounding rules, and review your full repayment schedule.",
    ],
    formula: {
      title: "Periodic Loan Payment Formula",
      latex: "\\text{Payment} = \\frac{P \\times i}{1 - (1 + i)^{-n}}",
      variables: [
        { symbol: "P", meaning: "Loan amount borrowed." },
        {
          symbol: "i",
          meaning:
            "Interest rate per payment period, converted from the quoted annual rate and compounding frequency.",
        },
        { symbol: "n", meaning: "Total number of scheduled payments." },
      ],
      explanation:
        "When compounding frequency and payment frequency differ, the periodic rate is converted using i = (1 + j/m)^(m/k) − 1 rather than simply dividing by the number of payments.",
      assumptions:
        "At 0% interest, the payment equals the loan amount divided by the number of payments (P ÷ n).",
    },
    secondaryFormula: {
      title: "Large Final Payment (Balloon) & Duration Formulas",
      latex:
        "\\text{Payment} = \\frac{\\left(P - \\frac{B}{(1+i)^n}\\right) \\times i}{1 - (1+i)^{-n}}, \\qquad n = -\\frac{\\ln(1 - P \\cdot i / \\text{Payment})}{\\ln(1+i)}",
      variables: [
        { symbol: "B", meaning: "Large final balance due at the end of the loan." },
        { symbol: "n", meaning: "Number of payments required to repay the loan." },
      ],
      explanation:
        "For balloon loans, regular payments cover interest plus the portion of the loan above the final balance B. For duration solving, the payment must exceed first-period interest.",
    },
    workedExamples: [
      {
        title: "₹5,00,000 Loan at 12% Yearly for 3 Years (Monthly)",
        inputsSummary: "Loan amount = ₹5,00,000, Annual rate = 12%, Duration = 36 months",
        steps: [
          "Monthly rate i = 12% ÷ 12 = 1% = 0.01.",
          "Payment = 5,00,000 × 0.01 ÷ (1 − 1.01^(-36)) = ₹16,607.15 per month.",
          "Total repayment = ₹5,97,857.40 (Total interest = ₹97,857.40).",
        ],
        answer: "₹16,607.15 per month",
      },
    ],
    resultExplanation:
      "Depending on your selected goal, the main card shows your periodic payment, estimated borrowing amount, payoff duration, or implied annual interest rate, along with total interest and completion date.",
    referenceTable: {
      id: "loan-tenure-comparison",
      title: "How Loan Duration Affects ₹5,00,000 Borrowed at 12% Yearly",
      columns: ["Duration", "Monthly Payment", "Total Interest", "Total Repayment"],
      rows: [
        ["1 year (12 mo)", "₹44,424.39", "₹33,092.68", "₹5,33,092.68"],
        ["2 years (24 mo)", "₹23,536.74", "₹64,881.76", "₹5,64,881.76"],
        ["3 years (36 mo)", "₹16,607.15", "₹97,857.40", "₹5,97,857.40"],
        ["5 years (60 mo)", "₹11,122.22", "₹1,67,333.20", "₹6,67,333.20"],
      ],
    },
    criticalNotice:
      "Mathematical estimate only — not a lender approval or affordability check. Actual loan offers depend on credit checks, lender rules, and local regulations.",
    limitations: [
      "Common mistake: Entering a target payment smaller than the first period's interest when solving for duration — the loan would never finish repaying.",
      "Common mistake: Forgetting that a large final (balloon) payment is due in addition to your final regular installment.",
      "Assumes all scheduled payments are made on time according to the chosen payment frequency.",
    ],
    faqs: [
      {
        question: "How much money can I borrow?",
        answer:
          "Choose 'How much I can borrow' and enter the payment amount you are comfortable making, your expected interest rate, and duration. The calculator estimates the loan amount those payments can support.",
      },
      {
        question: "How much will my loan payment be?",
        answer:
          "Select 'My loan payment', enter your loan amount, interest rate, duration, and how often you pay. Your regular payment amount updates automatically.",
      },
      {
        question: "How long will it take to repay my loan?",
        answer:
          "Select 'How long it will take to repay' and enter your loan amount, interest rate, and planned payment amount. Your payment must be larger than the periodic interest so the balance shrinks.",
      },
      {
        question: "What happens if I repay my loan early?",
        answer:
          "Making extra regular or one-time payments reduces your remaining loan balance faster, which cuts future interest and shortens the time to pay off your loan.",
      },
      {
        question: "What is an interest-only loan?",
        answer:
          "In an interest-only period, your regular payments cover only the interest charged and do not reduce the original loan amount. Afterward, you either repay the loan in equal installments or as a lump sum at the end.",
      },
      {
        question: "What is a large final payment?",
        answer:
          "Also called a balloon payment, it is a larger remaining balance you agree to pay at the end of the loan in exchange for smaller regular payments along the way.",
      },
      {
        question: "How do processing fees affect my loan?",
        answer:
          "If you pay a processing fee upfront, it adds to your total cost of borrowing without changing your monthly payment. If you add the fee to the loan, your borrowed balance and regular payments both increase.",
      },
      {
        question: "What is the difference between an EMI calculator and a loan calculator?",
        answer:
          "An EMI calculator focuses on monthly loan installments and comparing reducing-balance vs. flat-rate interest. A loan calculator supports multiple payment frequencies (weekly to yearly), reverse calculations (loan amount, duration, rate), and structures like interest-only or balloon loans.",
      },
    ],
    references: [
      {
        label: "Time-Value-of-Money Amortization & Root-Finding Equations",
        source: "Standard Fixed-Rate & Variable-Frequency Loan Conventions",
      },
    ],
    methodologyNote:
      "Computed locally with Decimal.js, using exact periodic rate conversion and bounded bisection root-finding for implied interest rates.",
  },

  "compound-interest-calculator": {
    id: "compound-interest-calculator",
    overview:
      "The Compound Interest Calculator shows how your money can grow over time when you earn returns on both your invested money and previously earned interest, with support for one-time investments, regular additions, fees, withdrawals, and inflation.",
    howToUse: [
      "Choose whether you want to invest once, invest regularly, or start with a lump sum and add money regularly.",
      "Enter your starting investment, regular investment amount (if any), expected annual return, and duration in years and months.",
      "Select how often interest is added to your balance (daily, weekly, monthly, quarterly, half-yearly, yearly, or continuously).",
      "Open Advanced options to model yearly investment increases, fees, withdrawals, inflation, or a savings goal.",
    ],
    formula: {
      title: "Compound Interest & Regular Investment Formulas",
      latex:
        "A = P\\left(1 + \\frac{r}{n}\\right)^{n t}, \\qquad \\text{FV} = P(1+i)^k + C \\cdot \\frac{(1+i)^k - 1}{i}",
      variables: [
        { symbol: "A, \\text{FV}", meaning: "Final investment value after the selected duration." },
        { symbol: "P", meaning: "Starting investment amount." },
        { symbol: "C", meaning: "Regular investment added each contribution period." },
        { symbol: "r", meaning: "Expected annual return rate in decimal form (Rate% ÷ 100)." },
        { symbol: "n", meaning: "How often interest is added per year." },
        {
          symbol: "i",
          meaning: "Effective interest rate per contribution period: (1 + r/n)^(n/m) − 1.",
        },
      ],
      explanation:
        "When interest is added to your balance, future interest is earned on that larger total. For beginning-of-period deposits, the regular contribution growth component is multiplied by (1 + i).",
      assumptions:
        "At 0% return, the final value equals your starting investment plus total regular additions (before any fees or withdrawals).",
    },
    secondaryFormula: {
      title: "Continuous Compounding & Today's Money (Inflation)",
      latex:
        "A = P \\cdot e^{r t}, \\qquad \\text{Value in Today's Money} = \\frac{\\text{Final Value}}{(1 + \\text{Inflation})^t}",
      variables: [
        { symbol: "e", meaning: "Euler's number (≈ 2.71828)." },
        { symbol: "t", meaning: "Investment duration in years." },
      ],
      explanation:
        "Continuous compounding represents the theoretical limit of compounding infinitely often. Inflation adjustment shows what your future balance can buy in today's money.",
    },
    workedExamples: [
      {
        title: "₹1,00,000 Invested Once at 10% Yearly for 2 Years (Annual Compounding)",
        inputsSummary:
          "Starting = ₹1,00,000, Regular = ₹0, Return = 10%, Compounding = Yearly, Duration = 2 years",
        steps: [
          "Year 1: ₹1,00,000 × 1.10 = ₹1,10,000 (₹10,000 interest earned).",
          "Year 2: ₹1,10,000 × 1.10 = ₹1,21,000 (₹11,000 interest earned, including ₹1,000 on Year 1's interest).",
          "Total interest earned = ₹21,000.00.",
        ],
        answer: "₹1,21,000.00 final value",
      },
    ],
    resultExplanation:
      "Your results separate the total money you put in from the estimated interest earned, and show growth after fees or value in today's money when enabled.",
    referenceTable: {
      id: "compound-growth-table",
      title: "Growth of ₹1,00,000 Starting Investment (Monthly Compounding)",
      columns: ["Expected Return", "5 Years", "10 Years", "20 Years"],
      rows: [
        ["6%", "₹1,34,885.02", "₹1,81,939.67", "₹3,31,020.45"],
        ["10%", "₹1,64,530.89", "₹2,70,704.15", "₹7,32,807.36"],
        ["12%", "₹1,81,669.67", "₹3,30,038.69", "₹10,89,255.37"],
      ],
    },
    criticalNotice:
      "The expected annual return is an estimate, not a guaranteed investment return. Real-world investments fluctuate and may lose value.",
    limitations: [
      "Common mistake: Confusing how often you add money with how often interest is added (compounding frequency).",
      "Common mistake: Ignoring inflation — a large future balance buys less if prices rise over time.",
      "Taxes on interest or capital gains are not automatically deducted.",
    ],
    faqs: [
      {
        question: "What is compound interest?",
        answer:
          "Compound interest means you earn interest not only on the money you originally invested, but also on the interest you have already earned in earlier periods.",
      },
      {
        question: "How does my money grow over time?",
        answer:
          "Because interest is added to your balance and earns more interest in future periods, growth accelerates over longer time horizons — especially when you also add money regularly.",
      },
      {
        question: "What happens if I invest every month?",
        answer:
          "Each monthly addition starts earning compound returns from the time it is added, steadily increasing both your invested base and your total interest earned.",
      },
      {
        question: "How often should interest be added?",
        answer:
          "More frequent compounding (such as monthly or daily vs. yearly) produces slightly higher returns for the same quoted annual rate. Choose the frequency that matches your savings account or investment.",
      },
      {
        question: "What is the difference between simple and compound interest?",
        answer:
          "Simple interest is earned only on your original starting amount. Compound interest earns returns on both your starting amount and previously earned interest.",
      },
      {
        question: "How does inflation affect my money?",
        answer:
          "Inflation reduces what your money can buy in the future. Enabling 'Expected inflation' in Advanced options shows your final balance in today's money.",
      },
      {
        question: "Can my investment lose value?",
        answer:
          "Yes. Market-linked investments can have negative returns in some years. You can enter a negative expected return rate in this calculator to see how losses affect your balance.",
      },
      {
        question: "Are these investment returns guaranteed?",
        answer:
          "No. The calculator uses a constant estimated return rate for illustration. Actual investment returns vary and are not guaranteed.",
      },
    ],
    references: [
      {
        label: "Time-Value-of-Money & Effective Annual Yield Equivalence",
        source: "Standard Compound Interest & Cash-Flow Simulation Methodology",
      },
    ],
    methodologyNote:
      "Simulates deterministic monthly Decimal.js cash flows using the equivalent periodic rate for the selected compounding frequency.",
  },

  "bmi-calculator": {
    id: "bmi-calculator",
    overview:
      "Calculate your adult Body Mass Index (BMI) in metric (kg/cm) or imperial (lbs/ft-in) units and see where it sits within standard WHO weight classification bands.",
    howToUse: [
      "Choose Metric (kg / cm) or Imperial (lbs / ft-in) at the top of the calculator.",
      "Enter your current body weight and standing height.",
      "View your BMI number, WHO classification category, and visual BMI scale indicator.",
    ],
    formula: {
      title: "Quetelet Body Mass Index (BMI) Formula",
      latex:
        "\\text{BMI} = \\frac{\\text{weight (kg)}}{\\left(\\text{height (m)}\\right)^2} \\quad \\text{or} \\quad \\frac{\\text{weight (lbs)} \\times 703}{\\left(\\text{height (in)}\\right)^2}",
      variables: [
        {
          symbol: "\\text{weight}",
          meaning: "Body mass in kilograms or pounds.",
          unit: "kg / lbs",
        },
        {
          symbol: "\\text{height}",
          meaning: "Standing height in meters (cm ÷ 100) or total inches.",
          unit: "m / in",
        },
      ],
      explanation:
        "Divides weight by squared height so individuals of different statures can be screened against standardized population weight-for-height ranges.",
      assumptions:
        "Imperial calculation applies the standard exact unit conversion constant 703 (kg/m² to lb/in²).",
    },
    workedExamples: [
      {
        title: "Metric Adult Example (70 kg, 175 cm)",
        inputsSummary: "Weight = 70 kg, Height = 175 cm (1.75 m)",
        steps: [
          "Step 1: Convert height to meters: 175 ÷ 100 = 1.75 m.",
          "Step 2: Square height: 1.75 × 1.75 = 3.0625 m².",
          "Step 3: Divide weight by squared height: 70 ÷ 3.0625 = 22.86.",
        ],
        answer: "22.86 (Normal weight)",
      },
    ],
    resultExplanation:
      "A BMI between 18.5 and 24.9 falls inside the standard WHO Normal weight band for adults. Values below 18.5 or above 24.9 signal potential underweight or elevated cardiometabolic risk worth discussing with a healthcare professional.",
    referenceTable: {
      id: "who-bmi-table",
      title: "WHO Adult BMI Classification",
      columns: ["BMI Range (kg/m²)", "Classification"],
      rows: [
        ["Below 18.5", "Underweight"],
        ["18.5 – 24.9", "Normal weight"],
        ["25.0 – 29.9", "Overweight"],
        ["30.0 and above", "Obesity"],
      ],
    },
    criticalNotice:
      "Adult screening tool only: BMI does not measure body fat percentage, muscle mass, bone density, or fat distribution. Not intended for children/teens (who require age- and sex-specific percentiles), pregnant individuals, or medical diagnosis.",
    limitations: [
      "Muscular athletes may register in the Overweight range despite low body fat.",
      "Older adults who have lost muscle mass can fall in the Normal range despite higher body fat.",
      "Waist circumference and metabolic lab panels provide important clinical context alongside BMI.",
    ],
    faqs: [
      {
        question: "Is BMI an accurate measure of body fat?",
        answer:
          "BMI is a height-to-weight screening index rather than a direct body fat measurement. It correlates reasonably well at population level but cannot tell muscle apart from fat.",
      },
      {
        question: "Why does the imperial BMI formula multiply by 703?",
        answer:
          "Because 1 lb = 0.45359237 kg and 1 in = 0.0254 m, converting lb/in² to kg/m² requires multiplying by 0.45359237 ÷ 0.0254² ≈ 703.07 (standardized as 703).",
      },
      {
        question: "Can children or teenagers use adult BMI categories?",
        answer:
          "No. Pediatric BMI uses age- and sex-specific growth percentiles rather than fixed adult cutoffs.",
      },
      {
        question: "Does BMI cutoff guidance differ across populations?",
        answer:
          "Yes. Some public-health guidelines suggest lower overweight action thresholds (such as 23.0) for certain Asian populations due to higher visceral fat risk.",
      },
      {
        question: "Are my height and weight saved by 500tools?",
        answer:
          "No. Health metrics stay strictly in browser memory during your session and are never stored or transmitted.",
      },
    ],
    references: [
      {
        label: "World Health Organization (WHO) — BMI Classification",
        source: "World Health Organization",
        url: "https://www.who.int/europe/news-room/fact-sheets/item/a-healthy-lifestyle---who-recommendations",
        note: "Standard adult BMI cutoffs (<18.5, 18.5–24.9, 25–29.9, ≥30).",
      },
    ],
    methodologyNote:
      "Computes kg/m² (or lb×703/in²) rounded to two decimal places against fixed WHO adult classification thresholds.",
  },

  "calorie-calculator": {
    id: "calorie-calculator",
    overview:
      "A Calorie Calculator estimates your resting energy needs (REE/BMR/RMR) and total daily energy expenditure (TDEE) to keep body weight stable. It uses Mifflin–St Jeor (1990) by default and lets you compare Revised Harris–Benedict (1984) and Katch–McArdle.",
    howToUse: [
      "Choose Metric (kg, cm) or US (lb, ft/in) units and select the equation sex parameter.",
      "Enter your age (18+ years), body weight, and height.",
      "Select your typical daily activity level from Sedentary (1.2) to Extra active (1.9).",
      "Open Calculation settings if you want to switch between Mifflin–St Jeor, Revised Harris–Benedict, or Katch–McArdle (requires body-fat % or lean body mass).",
    ],
    formula: {
      title: "Resting Energy Equations & TDEE",
      latex:
        "\\text{Mifflin–St Jeor: } \\text{REE} = 10W + 6.25H - 5A + s \\qquad \\text{TDEE} = \\text{Resting} \\times \\text{AF}",
      variables: [
        { symbol: "W", meaning: "Body weight in kilograms.", unit: "kg" },
        { symbol: "H", meaning: "Height in centimeters.", unit: "cm" },
        { symbol: "A", meaning: "Age in completed years.", unit: "years" },
        {
          symbol: "s",
          meaning: "Mifflin–St Jeor sex constant (+5 male, −161 female).",
        },
        {
          symbol: "\\text{LBM}",
          meaning: "Lean body mass in kg for Katch–McArdle: W × (1 − Body Fat % / 100).",
          unit: "kg",
        },
        {
          symbol: "\\text{AF}",
          meaning: "Conventional activity factor (1.2 Sedentary to 1.9 Extra active).",
        },
      ],
      explanation:
        "Mifflin–St Jeor (1990): REE = 10W + 6.25H − 5A + 5 (male) or −161 (female). Revised Harris–Benedict (Roza & Shizgal, 1984): BMR = 88.362 + 13.397W + 4.799H − 5.677A (male) or 447.593 + 9.247W + 3.098H − 4.330A (female). Katch–McArdle: RMR = 370 + 21.6 × LBM. Unrounded resting energy is multiplied by the activity factor to estimate TDEE.",
    },
    workedExamples: [
      {
        title: "Adult Male (30y, 80 kg, 180 cm, 20% Body Fat, Moderately Active)",
        inputsSummary:
          "Sex = Male, Age = 30, Weight = 80 kg, Height = 180 cm, Body Fat = 20%, AF = 1.55",
        steps: [
          "Mifflin–St Jeor REE = 10(80) + 6.25(180) − 5(30) + 5 = 1,780 kcal/day.",
          "Maintenance TDEE (AF 1.55) = 1,780 × 1.55 = 2,759 kcal/day.",
          "Revised Harris–Benedict (1984) BMR = 88.362 + 13.397(80) + 4.799(180) − 5.677(30) = 1,853.632 kcal/day.",
          "Katch–McArdle LBM = 80 × (1 − 0.20) = 64 kg; RMR = 370 + 21.6(64) = 1,752.4 kcal/day.",
        ],
        answer: "Mifflin–St Jeor: 1,780 kcal/day resting | 2,759 kcal/day maintenance",
      },
      {
        title: "Adult Female (30y, 60 kg, 165 cm, Sedentary)",
        inputsSummary: "Sex = Female, Age = 30, Weight = 60 kg, Height = 165 cm, AF = 1.2",
        steps: [
          "Mifflin–St Jeor REE = 10(60) + 6.25(165) − 5(30) − 161 = 1,320.25 kcal/day.",
          "Sedentary TDEE (AF 1.2) = 1,320.25 × 1.2 = 1,584.3 kcal/day.",
        ],
        answer: "Resting: 1,320.25 kcal/day | Sedentary TDEE: 1,584.3 kcal/day",
      },
    ],
    resultExplanation:
      "BMR (Basal Metabolic Rate) is measured under strict clinical fasting and thermoneutral rest; RMR/REE (Resting Metabolic Rate / Resting Energy Expenditure) is measured under less restrictive resting conditions and is typically slightly higher. TDEE (Total Daily Energy Expenditure) multiplies resting energy by an approximate activity factor covering daily movement, occupation, and exercise.",
    referenceTable: {
      id: "calorie-activity-factors",
      title: "Approximate Activity Multipliers",
      columns: ["Activity Level", "Factor", "Daily Movement & Exercise"],
      rows: [
        ["Sedentary", "1.2", "Mostly sitting, desk work, little structured exercise"],
        ["Lightly active", "1.375", "Light daily walking or light exercise 1–3 days/week"],
        ["Moderately active", "1.55", "Regular moderate exercise 3–5 days/week and active routine"],
        ["Very active", "1.725", "Frequent vigorous exercise or physically demanding work"],
        ["Extra active", "1.9", "Exceptionally demanding physical labor or twice-daily training"],
      ],
    },
    criticalNotice:
      "Statistical energy estimate for non-pregnant, non-lactating adults aged 18+. Mifflin–St Jeor was validated primarily in adults aged 19–78. Not intended for children, pregnancy, breastfeeding, or clinical diet prescriptions.",
    limitations: [
      "Prediction equations estimate population averages; actual resting metabolism can vary by ±10% or more with genetics, thyroid status, and muscle mass.",
      "Activity multipliers (1.2–1.9) are heuristic approximations combining occupation, non-exercise movement, and exercise — avoid double-counting workout calories.",
      "Katch–McArdle accuracy depends directly on the accuracy of your body-fat percentage or lean body mass measurement.",
    ],
    faqs: [
      {
        question: "What is the difference between BMR, RMR/REE, and TDEE?",
        answer:
          "BMR is the energy burned at strict clinical rest; RMR or REE is resting energy expenditure under standard resting conditions. TDEE scales resting energy by your daily activity factor to estimate total daily maintenance calories.",
      },
      {
        question: "Why is Mifflin–St Jeor the default equation?",
        answer:
          "Mifflin–St Jeor (1990) is widely recommended in dietetics practice because it tends to estimate modern adult resting energy more closely than the 1984 Revised Harris–Benedict equation.",
      },
      {
        question: "When should I use Katch–McArdle?",
        answer:
          "Use Katch–McArdle when you have a reliable body-fat percentage or lean body mass measurement, especially if you have higher or lower muscle mass than average. Never guess body fat or substitute BMI.",
      },
      {
        question: "Does expenditure above resting energy equal exercise calories?",
        answer:
          "No. Expenditure above resting energy (TDEE minus resting energy) includes non-exercise movement, daily posture and walking, digesting food, and structured workouts combined.",
      },
      {
        question: "Are my health measurements stored or sent anywhere?",
        answer:
          "No. Age, weight, height, body-fat percentage, and calorie results are computed locally in your browser and are never saved or transmitted.",
      },
    ],
    references: [
      {
        label: "Mifflin MD, St Jeor ST, et al. (1990) — American Journal of Clinical Nutrition",
        source: "AJCN, Vol. 51(2), pp. 241–247 (PubMed 2305711)",
        note: "Derivation of the Mifflin–St Jeor resting energy equation in adults aged 19–78.",
      },
      {
        label: "Roza AM, Shizgal HM (1984) — American Journal of Clinical Nutrition",
        source: "AJCN, Vol. 40(1), pp. 168–182 (PubMed 6741850)",
        note: "Revised Harris–Benedict BMR coefficients.",
      },
      {
        label: "McArdle WD, Katch FI, Katch VL — Exercise Physiology",
        source: "Lippincott Williams & Wilkins",
        note: "Katch–McArdle lean-body-mass resting metabolic rate equation (370 + 21.6 × LBM).",
      },
    ],
    methodologyNote:
      "Computes unrounded Decimal resting energy for the selected equation and multiplies by the selected activity factor before formatting output.",
  },

  "age-calculator": {
    id: "age-calculator",
    overview:
      "Determine your exact chronological age in completed years, months, and remaining days, along with total days lived and days until your next birthday.",
    howToUse: [
      "Pick or enter your Date of Birth using the first date selector.",
      "Age on date defaults to today on your device. Choose a different date to check a past or future age.",
      "Inspect exact years-months-days age, total days lived, and next birthday countdown.",
    ],
    formula: {
      title: "Calendar-Aware Chronological Age",
      latex:
        "\\text{Age} = (Y_{\\text{full}},\\ M_{\\text{rem}},\\ D_{\\text{rem}}), \\qquad D_{\\text{total}} = \\text{RefDate} - \\text{BirthDate}",
      variables: [
        {
          symbol: "Y_{\\text{full}}",
          meaning: "Completed calendar years elapsed since birth date.",
        },
        {
          symbol: "M_{\\text{rem}}",
          meaning: "Additional completed calendar months after subtracting full years.",
        },
        {
          symbol: "D_{\\text{rem}}",
          meaning: "Remaining days after subtracting years and months.",
        },
      ],
      explanation:
        "Subtracts calendar years, months, and days sequentially using actual Gregorian month lengths (28–31 days) and leap years rather than a flat 30-day or 365-day approximation.",
    },
    workedExamples: [
      {
        title: "Born 2000-01-01 to Target 2026-01-01",
        inputsSummary: "Date of Birth = 2000-01-01, Target Date = 2026-01-01",
        steps: [
          "Step 1: Full calendar years elapsed = 26 years.",
          "Step 2: Remaining months = 0, remaining days = 0.",
          "Step 3: Total calendar days including 7 leap days (2000, 2004, 2008, 2012, 2016, 2020, 2024) = 26 × 365 + 7 = 9,497 days.",
        ],
        answer: "26y 0m 0d (9,497 total days)",
      },
    ],
    resultExplanation:
      "Reports chronological age exactly as civil documents and eligibility cutoffs define it: completed years, months, and days plus cumulative days across actual leap years.",
    referenceTable: {
      id: "gregorian-calendar-notes",
      title: "Calendar & Leap Year Rules Applied",
      columns: ["Rule", "Behavior"],
      rows: [
        ["Standard year", "365 days (February has 28 days)"],
        [
          "Leap year",
          "Every year divisible by 4, except centuries not divisible by 400 (e.g., 2000 was leap; 1900 was not)",
        ],
        ["Short months", "April, June, September, November have 30 days"],
        ["Long months", "January, March, May, July, August, October, December have 31 days"],
      ],
    },
    limitations: [
      "Target date must be on or after the birth date.",
      "Does not adjust for birth time-of-day or international time-zone crossings.",
    ],
    faqs: [
      {
        question: "Why does Total Days differ slightly from Years × 365?",
        answer:
          "Actual elapsed days include extra February 29 leap days every four years (with century exceptions).",
      },
      {
        question: "How are uneven month lengths handled?",
        answer:
          "Completed calendar years and months are stepped forward cleanly before counting remaining days, following Gregorian month lengths.",
      },
      {
        question: "Can I calculate my age on a past or future date?",
        answer:
          "Yes. Change the Age at Date input to any past or future date on or after your birth date.",
      },
      {
        question: "What shows on Next Birthday In if today is my birthday?",
        answer:
          "When the birth month and day match the target date, Next Birthday In displays 0 days.",
      },
      {
        question: "Is my birth date saved?",
        answer:
          "No. Dates are evaluated locally in browser memory and never stored or transmitted.",
      },
    ],
    references: [
      {
        label: "ISO 8601 Date Representation & Proleptic Gregorian Calendar",
        source: "International Organization for Standardization / date-fns",
      },
    ],
    methodologyNote:
      "Computed using date-fns sequential calendar difference functions (differenceInYears, differenceInMonths, differenceInDays).",
  },

  "date-calculator": {
    id: "date-calculator",
    overview:
      "Count exact calendar days, completed weeks plus remaining days, and Monday–Friday weekdays between any two calendar dates.",
    howToUse: [
      "Choose a Start Date.",
      "Choose an End Date (order does not matter; absolute span is calculated).",
      "Read total calendar days, weeks + remainder days, and Monday–Friday weekday count.",
    ],
    formula: {
      title: "Day Count & Week Decomposition",
      latex:
        "D = |t_{\\text{end}} - t_{\\text{start}}|, \\qquad W = \\left\\lfloor \\frac{D}{7} \\right\\rfloor, \\qquad R = D \\bmod 7",
      variables: [
        { symbol: "D", meaning: "Total elapsed calendar days between start and end dates." },
        { symbol: "W", meaning: "Number of full 7-day weeks in the interval." },
        { symbol: "R", meaning: "Remaining odd days (0 to 6) after whole weeks." },
      ],
      explanation:
        "Computes the calendar day span using actual month lengths and leap years, divides by 7 to split whole weeks and odd days, and counts weekdays excluding Saturdays and Sundays.",
    },
    workedExamples: [
      {
        title: "January 1 to January 15, 2026",
        inputsSummary: "Start = 2026-01-01 (Thu), End = 2026-01-15 (Thu)",
        steps: [
          "Step 1: Total calendar days = 15 − 1 = 14 days.",
          "Step 2: 14 ÷ 7 = 2 full weeks and 0 remaining days.",
          "Step 3: Excluding two Saturdays and two Sundays leaves 10 weekdays (Mon–Fri).",
        ],
        answer: "14 calendar days (2w 0d, 10 weekdays)",
      },
    ],
    resultExplanation:
      "Calendar Days measures elapsed days excluding the starting endpoint (just like counting nights of stay or due-date spans). Add 1 if you need an inclusive count covering both start and end dates.",
    referenceTable: {
      id: "date-month-lengths",
      title: "Gregorian Month Length Reference",
      columns: ["Months", "Days"],
      rows: [
        ["Jan, Mar, May, Jul, Aug, Oct, Dec", "31 days"],
        ["Apr, Jun, Sep, Nov", "30 days"],
        ["February (common / leap)", "28 days / 29 days"],
      ],
    },
    limitations: [
      "Weekdays (Mon–Fri) exclude weekends only; public, bank, and regional holidays are not deducted automatically.",
      "Difference represents exclusive elapsed days between dates (Jan 1 to Jan 2 = 1 day).",
    ],
    faqs: [
      {
        question: "Is the end date included in Total Calendar Days?",
        answer:
          "Standard date subtraction counts elapsed days between two dates (Jan 1 to Jan 15 equals 14 days). For inclusive counts including both dates, add 1.",
      },
      {
        question: "What happens if End Date is earlier than Start Date?",
        answer:
          "The calculator returns the positive absolute day difference between the two dates.",
      },
      {
        question: "Does Weekdays exclude public holidays?",
        answer:
          "No. Weekdays counts Monday through Friday uniformly across the interval without country-specific holiday calendars.",
      },
      {
        question: "Are leap years counted accurately?",
        answer:
          "Yes. Any span crossing February 29 in a leap year automatically adds that extra day.",
      },
      {
        question: "How is Weeks & Days computed?",
        answer:
          "Total calendar days is divided by 7 using integer division for weeks and modulo 7 for leftover days.",
      },
    ],
    references: [
      {
        label: "ISO 8601 Calendar Date Span Logic",
        source: "Gregorian Calendar / date-fns",
      },
    ],
    methodologyNote:
      "Computed with date-fns differenceInCalendarDays and differenceInBusinessDays.",
  },

  "discount-calculator": {
    id: "discount-calculator",
    overview:
      "Compute instant markdown savings, discounted sale price before tax, and optional final price after sales tax or VAT.",
    howToUse: [
      "Enter the item's original retail list price.",
      "Enter the percentage discount offered (0% to 100%).",
      "Optionally enter local sales tax / GST / VAT percentage (leave 0 if tax is already included).",
      "View final payable price, savings amount, and price before tax.",
    ],
    formula: {
      title: "Sequential Discount & Sales Tax Formula",
      latex:
        "P_{\\text{disc}} = P_0 \\left(1 - \\frac{D}{100}\\right), \\qquad P_{\\text{final}} = P_{\\text{disc}} \\left(1 + \\frac{T}{100}\\right)",
      variables: [
        { symbol: "P_0", meaning: "Original pre-discount retail price." },
        { symbol: "D", meaning: "Discount percentage (0–100%)." },
        { symbol: "P_{\\text{disc}}", meaning: "Discounted price before tax." },
        { symbol: "T", meaning: "Optional sales tax percentage applied after discount." },
      ],
      explanation:
        "Subtracts the discount percentage from the original price first, then applies any applicable sales tax strictly to the reduced price.",
    },
    workedExamples: [
      {
        title: "20% Off a 100 Item with 10% Tax",
        inputsSummary: "Original Price = 100, Discount = 20%, Sales Tax = 10%",
        steps: [
          "Step 1: Savings = 100 × (20 ÷ 100) = 20.00.",
          "Step 2: Price before tax = 100 − 20 = 80.00.",
          "Step 3: Tax on discounted price = 80 × 0.10 = 8.00.",
          "Step 4: Final price = 80 + 8 = 88.00.",
        ],
        answer: "Final: 88.00 | You Save: 20.00",
      },
    ],
    resultExplanation:
      "Clearly separates true discount savings from post-discount sales tax so you can compare advertised percentages against the actual checkout price.",
    referenceTable: {
      id: "discount-quick-chart",
      title: "Quick Discount Cheat Sheet (Per 100 Original Price)",
      columns: ["Discount %", "You Save", "Sale Price (Before Tax)"],
      rows: [
        ["10%", "10.00", "90.00"],
        ["15%", "15.00", "85.00"],
        ["20%", "20.00", "80.00"],
        ["25%", "25.00", "75.00"],
        ["30%", "30.00", "70.00"],
        ["50%", "50.00", "50.00"],
        ["75%", "75.00", "25.00"],
      ],
    },
    limitations: [
      "In jurisdictions where prices already include VAT/GST, leave Sales Tax at 0%.",
      "Stacked store coupons (e.g., 20% off plus an extra 10% off) do not add to 30%; apply one percentage after the other (0.80 × 0.90 = 0.72, or 28% total off).",
    ],
    faqs: [
      {
        question: "Is sales tax applied before or after a store discount?",
        answer:
          "In standard retail billing, discounts reduce the taxable item price first, and sales tax applies to the discounted subtotal.",
      },
      {
        question: "Are two stacked 20% discounts equal to 40% off?",
        answer:
          "No. A second 20% discount applies to the already reduced 80% price (80% × 0.80 = 64%), yielding 36% total savings rather than 40%.",
      },
      {
        question: "What if my tax is already included on the price tag?",
        answer: "Leave Sales Tax at 0% so only the percentage discount is deducted.",
      },
      {
        question: "How is rounding handled for currency cents?",
        answer: "Values are computed in Decimal.js and rounded half-up to 2 decimal places.",
      },
      {
        question: "Can discount percentage exceed 100%?",
        answer:
          "Valid retail discounts fall between 0% and 100%, because a price cannot be discounted below zero.",
      },
    ],
    references: [
      {
        label: "Retail Markdown & Net Taxable Price Standard",
        source: "Standard Commercial Arithmetic",
      },
    ],
    methodologyNote:
      "Evaluated using base-10 Decimal.js multiplication with half-up 2-decimal rounding.",
  },

  "gpa-calculator": {
    id: "gpa-calculator",
    overview:
      "Calculate your credit-weighted semester or cumulative Grade Point Average (GPA) on a standard 4.0 grading scale.",
    howToUse: [
      "Select the letter grade earned for each course.",
      "Enter the credit hours or unit weight of each course.",
      "Click Add Course to include additional classes or Remove to drop one.",
      "Review your weighted GPA and total credits immediately.",
    ],
    formula: {
      title: "Credit-Weighted GPA Formula",
      latex: "\\text{GPA} = \\frac{\\sum_{i=1}^{k} (g_i \\times c_i)}{\\sum_{i=1}^{k} c_i}",
      variables: [
        { symbol: "g_i", meaning: "Grade point value for course i (0.0 to 4.0)." },
        { symbol: "c_i", meaning: "Credit hours assigned to course i (must be > 0)." },
        { symbol: "k", meaning: "Total number of graded courses included." },
      ],
      explanation:
        "Multiplies each course grade value by its credit hours to find quality points, sums all quality points, and divides by total credit hours.",
    },
    workedExamples: [
      {
        title: "Two 4-Credit Courses (A and B)",
        inputsSummary: "Course 1: Grade A (4.0), 4 credits | Course 2: Grade B (3.0), 4 credits",
        steps: [
          "Step 1: Quality points = (4.0 × 4) + (3.0 × 4) = 16 + 12 = 28.",
          "Step 2: Total credits = 4 + 4 = 8.",
          "Step 3: GPA = 28 ÷ 8 = 3.50.",
        ],
        answer: "3.50 GPA (8 total credits)",
      },
    ],
    resultExplanation:
      "Higher-credit courses carry proportionally greater weight in your final GPA than 1- or 2-credit labs or seminars.",
    referenceTable: {
      id: "gpa-4-0-scale",
      title: "Standard 4.0 Letter Grade Scale Used",
      columns: ["Letter Grade", "Grade Points"],
      initialRowsCount: 6,
      rows: [
        ["A", "4.0"],
        ["A−", "3.7"],
        ["B+", "3.3"],
        ["B", "3.0"],
        ["B−", "2.7"],
        ["C+", "2.3"],
        ["C", "2.0"],
        ["C−", "1.7"],
        ["D+", "1.3"],
        ["D", "1.0"],
        ["F", "0.0"],
      ],
    },
    limitations: [
      "Uses the unweighted standard 4.0 college scale; some schools omit plus/minus steps or award A+ as 4.3 or weighted AP/honors credits above 4.0.",
      "Pass/Fail, audit, and withdrawn courses normally do not carry grade points and should be omitted.",
    ],
    faqs: [
      {
        question: "Why does a 4-credit class move my GPA more than a 1-credit class?",
        answer:
          "Because grade points are multiplied by credit hours, each 4-credit course carries four times the weight of a 1-credit course.",
      },
      {
        question: "Should I include Pass/Fail courses?",
        answer:
          "Most universities exclude Pass/Fail courses from GPA calculations unless failed according to institutional rules; omit ungraded credits here.",
      },
      {
        question: "How can I calculate cumulative GPA with prior semesters?",
        answer:
          "Check your university's cumulative quality points policy, or verify exact institutional rounding with your registrar.",
      },
      {
        question: "Does this scale include A+?",
        answer:
          "On the standard 4.0 college scale used here, A is the maximum 4.0 tier without bonus points.",
      },
      {
        question: "Are my course grades saved or sent anywhere?",
        answer: "No. Course entries live only in local browser state while the page is open.",
      },
    ],
    references: [
      {
        label: "US Higher Education Standard 4.0 Grade Point Scale",
        source: "Standard Institutional Registrar Conventions",
      },
    ],
    methodologyNote:
      "Sums quality points divided by total credits and rounds to two decimal places.",
  },

  "scientific-calculator": {
    id: "scientific-calculator",
    overview:
      "Evaluate trigonometric, inverse-trigonometric, hyperbolic, logarithmic, exponential, power, root, and factorial expressions safely using DEG, RAD, or GRAD angle modes.",
    howToUse: [
      "Select your angle unit mode (DEG, RAD, or GRAD) above the LCD display.",
      "Click keys on the graphite keypad (toggle 2nd/SHIFT for inverse & secondary functions) or type math directly.",
      "Use M+, M−, MR, and MC to store or recall values in session memory.",
      "Press = or Enter to compute the result cleanly.",
    ],
    formula: {
      title: "Angle Unit Conversion & Logarithmic Identities",
      latex:
        "\\theta_{\\text{rad}} = \\theta_{\\text{deg}} \\cdot \\frac{\\pi}{180} = \\theta_{\\text{grad}} \\cdot \\frac{\\pi}{200}, \\qquad \\log_{10}(x) = \\frac{\\ln(x)}{\\ln(10)}",
      variables: [
        { symbol: "\\theta", meaning: "Angle argument supplied to trig functions." },
        {
          symbol: "\\pi, e",
          meaning: "Archimedes constant (≈3.14159265) and Euler's number (≈2.71828183).",
        },
        { symbol: "x^y,\\ \\sqrt[3]{x}", meaning: "Exponentiation and real root operators." },
      ],
      explanation:
        "Trigonometric functions convert DEG or GRAD inputs to radians before computing values. Operator precedence follows parentheses → unary sign → right-associative exponentiation → multiplication/division → addition/subtraction.",
      assumptions:
        "Inputs outside real domain (e.g., sqrt of negative, ln(x) for x ≤ 0, asin(2)) return controlled math domain errors.",
    },
    workedExamples: [
      {
        title: "Trigonometry + Square Root in DEG Mode",
        inputsSummary: "Mode = DEG | Expression: sin(30) + sqrt(16)",
        steps: [
          "Step 1: Convert 30° to radians: 30 × π ÷ 180 = π/6 rad.",
          "Step 2: Evaluate sin(π/6) = 0.5.",
          "Step 3: Evaluate √16 = 4.",
          "Step 4: Sum: 0.5 + 4 = 4.5.",
        ],
        answer: "4.5",
      },
      {
        title: "Logarithm and Power Identity",
        inputsSummary: "Expression: log(1000) + 2^5",
        steps: [
          "Step 1: Base-10 logarithm log10(1000) = 3.",
          "Step 2: Exponentiation 2^5 = 32.",
          "Step 3: Add results: 3 + 32 = 35.",
        ],
        answer: "35",
      },
    ],
    resultExplanation:
      "The LCD readout shows your full typed expression above the evaluated answer trimmed of floating-point noise near zero (e.g., sin(180°) returns 0 instead of 1.22e−16).",
    scientificQuickGuide: [
      {
        title: "DEG, RAD & GRAD Modes",
        summary:
          "Full circle = 360° in DEG, 2π rad (~6.2832) in RAD, and 400 gon in GRAD. Affects sin, cos, tan, asin, acos, and atan.",
      },
      {
        title: "SHIFT (2nd) Secondary Functions",
        summary:
          "Pressing 2nd toggles keys between primary functions (sin, cos, tan, log, ln, √) and secondary functions (asin, acos, atan, 10^x, e^x, cbrt).",
      },
      {
        title: "Memory Functions (MC, MR, M+, M−)",
        summary:
          "M+ adds the current result to memory, M− subtracts it, MR inserts memory into your expression, and MC clears memory.",
      },
      {
        title: "Fractions & Constants",
        summary:
          "Insert exact π or e tokens via keypad or text; enter fractions cleanly with numerator ÷ denominator or parentheses (e.g. (3/4)*8).",
      },
    ],
    keyboardShortcuts: [
      {
        keys: "0–9, ., +, -, *, /, ^, (, )",
        action: "Type numbers, operators, exponents, and parentheses",
      },
      { keys: "Enter or =", action: "Evaluate current expression" },
      { keys: "Backspace", action: "Remove last character" },
      { keys: "Escape", action: "Clear expression display" },
    ],
    referenceTable: {
      id: "scientific-functions-ref",
      title: "Scientific Function & Domain Reference",
      columns: ["Function / Key", "Meaning", "Domain & Angle Mode Note"],
      initialRowsCount: 6,
      rows: [
        [
          "sin(x), cos(x), tan(x)",
          "Trigonometric functions",
          "Input x uses active DEG / RAD / GRAD mode",
        ],
        [
          "asin(x), acos(x), atan(x)",
          "Inverse trigonometry (2nd)",
          "asin/acos require -1 ≤ x ≤ 1; output in active mode",
        ],
        ["log(x), ln(x), log2(x)", "Base-10, natural, base-2 log", "Requires x > 0"],
        [
          "sqrt(x), cbrt(x), x^y",
          "Roots & right-associative power",
          "sqrt requires x ≥ 0; 2^3^2 = 512",
        ],
        ["fact(n)", "Factorial n!", "Non-negative integer 0 ≤ n ≤ 170"],
        [
          "sinh(x), cosh(x), tanh(x)",
          "Hyperbolic functions",
          "Real argument independent of angle mode",
        ],
        [
          "abs(x), pi, e",
          "Absolute value & math constants",
          "π ≈ 3.14159265359, e ≈ 2.71828182846",
        ],
      ],
    },
    limitations: [
      "Always verify DEG vs RAD vs GRAD before evaluating trigonometry; calculus usually uses RAD whereas geometry uses DEG.",
      "Factorials are capped at 170! and real domain only; complex numbers (i) are not supported.",
      "Uses a pure recursive-descent parser — never evaluates arbitrary code.",
    ],
    faqs: [
      {
        question: "What is the difference between DEG, RAD, and GRAD?",
        answer:
          "A full circle measures 360 degrees (DEG), 2π radians (RAD), or 400 gradians (GRAD). Always pick the unit your problem specifies before computing sin, cos, or tan.",
      },
      {
        question: "How do I access inverse trig functions like sin⁻¹ (asin)?",
        answer:
          "Press the 2nd / SHIFT button to swap sin, cos, and tan keys into asin, acos, and atan, or type asin(...) directly into the expression input.",
      },
      {
        question: "Why did ln(0) or sqrt(-4) show an error?",
        answer:
          "Logarithms are undefined at or below 0, and real square roots require non-negative inputs.",
      },
      {
        question: "How do exponents evaluate when stacked like 2^3^2?",
        answer:
          "Exponentiation is right-associative in mathematics, so 2^3^2 evaluates 3^2 = 9 first and then 2^9 = 512.",
      },
      {
        question: "What do MC, MR, M+, and M− do?",
        answer:
          "They manage a temporary session memory register in your browser: MC clears it, MR recalls its value into your expression, and M+/M− add or subtract the current answer.",
      },
    ],
    references: [
      {
        label: "ISO 80000-2: Mathematical Signs and Symbols",
        source: "International Organization for Standardization",
        note: "Standard notation for trigonometric, logarithmic, and hyperbolic functions.",
      },
    ],
    methodologyNote:
      "Evaluated by a custom recursive-descent math parser in TypeScript supporting DEG, RAD, and GRAD angle modes with near-zero trig cleanup (< 1e-12 -> 0).",
  },
};

export function getCalculatorEducation(id: string): CalculatorEducationalContent | undefined {
  return CALCULATOR_ONLY_EDUCATION[id] ?? CONVERTER_EDUCATION[id] ?? learningGuide(id);
}
