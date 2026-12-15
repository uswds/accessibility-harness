import { describe } from "vitest";
import { test } from "#components/usa-input-prefix-suffix/browser.mjs";
import { expectForcedColorsApplied } from "#support/forced-colors.mjs";
import {
  card,
  errorCard,
  typeValue,
  weight,
} from "#components/usa-input-prefix-suffix/fields.mjs";
import {
  expectAffixClearOfValue,
  expectGroupBoundaryContrast,
  expectRingAgainstPage,
} from "#components/usa-input-prefix-suffix/paint.mjs";

/**
 * Emulates forced colors, opens `variant` and expects the browser to replace
 * authored colors with system colors, so the checks that follow measure the
 * forced palette.
 */
async function openForced(page, openInputPrefixSuffix, variant) {
  await page.emulateMedia({ forcedColors: "active" });
  await openInputPrefixSuffix(variant);
  await expectForcedColorsApplied(page);
}

/**
 * Scenario: emulate forced colors in the prefix story and check both group
 * borders, both focus rings and the prefix icon beside a typed card number.
 * Expected: each stays visible in system colors. WebKit ignores emulated
 * forced colors, so it has no forced palette to measure.
 */
describe(
  "prefix variant in forced colors",
  { tags: ["WEBKIT-FORCED-COLORS"] },
  () => {
    test("[PS-V10] Forced colors keep each group border with at least 3:1 contrast", async ({
      page,
      openInputPrefixSuffix,
    }) => {
      await openForced(page, openInputPrefixSuffix, "prefix");
      await expectGroupBoundaryContrast(page, card);
      await expectGroupBoundaryContrast(page, errorCard);
    });

    test("[PS-V11] Forced colors keep a focus ring around each field with at least 3:1 contrast", async ({
      page,
      openInputPrefixSuffix,
    }) => {
      await openForced(page, openInputPrefixSuffix, "prefix");
      await expectRingAgainstPage(page, card);
      await expectRingAgainstPage(page, errorCard);
    });

    test("[PS-V12] Forced colors keep the prefix icon visible and clear of the typed text", async ({
      page,
      openInputPrefixSuffix,
    }) => {
      await openForced(page, openInputPrefixSuffix, "prefix");
      await typeValue(page, card);
      await expectAffixClearOfValue(page, card);
    });
  },
);

/**
 * Scenario: emulate forced colors in the suffix story and check the group
 * border, the focus ring and the suffix beside a typed weight.
 * Expected: each stays visible in system colors. WebKit ignores emulated
 * forced colors, so it has no forced palette to measure.
 */
describe(
  "suffix variant in forced colors",
  { tags: ["WEBKIT-FORCED-COLORS"] },
  () => {
    test("[PS-V10] Forced colors keep the group border with at least 3:1 contrast", async ({
      page,
      openInputPrefixSuffix,
    }) => {
      await openForced(page, openInputPrefixSuffix, "suffix");
      await expectGroupBoundaryContrast(page, weight);
    });

    test("[PS-V11] Forced colors keep a focus ring around the field with at least 3:1 contrast", async ({
      page,
      openInputPrefixSuffix,
    }) => {
      await openForced(page, openInputPrefixSuffix, "suffix");
      await expectRingAgainstPage(page, weight);
    });

    test("[PS-V12] Forced colors keep the suffix visible and clear of the typed text", async ({
      page,
      openInputPrefixSuffix,
    }) => {
      await openForced(page, openInputPrefixSuffix, "suffix");
      await typeValue(page, weight);
      await expectAffixClearOfValue(page, weight);
    });
  },
);
