"use client";

import dynamic from "next/dynamic";
import { Timer, Stopwatch } from "@/components/tools/clocks";
import { RandomNumbers, CoinFlip } from "@/components/tools/random";
import { Writing } from "@/components/tools/writing";
import { Graph } from "@/components/tools/graph";
import { CommonInteger, SingleInteger } from "@/components/tools/integers";
const BasicCalculator = dynamic(() =>
  import("@/components/calculators/basic/basic-calculator").then((m) => m.BasicCalculator)
);
const ScientificCalculator = dynamic(() =>
  import("@/components/calculators/scientific/scientific-calculator").then(
    (m) => m.ScientificCalculator
  )
);
const AgeWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/age-workspace").then((m) => m.AgeWorkspace)
);
const AreaWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/area-workspace").then((m) => m.AreaWorkspace)
);
const AttendanceWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/attendance-workspace").then(
    (m) => m.AttendanceWorkspace
  )
);
const AverageWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/average-workspace").then((m) => m.AverageWorkspace)
);
const BmiWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/bmi-workspace").then((m) => m.BmiWorkspace)
);
const BmrWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/bmr-workspace").then((m) => m.BmrWorkspace)
);
const BodyFatWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/body-fat-workspace").then((m) => m.BodyFatWorkspace)
);
const CagrWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/cagr-workspace").then((m) => m.CagrWorkspace)
);
const CalorieWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/calorie-workspace").then((m) => m.CalorieWorkspace)
);
const CarLoanWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/car-loan-workspace").then((m) => m.CarLoanWorkspace)
);
const CgpaWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/cgpa-workspace").then((m) => m.CgpaWorkspace)
);
const CompoundInterestAdvancedWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/compound-interest-workspace").then(
    (m) => m.CompoundInterestAdvancedWorkspace
  )
);
const ConcreteWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/concrete-workspace").then((m) => m.ConcreteWorkspace)
);
const DateWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/date-workspace").then((m) => m.DateWorkspace)
);
const DiscountWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/discount-workspace").then((m) => m.DiscountWorkspace)
);
const ElectricityBillWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/electricity-bill-workspace").then(
    (m) => m.ElectricityBillWorkspace
  )
);
const EmiAdvancedWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/emi-workspace").then((m) => m.EmiAdvancedWorkspace)
);
const FdWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/fd-workspace").then((m) => m.FdWorkspace)
);
const FractionWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/fraction-workspace").then((m) => m.FractionWorkspace)
);
const FuelCostWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/fuel-cost-workspace").then((m) => m.FuelCostWorkspace)
);
const GpaWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/gpa-workspace").then((m) => m.GpaWorkspace)
);
const GradeWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/grade-workspace").then((m) => m.GradeWorkspace)
);
const GstWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/gst-workspace").then((m) => m.GstWorkspace)
);
const HoursWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/hours-workspace").then((m) => m.HoursWorkspace)
);
const IdealWeightWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/ideal-weight-workspace").then(
    (m) => m.IdealWeightWorkspace
  )
);
const IncomeTaxWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/income-tax-workspace").then(
    (m) => m.IncomeTaxWorkspace
  )
);
const LoanAdvancedWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/loan-workspace").then((m) => m.LoanAdvancedWorkspace)
);
const MortgageWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/mortgage-workspace").then((m) => m.MortgageWorkspace)
);
const PaceWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/pace-workspace").then((m) => m.PaceWorkspace)
);
const PercentageWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/percentage-workspace").then(
    (m) => m.PercentageWorkspace
  )
);
const PregnancyDueDateWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/pregnancy-due-date-workspace").then(
    (m) => m.PregnancyDueDateWorkspace
  )
);
const ProfitMarginWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/profit-margin-workspace").then(
    (m) => m.ProfitMarginWorkspace
  )
);
const RatioWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/ratio-workspace").then((m) => m.RatioWorkspace)
);
const RdWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/rd-workspace").then((m) => m.RdWorkspace)
);
const RoiWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/roi-workspace").then((m) => m.RoiWorkspace)
);
const SalaryWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/salary-workspace").then((m) => m.SalaryWorkspace)
);
const SimpleInterestWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/simple-interest-workspace").then(
    (m) => m.SimpleInterestWorkspace
  )
);
const SipWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/sip-workspace").then((m) => m.SipWorkspace)
);
const SquareFootageWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/square-footage-workspace").then(
    (m) => m.SquareFootageWorkspace
  )
);
const StandardDeviationWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/standard-deviation-workspace").then(
    (m) => m.StandardDeviationWorkspace
  )
);
const StockAverageWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/stock-average-workspace").then(
    (m) => m.StockAverageWorkspace
  )
);
const TimeDurationWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/time-duration-workspace").then(
    (m) => m.TimeDurationWorkspace
  )
);
const TipWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/tip-workspace").then((m) => m.TipWorkspace)
);
const VolumeWorkspace = dynamic(() =>
  import("@/components/calculators/workspace/volume-workspace").then((m) => m.VolumeWorkspace)
);

export function CalculatorRenderer({
  implementationId,
  criticalNotice,
}: {
  implementationId?: string;
  criticalNotice?: string;
}) {
  switch (implementationId) {
    case "online-timer":
      return <Timer />;
    case "online-stopwatch":
      return <Stopwatch />;
    case "random-number-generator":
      return <RandomNumbers />;
    case "coin-flip":
      return <CoinFlip />;
    case "word-counter":
      return <Writing />;
    case "graphing-calculator":
      return <Graph />;
    case "factor-calculator":
      return <SingleInteger />;
    case "prime-number-checker":
      return <SingleInteger check />;
    case "gcf-calculator":
      return <CommonInteger />;
    case "lcm-calculator":
      return <CommonInteger multiple />;
    case "basic-calculator":
      return (
        <div className="mx-auto w-full max-w-[520px]">
          <BasicCalculator showScientificLink />
        </div>
      );
    case "scientific-calculator":
      return <ScientificCalculator />;
    case "percentage-calculator":
      return <PercentageWorkspace criticalNotice={criticalNotice} />;
    case "emi-calculator":
      return <EmiAdvancedWorkspace criticalNotice={criticalNotice} />;
    case "loan-calculator":
      return <LoanAdvancedWorkspace criticalNotice={criticalNotice} />;
    case "compound-interest-calculator":
      return <CompoundInterestAdvancedWorkspace criticalNotice={criticalNotice} />;
    case "bmi-calculator":
      return <BmiWorkspace criticalNotice={criticalNotice} />;
    case "calorie-calculator":
      return <CalorieWorkspace criticalNotice={criticalNotice} />;
    case "age-calculator":
      return <AgeWorkspace criticalNotice={criticalNotice} />;
    case "date-calculator":
      return <DateWorkspace criticalNotice={criticalNotice} />;
    case "discount-calculator":
      return <DiscountWorkspace criticalNotice={criticalNotice} />;
    case "gpa-calculator":
      return <GpaWorkspace criticalNotice={criticalNotice} />;
    case "mortgage-calculator":
      return <MortgageWorkspace criticalNotice={criticalNotice} />;
    case "ratio-calculator":
      return <RatioWorkspace criticalNotice={criticalNotice} />;
    case "volume-calculator":
      return <VolumeWorkspace criticalNotice={criticalNotice} />;
    case "grade-calculator":
      return <GradeWorkspace criticalNotice={criticalNotice} />;
    case "car-loan-calculator":
      return <CarLoanWorkspace criticalNotice={criticalNotice} />;
    case "sip-calculator":
      return <SipWorkspace criticalNotice={criticalNotice} />;
    case "bmr-calculator":
      return <BmrWorkspace criticalNotice={criticalNotice} />;
    case "square-footage-calculator":
      return <SquareFootageWorkspace criticalNotice={criticalNotice} />;
    case "fraction-calculator":
      return <FractionWorkspace criticalNotice={criticalNotice} />;
    case "hours-calculator":
      return <HoursWorkspace criticalNotice={criticalNotice} />;
    case "body-fat-calculator":
      return <BodyFatWorkspace criticalNotice={criticalNotice} />;
    case "pregnancy-due-date-calculator":
      return <PregnancyDueDateWorkspace criticalNotice={criticalNotice} />;
    case "rd-calculator":
      return <RdWorkspace criticalNotice={criticalNotice} />;
    case "income-tax-calculator":
      return <IncomeTaxWorkspace criticalNotice={criticalNotice} />;
    case "salary-calculator":
      return <SalaryWorkspace criticalNotice={criticalNotice} />;
    case "time-duration-calculator":
      return <TimeDurationWorkspace criticalNotice={criticalNotice} />;
    case "average-calculator":
      return <AverageWorkspace criticalNotice={criticalNotice} />;
    case "standard-deviation-calculator":
      return <StandardDeviationWorkspace criticalNotice={criticalNotice} />;
    case "fd-calculator":
      return <FdWorkspace criticalNotice={criticalNotice} />;
    case "gst-calculator":
      return <GstWorkspace criticalNotice={criticalNotice} />;
    case "ideal-weight-calculator":
      return <IdealWeightWorkspace criticalNotice={criticalNotice} />;
    case "tip-calculator":
      return <TipWorkspace criticalNotice={criticalNotice} />;
    case "simple-interest-calculator":
      return <SimpleInterestWorkspace criticalNotice={criticalNotice} />;
    case "cgpa-calculator":
      return <CgpaWorkspace criticalNotice={criticalNotice} />;
    case "area-calculator":
      return <AreaWorkspace criticalNotice={criticalNotice} />;
    case "concrete-calculator":
      return <ConcreteWorkspace criticalNotice={criticalNotice} />;
    case "fuel-cost-calculator":
      return <FuelCostWorkspace criticalNotice={criticalNotice} />;
    case "profit-margin-calculator":
      return <ProfitMarginWorkspace criticalNotice={criticalNotice} />;
    case "roi-calculator":
      return <RoiWorkspace criticalNotice={criticalNotice} />;
    case "cagr-calculator":
      return <CagrWorkspace criticalNotice={criticalNotice} />;
    case "stock-average-calculator":
      return <StockAverageWorkspace criticalNotice={criticalNotice} />;
    case "pace-calculator":
      return <PaceWorkspace criticalNotice={criticalNotice} />;
    case "electricity-bill-calculator":
      return <ElectricityBillWorkspace criticalNotice={criticalNotice} />;
    case "attendance-calculator":
      return <AttendanceWorkspace criticalNotice={criticalNotice} />;
    default:
      return null;
  }
}
