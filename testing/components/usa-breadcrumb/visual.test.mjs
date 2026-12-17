import { describe } from "vitest";
import { test, expect } from "#components/usa-breadcrumb/browser.mjs";
import {
  expectFocusRingContrastOnFocused,
  expectTextContrast,
  expectUnderlinePainted,
  expectVisitedTextContrast,
} from "#support/color.mjs";
import { expectForcedColorsApplied } from "#support/forced-colors.mjs";
import { narrowViewport } from "#support/layout.mjs";
import {
  currentItem,
  fullViewport,
  links,
  parentLink,
  tabThroughTrail,
  trails,
  walkLinks,
} from "#components/usa-breadcrumb/breadcrumb.mjs";
import {
  expectFocusPaintedOnEveryLink,
  expectFocusPaintedWhereTabLands,
  expectIconsContrast,
  expectParentFocusPainted,
} from "#components/usa-breadcrumb/assertions.mjs";

/**
 * Scenario: at 1280px, Tab through every link; at 320px, Tab until focus
 * reaches the parent link. Sample the pixels just inside and just outside
 * each focus ring.
 * Expected: each ring contrasts at least 3:1 with both.
 */
async function expectFocusRingContrastOnEveryLink(page, variant) {
  await page.setViewportSize(fullViewport);
  await walkLinks(page, variant, () => expectFocusRingContrastOnFocused(page));
  await page.setViewportSize(narrowViewport);
  const parent = trails[variant].links.length - 1;
  const reached = await tabThroughTrail(page, (index) =>
    index === parent ? expectFocusRingContrastOnFocused(page) : undefined,
  );
  expect(reached, "Links Tab reaches at 320px").toContain(parent);
}

/**
 * Scenario: at 1280px, every link idle, then each hovered in turn, and the
 * current page.
 * Expected: each text is at least 4.5:1 against its background.
 */
async function expectTrailTextContrast(page, variant) {
  await page.setViewportSize(fullViewport);
  const all = await page.locator(links).all();
  expect(all.length, "Links").toBe(trails[variant].links.length);
  for (const link of all) await expectTextContrast(link);
  for (const link of all) {
    await link.hover();
    await expectTextContrast(link, { state: "hovered" });
  }
  await page.mouse.move(0, 0);
  await expectTextContrast(page.locator(currentItem), { state: "current" });
}

/**
 * Scenario: at 1280px, with every link pointed at the test page itself and
 * shown visited, read each link's painted text idle, then hovered.
 * Expected: each paints the color its :visited rules declare, at least 4.5:1
 * against its background.
 */
async function expectVisitedLinkContrast(page, variant) {
  await page.setViewportSize(fullViewport);
  await expectVisitedTextContrast(page, page.locator(links), {
    minimumCount: trails[variant].links.length,
  });
}

// The text of each link, which carries the underline: USWDS turns the
// underline off on the link and on for the span inside it.
const linkText = `${links} span`;

/**
 * Scenario: with the pointer away from the trail, scan the rows under each
 * link's text at 1280px and under the parent link's text at 320px, then read
 * the text decoration of the current page and everything inside it.
 * Expected: an underline runs across each link's text, and the current page
 * has none, so links and the current page differ by more than color.
 */
async function expectLinksNotColorOnly(page, variant) {
  await page.mouse.move(0, 0);
  await page.setViewportSize(fullViewport);
  const texts = page.locator(linkText);
  for (const [index, label] of trails[variant].links.entries())
    await expectUnderlinePainted(page, texts.nth(index), `"${label}"`);
  await page.setViewportSize(narrowViewport);
  await expectUnderlinePainted(
    page,
    page.locator(`${parentLink} span`),
    "The parent link at 320px",
  );
  const decorations = await page
    .locator(currentItem)
    .evaluate((item) =>
      [item, ...item.querySelectorAll("*")].map(
        (element) => getComputedStyle(element).textDecorationLine,
      ),
    );
  expect(
    decorations.filter((line) => line !== "none"),
    "Text decoration on the current page",
  ).toEqual([]);
}

describe("default variant", () => {
  test("[BC-V01] Keyboard focus paints a ring on every link at 1280px", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("default");
    await expectFocusPaintedOnEveryLink(page, "default");
  });

  /**
   * The collapsed trail keeps Home and Federal Contracting off screen but in
   * the Tab order, so their rings paint nowhere visible.
   * Scenario: at 320px, where only the parent link shows, Tab from the
   * sentinel before the breadcrumb until focus leaves it, comparing
   * screenshots before and after each Tab.
   * Expected: Tab reaches the parent link, and every link Tab lands on paints
   * its focus ring color on all four sides inside the viewport.
   */
  test(
    "[BC-V01-mobile] Keyboard focus paints a visible ring wherever Tab lands at 320px",
    { tags: ["BC-COLLAPSED-LINK-FOCUS-HIDDEN"] },
    async ({ page, openBreadcrumb }) => {
      await openBreadcrumb("default");
      await expectFocusPaintedWhereTabLands(page, "default");
    },
  );

  test("[BC-V02] Focus rings have at least 3:1 contrast at 1280px and 320px", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("default");
    await expectFocusRingContrastOnEveryLink(page, "default");
  });

  test("[BC-V03] Link and current page text have at least 4.5:1 contrast", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("default");
    await expectTrailTextContrast(page, "default");
  });

  test("[BC-V03-visited] Visited link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("default");
    await expectVisitedLinkContrast(page, "default");
  });

  test("[BC-V04] Links are underlined and the current page is not at 1280px and 320px", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("default");
    await expectLinksNotColorOnly(page, "default");
  });

  test("[BC-V05] Separators and the back arrow have at least 3:1 contrast", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("default");
    await expectIconsContrast(page, "default");
  });

  /**
   * The icons are a background color under a mask, which forced colors
   * replace with the page color, so they vanish.
   * Scenario: with forced colors emulated, hide each separator at 1280px and
   * the back arrow at 320px, comparing the pixels.
   * Expected: forced colors apply, and each icon still paints and contrasts
   * at least 3:1 with the system colors behind it.
   */
  test(
    "[BC-V07] Forced colors keep the separators and the back arrow visible",
    { tags: ["BC-ICON-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openBreadcrumb }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openBreadcrumb("default");
      await expectForcedColorsApplied(page);
      await expectIconsContrast(page, "default");
    },
  );
});

describe("truncate variant", () => {
  test("[BC-V01] Keyboard focus paints a ring on every link at 1280px", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("truncate");
    await expectFocusPaintedOnEveryLink(page, "truncate");
  });

  test("[BC-V02] Focus rings have at least 3:1 contrast at 1280px and 320px", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("truncate");
    await expectFocusRingContrastOnEveryLink(page, "truncate");
  });

  test("[BC-V03] Link and current page text have at least 4.5:1 contrast", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("truncate");
    await expectTrailTextContrast(page, "truncate");
  });

  test("[BC-V03-visited] Visited link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("truncate");
    await expectVisitedLinkContrast(page, "truncate");
  });

  test("[BC-V04] Links are underlined and the current page is not at 1280px and 320px", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("truncate");
    await expectLinksNotColorOnly(page, "truncate");
  });

  test("[BC-V05] Separators and the back arrow have at least 3:1 contrast", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("truncate");
    await expectIconsContrast(page, "truncate");
  });
});

describe("metadata integration", () => {
  test("[BC-V01] Keyboard focus paints a ring on every link at 1280px", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("metadata");
    await expectFocusPaintedOnEveryLink(page, "metadata");
  });

  test("[BC-V02] Focus rings have at least 3:1 contrast at 1280px and 320px", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("metadata");
    await expectFocusRingContrastOnEveryLink(page, "metadata");
  });

  test("[BC-V03] Link and current page text have at least 4.5:1 contrast", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("metadata");
    await expectTrailTextContrast(page, "metadata");
  });

  test("[BC-V04] Links are underlined and the current page is not at 1280px and 320px", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("metadata");
    await expectLinksNotColorOnly(page, "metadata");
  });

  /**
   * The forced-colors focus checks use this integration: its links point at
   * `javascript:void(0);`, which is never visited. The stories' empty links
   * point at the test page itself, and Firefox paints a visited link's
   * forced-colors focus ring in a color its computed style hides. The
   * wrapped lines touch, and the backplate the browser paints behind the
   * current page's text covers the bottom of each ring.
   * Scenario: with forced colors emulated, at 1280px, where the current page
   * wraps onto its own line below the links, Tab through every link
   * comparing screenshots before and after each Tab.
   * Expected: forced colors apply, and every link paints its focus ring
   * color on all four sides, its bottom edge not covered by the backplate
   * behind the current page's text.
   */
  test(
    "[BC-V06] Forced colors keep a focus ring on every link at 1280px",
    { tags: ["BC-WRAP-FOCUS-OBSCURED-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openBreadcrumb }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openBreadcrumb("metadata");
      await expectForcedColorsApplied(page);
      await expectFocusPaintedOnEveryLink(page, "metadata");
    },
  );

  /**
   * Scenario: with forced colors emulated, at 320px, where only the parent
   * link shows, Tab until focus reaches it, comparing screenshots before and
   * after that Tab.
   * Expected: forced colors apply, and the parent link paints its focus ring
   * color on all four sides.
   */
  test(
    "[BC-V06] Forced colors keep a focus ring on the parent link at 320px",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openBreadcrumb }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openBreadcrumb("metadata");
      await expectForcedColorsApplied(page);
      await expectParentFocusPainted(page, "metadata");
    },
  );
});
