import { describe } from "vitest";
import { test } from "#components/usa-icon-list/browser.mjs";
import { expectDarkCanvas } from "#support/forced-colors.mjs";
import { expectForcedColorsKeepIcons } from "#components/usa-icon-list/paint.mjs";

describe("default variant", () => {
  /**
   * Scenario: emulate forced colors with a dark palette and open the default
   * story.
   * Expected: every icon paints with at least 3:1 contrast with the black
   * Canvas around it.
   */
  test(
    "[IL-V04-dark] Forced colors keep every icon visible with a dark palette",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openIconList }) => {
      await page.emulateMedia({ forcedColors: "active", colorScheme: "dark" });
      await openIconList("default");
      await expectDarkCanvas(page);
      await expectForcedColorsKeepIcons(page, 3);
    },
  );
});

describe("custom-rich variant", () => {
  /**
   * Scenario: emulate forced colors with a dark palette and open the custom-rich
   * story.
   * Expected: every icon paints with at least 3:1 contrast with the black
   * Canvas around it.
   */
  test(
    "[IL-V04-dark] Forced colors keep every icon visible with a dark palette",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openIconList }) => {
      await page.emulateMedia({ forcedColors: "active", colorScheme: "dark" });
      await openIconList("custom-rich");
      await expectDarkCanvas(page);
      await expectForcedColorsKeepIcons(page, 3);
    },
  );
});

describe("custom-size variant", () => {
  /**
   * Scenario: emulate forced colors with a dark palette and open the custom-size
   * story.
   * Expected: every icon paints with at least 3:1 contrast with the black
   * Canvas around it.
   */
  test(
    "[IL-V04-dark] Forced colors keep every icon visible with a dark palette",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openIconList }) => {
      await page.emulateMedia({ forcedColors: "active", colorScheme: "dark" });
      await openIconList("custom-size");
      await expectDarkCanvas(page);
      await expectForcedColorsKeepIcons(page, 3);
    },
  );
});

describe("rich variant", () => {
  /**
   * Scenario: emulate forced colors with a dark palette and open the rich
   * story.
   * Expected: every icon paints with at least 3:1 contrast with the black
   * Canvas around it.
   */
  test(
    "[IL-V04-dark] Forced colors keep every icon visible with a dark palette",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openIconList }) => {
      await page.emulateMedia({ forcedColors: "active", colorScheme: "dark" });
      await openIconList("rich");
      await expectDarkCanvas(page);
      await expectForcedColorsKeepIcons(page, 3);
    },
  );
});

describe("simple variant", () => {
  /**
   * Scenario: emulate forced colors with a dark palette and open the simple
   * story.
   * Expected: every icon paints with at least 3:1 contrast with the black
   * Canvas around it.
   */
  test(
    "[IL-V04-dark] Forced colors keep every icon visible with a dark palette",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openIconList }) => {
      await page.emulateMedia({ forcedColors: "active", colorScheme: "dark" });
      await openIconList("simple");
      await expectDarkCanvas(page);
      await expectForcedColorsKeepIcons(page, 4);
    },
  );
});
