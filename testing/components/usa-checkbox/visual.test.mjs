import { describe } from "vitest";
import { test, expect } from "#components/usa-checkbox/browser.mjs";
import {
  contrast,
  expectDisabledLightnessDifference,
  expectEachTextContrast,
  expectTextContrast,
  nonTextContrastMinimum,
  solidColors,
} from "#support/color.mjs";
import { showError } from "#support/forms.mjs";
import { capture } from "#support/pixels.mjs";
import {
  expectPaintedSymbol,
  expectShadowBoundaryContrast,
  expectTabPaintsFocusRing,
  indicatorCrop,
  paintedShadowBoundary,
  setChecked,
} from "#components/usa-checkbox/paint.mjs";

const firstInput = (page) => page.getByRole("checkbox").first();

const inputAt = (page, index) =>
  page.locator(".usa-checkbox__input").nth(index);

const labelAt = (page, index) =>
  page.locator(".usa-checkbox__label").nth(index);

const firstLabel = (page) => page.locator(".usa-checkbox__label").first();

const enabledInputs = (page) =>
  page.locator('input[type="checkbox"]:not(:disabled)');

/** The label and each of its descriptions contrast 4.5:1 in `state`. */
async function expectLabelTextContrast(label, state) {
  for (const text of [
    label,
    ...(await label.locator(".usa-checkbox__label-description").all()),
  ])
    await expectTextContrast(text, { state });
}

/**
 * Legend contrast, then each enabled label and its descriptions unchecked and
 * checked.
 */
async function expectTextContrastWhenUncheckedAndChecked(page) {
  await expectTextContrast(page.locator("legend"), { state: "group legend" });
  const inputs = enabledInputs(page);
  expect(await inputs.count()).toBe(3);
  for (const input of await inputs.all()) {
    const id = await input.getAttribute("id");
    const label = page.locator(`label[for="${id}"]`);
    await setChecked(input, label, false);
    expect(await input.isChecked()).toBe(false);
    await expectLabelTextContrast(label, "unchecked");
    await setChecked(input, label, true);
    expect(await input.isChecked()).toBe(true);
    await expectLabelTextContrast(label, "checked");
  }
}

async function expectSymbolContrast(page, label, colors) {
  expect(contrast(colors.fill, colors.background)).toBeGreaterThanOrEqual(
    nonTextContrastMinimum,
  );
  expectPaintedSymbol(
    await capture(page, await indicatorCrop(label)),
    colors.fill,
  );
}

async function expectUncheckedAndCheckedContrast(page) {
  const input = firstInput(page);
  const label = firstLabel(page);
  await setChecked(input, label, false);
  const unchecked = await solidColors(label, "::before");
  await expectShadowBoundaryContrast(page, label, unchecked.background);
  await setChecked(input, label, true);
  const checked = await solidColors(label, "::before");
  await expectShadowBoundaryContrast(page, label, checked.background);
  await expectSymbolContrast(page, label, checked);
}

/**
 * The indeterminate fixtures list the checked option first and the mixed
 * option second.
 */
async function expectSymbolPaintedAt(page, index) {
  const label = page.locator(".usa-checkbox__label").nth(index);
  const clip = await indicatorCrop(label);
  const colors = await solidColors(label, "::before");
  expectPaintedSymbol(await capture(page, clip), colors.fill);
}

/**
 * Each enabled color differs in lightness from its disabled counterpart:
 * the unchecked boundary, the unchecked label and the checked label. Relative
 * luminance ignores hue, and the shape does not change; whether lightness
 * alone suffices is a policy decision, not asserted here. The shipped fourth
 * option is always disabled; `disabledVariant` disables the checked first
 * option too.
 */
async function expectDisabledCheckboxDiffersInLightness(
  page,
  openCheckbox,
  variant,
  disabledVariant,
) {
  await openCheckbox(variant);
  expect(await inputAt(page, 2).isDisabled()).toBe(false);
  expect(await inputAt(page, 3).isDisabled()).toBe(true);
  expect(await inputAt(page, 2).isChecked()).toBe(false);
  expect(await inputAt(page, 3).isChecked()).toBe(false);
  // Each surface is compared on its own: all three must differ.
  expectDisabledLightnessDifference(
    { boundary: await paintedShadowBoundary(page, labelAt(page, 2)) },
    { boundary: await paintedShadowBoundary(page, labelAt(page, 3)) },
    { description: "Unchecked enabled and disabled boundaries" },
  );
  expectDisabledLightnessDifference(
    { text: (await solidColors(labelAt(page, 2))).foreground },
    { text: (await solidColors(labelAt(page, 3))).foreground },
    { description: "Unchecked enabled and disabled labels" },
  );
  expect(await inputAt(page, 0).isChecked()).toBe(true);
  const enabledChecked = (await solidColors(labelAt(page, 0))).foreground;
  await openCheckbox(disabledVariant);
  expect(await inputAt(page, 0).isDisabled()).toBe(true);
  expect(await inputAt(page, 0).isChecked()).toBe(true);
  expectDisabledLightnessDifference(
    { text: enabledChecked },
    { text: (await solidColors(labelAt(page, 0))).foreground },
    { description: "Checked enabled and disabled labels" },
  );
}

describe("default variant", () => {
  test("[CB-V01] Keyboard focus paints a ring on the checked control", async ({
    page,
    openCheckbox,
  }) => {
    await openCheckbox("default");
    expect(await firstInput(page).isChecked()).toBe(true);
    await expectTabPaintsFocusRing(page);
  });

  test("[CB-V01] Keyboard focus paints a ring on the unchecked control", async ({
    page,
    openCheckbox,
  }) => {
    await openCheckbox("default");
    await firstLabel(page).click();
    expect(await firstInput(page).isChecked()).toBe(false);
    await expectTabPaintsFocusRing(page);
  });

  test("[CB-V02] The legend, enabled labels and descriptions have at least 4.5:1 contrast", async ({
    page,
    openCheckbox,
  }) => {
    await openCheckbox("default");
    await expectTextContrastWhenUncheckedAndChecked(page);
  });

  test("[CB-V03] The unchecked boundary and selected fill have at least 3:1 contrast with adjacent colors", async ({
    page,
    openCheckbox,
  }) => {
    await openCheckbox("default");
    await expectUncheckedAndCheckedContrast(page);
  });

  test("[CB-V09] Disabled options differ from enabled options by at least 3:1 in lightness", async ({
    page,
    openCheckbox,
  }) => {
    await expectDisabledCheckboxDiffersInLightness(
      page,
      openCheckbox,
      "default",
      "disabled",
    );
  });
});

describe("tile variant", () => {
  test("[CB-V01] Keyboard focus paints a ring on the checked control", async ({
    page,
    openCheckbox,
  }) => {
    await openCheckbox("tile");
    expect(await firstInput(page).isChecked()).toBe(true);
    await expectTabPaintsFocusRing(page);
  });

  test("[CB-V01] Keyboard focus paints a ring on the unchecked control", async ({
    page,
    openCheckbox,
  }) => {
    await openCheckbox("tile");
    await firstLabel(page).click();
    expect(await firstInput(page).isChecked()).toBe(false);
    await expectTabPaintsFocusRing(page);
  });

  test("[CB-V02] The legend, enabled labels and descriptions have at least 4.5:1 contrast", async ({
    page,
    openCheckbox,
  }) => {
    await openCheckbox("tile");
    await expectTextContrastWhenUncheckedAndChecked(page);
  });

  test("[CB-V03] The unchecked boundary and selected fill have at least 3:1 contrast with adjacent colors", async ({
    page,
    openCheckbox,
  }) => {
    await openCheckbox("tile");
    await expectUncheckedAndCheckedContrast(page);
  });

  test("[CB-V09] Disabled options differ from enabled options by at least 3:1 in lightness", async ({
    page,
    openCheckbox,
  }) => {
    await expectDisabledCheckboxDiffersInLightness(
      page,
      openCheckbox,
      "tile",
      "disabled-tile",
    );
  });
});

describe("aria-disabled variant", () => {
  test("[CB-V06] Keyboard focus paints a ring on an aria-disabled control", async ({
    page,
    openCheckbox,
  }) => {
    await openCheckbox("aria-disabled");
    expect(await firstInput(page).getAttribute("aria-disabled")).toBe("true");
    await expectTabPaintsFocusRing(page);
  });
});

describe("aria-disabled tile variant", () => {
  test("[CB-V06] Keyboard focus paints a ring on an aria-disabled control", async ({
    page,
    openCheckbox,
  }) => {
    await openCheckbox("aria-disabled-tile");
    expect(await firstInput(page).getAttribute("aria-disabled")).toBe("true");
    await expectTabPaintsFocusRing(page);
  });
});

describe("indeterminate variant", () => {
  test("[CB-V06] Keyboard focus paints a ring on the mixed control", async ({
    page,
    openCheckbox,
  }) => {
    await openCheckbox("indeterminate");
    expect(await inputAt(page, 1).getAttribute("data-indeterminate")).toBe("");
    await expectTabPaintsFocusRing(page, 1);
  });

  test("[CB-V05] The checked symbol has at least 3:1 contrast inside the control", async ({
    page,
    openCheckbox,
  }) => {
    await openCheckbox("indeterminate");
    await expectSymbolPaintedAt(page, 0);
  });

  test("[CB-V05] The mixed symbol has at least 3:1 contrast inside the control", async ({
    page,
    openCheckbox,
  }) => {
    await openCheckbox("indeterminate");
    await expectSymbolPaintedAt(page, 1);
  });
});

describe("indeterminate tile variant", () => {
  test("[CB-V06] Keyboard focus paints a ring on the mixed control", async ({
    page,
    openCheckbox,
  }) => {
    await openCheckbox("indeterminate-tile");
    expect(await inputAt(page, 1).getAttribute("data-indeterminate")).toBe("");
    await expectTabPaintsFocusRing(page, 1);
  });

  test("[CB-V05] The checked symbol has at least 3:1 contrast inside the control", async ({
    page,
    openCheckbox,
  }) => {
    await openCheckbox("indeterminate-tile");
    await expectSymbolPaintedAt(page, 0);
  });

  test("[CB-V05] The mixed symbol has at least 3:1 contrast inside the control", async ({
    page,
    openCheckbox,
  }) => {
    await openCheckbox("indeterminate-tile");
    await expectSymbolPaintedAt(page, 1);
  });
});

describe("consumer validation example", () => {
  test("[CB-V08] The hint has at least 4.5:1 contrast with its background", async ({
    page,
    openCheckbox,
  }) => {
    await openCheckbox("validation");
    await expectEachTextContrast(page.locator("#checkbox-hint"));
  });

  test("[CB-V08] The error message has at least 4.5:1 contrast with its background", async ({
    page,
    openCheckbox,
  }) => {
    await openCheckbox("validation");
    await showError(page, "checkbox");
    await expectEachTextContrast(page.locator("#checkbox-error"));
  });
});

describe("consumer validation example, inverse theme", () => {
  /**
   * Scenario: the consumer `.usa-hint` paragraph inside the inverse theme
   * sample.
   * Expected: its text contrasts at least 4.5:1 with the background.
   */
  test(
    "[CB-V08] The hint has at least 4.5:1 contrast with its background",
    { tags: ["CB-INVERSE-HINT-CONTRAST"] },
    async ({ page, openCheckbox }) => {
      await openCheckbox("validation", { theme: "inverse" });
      await expectEachTextContrast(page.locator("#checkbox-hint"));
    },
  );

  /**
   * Scenario: the USWDS error message inside the inverse theme sample, after
   * an empty submission.
   * Expected: its text contrasts at least 4.5:1 with the background.
   */
  test(
    "[CB-V08] The error message has at least 4.5:1 contrast with its background",
    { tags: ["CB-INVERSE-ERROR-CONTRAST"] },
    async ({ page, openCheckbox }) => {
      await openCheckbox("validation", { theme: "inverse" });
      await showError(page, "checkbox");
      await expectEachTextContrast(page.locator("#checkbox-error"));
    },
  );
});

describe("consumer repeated group example", () => {
  test("[CB-V08] The group hints have at least 4.5:1 contrast with their background", async ({
    page,
    openCheckbox,
  }) => {
    await openCheckbox("repeated");
    await expectEachTextContrast(page.locator(".usa-hint"));
  });
});

describe("consumer repeated group example, inverse theme", () => {
  /**
   * Scenario: both USWDS `.usa-hint` elements inside the inverse theme
   * sample.
   * Expected: their text contrasts at least 4.5:1 with the background.
   */
  test(
    "[CB-V08] The group hints have at least 4.5:1 contrast with their background",
    { tags: ["CB-INVERSE-HINT-CONTRAST"] },
    async ({ page, openCheckbox }) => {
      await openCheckbox("repeated", { theme: "inverse" });
      await expectEachTextContrast(page.locator(".usa-hint"));
    },
  );
});
