import { describe } from "vitest";
import { test, expect } from "#components/usa-memorable-date/browser.mjs";
import {
  composite,
  expectDisabledLightnessDifference,
  expectTabPaintsFieldRing,
  expectTextContrast,
  paintedBorder,
  rgb,
  solidColors,
} from "#support/color.mjs";
import { expectForcedColorsApplied } from "#support/forced-colors.mjs";
import { expectFocus } from "#support/focus.mjs";
import { expectClearOfStickyHeader, stickyViewport } from "#support/layout.mjs";
import {
  before,
  fields,
  fillDate,
  groupHintId,
  month,
  textFields,
} from "#components/usa-memorable-date/date.mjs";
import {
  expectAllBoundaryAndRingContrast,
  expectMonthShownWhileFocused,
  previousStop,
} from "#components/usa-memorable-date/paint.mjs";

/** Tab from the stop before `field` paints a complete ring around it. */
const expectFocusRing = (page, field) =>
  expectTabPaintsFieldRing(page, field, { previous: previousStop(field) });

const expectAllFocusRings = async (page) => {
  for (const field of fields) await expectFocusRing(page, field);
};

/**
 * The field's own fill composited over the page. solidColors rejects the
 * month select, which paints its arrow as a background image, so the fill is
 * read from the computed background color over the form group instead.
 */
async function fillColor(locator) {
  const { background } = await solidColors(locator.locator(".."));
  return composite(
    rgb(
      await locator.evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      ),
    ),
    background,
  );
}

/** The selected month's text and the select's fill, for expectTextContrast. */
const monthTextColors = async (page) => {
  const select = page.locator(`#${month.id}`);
  const fill = await fillColor(select);
  return {
    foreground: composite(
      rgb(await select.evaluate((element) => getComputedStyle(element).color)),
      fill,
    ),
    background: fill,
  };
};

/**
 * With a date filled in, the legend, the visible group hint, each label and
 * each field's value contrast at least 4.5:1 with their backgrounds.
 */
async function expectAllTextContrast(page) {
  await fillDate(page);
  for (const locator of [
    page.locator(".usa-legend"),
    page.locator(`#${groupHintId}`),
    ...fields.map((field) => page.locator(`label[for="${field.id}"]`)),
    ...textFields.map((field) => page.locator(`#${field.id}`)),
  ])
    await expectTextContrast(locator, { state: "filled in" });
  await expectTextContrast(page.locator(`#${month.id}`), {
    state: "filled in",
    colors: await monthTextColors(page),
  });
}

/**
 * A disabled field must differ from an enabled one by at least 3:1 in
 * lightness in its fill or its border, measured with relative luminance, which
 * ignores hue. USWDS changes only the fill to gray and the cursor.
 */
async function expectDisabledFieldsDifferInLightness(page, openMemorableDate) {
  const surfaces = async () => {
    const all = {};
    for (const field of fields) {
      const element = page.locator(`#${field.id}`);
      all[field.id] = {
        fill: await fillColor(element),
        border: (await paintedBorder(page, element)).color,
      };
    }
    return all;
  };
  await openMemorableDate();
  const enabled = await surfaces();
  await openMemorableDate("disabled");
  const disabled = await surfaces();
  for (const field of fields) {
    expect(await page.locator(`#${field.id}`).isDisabled()).toBe(true);
    expectDisabledLightnessDifference(enabled[field.id], disabled[field.id], {
      description: `Disabled and enabled ${field.label.toLowerCase()} fields`,
    });
  }
}

/**
 * In the consumer sticky header example, Tab brings the month into view below
 * the header, and the header covers none of it.
 */
async function expectFocusedFieldClearOfStickyHeader(page) {
  await page.locator(`#${before}`).focus();
  await page.keyboard.press("Tab");
  await expectFocus(page, month.id);
  await expectClearOfStickyHeader(page.locator(`#${month.id}`));
}

describe("default variant", () => {
  test("[MM-V01] Keyboard focus paints a ring around each field", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate();
    await expectAllFocusRings(page);
  });

  test("[MM-V03] The legend, hint, labels and entered values have at least 4.5:1 contrast", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate();
    await expectAllTextContrast(page);
  });

  test("[MM-V04] Each field border and focus ring has at least 3:1 contrast", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate();
    await expectAllBoundaryAndRingContrast(page);
  });

  /**
   * Scenario: emulate forced colors, then read the day and year fields'
   * painted borders and Tab to each.
   * Expected: every border and focus ring contrasts at least 3:1 with the
   * page.
   */
  test(
    "[MM-V06] Forced colors paint the day and year borders and focus rings with at least 3:1 contrast",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openMemorableDate }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openMemorableDate();
      await expectForcedColorsApplied(page);
      await expectAllBoundaryAndRingContrast(page, textFields);
    },
  );

  /**
   * Scenario: emulate forced colors, read the month's painted border, Tab to
   * it and type "dec".
   * Expected: the border and the focus ring contrast at least 3:1 with the
   * page, and the focused select paints "December" with at least 4.5:1
   * contrast against its fill.
   */
  test(
    "[MM-V08] Forced colors keep the month border, focus ring and focused value visible",
    { tags: ["WEBKIT-FORCED-COLORS", "SL-FOCUS-HIDDEN-FORCED-COLORS"] },
    async ({ page, openMemorableDate }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openMemorableDate();
      await expectForcedColorsApplied(page);
      await expectMonthShownWhileFocused(page);
    },
  );
});

describe("disabled variant", () => {
  /**
   * Scenario: read each field's fill and painted border color in the default
   * story, then in the disabled story.
   * Expected: each disabled fill or border differs from the enabled one by at
   * least 3:1 in lightness, so the unavailable state does not rest on hue.
   */
  test(
    "[MM-V05] Disabled fields differ from enabled ones by at least 3:1 in lightness",
    { tags: ["MM-DISABLED-COLOR-ONLY"] },
    async ({ page, openMemorableDate }) => {
      await expectDisabledFieldsDifferInLightness(page, openMemorableDate);
    },
  );
});

describe("aria-disabled variant", () => {
  test("[MM-V02] Keyboard focus paints a ring around each aria-disabled field", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate("aria-disabled");
    await expectAllFocusRings(page);
  });
});

describe("consumer sticky header example", () => {
  test("[MM-V07] The focused month stays visible below the sticky header", async ({
    page,
    openMemorableDate,
  }) => {
    await page.setViewportSize(stickyViewport);
    await openMemorableDate("default", { layout: "sticky" });
    await expectFocusedFieldClearOfStickyHeader(page);
  });
});
