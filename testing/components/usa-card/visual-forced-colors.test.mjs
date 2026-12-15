import { describe } from "vitest";
import { test } from "#components/usa-card/browser.mjs";
import { expectForcedColorsKeepLinks } from "#components/usa-card/cards.mjs";

/**
 * Scenario: emulate forced colors on the default story, sample every card
 * link's edge and label, then Tab through the links at 1280px and 320px.
 * Expected: forced colors apply, each link's edge and label stay visible, and
 * every link paints its focus ring color on all four sides.
 */
describe(
  "default variant in forced colors",
  { tags: ["WEBKIT-FORCED-COLORS"] },
  () => {
    test("[CD-V04] Forced colors keep card link boundaries, labels and focus rings visible", async ({
      page,
      openCard,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openCard("default");
      await expectForcedColorsKeepLinks(page, "default");
    });
  },
);

/**
 * Scenario: emulate forced colors on the flag story, whose images sit beside
 * the text at 1280px, sample every card link's edge and label, then Tab
 * through the links at 1280px and 320px.
 * Expected: forced colors apply, each link's edge and label stay visible, and
 * every link paints its focus ring color on all four sides.
 */
describe(
  "flag variant in forced colors",
  { tags: ["WEBKIT-FORCED-COLORS"] },
  () => {
    test("[CD-V04] Forced colors keep card link boundaries, labels and focus rings visible", async ({
      page,
      openCard,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openCard("flag");
      await expectForcedColorsKeepLinks(page, "flag");
    });
  },
);

/**
 * Scenario: emulate forced colors on the media story, sample every card
 * link's edge and label, then Tab through the links at 1280px and 320px.
 * Expected: forced colors apply, each link's edge and label stay visible, and
 * every link paints its focus ring color on all four sides.
 */
describe(
  "media variant in forced colors",
  { tags: ["WEBKIT-FORCED-COLORS"] },
  () => {
    test("[CD-V04] Forced colors keep card link boundaries, labels and focus rings visible", async ({
      page,
      openCard,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openCard("media");
      await expectForcedColorsKeepLinks(page, "media");
    });
  },
);

/**
 * Scenario: emulate forced colors on the test story, with its gray, blue and
 * bordered cards, sample every card link's edge and label, then Tab through
 * the links at 1280px and 320px.
 * Expected: forced colors apply, each link's edge and label stay visible, and
 * every link paints its focus ring color on all four sides.
 */
describe(
  "test variant in forced colors",
  { tags: ["WEBKIT-FORCED-COLORS"] },
  () => {
    test("[CD-V04] Forced colors keep card link boundaries, labels and focus rings visible", async ({
      page,
      openCard,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openCard("test");
      await expectForcedColorsKeepLinks(page, "test");
    });
  },
);
