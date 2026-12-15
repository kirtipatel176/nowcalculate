import Decimal from "decimal.js";

export type ElectricityMode = "appliances" | "meter" | "units";

export interface ApplianceItem {
  id: string;
  name: string;
  watts: number;
  quantity: number;
  hoursPerDay: number;
  days: number;
}

export interface ApplianceCostItem {
  id: string;
  name: string;
  kwh: number;
  cost: number;
}

export interface ElectricityBillResult {
  dailyKwh: number;
  totalKwh: number;
  energyCharge: number;
  fixedCharges: number;
  taxAmount: number;
  estimatedBill: number;
  applianceBreakdown: ApplianceCostItem[];
}

export function calculateElectricityBill(params: {
  mode: ElectricityMode;
  appliances: readonly ApplianceItem[];
  previousReading: number;
  currentReading: number;
  totalUnits: number;
  billingDays: number;
  ratePerKwh: number;
  fixedCharges: number;
  taxPercent: number;
}): ElectricityBillResult {
  const rate = new Decimal(Math.max(0, Number.isFinite(params.ratePerKwh) ? params.ratePerKwh : 0));
  const fixed = new Decimal(Math.max(0, Number.isFinite(params.fixedCharges) ? params.fixedCharges : 0));
  const taxPct = new Decimal(Math.max(0, Number.isFinite(params.taxPercent) ? params.taxPercent : 0));
  const billingDays = Math.max(1, Number.isFinite(params.billingDays) ? params.billingDays : 30);

  let totalKwhDec = new Decimal(0);
  const applianceBreakdown: ApplianceCostItem[] = [];

  if (params.mode === "appliances") {
    for (const item of params.appliances) {
      const watts = Math.max(0, Number.isFinite(item.watts) ? item.watts : 0);
      const qty = Math.max(0, Number.isFinite(item.quantity) ? item.quantity : 0);
      const hours = Math.max(0, Number.isFinite(item.hoursPerDay) ? item.hoursPerDay : 0);
      const days = Math.max(0, Number.isFinite(item.days) ? item.days : 0);

      const kwh = new Decimal(watts).times(qty).times(hours).times(days).dividedBy(1000);
      totalKwhDec = totalKwhDec.plus(kwh);
      applianceBreakdown.push({
        id: item.id,
        name: item.name || "Appliance",
        kwh: kwh.toDecimalPlaces(2).toNumber(),
        cost: kwh.times(rate).toDecimalPlaces(2).toNumber(),
      });
    }
  } else if (params.mode === "meter") {
    const diff = Math.max(
      0,
      (Number.isFinite(params.currentReading) ? params.currentReading : 0) -
        (Number.isFinite(params.previousReading) ? params.previousReading : 0)
    );
    totalKwhDec = new Decimal(diff);
  } else {
    totalKwhDec = new Decimal(Math.max(0, Number.isFinite(params.totalUnits) ? params.totalUnits : 0));
  }

  const energyCharge = totalKwhDec.times(rate);
  const subtotal = energyCharge.plus(fixed);
  const taxAmount = subtotal.times(taxPct).dividedBy(100);
  const estimatedBill = subtotal.plus(taxAmount);
  const dailyKwh = totalKwhDec.dividedBy(billingDays);

  return {
    dailyKwh: dailyKwh.toDecimalPlaces(2).toNumber(),
    totalKwh: totalKwhDec.toDecimalPlaces(2).toNumber(),
    energyCharge: energyCharge.toDecimalPlaces(2).toNumber(),
    fixedCharges: fixed.toDecimalPlaces(2).toNumber(),
    taxAmount: taxAmount.toDecimalPlaces(2).toNumber(),
    estimatedBill: estimatedBill.toDecimalPlaces(2).toNumber(),
    applianceBreakdown,
  };
}
