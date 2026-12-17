import { describe } from "vitest";
import { test } from "#components/usa-link/browser.mjs";
import { expectForcedColorsApplied } from "#support/forced-colors.mjs";
import {
  expectExternalIconsPainted,
  expectFocusPaintedOnEveryLink,
  expectUnderlinedInEachState,
} from "#components/usa-link/assertions.mjs";

/**
 * Scenario: emulate forced colors and open a variant.
 * Expected: the browser replaces authored colors with system colors, so the
 * checks that follow measure the forced palette.
 */
async function openForced(page, openLink, variant) {
  await page.emulateMedia({ forcedColors: "active" });
  await openLink(variant);
  await expectForcedColorsApplied(page);
}

/**
 * Scenario: emulate forced colors in the default story and check the focus
 * rings, the underlines and the external icons.
 * Expected: each stays visible in system colors. WebKit ignores emulated
 * forced colors, so it has no forced palette to measure.
 */
describe(
  "default variant in forced colors",
  { tags: ["WEBKIT-FORCED-COLORS"] },
  () => {
    test("[LK-V06] Forced colors keep a focus ring on every link at 1280px and 320px", async ({
      page,
      openLink,
    }) => {
      await openForced(page, openLink, "default");
      await expectFocusPaintedOnEveryLink(page, "default");
    });

    test("[LK-V07] Forced colors keep every link underlined idle, hovered, pressed and focused", async ({
      page,
      openLink,
    }) => {
      await openForced(page, openLink, "default");
      await expectUnderlinedInEachState(page, "default");
    });

    /**
     * Scenario: emulate forced colors and, at 1280px and at 320px, hide the
     * icon after each external link and compare the pixels.
     * Expected: each icon still paints at least 20 pixels at 3:1 against the
     * Canvas behind it, so the mark that says a link leaves the site is not
     * lost in high-contrast mode.
     */
    test(
      "[LK-V08] Forced colors keep the external link icon visible at 1280px and 320px",
      { tags: ["LK-EXTERNAL-ICON-CONTRAST-FORCED-COLORS"] },
      async ({ page, openLink }) => {
        await openForced(page, openLink, "default");
        await expectExternalIconsPainted(page, "default");
      },
    );
  },
);

/**
 * Scenario: emulate forced colors with the long labels, which wrap, and
 * check the focus rings and the external icons.
 * Expected: each stays visible in system colors on every line. WebKit
 * ignores emulated forced colors, so it has no forced palette to measure.
 */
describe(
  "consumer long-labels example in forced colors",
  { tags: ["WEBKIT-FORCED-COLORS"] },
  () => {
    test("[LK-V06] Forced colors keep a focus ring on every link at 1280px and 320px", async ({
      page,
      openLink,
    }) => {
      await openForced(page, openLink, "long-labels");
      await expectFocusPaintedOnEveryLink(page, "long-labels");
    });

    /**
     * Scenario: emulate forced colors and, at 1280px and at 320px, hide the
     * icon after each wrapped external link and compare the pixels.
     * Expected: each icon still paints at least 20 pixels at 3:1 against the
     * Canvas behind it.
     */
    test(
      "[LK-V08] Forced colors keep the external link icon visible at 1280px and 320px",
      { tags: ["LK-EXTERNAL-ICON-CONTRAST-FORCED-COLORS"] },
      async ({ page, openLink }) => {
        await openForced(page, openLink, "long-labels");
        await expectExternalIconsPainted(page, "long-labels");
      },
    );
  },
);
