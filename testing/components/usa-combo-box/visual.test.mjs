import { describe } from "vitest";
import { test, expect } from "#components/usa-combo-box/browser.mjs";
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
import { expectFocusNotObscured } from "#support/layout.mjs";
import {
  clear,
  enterOptions,
  focusClear,
  focusInput,
  input,
  list,
  scrollOptions,
  selectFirst,
  toggle,
} from "#components/usa-combo-box/assertions.mjs";
import { expectIconPaint } from "#components/usa-combo-box/paint.mjs";

const label = (page) => page.locator("#combo-box-example label").first();
const options = (page) => list(page).locator(".usa-combo-box__list-option");

async function forceColors(page) {
  await page.emulateMedia({ forcedColors: "active" });
  await expectForcedColorsApplied(page);
}

/**
 * Label, entered value, every visible option, hovered and focused options, the
 * committed value and the no-results message have at least 4.5:1 contrast.
 */
async function expectInteractionContrast(page) {
  await expectTextContrast(label(page));
  await focusInput(page);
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
  await input(page).fill("zzzzzz-no-fruit");
  await expectTextContrast(
    page.locator(".usa-combo-box__list-option--no-results").first(),
  );
}

async function expectAriaDisabledFocus(page, value) {
  expect(await input(page).getAttribute("aria-disabled")).toBe("true");
  expect(await input(page).inputValue()).toBe(value);
  await focusInput(page);
  await expectFocusRingPainted(page, input(page));
}

describe("default variant", () => {
  test("[CX-V01] The input, first option, scrolled option and clear button show keyboard focus", async ({
    page,
    openComboBox,
  }) => {
    await openComboBox();
    await focusInput(page);
    await expectFocusRingPainted(page, input(page));
    await expectFocusRingPainted(page, await enterOptions(page));
    await expectFocusRingPainted(page, await scrollOptions(page));
    await page.keyboard.press("Enter");
    await focusClear(page);
    await expectFocusRingPainted(page, clear(page));
  });

  test("[CX-V02] Text has at least 4.5:1 contrast in every state", async ({
    page,
    openComboBox,
  }) => {
    await openComboBox();
    await expectInteractionContrast(page);
  });

  test("[CX-V03] The input boundary, toggle chevron and clear X have at least 3:1 contrast", async ({
    page,
    openComboBox,
  }) => {
    await openComboBox();
    await expectBorderContrast(input(page));
    await expectIconPaint(page, toggle(page));
    await selectFirst(page);
    await page.locator("#before-combo-box").focus();
    await expectIconPaint(page, clear(page));
  });

  /**
   * Scenario: emulate forced colors, open the default combo box, Tab into the
   * input, open the list with ArrowDown, choose with Enter, then Tab to the
   * clear button.
   * Expected: the chevron and clear X stay painted, and the input, focused
   * option and clear button each show a painted focus ring.
   */
  test(
    "[CX-V05] Forced colors keep icons and keyboard focus painted",
    { tags: ["CX-CLEAR-FOCUS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openComboBox }) => {
      await forceColors(page);
      await openComboBox();
      await expectIconPaint(page, toggle(page));
      await focusInput(page);
      await expectFocusRingPainted(page, input(page));
      await expectFocusRingPainted(page, await enterOptions(page));
      await page.keyboard.press("Enter");
      await expectIconPaint(page, clear(page));
      await focusClear(page);
      await expectFocusRingPainted(page, clear(page));
    },
  );

  /**
   * Scenario: emulate forced colors, open the default combo box, check the
   * chevron, choose the first option, then move focus away and check the
   * clear X.
   * Expected: both icon masks still paint a visible chevron and X.
   */
  test(
    "[CX-V05-icons] Forced colors keep both icon masks painted",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openComboBox }) => {
      await forceColors(page);
      await openComboBox();
      await expectIconPaint(page, toggle(page));
      await selectFirst(page);
      await page.locator("#before-combo-box").focus();
      await expectIconPaint(page, clear(page));
    },
  );
});

describe("placeholder configuration", () => {
  /**
   * Scenario: open the placeholder configuration, then focus the input, open
   * the list, hover and focus options, choose one and type a query with no
   * results.
   * Expected: the visible placeholder, after its color and opacity, has at
   * least 4.5:1 contrast against the input, as do the label, entered value,
   * options, committed value and no-results message.
   */
  test(
    "[CX-V02] Placeholder and text have at least 4.5:1 contrast in every state",
    { tags: ["CX-PLACEHOLDER-CONTRAST"] },
    async ({ page, openComboBox }) => {
      await openComboBox("placeholder");
      await expectInputTextContrast(input(page), true);
      await expectInteractionContrast(page);
    },
  );
});

describe("preset configuration", () => {
  test("[CX-V02] Text has at least 4.5:1 contrast in every state", async ({
    page,
    openComboBox,
  }) => {
    await openComboBox("preset");
    await expectInputTextContrast(input(page));
    await expectInteractionContrast(page);
  });

  test("[CX-V04] The selected option differs from ordinary options in lightness", async ({
    page,
    openComboBox,
  }) => {
    await openComboBox("preset");
    expect(await input(page).inputValue()).toBe("Blackberry");
    await focusInput(page);
    const active = await enterOptions(page);
    const selected = list(page).locator(
      ".usa-combo-box__list-option--selected",
    );
    expect(await selected.innerText()).toContain("Blackberry");
    const selectedColors = await solidColors(selected);
    const ordinaryColors = await solidColors(options(page).first());
    expect(
      contrast(selectedColors.background, ordinaryColors.background),
      "Selected option background lightness difference",
    ).toBeGreaterThanOrEqual(lightnessDifferenceMinimum);
    await expectTextContrast(selected);
    await expectFocusRingPainted(page, active);
  });
});

describe("consumer validation example", () => {
  test("[CX-V03] The invalid input boundary has at least 3:1 and the error text 4.5:1 contrast", async ({
    page,
    openComboBox,
  }) => {
    await openComboBox("validation");
    await page.locator('#combo-form button[type="submit"]').click();
    expect(await page.locator("#combo-error").isVisible()).toBe(true);
    expect(await input(page).getAttribute("aria-invalid")).toBe("true");
    await page.locator("#before-combo-box").focus();
    await expectBorderContrast(input(page));
    await expectTextContrast(page.locator("#combo-error"));
  });
});

describe("aria-disabled variant", () => {
  test("[CX-V01-disabled] The focusable input shows keyboard focus", async ({
    page,
    openComboBox,
  }) => {
    await openComboBox("aria-disabled");
    await expectAriaDisabledFocus(page, "");
  });

  /**
   * Scenario: emulate forced colors, open the aria-disabled combo box and
   * Tab into its empty input.
   * Expected: the input stays aria-disabled and empty, and shows a painted
   * focus ring.
   */
  test(
    "[CX-V01-disabled] Forced colors keep keyboard focus visible on the focusable input",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openComboBox }) => {
      await forceColors(page);
      await openComboBox("aria-disabled");
      await expectAriaDisabledFocus(page, "");
    },
  );
});

describe("aria-disabled preset configuration", () => {
  test("[CX-V01-disabled] The focusable input shows keyboard focus", async ({
    page,
    openComboBox,
  }) => {
    await openComboBox("aria-disabled-preset");
    await expectAriaDisabledFocus(page, "Blackberry");
  });

  /**
   * Scenario: emulate forced colors, open the aria-disabled combo box preset
   * to Blackberry and Tab into its input.
   * Expected: the input stays aria-disabled with its Blackberry value, and
   * shows a painted focus ring.
   */
  test(
    "[CX-V01-disabled] Forced colors keep keyboard focus visible on the focusable input",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openComboBox }) => {
      await forceColors(page);
      await openComboBox("aria-disabled-preset");
      await expectAriaDisabledFocus(page, "Blackberry");
    },
  );
});

describe("sticky header layout", () => {
  test("[CX-V06] The focused input, scrolled option and clear button stay visible below the sticky header", async ({
    page,
    openComboBox,
  }) => {
    await openComboBox("default", { layout: "sticky" });
    await focusInput(page);
    await expectFocusNotObscured(page, input(page));
    await enterOptions(page);
    await expectFocusNotObscured(page, await scrollOptions(page));
    await page.keyboard.press("Enter");
    await focusClear(page);
    await expectFocusNotObscured(page, clear(page));
  });
});
