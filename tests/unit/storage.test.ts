import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  getFavoriteCalculatorIds,
  getRecentCalculatorIds,
  getUserPreferences,
  recordRecentCalculatorId,
  STORAGE_KEYS,
  toggleFavoriteCalculatorId,
  updateUserPreferences,
} from "@/lib/storage/browser-storage";

describe("Browser storage utilities", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("toggles favorite calculator IDs under the versioned key", () => {
    expect(toggleFavoriteCalculatorId("emi-calculator")).toEqual(["emi-calculator"]);
    expect(window.localStorage.getItem(STORAGE_KEYS.favorites)).toBe('["emi-calculator"]');
    expect(getFavoriteCalculatorIds()).toEqual(["emi-calculator"]);

    expect(toggleFavoriteCalculatorId("emi-calculator")).toEqual([]);
  });

  it("records recent calculator IDs in most-recent-first order without duplicates", () => {
    recordRecentCalculatorId("bmi-calculator");
    recordRecentCalculatorId("emi-calculator");
    recordRecentCalculatorId("bmi-calculator");
    expect(getRecentCalculatorIds()).toEqual(["bmi-calculator", "emi-calculator"]);
  });

  it("handles corrupted JSON and invalid schemas safely", () => {
    window.localStorage.setItem(STORAGE_KEYS.favorites, "{not-valid-json");
    window.localStorage.setItem(STORAGE_KEYS.recent, JSON.stringify({ wrong: "type" }));
    window.localStorage.setItem(STORAGE_KEYS.preferences, "corrupted");

    expect(getFavoriteCalculatorIds()).toEqual([]);
    expect(getRecentCalculatorIds()).toEqual([]);
    expect(getUserPreferences()).toEqual({ language: "en" });
  });

  it("retains only supported preferences and rejects malformed IDs or consent", () => {
    for (const value of [
      { advertising: "true" },
      { language: "x" },
      { measurementSystem: "other" },
      [],
    ]) {
      localStorage.setItem(STORAGE_KEYS.preferences, JSON.stringify(value));
      expect(getUserPreferences()).toEqual({ language: "en" });
    }
    localStorage.setItem(
      STORAGE_KEYS.preferences,
      JSON.stringify({ language: "gu", advertising: false, text: "draft" })
    );
    expect(updateUserPreferences({ measurementSystem: "metric" })).toEqual({
      language: "gu",
      measurementSystem: "metric",
      advertising: false,
    });
    for (const value of [[""], ["x".repeat(101)], ["valid", 1]]) {
      localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(value));
      expect(getFavoriteCalculatorIds()).toEqual([]);
    }
  });

  it("handles unavailable localStorage without throwing", () => {
    const getItemSpy = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    const setItemSpy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });

    expect(getFavoriteCalculatorIds()).toEqual([]);
    expect(updateUserPreferences({ measurementSystem: "metric" })).toEqual({
      language: "en",
      measurementSystem: "metric",
    });

    getItemSpy.mockRestore();
    setItemSpy.mockRestore();
  });
});
