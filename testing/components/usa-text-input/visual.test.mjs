import { describe } from "vitest";
import { test } from "#components/usa-text-input/browser.mjs";
import {
  expectDisabledLightnessDifference,
  expectTabPaintsFieldRing,
  expectTextContrast,
  paintedBorder,
  solidColors,
} from "#support/color.mjs";
import { expectForcedColorsApplied } from "#support/forced-colors.mjs";
import { expectFocus } from "#support/focus.mjs";
import { expectClearOfStickyHeader, stickyViewport } from "#support/layout.mjs";
import {
  expectBordersAndRings,
  expectErrorNotColorAlone,
  expectSuccessNotColorAlone,
} from "#components/usa-text-input/paint.mjs";
import {
  errorInput,
  errorTextarea,
  fillFields,
  input,
  textarea,
} from "#components/usa-text-input/fields.mjs";

/** Tab from the stop before each of `fields` paints a ring around it. */
async function expectFocusRings(page, fields) {
  for (const field of fields)
    await expectTabPaintsFieldRing(page, field, { previous: field.previous });
}

/** The label, typed text and any error message of each of `fields`. */
async function expectAllTextContrast(page, fields, state) {
  for (const field of fields)
    for (const part of [
      page.locator(`label[for="${field.id}"]`),
      page.locator(`#${field.id}`),
      ...(field.errorId ? [page.locator(`#${field.errorId}`)] : []),
    ])
      await expectTextContrast(part, { state });
}

/**
 * A disabled field must differ from an enabled one by at least 3:1 in
 * lightness in its fill or its border, measured with relative luminance, which
 * ignores hue. USWDS changes only the fill (to gray), the text color and the
 * cursor; the border stays base-dark.
 */
async function expectUnavailableFieldsDifferInLightness(
  page,
  openTextInput,
  variant,
) {
  const surfaces = async (field) => {
    const element = page.locator(`#${field.id}`);
    return {
      fill: (await solidColors(element)).fill,
      border: (await paintedBorder(page, element)).color,
    };
  };
  await openTextInput("default");
  const enabled = [await surfaces(input), await surfaces(textarea)];
  await openTextInput(variant);
  for (const [index, field] of [input, textarea].entries())
    expectDisabledLightnessDifference(enabled[index], await surfaces(field), {
      description: `Unavailable and available ${field.id} fields`,
    });
}

/**
 * In the consumer sticky header example, Tab brings each field into view below
 * the header. The textarea may extend past the bottom of the viewport, but its
 * top edge is on screen and the header covers none of it.
 */
async function expectFocusedFieldsClearOfStickyHeader(page) {
  await page.locator("#before-text-input").focus();
  for (const field of [input, textarea]) {
    await page.keyboard.press("Tab");
    await expectFocus(page, field.id);
    await expectClearOfStickyHeader(page.locator(`#${field.id}`), {
      hit: "top",
      tall: true,
    });
  }
}

describe("default variant", () => {
  test("[TI-V01] Keyboard focus paints a ring around the input and the textarea", async ({
    page,
    openTextInput,
  }) => {
    await openTextInput("default");
    await expectFocusRings(page, [input, textarea]);
  });

  test("[TI-V03] The labels and typed text have at least 4.5:1 contrast", async ({
    page,
    openTextInput,
  }) => {
    await openTextInput("default");
    await fillFields(page);
    await expectAllTextContrast(page, [input, textarea], "typed");
  });

  test("[TI-V04] Both field borders and focus rings have at least 3:1 contrast", async ({
    page,
    openTextInput,
  }) => {
    await openTextInput("default");
    await expectBordersAndRings(page, [input, textarea]);
  });

  /**
   * Scenario: emulate forced colors, then read both fields' painted borders
   * and Tab to each.
   * Expected: both borders and both focus rings contrast at least 3:1 with
   * the page.
   */
  test(
    "[TI-V08] Forced colors paint both field borders and focus rings with at least 3:1 contrast",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openTextInput }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openTextInput("default");
      await expectForcedColorsApplied(page);
      await expectBordersAndRings(page, [input, textarea]);
    },
  );
});

describe("error variant", () => {
  test("[TI-V01] Keyboard focus paints a ring around both fields with errors", async ({
    page,
    openTextInput,
  }) => {
    await openTextInput("error");
    await expectFocusRings(page, [errorInput, errorTextarea]);
  });

  test("[TI-V03] The labels, error messages and typed text have at least 4.5:1 contrast", async ({
    page,
    openTextInput,
  }) => {
    await openTextInput("error");
    await fillFields(page);
    await expectAllTextContrast(page, [errorInput, errorTextarea], "error");
  });

  test("[TI-V04] Both error borders and focus rings have at least 3:1 contrast", async ({
    page,
    openTextInput,
  }) => {
    await openTextInput("error");
    await expectBordersAndRings(page, [errorInput, errorTextarea]);
  });

  test("[TI-V06] The error state adds a message, a bold label and a thicker border, not only color", async ({
    page,
    openTextInput,
  }) => {
    await expectErrorNotColorAlone(page, openTextInput);
  });

  /**
   * Scenario: emulate forced colors, where every text and border paints in
   * the same system color, then compare each field with the default story.
   * Expected: the error message, the bold label and the 4px border stay, so
   * the error does not rest on color.
   */
  test(
    "[TI-V09] Forced colors keep the error message, bold label and thicker border",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openTextInput }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openTextInput("error");
      await expectForcedColorsApplied(page);
      await expectErrorNotColorAlone(page, openTextInput);
    },
  );
});

describe("success configuration", () => {
  test("[TI-V01] Keyboard focus paints a ring around both fields marked successful", async ({
    page,
    openTextInput,
  }) => {
    await openTextInput("success");
    await expectFocusRings(page, [input, textarea]);
  });

  test("[TI-V03] The labels and typed text have at least 4.5:1 contrast", async ({
    page,
    openTextInput,
  }) => {
    await openTextInput("success");
    await fillFields(page);
    await expectAllTextContrast(page, [input, textarea], "success");
  });

  test("[TI-V04] Both success borders and focus rings have at least 3:1 contrast", async ({
    page,
    openTextInput,
  }) => {
    await openTextInput("success");
    await expectBordersAndRings(page, [input, textarea]);
  });

  test("[TI-V07] The success state thickens both field borders, not only their color", async ({
    page,
    openTextInput,
  }) => {
    await expectSuccessNotColorAlone(page, openTextInput);
  });

  /**
   * Scenario: emulate forced colors, where both borders paint in the same
   * system color, then compare each field with the default story.
   * Expected: the 4px success border stays.
   */
  test(
    "[TI-V09] Forced colors keep the thicker success borders",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openTextInput }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openTextInput("success");
      await expectForcedColorsApplied(page);
      await expectSuccessNotColorAlone(page, openTextInput);
    },
  );
});

describe("disabled variant", () => {
  /**
   * Scenario: read both fields' fill and painted border color in the default
   * story, then in the disabled story.
   * Expected: each disabled fill or border differs from the enabled one by at
   * least 3:1 in lightness, so the unavailable state does not rest on a
   * slight shade.
   */
  test(
    "[TI-V05] Disabled fields differ from enabled ones by at least 3:1 in lightness",
    { tags: ["TI-DISABLED-COLOR-ONLY"] },
    async ({ page, openTextInput }) => {
      await expectUnavailableFieldsDifferInLightness(
        page,
        openTextInput,
        "disabled",
      );
    },
  );
});

describe("aria-disabled variant", () => {
  test("[TI-V02] Keyboard focus paints a ring around both aria-disabled fields", async ({
    page,
    openTextInput,
  }) => {
    await openTextInput("aria-disabled");
    await expectFocusRings(page, [input, textarea]);
  });

  /**
   * Scenario: read both fields' fill and painted border color in the default
   * story, then in the aria-disabled story.
   * Expected: each aria-disabled fill or border differs from the enabled one
   * by at least 3:1 in lightness.
   */
  test(
    "[TI-V05] Fields marked aria-disabled differ from enabled ones by at least 3:1 in lightness",
    { tags: ["TI-DISABLED-COLOR-ONLY"] },
    async ({ page, openTextInput }) => {
      await expectUnavailableFieldsDifferInLightness(
        page,
        openTextInput,
        "aria-disabled",
      );
    },
  );
});

describe("consumer sticky header example", () => {
  test("[TI-V10] Focused fields stay visible below the sticky header", async ({
    page,
    openTextInput,
  }) => {
    await page.setViewportSize(stickyViewport);
    await openTextInput("default", { layout: "sticky" });
    await expectFocusedFieldsClearOfStickyHeader(page);
  });
});
