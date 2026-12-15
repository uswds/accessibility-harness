import { describe } from "vitest";
import { test, expect } from "#components/usa-collection/browser.mjs";
import {
  expectEachTextContrast,
  expectTextContrast,
  expectVisitedTextContrast,
} from "#support/color.mjs";
import { expectForcedColorsApplied } from "#support/forced-colors.mjs";
import {
  itemText,
  itemTextCount,
  layouts,
  links,
} from "#components/usa-collection/collection.mjs";
import {
  expectFocusPaintedOnEveryLink,
  expectFocusRingContrastOnEveryLink,
  expectLinksUnderlined,
} from "#components/usa-collection/assertions.mjs";

/**
 * Scenario: every title link idle, then each hovered in turn.
 * Expected: its text is at least 4.5:1 against its background in both
 * states.
 */
async function expectLinkTextContrast(page, variant) {
  const all = await page.locator(links).all();
  expect(all.length, "Title links").toBe(layouts[variant].length);
  for (const link of all) await expectTextContrast(link);
  for (const link of all) {
    await link.hover();
    await expectTextContrast(link, { state: "hovered" });
  }
  await page.mouse.move(0, 0);
}

/**
 * Scenario: with every title link pointed at the test page itself and shown
 * visited, read each link's painted text idle, then hovered.
 * Expected: each paints the color its :visited rules declare, at least 4.5:1
 * against its background.
 */
async function expectVisitedLinkContrast(page, variant) {
  await expectVisitedTextContrast(page, page.locator(links), {
    minimumCount: layouts[variant].length,
  });
}

/**
 * Scenario: read the text and background colors of every description,
 * author, date, source, tag and calendar month and day.
 * Expected: each is at least 4.5:1, white on the New tag and the month
 * included.
 */
async function expectItemTextContrast(page, variant) {
  await expectEachTextContrast(page.locator(itemText), {
    minimumCount: itemTextCount(variant),
  });
}

/**
 * Scenario: with forced colors emulated, at 1280px and at 320px, Tab through
 * every title link reading the pixels where each focus ring sits.
 * Expected: forced colors apply, and every title link paints its focus ring
 * on all four sides.
 */
async function expectForcedColorsFocusPainted(page, variant) {
  await expectForcedColorsApplied(page);
  await expectFocusPaintedOnEveryLink(page, variant);
}

/**
 * Scenario: with forced colors emulated, at 1280px and at 320px, read the
 * pixels under each title link.
 * Expected: forced colors apply, and every title link keeps an unbroken
 * underline, which then tells links apart from text.
 */
async function expectForcedColorsUnderlined(page, variant) {
  await expectForcedColorsApplied(page);
  await expectLinksUnderlined(page, variant, { hovered: false });
}

describe("default variant", () => {
  test("[CL-V01] Keyboard focus paints a ring on every title link at 1280px and 320px", async ({
    page,
    openCollection,
  }) => {
    await openCollection("default");
    await expectFocusPaintedOnEveryLink(page, "default");
  });

  test("[CL-V02] Focus rings on one-line titles have at least 3:1 contrast with their surroundings", async ({
    page,
    openCollection,
  }) => {
    await openCollection("default");
    await expectFocusRingContrastOnEveryLink(page, "default", {
      wrapped: false,
    });
  });

  /**
   * Scenario: at 1280px and at 320px, Tab through the title links, comparing
   * the viewport before and after each Tab that lands on a title wrapped
   * onto several lines.
   * Expected: the ring contrasts at least 3:1 with every prevalent color
   * beside it, the underline of the line above included.
   */
  test(
    "[CL-V02-wrapped] Focus rings on wrapped titles have at least 3:1 contrast with their surroundings",
    { tags: ["CL-WRAPPED-TITLE-FOCUS-CONTRAST"] },
    async ({ page, openCollection }) => {
      await openCollection("default");
      await expectFocusRingContrastOnEveryLink(page, "default", {
        wrapped: true,
      });
    },
  );

  test("[CL-V03] Title link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openCollection,
  }) => {
    await openCollection("default");
    await expectLinkTextContrast(page, "default");
  });

  test("[CL-V03-visited] Visited title link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openCollection,
  }) => {
    await openCollection("default");
    await expectVisitedLinkContrast(page, "default");
  });

  test("[CL-V04] Descriptions, authors, dates and tags have at least 4.5:1 contrast", async ({
    page,
    openCollection,
  }) => {
    await openCollection("default");
    await expectItemTextContrast(page, "default");
  });

  test("[CL-V05] Title links are underlined idle and hovered at 1280px and 320px", async ({
    page,
    openCollection,
  }) => {
    await openCollection("default");
    await expectLinksUnderlined(page, "default", { hovered: true });
  });

  /**
   * Scenario: with forced colors emulated, at 1280px and at 320px, Tab
   * through the three title links reading the pixels where each ring sits.
   * Expected: forced colors apply and every title link paints its focus ring
   * on all four sides.
   */
  test(
    "[CL-V06] Forced colors keep a focus ring on every title link at 1280px and 320px",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openCollection }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openCollection("default");
      await expectForcedColorsFocusPainted(page, "default");
    },
  );

  /**
   * Scenario: with forced colors emulated, at 1280px and at 320px, read the
   * pixels under the three title links.
   * Expected: forced colors apply and every title link keeps an unbroken
   * underline.
   */
  test(
    "[CL-V07] Forced colors keep every title link underlined at 1280px and 320px",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openCollection }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openCollection("default");
      await expectForcedColorsUnderlined(page, "default");
    },
  );
});

describe("fancy-date variant", () => {
  test("[CL-V01] Keyboard focus paints a ring on every title link at 1280px and 320px", async ({
    page,
    openCollection,
  }) => {
    await openCollection("fancy-date");
    await expectFocusPaintedOnEveryLink(page, "fancy-date");
  });

  test("[CL-V02] Focus rings on one-line titles have at least 3:1 contrast with their surroundings", async ({
    page,
    openCollection,
  }) => {
    await openCollection("fancy-date");
    await expectFocusRingContrastOnEveryLink(page, "fancy-date", {
      wrapped: false,
    });
  });

  /**
   * Scenario: at 1280px and at 320px, Tab through the title links, comparing
   * the viewport before and after each Tab that lands on a title wrapped
   * onto several lines.
   * Expected: the ring contrasts at least 3:1 with every prevalent color
   * beside it, the underline of the line above included.
   */
  test(
    "[CL-V02-wrapped] Focus rings on wrapped titles have at least 3:1 contrast with their surroundings",
    { tags: ["CL-WRAPPED-TITLE-FOCUS-CONTRAST"] },
    async ({ page, openCollection }) => {
      await openCollection("fancy-date");
      await expectFocusRingContrastOnEveryLink(page, "fancy-date", {
        wrapped: true,
      });
    },
  );

  test("[CL-V03] Title link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openCollection,
  }) => {
    await openCollection("fancy-date");
    await expectLinkTextContrast(page, "fancy-date");
  });

  test("[CL-V03-visited] Visited title link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openCollection,
  }) => {
    await openCollection("fancy-date");
    await expectVisitedLinkContrast(page, "fancy-date");
  });

  test("[CL-V04] Descriptions and calendar dates have at least 4.5:1 contrast", async ({
    page,
    openCollection,
  }) => {
    await openCollection("fancy-date");
    await expectItemTextContrast(page, "fancy-date");
  });

  test("[CL-V05] Title links are underlined idle and hovered at 1280px and 320px", async ({
    page,
    openCollection,
  }) => {
    await openCollection("fancy-date");
    await expectLinksUnderlined(page, "fancy-date", { hovered: true });
  });

  /**
   * Scenario: with forced colors emulated, at 1280px and at 320px, Tab
   * through the three title links reading the pixels where each ring sits.
   * Expected: forced colors apply and every title link paints its focus ring
   * on all four sides.
   */
  test(
    "[CL-V06] Forced colors keep a focus ring on every title link at 1280px and 320px",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openCollection }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openCollection("fancy-date");
      await expectForcedColorsFocusPainted(page, "fancy-date");
    },
  );

  /**
   * Scenario: with forced colors emulated, at 1280px and at 320px, read the
   * pixels under the three title links.
   * Expected: forced colors apply and every title link keeps an unbroken
   * underline.
   */
  test(
    "[CL-V07] Forced colors keep every title link underlined at 1280px and 320px",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openCollection }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openCollection("fancy-date");
      await expectForcedColorsUnderlined(page, "fancy-date");
    },
  );
});

describe("media variant", () => {
  test("[CL-V01] Keyboard focus paints a ring on every title link at 1280px and 320px", async ({
    page,
    openCollection,
  }) => {
    await openCollection("media");
    await expectFocusPaintedOnEveryLink(page, "media");
  });

  test("[CL-V02] Focus rings on one-line titles have at least 3:1 contrast with their surroundings", async ({
    page,
    openCollection,
  }) => {
    await openCollection("media");
    await expectFocusRingContrastOnEveryLink(page, "media", { wrapped: false });
  });

  /**
   * Scenario: at 1280px and at 320px, Tab through the title links, comparing
   * the viewport before and after each Tab that lands on a title wrapped
   * onto several lines.
   * Expected: the ring contrasts at least 3:1 with every prevalent color
   * beside it, the underline of the line above included.
   */
  test(
    "[CL-V02-wrapped] Focus rings on wrapped titles have at least 3:1 contrast with their surroundings",
    { tags: ["CL-WRAPPED-TITLE-FOCUS-CONTRAST"] },
    async ({ page, openCollection }) => {
      await openCollection("media");
      await expectFocusRingContrastOnEveryLink(page, "media", {
        wrapped: true,
      });
    },
  );

  test("[CL-V03] Title link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openCollection,
  }) => {
    await openCollection("media");
    await expectLinkTextContrast(page, "media");
  });

  test("[CL-V03-visited] Visited title link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openCollection,
  }) => {
    await openCollection("media");
    await expectVisitedLinkContrast(page, "media");
  });

  test("[CL-V04] Descriptions, authors, dates and tags have at least 4.5:1 contrast", async ({
    page,
    openCollection,
  }) => {
    await openCollection("media");
    await expectItemTextContrast(page, "media");
  });

  test("[CL-V05] Title links are underlined idle and hovered at 1280px and 320px", async ({
    page,
    openCollection,
  }) => {
    await openCollection("media");
    await expectLinksUnderlined(page, "media", { hovered: true });
  });

  /**
   * Scenario: with forced colors emulated, at 1280px and at 320px, Tab
   * through the three title links reading the pixels where each ring sits.
   * Expected: forced colors apply and every title link paints its focus ring
   * on all four sides.
   */
  test(
    "[CL-V06] Forced colors keep a focus ring on every title link at 1280px and 320px",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openCollection }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openCollection("media");
      await expectForcedColorsFocusPainted(page, "media");
    },
  );

  /**
   * Scenario: with forced colors emulated, at 1280px and at 320px, read the
   * pixels under the three title links.
   * Expected: forced colors apply and every title link keeps an unbroken
   * underline.
   */
  test(
    "[CL-V07] Forced colors keep every title link underlined at 1280px and 320px",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openCollection }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openCollection("media");
      await expectForcedColorsUnderlined(page, "media");
    },
  );
});

describe("only-headers variant", () => {
  test("[CL-V01] Keyboard focus paints a ring on every title link at 1280px and 320px", async ({
    page,
    openCollection,
  }) => {
    await openCollection("only-headers");
    await expectFocusPaintedOnEveryLink(page, "only-headers");
  });

  test("[CL-V02] Focus rings on one-line titles have at least 3:1 contrast with their surroundings", async ({
    page,
    openCollection,
  }) => {
    await openCollection("only-headers");
    await expectFocusRingContrastOnEveryLink(page, "only-headers", {
      wrapped: false,
    });
  });

  /**
   * Scenario: at 1280px and at 320px, Tab through the title links, comparing
   * the viewport before and after each Tab that lands on a title wrapped
   * onto several lines.
   * Expected: the ring contrasts at least 3:1 with every prevalent color
   * beside it, the underline of the line above included.
   */
  test(
    "[CL-V02-wrapped] Focus rings on wrapped titles have at least 3:1 contrast with their surroundings",
    { tags: ["CL-WRAPPED-TITLE-FOCUS-CONTRAST"] },
    async ({ page, openCollection }) => {
      await openCollection("only-headers");
      await expectFocusRingContrastOnEveryLink(page, "only-headers", {
        wrapped: true,
      });
    },
  );

  test("[CL-V03] Title link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openCollection,
  }) => {
    await openCollection("only-headers");
    await expectLinkTextContrast(page, "only-headers");
  });

  test("[CL-V03-visited] Visited title link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openCollection,
  }) => {
    await openCollection("only-headers");
    await expectVisitedLinkContrast(page, "only-headers");
  });

  test("[CL-V04] Sources have at least 4.5:1 contrast", async ({
    page,
    openCollection,
  }) => {
    await openCollection("only-headers");
    await expectItemTextContrast(page, "only-headers");
  });

  test("[CL-V05] Title links are underlined idle and hovered at 1280px and 320px", async ({
    page,
    openCollection,
  }) => {
    await openCollection("only-headers");
    await expectLinksUnderlined(page, "only-headers", { hovered: true });
  });

  /**
   * Scenario: with forced colors emulated, at 1280px and at 320px, Tab
   * through the five title links reading the pixels where each ring sits.
   * Expected: forced colors apply and every title link paints its focus ring
   * on all four sides.
   */
  test(
    "[CL-V06] Forced colors keep a focus ring on every title link at 1280px and 320px",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openCollection }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openCollection("only-headers");
      await expectForcedColorsFocusPainted(page, "only-headers");
    },
  );

  /**
   * Scenario: with forced colors emulated, at 1280px and at 320px, read the
   * pixels under the five title links.
   * Expected: forced colors apply and every title link keeps an unbroken
   * underline.
   */
  test(
    "[CL-V07] Forced colors keep every title link underlined at 1280px and 320px",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openCollection }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openCollection("only-headers");
      await expectForcedColorsUnderlined(page, "only-headers");
    },
  );
});
