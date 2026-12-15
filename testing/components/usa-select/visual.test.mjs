import { describe } from "vitest";
import { test } from "#components/usa-select/browser.mjs";
import {
  expectBorderAndRingContrast,
  expectDisabledLightnessDifference,
  expectEachTextContrast,
  expectTabPaintsFieldRing,
  expectTextContrast,
} from "#support/color.mjs";
import { expectForcedColorsApplied } from "#support/forced-colors.mjs";
import { expectClearOfStickyHeader, stickyViewport } from "#support/layout.mjs";
import {
  expectArrowContrast,
  expectFocusedTextPainted,
  selectSurfaces,
  valueColors,
} from "#components/usa-select/paint.mjs";
import {
  multipleOptions,
  selectId,
  selectLocator,
  tabToSelect,
} from "#components/usa-select/select.mjs";

const previous = "before-select";
const select = { id: selectId };

/** Tab from the sentinel paints a complete ring around the select. */
const expectFocusRing = (page) =>
  expectTabPaintsFieldRing(page, select, { previous });

const expectBorderAndRing = (page) =>
  expectBorderAndRingContrast(page, select, { previous });

const labelLocator = (page) => page.locator(`label[for="${selectId}"]`);

/** The label and the chosen value of the single select. */
async function expectLabelAndValueContrast(page) {
  await expectTextContrast(labelLocator(page));
  await expectTextContrast(selectLocator(page), {
    colors: await valueColors(page),
  });
}

/** The label and every option of the list that allows several choices. */
async function expectLabelAndOptionContrast(page) {
  await expectTextContrast(labelLocator(page));
  await expectEachTextContrast(selectLocator(page).locator("option"), {
    minimumCount: multipleOptions.length,
  });
}

/**
 * A disabled select must differ from an enabled one by at least 3:1 in
 * lightness in its fill, text or border, measured with relative luminance,
 * which ignores hue.
 */
async function expectUnavailableSelectDiffersInLightness(
  page,
  openSelect,
  variant,
) {
  await openSelect();
  const enabled = await selectSurfaces(page);
  await openSelect(variant);
  const disabled = await selectSurfaces(page);
  expectDisabledLightnessDifference(enabled, disabled, {
    description: "Unavailable and available selects",
  });
}

/**
 * In the consumer sticky header example, Tab brings the select into view
 * below the header, and the header covers none of it.
 */
async function expectFocusedSelectClearOfStickyHeader(page) {
  await tabToSelect(page);
  await expectClearOfStickyHeader(selectLocator(page));
}

describe("default variant", () => {
  test("[SL-V01] Keyboard focus paints a ring around the select", async ({
    page,
    openSelect,
  }) => {
    await openSelect();
    await expectFocusRing(page);
  });

  test("[SL-V02] The select border and focus ring have at least 3:1 contrast", async ({
    page,
    openSelect,
  }) => {
    await openSelect();
    await expectBorderAndRing(page);
  });

  test("[SL-V03] The label and chosen value have at least 4.5:1 contrast", async ({
    page,
    openSelect,
  }) => {
    await openSelect();
    await expectLabelAndValueContrast(page);
  });

  /**
   * Firefox paints the focused value as a black text shadow over transparent
   * text, so the check reads pixels rather than computed colors.
   */
  test("[SL-V04] The chosen value keeps at least 4.5:1 contrast while focused", async ({
    page,
    openSelect,
  }) => {
    await openSelect();
    await expectFocusedTextPainted(page);
  });

  test("[SL-V05] The arrow has at least 3:1 contrast with the select fill", async ({
    page,
    openSelect,
  }) => {
    await openSelect();
    await expectArrowContrast(page);
  });

  /**
   * Scenario: emulate forced colors, then read the select's painted border
   * and arrow and Tab to it.
   * Expected: the border and the focus ring contrast at least 3:1 with the
   * page, and the arrow the browser draws contrasts 3:1 with the fill.
   */
  test(
    "[SL-V07] Forced colors paint the border, focus ring and arrow with at least 3:1 contrast",
    { tags: ["WEBKIT-FORCED-COLORS", "SL-FOCUS-HIDDEN-FORCED-COLORS"] },
    async ({ page, openSelect }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openSelect();
      await expectForcedColorsApplied(page);
      await expectBorderAndRing(page);
      await expectArrowContrast(page);
    },
  );
  /**
   * Scenario: emulate forced colors, read the chosen value's text pixels,
   * then Tab to the select.
   * Expected: every pixel that contrasted 4.5:1 with the fill still does.
   */
  test(
    "[SL-V04] Forced colors keep the chosen value painted while focused",
    { tags: ["WEBKIT-FORCED-COLORS", "SL-FOCUS-HIDDEN-FORCED-COLORS"] },
    async ({ page, openSelect }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openSelect();
      await expectForcedColorsApplied(page);
      await expectFocusedTextPainted(page);
    },
  );
});

describe("multiple variant", () => {
  test("[SL-V01] Keyboard focus paints a ring around the select", async ({
    page,
    openSelect,
  }) => {
    await openSelect("multiple");
    await expectFocusRing(page);
  });

  test("[SL-V02] The select border and focus ring have at least 3:1 contrast", async ({
    page,
    openSelect,
  }) => {
    await openSelect("multiple");
    await expectBorderAndRing(page);
  });

  test("[SL-V03] The label and each option have at least 4.5:1 contrast", async ({
    page,
    openSelect,
  }) => {
    await openSelect("multiple");
    await expectLabelAndOptionContrast(page);
  });

  test("[SL-V04] The options keep at least 4.5:1 contrast while focused", async ({
    page,
    openSelect,
  }) => {
    await openSelect("multiple");
    await expectFocusedTextPainted(page);
  });

  /**
   * Scenario: emulate forced colors, read the options' text pixels, then Tab
   * to the list.
   * Expected: every pixel that contrasted 4.5:1 with the fill still does.
   */
  test(
    "[SL-V04] Forced colors keep the options painted while focused",
    { tags: ["WEBKIT-FORCED-COLORS", "SL-FOCUS-HIDDEN-FORCED-COLORS"] },
    async ({ page, openSelect }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openSelect("multiple");
      await expectForcedColorsApplied(page);
      await expectFocusedTextPainted(page);
    },
  );

  /**
   * Scenario: emulate forced colors, then read the list's painted border and
   * Tab to it.
   * Expected: the border and the focus ring contrast at least 3:1 with the
   * page.
   */
  test(
    "[SL-V07] Forced colors paint the border and focus ring with at least 3:1 contrast",
    { tags: ["WEBKIT-FORCED-COLORS", "SL-FOCUS-HIDDEN-FORCED-COLORS"] },
    async ({ page, openSelect }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openSelect("multiple");
      await expectForcedColorsApplied(page);
      await expectBorderAndRing(page);
    },
  );
});

describe("disabled variant", () => {
  /**
   * Scenario: read the select's fill, text and painted border colors in the
   * default story, then in the disabled story.
   * Expected: one of them differs from the enabled one by at least 3:1 in
   * lightness, so the unavailable state does not rest on hue.
   */
  test(
    "[SL-V06] A disabled select differs from an enabled one by at least 3:1 in lightness",
    { tags: ["SL-DISABLED-COLOR-ONLY"] },
    async ({ page, openSelect }) => {
      await expectUnavailableSelectDiffersInLightness(
        page,
        openSelect,
        "disabled",
      );
    },
  );
});

describe("aria-disabled variant", () => {
  test("[SL-V08] Keyboard focus paints a ring around the aria-disabled select", async ({
    page,
    openSelect,
  }) => {
    await openSelect("aria-disabled");
    await expectFocusRing(page);
  });

  /**
   * Scenario: read the select's fill, text and painted border colors in the
   * default story, then in the aria-disabled story.
   * Expected: one of them differs from the enabled one by at least 3:1 in
   * lightness, so the unavailable state does not rest on hue.
   */
  test(
    "[SL-V06] An aria-disabled select differs from an enabled one by at least 3:1 in lightness",
    { tags: ["SL-DISABLED-COLOR-ONLY"] },
    async ({ page, openSelect }) => {
      await expectUnavailableSelectDiffersInLightness(
        page,
        openSelect,
        "aria-disabled",
      );
    },
  );
});

describe("consumer sticky header example", () => {
  test("[SL-V09] The focused select stays visible below the sticky header", async ({
    page,
    openSelect,
  }) => {
    await page.setViewportSize(stickyViewport);
    await openSelect("default", { layout: "sticky" });
    await expectFocusedSelectClearOfStickyHeader(page);
  });
});
