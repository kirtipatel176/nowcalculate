import { describe, expect, it } from "vitest";
import { calculateAttendance } from "@/calculators/education/attendance";
import { calculateElectricityBill } from "@/calculators/energy/electricity-bill";
import { calculatePace, formatDurationSeconds } from "@/calculators/fitness/pace";
import {
  calculateStockAverage,
  calculateTargetAverageShares,
} from "@/calculators/investment/stock-average";

describe("Stock Average Calculator", () => {
  it("calculates weighted average price and total investment cost", () => {
    const res = calculateStockAverage([
      { sharesPurchased: 100, buyPricePerShare: 50, transactionCharges: 0 },
      { sharesPurchased: 50, buyPricePerShare: 40, transactionCharges: 0 },
    ]);
    expect(res.totalShares).toBe(150);
    expect(res.totalInvestmentCost).toBe(7000);
    expect(res.weightedAveragePrice).toBeCloseTo(46.6667, 4);
  });

  it("solves additional shares needed for a target average price", () => {
    const target = calculateTargetAverageShares({
      currentShares: 100,
      currentTotalCost: 5000,
      targetAveragePrice: 44,
      newBuyPricePerShare: 38,
      newTransactionCharges: 0,
    });
    expect(target.achievable).toBe(true);
    expect(target.additionalSharesRequired).toBe(100);
    expect(target.updatedAveragePrice).toBe(44);
  });
});

describe("Pace Calculator", () => {
  it("finds pace and speed from distance and time", () => {
    const res = calculatePace({
      mode: "find-pace",
      distance: 10,
      distanceUnit: "km",
      hours: 0,
      minutes: 55,
      seconds: 0,
      paceMinutes: 0,
      paceSeconds: 0,
      paceUnit: "km",
    });
    expect(res.formattedPacePerKm).toBe("5:30");
    expect(res.speedKmh).toBeCloseTo(10.909, 2);
  });

  it("formats duration seconds cleanly", () => {
    expect(formatDurationSeconds(330)).toBe("5:30");
    expect(formatDurationSeconds(3665)).toBe("1:01:05");
  });
});

describe("Electricity Bill Calculator", () => {
  it("calculates kWh and bill from appliances", () => {
    const res = calculateElectricityBill({
      mode: "appliances",
      appliances: [
        { id: "1", name: "AC", watts: 1500, quantity: 1, hoursPerDay: 6, days: 30 },
      ],
      previousReading: 0,
      currentReading: 0,
      totalUnits: 0,
      billingDays: 30,
      ratePerKwh: 0.15,
      fixedCharges: 10,
      taxPercent: 5,
    });
    expect(res.totalKwh).toBe(270);
    expect(res.energyCharge).toBe(40.5);
    expect(res.estimatedBill).toBe(53.03);
  });

  it("calculates kWh from meter readings", () => {
    const res = calculateElectricityBill({
      mode: "meter",
      appliances: [],
      previousReading: 12400,
      currentReading: 12850,
      totalUnits: 0,
      billingDays: 30,
      ratePerKwh: 0.2,
      fixedCharges: 0,
      taxPercent: 0,
    });
    expect(res.totalKwh).toBe(450);
    expect(res.estimatedBill).toBe(90);
  });
});

describe("Attendance Calculator", () => {
  it("calculates consecutive classes needed when below target", () => {
    const res = calculateAttendance({
      totalClasses: 40,
      classesAttended: 28,
      requiredPercent: 75,
    });
    expect(res.valid).toBe(true);
    expect(res.currentPercent).toBe(70);
    expect(res.meetsTarget).toBe(false);
    expect(res.classesNeeded).toBe(8);
    expect(res.classesCanMiss).toBe(0);
  });

  it("calculates classes safe to miss when above target", () => {
    const res = calculateAttendance({
      totalClasses: 40,
      classesAttended: 36,
      requiredPercent: 75,
    });
    expect(res.valid).toBe(true);
    expect(res.meetsTarget).toBe(true);
    expect(res.classesNeeded).toBe(0);
    expect(res.classesCanMiss).toBe(8);
  });

  it("handles impossible 100% target after missing a class", () => {
    const res = calculateAttendance({
      totalClasses: 10,
      classesAttended: 9,
      requiredPercent: 100,
    });
    expect(res.valid).toBe(true);
    expect(res.classesNeeded).toBeNull();
  });
});
