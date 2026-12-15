import { describe } from "vitest";
import { test } from "#components/usa-validation/browser.mjs";
import { expectForcedColorsApplied } from "#support/forced-colors.mjs";
import {
  expectFocusRingsPainted,
  expectForcedBoundaries,
  expectMarksFollowValue,
} from "#components/usa-validation/paint.mjs";
import { code, comment } from "#components/usa-validation/validation.mjs";

/**
 * Scenario: emulate forced colors and open the story.
 * Expected: the browser replaces authored colors with system colors, so the
 * checks that follow measure the forced palette.
 */
async function openForced(page, openValidation, variant) {
  await page.emulateMedia({ forcedColors: "active" });
  await openValidation(variant);
  await expectForcedColorsApplied(page);
}

/**
 * Scenario: emulate forced colors in the code story and check the check
 * marks, the field border, the button edge and its text, and the focus rings.
 * Expected: each stays visible in system colors. WebKit ignores emulated
 * forced colors, so it has no forced palette to measure.
 */
describe(
  "default variant in forced colors",
  { tags: ["WEBKIT-FORCED-COLORS"] },
  () => {
    /**
     * Scenario: emulate forced colors, then read each item's mark area before
     * typing, with both requirements met and with both unmet again.
     * Expected: each met requirement keeps a check mark at least 3:1 against
     * the requirement box, and unmet ones paint none.
     */
    test(
      "[VL-V07] Forced colors keep the check mark beside each met requirement",
      { tags: ["VL-REQUIREMENT-GLYPH-FORCED-COLORS"] },
      async ({ page, openValidation }) => {
        await openForced(page, openValidation, "default");
        await expectMarksFollowValue(page, code);
      },
    );

    test("[VL-V08] Forced colors keep the field border, the button edge and its text visible", async ({
      page,
      openValidation,
    }) => {
      await openForced(page, openValidation, "default");
      await expectForcedBoundaries(page, code);
    });

    test("[VL-V09] Forced colors keep a focus ring on the field and the submit button", async ({
      page,
      openValidation,
    }) => {
      await openForced(page, openValidation, "default");
      await expectFocusRingsPainted(page);
    });
  },
);

/**
 * Scenario: emulate forced colors in the comment story and check the check
 * mark, the field border, the button edge and its text, and the focus rings.
 * Expected: each stays visible in system colors. WebKit ignores emulated
 * forced colors, so it has no forced palette to measure.
 */
describe(
  "textarea variant in forced colors",
  { tags: ["WEBKIT-FORCED-COLORS"] },
  () => {
    /**
     * Scenario: emulate forced colors, then read the item's mark area before
     * typing, with the requirement met and with it unmet again.
     * Expected: the met requirement keeps a check mark at least 3:1 against
     * the requirement box, and the unmet one paints none.
     */
    test(
      "[VL-V07] Forced colors keep the check mark beside each met requirement",
      { tags: ["VL-REQUIREMENT-GLYPH-FORCED-COLORS"] },
      async ({ page, openValidation }) => {
        await openForced(page, openValidation, "textarea");
        await expectMarksFollowValue(page, comment);
      },
    );

    test("[VL-V08] Forced colors keep the field border, the button edge and its text visible", async ({
      page,
      openValidation,
    }) => {
      await openForced(page, openValidation, "textarea");
      await expectForcedBoundaries(page, comment);
    });

    test("[VL-V09] Forced colors keep a focus ring on the field and the submit button", async ({
      page,
      openValidation,
    }) => {
      await openForced(page, openValidation, "textarea");
      await expectFocusRingsPainted(page);
    });
  },
);
