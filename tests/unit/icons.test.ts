import { describe, expect, it } from "vitest";
import { getToolIconEntry, TOOL_ICON_IDS, TOOL_ICON_REGISTRY } from "@/config/icons";
import { CATEGORIES } from "@/data/categories";

describe("Icon registry", () => {
  it("registers all 32 category icons with valid hex colors", () => {
    expect(TOOL_ICON_IDS.length).toBeGreaterThanOrEqual(32);
    for (const id of TOOL_ICON_IDS) {
      const entry = getToolIconEntry(id);
      expect(entry.id).toBe(id);
      expect(entry.defaultColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(entry.icon).toBeDefined();
    }
  });

  it("maps every category in the master registry to a valid icon", () => {
    expect(CATEGORIES.length).toBeGreaterThanOrEqual(32);
    for (const category of CATEGORIES) {
      expect(TOOL_ICON_REGISTRY[category.icon]).toBeDefined();
      expect(category.iconColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  });
});
