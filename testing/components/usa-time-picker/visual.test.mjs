import { describe } from "vitest";
import { test, expect } from "#components/usa-time-picker/browser.mjs";
import {
  contrast,
  expectBorderContrast,
  expectFocusRingPainted,
  expectInputTextContrast,
  expectTextContrast,
  lightnessDifferenceMinimum,
  solidColors,
} from "#support/color.mjs";
import { expectForcedColorsApplied } from "#support/forced-colors.mjs";
import { showError } from "#support/forms.mjs";
import { expectFocusNotObscured } from "#support/layout.mjs";
import {
  clear,
  enterOptions,
  focusClear,
  input,
  list,
  scrollOptions,
  selectFirst,
  toggle,
} from "#components/usa-combo-box/assertions.mjs";
import { expectIconPaint } from "#components/usa-combo-box/paint.mjs";
import { focusTimePicker } from "#components/usa-time-picker/assertions.mjs";

const before = "#before-time-picker";
const label = (page) => page.locator("#time-picker-example label").first();
const hint = (page) => page.locator("#appointment-time-hint");
const options = (page) => list(page).locator(".usa-combo-box__list-option");

async function forceColors(page) {
  await page.emulateMedia({ forcedColors: "active" });
  await expectForcedColorsApplied(page);
}

const chooseFirstTime = (page) => selectFirst(page, { before });

/** Chooses the first time, then moves focus away so the clear X is idle. */
async function showIdleClear(page) {
  await chooseFirstTime(page);
  await page.locator(before).focus();
}

/**
 * Label, hint, entered value, every visible time, hovered and focused times
 * and the committed value have at least 4.5:1 contrast.
 */
async function expectInteractionContrast(page) {
  await expectTextContrast(label(page));
  await expectTextContrast(hint(page));
  await focusTimePicker(page);
  await expectInputTextContrast(input(page));
  await enterOptions(page);
  for (const item of await options(page).all())
    if (await item.isVisible()) await expectTextContrast(item);
  await options(page).nth(1).hover();
  await expectTextContrast(options(page).nth(1));
  await expectTextContrast(
    list(page).locator(".usa-combo-box__list-option--focused"),
  );
  await page.keyboard.press("Enter");
  await expectInputTextContrast(input(page));
}

async function expectAriaDisabledFocus(page, value) {
  expect(await input(page).getAttribute("aria-disabled")).toBe("true");
  expect(await input(page).inputValue()).toBe(value);
  await focusTimePicker(page);
  await expectFocusRingPainted(page, input(page));
}

describe("default variant", () => {
  test("[TP-V01] The input, first time, scrolled time and clear button show keyboard focus", async ({
    page,
    openTimePicker,
  }) => {
    await openTimePicker("default");
    await focusTimePicker(page);
    await expectFocusRingPainted(page, input(page));
    await expectFocusRingPainted(page, await enterOptions(page));
    await expectFocusRingPainted(page, await scrollOptions(page));
    await page.keyboard.press("Enter");
    await focusClear(page);
    await expectFocusRingPainted(page, clear(page));
  });

  test("[TP-V02] Text has at least 4.5:1 contrast in every state", async ({
    page,
    openTimePicker,
  }) => {
    await openTimePicker("default");
    await expectInteractionContrast(page);
  });

  test("[TP-V03] The input boundary, toggle chevron and clear X have at least 3:1 contrast", async ({
    page,
    openTimePicker,
  }) => {
    await openTimePicker("default");
    await expectBorderContrast(input(page));
    await expectIconPaint(page, toggle(page));
    await showIdleClear(page);
    await expectIconPaint(page, clear(page));
  });

  /**
   * Scenario: emulate forced colors, open the default time picker, Tab into
   * the input, open the list with ArrowDown, choose with Enter, then Tab to
   * the clear button.
   * Expected: the chevron and clear X stay painted, and the input, focused
   * time and clear button each show a painted focus ring.
   */
  test(
    "[TP-V05] Forced colors keep icons and keyboard focus painted",
    { tags: ["CX-CLEAR-FOCUS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openTimePicker }) => {
      await forceColors(page);
      await openTimePicker("default");
      await expectIconPaint(page, toggle(page));
      await focusTimePicker(page);
      await expectFocusRingPainted(page, input(page));
      await expectFocusRingPainted(page, await enterOptions(page));
      await page.keyboard.press("Enter");
      await expectIconPaint(page, clear(page));
      await focusClear(page);
      await expectFocusRingPainted(page, clear(page));
    },
  );

  /**
   * Scenario: emulate forced colors, open the default time picker, check the
   * chevron, choose the first time, then move focus away and check the
   * clear X.
   * Expected: both icon masks still paint a visible chevron and X.
   */
  test(
    "[TP-V05-icons] Forced colors keep both icon masks painted",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openTimePicker }) => {
      await forceColors(page);
      await openTimePicker("default");
      await expectIconPaint(page, toggle(page));
      await showIdleClear(page);
      await expectIconPaint(page, clear(page));
    },
  );
});

describe("default value variant", () => {
  test("[TP-V02] Text has at least 4.5:1 contrast in every state", async ({
    page,
    openTimePicker,
  }) => {
    await openTimePicker("default-value");
    await expectInputTextContrast(input(page));
    await expectInteractionContrast(page);
  });

  test("[TP-V04] The selected time differs from ordinary times in lightness", async ({
    page,
    openTimePicker,
  }) => {
    await openTimePicker("default-value");
    expect(await input(page).inputValue()).toBe("1:00pm");
    await focusTimePicker(page);
    const active = await enterOptions(page);
    const selected = list(page).locator(
      ".usa-combo-box__list-option--selected",
    );
    expect(await selected.innerText()).toBe("1:00pm");
    const selectedColors = await solidColors(selected);
    const ordinaryColors = await solidColors(options(page).first());
    expect(
      contrast(selectedColors.background, ordinaryColors.background),
      "Selected time background lightness difference",
    ).toBeGreaterThanOrEqual(lightnessDifferenceMinimum);
    await expectTextContrast(selected);
    await expectFocusRingPainted(page, active);
  });
});

describe("consumer validation example", () => {
  test("[TP-V03] The invalid input boundary has at least 3:1 and the error text 4.5:1 contrast", async ({
    page,
    openTimePicker,
  }) => {
    await openTimePicker("validation");
    await showError(page, "appointment-time");
    expect(await input(page).getAttribute("aria-invalid")).toBe("true");
    await page.locator(before).focus();
    await expectBorderContrast(input(page));
    await expectTextContrast(page.locator("#appointment-time-error"));
  });
});

describe("aria-disabled variant", () => {
  test("[TP-V01-disabled] The focusable input shows keyboard focus", async ({
    page,
    openTimePicker,
  }) => {
    await openTimePicker("aria-disabled");
    await expectAriaDisabledFocus(page, "");
  });

  /**
   * Scenario: emulate forced colors, open the aria-disabled time picker and
   * Tab into its empty input.
   * Expected: the input stays aria-disabled and empty, and shows a painted
   * focus ring.
   */
  test(
    "[TP-V01-disabled] Forced colors keep keyboard focus visible on the focusable input",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openTimePicker }) => {
      await forceColors(page);
      await openTimePicker("aria-disabled");
      await expectAriaDisabledFocus(page, "");
    },
  );
});

describe("sticky header layout", () => {
  test("[TP-V06] The focused input, scrolled time and clear button stay visible below the sticky header", async ({
    page,
    openTimePicker,
  }) => {
    await openTimePicker("default", { layout: "sticky" });
    await focusTimePicker(page);
    await expectFocusNotObscured(page, input(page));
    await enterOptions(page);
    await expectFocusNotObscured(page, await scrollOptions(page));
    await page.keyboard.press("Enter");
    await focusClear(page);
    await expectFocusNotObscured(page, clear(page));
  });
});
