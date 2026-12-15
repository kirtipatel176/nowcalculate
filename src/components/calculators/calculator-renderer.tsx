import { BasicCalculator } from "@/components/calculators/basic/basic-calculator";
import { ScientificCalculator } from "@/components/calculators/scientific/scientific-calculator";
import { AgeWorkspace } from "@/components/calculators/workspace/age-workspace";
import { AreaWorkspace } from "@/components/calculators/workspace/area-workspace";
import { AttendanceWorkspace } from "@/components/calculators/workspace/attendance-workspace";
import { AverageWorkspace } from "@/components/calculators/workspace/average-workspace";
import { BmiWorkspace } from "@/components/calculators/workspace/bmi-workspace";
import { BmrWorkspace } from "@/components/calculators/workspace/bmr-workspace";
import { BodyFatWorkspace } from "@/components/calculators/workspace/body-fat-workspace";
import { CagrWorkspace } from "@/components/calculators/workspace/cagr-workspace";
import { CalorieWorkspace } from "@/components/calculators/workspace/calorie-workspace";
import { CarLoanWorkspace } from "@/components/calculators/workspace/car-loan-workspace";
import { CgpaWorkspace } from "@/components/calculators/workspace/cgpa-workspace";
import { CompoundInterestAdvancedWorkspace } from "@/components/calculators/workspace/compound-interest-workspace";
import { ConcreteWorkspace } from "@/components/calculators/workspace/concrete-workspace";
import { DateWorkspace } from "@/components/calculators/workspace/date-workspace";
import { DiscountWorkspace } from "@/components/calculators/workspace/discount-workspace";
import { ElectricityBillWorkspace } from "@/components/calculators/workspace/electricity-bill-workspace";
import { EmiAdvancedWorkspace } from "@/components/calculators/workspace/emi-workspace";
import { FdWorkspace } from "@/components/calculators/workspace/fd-workspace";
import { FractionWorkspace } from "@/components/calculators/workspace/fraction-workspace";
import { FuelCostWorkspace } from "@/components/calculators/workspace/fuel-cost-workspace";
import { GpaWorkspace } from "@/components/calculators/workspace/gpa-workspace";
import { GradeWorkspace } from "@/components/calculators/workspace/grade-workspace";
import { GstWorkspace } from "@/components/calculators/workspace/gst-workspace";
import { HoursWorkspace } from "@/components/calculators/workspace/hours-workspace";
import { IdealWeightWorkspace } from "@/components/calculators/workspace/ideal-weight-workspace";
import { IncomeTaxWorkspace } from "@/components/calculators/workspace/income-tax-workspace";
import { LoanAdvancedWorkspace } from "@/components/calculators/workspace/loan-workspace";
import { MortgageWorkspace } from "@/components/calculators/workspace/mortgage-workspace";
import { PaceWorkspace } from "@/components/calculators/workspace/pace-workspace";
import { PercentageWorkspace } from "@/components/calculators/workspace/percentage-workspace";
import { PregnancyDueDateWorkspace } from "@/components/calculators/workspace/pregnancy-due-date-workspace";
import { ProfitMarginWorkspace } from "@/components/calculators/workspace/profit-margin-workspace";
import { RatioWorkspace } from "@/components/calculators/workspace/ratio-workspace";
import { RdWorkspace } from "@/components/calculators/workspace/rd-workspace";
import { RoiWorkspace } from "@/components/calculators/workspace/roi-workspace";
import { SalaryWorkspace } from "@/components/calculators/workspace/salary-workspace";
import { SimpleInterestWorkspace } from "@/components/calculators/workspace/simple-interest-workspace";
import { SipWorkspace } from "@/components/calculators/workspace/sip-workspace";
import { SquareFootageWorkspace } from "@/components/calculators/workspace/square-footage-workspace";
import { StandardDeviationWorkspace } from "@/components/calculators/workspace/standard-deviation-workspace";
import { StockAverageWorkspace } from "@/components/calculators/workspace/stock-average-workspace";
import { TimeDurationWorkspace } from "@/components/calculators/workspace/time-duration-workspace";
import { TipWorkspace } from "@/components/calculators/workspace/tip-workspace";
import { VolumeWorkspace } from "@/components/calculators/workspace/volume-workspace";

export function CalculatorRenderer({
  implementationId,
  criticalNotice,
}: {
  implementationId?: string;
  criticalNotice?: string;
}) {
  switch (implementationId) {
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
