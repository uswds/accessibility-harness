import { describe } from "vitest";
import { test, expect } from "#components/usa-summary-box/browser.mjs";
import {
  expectEachTextContrast,
  expectFocusRingContrastOnFocused,
  expectPaintContrast,
  expectTextContrast,
} from "#support/color.mjs";
import { expectForcedColorsApplied } from "#support/forced-colors.mjs";
import { desktopContext } from "#support/isolation.mjs";
import {
  expectEachLinkUnderlined,
  expectFocusPaintedOnEveryLink,
} from "#components/usa-summary-box/paint.mjs";
import {
  expectEachLinkOnOneLine,
  labels,
  links,
  walkLinks,
} from "#components/usa-summary-box/summary-box.mjs";

/**
 * Scenario: at 1280px, where every link fits on one line, Tab through every
 * link, sampling the pixels just inside and just outside each focus ring.
 * Expected: the ring contrasts at least 3:1 with both.
 */
async function expectFocusRingContrastOnEveryLink(page) {
  await page.setViewportSize(desktopContext.viewport);
  await expectEachLinkOnOneLine(page);
  await walkLinks(page, () => expectFocusRingContrastOnFocused(page));
}

/**
 * Scenario: read the heading and each list item's own text color against the
 * summary box background.
 * Expected: each is at least 4.5:1.
 */
async function expectBoxTextContrast(page) {
  await expectEachTextContrast(
    page.locator(".usa-summary-box__heading, .usa-summary-box li"),
    { minimumCount: 5 },
  );
}

/**
 * Scenario: every link idle, then each hovered in turn, on links whose page
 * the browser has not visited.
 * Expected: its text is at least 4.5:1 against its background in both
 * states.
 */
async function expectLinkTextContrast(page) {
  const all = await page.locator(links).all();
  expect(all.length, "Links").toBe(labels.length);
  for (const link of all) await expectTextContrast(link);
  for (const link of all) {
    await link.hover();
    await expectTextContrast(link, { state: "hovered" });
  }
  await page.mouse.move(0, 0);
}

/** The CSS that removes link text and underline paint, leaving the box behind. */
const hideLinkText =
  ".usa-summary-box__link { color: transparent !important; }";

/**
 * Scenario: on the story's links, whose empty href is the page itself and so
 * shows as visited, remove each link's text paint and compare the pixels,
 * with every link idle and then with each hovered in turn. The browser hides
 * the visited color from computed styles, so only pixels show it.
 * Expected: the strongest glyph pixel is at least 4.5:1 against the box
 * behind it in both states.
 */
async function expectVisitedLinkContrast(page) {
  const all = page.locator(links);
  for (const [index, label] of labels.entries())
    await expectPaintContrast(
      page,
      all.nth(index),
      hideLinkText,
      `Visited link "${label}"`,
      { minimum: 4.5, glyph: true },
    );
  for (const [index, label] of labels.entries()) {
    await all.nth(index).hover();
    await expectPaintContrast(
      page,
      all.nth(index),
      hideLinkText,
      `Hovered visited link "${label}"`,
      { minimum: 4.5, glyph: true },
    );
  }
  await page.mouse.move(0, 0);
}

describe("default variant", () => {
  test("[SB-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openSummaryBox,
  }) => {
    await openSummaryBox("default");
    await expectFocusPaintedOnEveryLink(page);
  });

  /**
   * Scenario: at 1280px, Tab through every link and sample the pixels inside
   * and outside each focus ring.
   * Expected: the ring contrasts at least 3:1 with the box fill on both
   * sides.
   */
  test(
    "[SB-V02] Focus rings have at least 3:1 contrast with their surroundings",
    { tags: ["SB-LINK-FOCUS-CONTRAST"] },
    async ({ page, openSummaryBox }) => {
      await openSummaryBox("default");
      await expectFocusRingContrastOnEveryLink(page);
    },
  );

  test("[SB-V03] Heading and item text has at least 4.5:1 contrast", async ({
    page,
    openSummaryBox,
  }) => {
    await openSummaryBox("default");
    await expectBoxTextContrast(page);
  });

  test("[SB-V04-visited] Visited link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openSummaryBox,
  }) => {
    await openSummaryBox("default");
    await expectVisitedLinkContrast(page);
  });

  test("[SB-V05] Every link is underlined idle and hovered", async ({
    page,
    openSummaryBox,
  }) => {
    await openSummaryBox("default");
    await expectEachLinkUnderlined(page);
  });
});

describe("linked configuration", () => {
  test("[SB-V04] Link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openSummaryBox,
  }) => {
    await openSummaryBox("linked");
    await expectLinkTextContrast(page);
  });

  test("[SB-V05] Every link is underlined idle and hovered", async ({
    page,
    openSummaryBox,
  }) => {
    await openSummaryBox("linked");
    await expectEachLinkUnderlined(page);
  });

  /**
   * Scenario: with forced colors emulated, at 1280px and at 320px, Tab
   * through every link comparing screenshots before and after each Tab.
   * Expected: forced colors apply and every link paints its focus ring color
   * around its label, on each line of the link that wraps.
   */
  test(
    "[SB-V06] Forced colors keep a focus ring on every link at 1280px and 320px",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openSummaryBox }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openSummaryBox("linked");
      await expectForcedColorsApplied(page);
      await expectFocusPaintedOnEveryLink(page);
    },
  );

  /**
   * Scenario: with forced colors emulated, at 1280px, screenshot each link
   * idle and hovered.
   * Expected: forced colors apply and an underline runs across each label.
   */
  test(
    "[SB-V06] Forced colors keep every link underlined",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openSummaryBox }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openSummaryBox("linked");
      await expectForcedColorsApplied(page);
      await expectEachLinkUnderlined(page);
    },
  );
});
