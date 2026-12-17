import { describe } from "vitest";
import { test, expect } from "#components/usa-radio/browser.mjs";
import { expectForcedColorsApplied } from "#support/forced-colors.mjs";
import {
  expectCircularBoundary,
  expectEmptyUnchecked,
  expectFocusPaint,
  expectFocusPaintAfterArrow,
  expectFocusedPaint,
  expectSelectedDotContrast,
  expectSelectedDotShape,
  indicatorImage,
  selectByClick,
  selectedAndEmpty,
} from "#components/usa-radio/paint.mjs";
import {
  enabledIndices,
  inputAt,
  labelAt,
} from "#components/usa-radio/example.mjs";

/**
 * Selects each enabled radio and expects both circles, the selected dot and the
 * keyboard focus ring to stay painted.
 */
async function expectForcedColorPaintForEachSelection(page) {
  for (const selectedIndex of enabledIndices) {
    await selectByClick(page, selectedIndex);
    await expectEmptyUnchecked(page, selectedIndex);
    const { selected, empty } = await selectedAndEmpty(page, selectedIndex);
    expectCircularBoundary(selected);
    expectCircularBoundary(empty);
    expectSelectedDotContrast(selected, empty);
    await expectFocusPaint(page, selectedIndex, () =>
      page.keyboard.press("Tab"),
    );
  }
}

/**
 * Each arrow key pressed in turn after Tab, with the index of the radio it
 * selects.
 */
const arrowPath = [
  ["ArrowDown", 1],
  ["ArrowRight", 2],
  ["ArrowUp", 1],
  ["ArrowLeft", 0],
];

/**
 * Under forced colors, Tabs into the group and presses each arrowPath key. Each
 * key moves selection and focus to the expected radio, which must paint a focus
 * ring and a selected dot that contrasts with an empty radio.
 */
async function expectForcedColorArrowFocusAndSelection(page) {
  await expectForcedColorsApplied(page);
  await page.locator("#before-radio").focus();
  const before = [];
  for (const index of enabledIndices)
    before.push(await indicatorImage(page, labelAt(page, index)));
  await page.keyboard.press("Tab");
  await expectFocusedPaint(page, 0, before[0]);
  for (const [key, index] of arrowPath) {
    await page.keyboard.press(key);
    expect(await inputAt(page, index).isChecked(), `${key} selects`).toBe(true);
    await expectFocusedPaint(page, index, before[index]);
    const { selected, empty } = await selectedAndEmpty(page, index);
    expectSelectedDotContrast(selected, empty);
  }
}

/**
 * Under forced colors, Tabs into an aria-disabled group, then presses each
 * arrow key from a seeded middle selection. Focus paint is asserted on
 * whichever radio receives or retains focus.
 */
async function expectForcedColorFocusAfterTabAndEachArrow(page) {
  await expectForcedColorsApplied(page);
  await page.locator("#before-radio").focus();
  await expectFocusPaint(page, 0, () => page.keyboard.press("Tab"));
  for (const key of ["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"])
    await expectFocusPaintAfterArrow(page, key);
}

describe("default variant", () => {
  /**
   * Scenario: every enabled selection under forced colors and keyboard focus.
   * Expected: each circle, center and focus stay painted.
   */
  test(
    "[RB-V05] Forced colors keep each selected radio, its dot and focus painted",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openRadio }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openRadio("default");
      await expectForcedColorsApplied(page);
      await expectForcedColorPaintForEachSelection(page);
    },
  );

  /**
   * Scenario: forced colors, Tab into the group and press each arrow key.
   * Expected: every option reached by an arrow paints a focus ring and a
   * selected dot that contrasts with an empty option.
   */
  test(
    "[RB-V09] Forced colors keep focus and the selected dot painted after each arrow key",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openRadio }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openRadio("default");
      await expectForcedColorArrowFocusAndSelection(page);
    },
  );
});

describe("tile variant", () => {
  /**
   * Scenario: forced colors, select each enabled tile by clicking its label.
   * Expected: every circle and selected center stays painted.
   */
  test(
    "[RB-V05] Forced colors keep each selected radio, its dot and focus painted",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openRadio }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openRadio("tile");
      await expectForcedColorsApplied(page);
      await expectForcedColorPaintForEachSelection(page);
    },
  );

  /**
   * Scenario: forced colors, Tab into the tile group and press each arrow key.
   * Expected: every option reached by an arrow paints a focus ring and a
   * selected dot that contrasts with an empty option.
   */
  test(
    "[RB-V09] Forced colors keep focus and the selected dot painted after each arrow key",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openRadio }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openRadio("tile");
      await expectForcedColorArrowFocusAndSelection(page);
    },
  );
});

describe("aria-disabled variant", () => {
  /**
   * Scenario: forced colors, Tab into an aria-disabled group, then each arrow
   * key from a seeded middle selection.
   * Expected: whichever radio has focus paints a ring, and the selected dot
   * stays distinct as a project check with no 3:1 claim for a disabled control.
   */
  test(
    "[RB-V09] Forced colors keep focus painted after Tab and each arrow key",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openRadio }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openRadio("aria-disabled");
      await expectForcedColorFocusAfterTabAndEachArrow(page);
    },
  );

  /**
   * Scenario: forced colors, the aria-disabled group with its first option
   * preselected.
   * Expected: the selected circle keeps a center dot that an empty circle
   * lacks.
   */
  test(
    "[RB-V09] Forced colors keep the selected dot distinct",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openRadio }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openRadio("aria-disabled");
      await expectForcedColorsApplied(page);
      expect(await inputAt(page, 0).isChecked()).toBe(true);
      const { selected, empty } = await selectedAndEmpty(page);
      expectSelectedDotShape(selected, empty);
    },
  );
});

describe("aria-disabled tile variant", () => {
  /**
   * Scenario: forced colors, Tab into the aria-disabled tile group, then each
   * arrow key from a seeded middle selection.
   * Expected: whichever radio has focus paints a ring.
   */
  test(
    "[RB-V09] Forced colors keep focus painted after Tab and each arrow key",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openRadio }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openRadio("aria-disabled-tile");
      await expectForcedColorFocusAfterTabAndEachArrow(page);
    },
  );

  /**
   * Scenario: forced colors, the aria-disabled tile group with its first option
   * preselected.
   * Expected: the selected circle keeps a center dot that an empty circle
   * lacks.
   */
  test(
    "[RB-V09] Forced colors keep the selected dot distinct",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openRadio }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openRadio("aria-disabled-tile");
      await expectForcedColorsApplied(page);
      expect(await inputAt(page, 0).isChecked()).toBe(true);
      const { selected, empty } = await selectedAndEmpty(page);
      expectSelectedDotShape(selected, empty);
    },
  );
});
