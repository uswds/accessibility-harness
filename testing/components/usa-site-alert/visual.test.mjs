import { describe } from "vitest";
import { test, expect } from "#components/usa-site-alert/browser.mjs";
import {
  expectFocusRingContrastThroughLinks,
  expectTextContrast,
  expectUnderlinePainted,
} from "#support/color.mjs";
import { expectForcedColorsApplied } from "#support/forced-colors.mjs";
import { atEachViewport } from "#support/rows.mjs";
import {
  alerts,
  links,
  textBlocks,
  viewports,
} from "#components/usa-site-alert/site-alert.mjs";
import {
  expectFocusPaintedOnEveryLink,
  expectIconPainted,
} from "#components/usa-site-alert/paint.mjs";

/**
 * Scenario: at 1280px and at 320px, Tab through every link, sampling the
 * pixels just inside and just outside the focus ring around each line the
 * link fills.
 * Expected: the ring contrasts at least 3:1 with both.
 */
async function expectFocusRingContrastOnEveryLink(page, variant) {
  await expectFocusRingContrastThroughLinks(
    page,
    alerts[variant].links,
    viewports,
    {
      walk: { name: "site-alert", selector: links },
      ring: async () => ({ eachLine: true }),
    },
  );
}

/**
 * Scenario: read the heading, the message and every link idle, then hover
 * each link in turn.
 * Expected: all of the text is at least 4.5:1 against the alert's fill, and
 * each link stays so while hovered.
 */
async function expectMessageTextContrast(page, variant) {
  const blocks = await page.locator(textBlocks).all();
  expect(blocks.length, "Blocks of text").toBe(alerts[variant].blocks.length);
  for (const block of blocks) await expectTextContrast(block);
  const all = await page.locator(links).all();
  expect(all.length, "Links").toBe(alerts[variant].links.length);
  for (const link of all) await expectTextContrast(link);
  for (const link of all) {
    await link.hover();
    await expectTextContrast(link, { state: "hovered" });
  }
  await page.mouse.move(0, 0);
}

/**
 * Scenario: at 1280px, where no link wraps, screenshot each link idle and
 * then hovered.
 * Expected: each paints an underline across its label in both states, so a
 * link differs from the text around it by more than color.
 */
async function expectLinksUnderlined(page, variant) {
  await page.setViewportSize({ width: 1280, height: 900 });
  const all = await page.locator(links).all();
  expect(all.length, "Links").toBe(alerts[variant].links.length);
  for (const [index, link] of all.entries()) {
    const label = alerts[variant].links[index];
    await page.mouse.move(0, 0);
    await expectUnderlinePainted(page, link, `"${label}" idle`);
    await link.hover();
    await expectUnderlinePainted(page, link, `"${label}" hovered`);
  }
  await page.mouse.move(0, 0);
}

/**
 * Scenario: at 1280px and at 320px, hide the status icon and compare the
 * pixels.
 * Expected: the icon is painted and contrasts at least 3:1 with the alert's
 * fill behind it. Each failure starts with its viewport width.
 */
const expectIconContrast = (page) =>
  atEachViewport(page, viewports, () => expectIconPainted(page));

/**
 * Scenario: with forced colors emulated, hide the status icon and compare
 * the pixels.
 * Expected: forced colors apply, and the icon is still painted at least 3:1
 * against the alert behind it.
 */
async function expectForcedColorsIconVisible(page) {
  await expectForcedColorsApplied(page);
  await expectIconPainted(page);
}

/**
 * Scenario: with forced colors emulated, at 1280px and at 320px, Tab through
 * every link comparing screenshots before and after each Tab.
 * Expected: forced colors apply, and every link paints its focus ring color
 * on all four sides of each line it fills.
 */
async function expectForcedColorsFocusPainted(page, variant) {
  await expectForcedColorsApplied(page);
  await expectFocusPaintedOnEveryLink(page, variant);
}

describe("default variant", () => {
  test("[SA-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("default");
    await expectFocusPaintedOnEveryLink(page, "default");
  });

  /**
   * Scenario: at 1280px and at 320px, Tab through every link and sample the
   * colors on both sides of each focus ring.
   * Expected: each ring has at least 3:1 contrast with the light gray fill
   * of the site alert around and under the link.
   */
  test(
    "[SA-V02] Focus rings have at least 3:1 contrast with their surroundings",
    { tags: ["SA-LINK-FOCUS-CONTRAST"] },
    async ({ page, openSiteAlert }) => {
      await openSiteAlert("default");
      await expectFocusRingContrastOnEveryLink(page, "default");
    },
  );

  test("[SA-V03] Heading, message and link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("default");
    await expectMessageTextContrast(page, "default");
  });

  test("[SA-V04] Links are underlined idle and hovered", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("default");
    await expectLinksUnderlined(page, "default");
  });

  /**
   * Scenario: with forced colors emulated, at 1280px and at 320px, Tab
   * through every link comparing screenshots before and after each Tab.
   * Expected: forced colors apply and every link paints its focus ring color
   * on all four sides.
   */
  test(
    "[SA-V07] Forced colors keep a focus ring on every link at 1280px and 320px",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openSiteAlert }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openSiteAlert("default");
      await expectForcedColorsFocusPainted(page, "default");
    },
  );
});

describe("info variant", () => {
  test("[SA-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("info");
    await expectFocusPaintedOnEveryLink(page, "info");
  });

  /**
   * Scenario: at 1280px and at 320px, Tab through every link and sample the
   * colors on both sides of each focus ring.
   * Expected: each ring has at least 3:1 contrast with the light blue fill
   * of the site alert around and under the link.
   */
  test(
    "[SA-V02] Focus rings have at least 3:1 contrast with their surroundings",
    { tags: ["SA-LINK-FOCUS-CONTRAST"] },
    async ({ page, openSiteAlert }) => {
      await openSiteAlert("info");
      await expectFocusRingContrastOnEveryLink(page, "info");
    },
  );

  test("[SA-V03] Heading, message and link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("info");
    await expectMessageTextContrast(page, "info");
  });

  test("[SA-V04] Links are underlined idle and hovered", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("info");
    await expectLinksUnderlined(page, "info");
  });

  test("[SA-V05] The status icon has at least 3:1 contrast at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("info");
    await expectIconContrast(page);
  });

  /**
   * Scenario: with forced colors emulated, hide the info icon and compare the
   * pixels.
   * Expected: forced colors apply and the icon stays painted with at least
   * 3:1 contrast against the alert behind it.
   */
  test(
    "[SA-V06] Forced colors keep the status icon visible",
    { tags: ["SA-ICON-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openSiteAlert }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openSiteAlert("info");
      await expectForcedColorsIconVisible(page);
    },
  );
});

describe("emergency variant", () => {
  test("[SA-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency");
    await expectFocusPaintedOnEveryLink(page, "emergency");
  });

  /**
   * Scenario: at 1280px and at 320px, Tab through every link and sample the
   * colors on both sides of each focus ring.
   * Expected: each ring has at least 3:1 contrast with the dark orange fill
   * of the site alert around and under the link.
   */
  test(
    "[SA-V02] Focus rings have at least 3:1 contrast with their surroundings",
    { tags: ["SA-LINK-FOCUS-CONTRAST"] },
    async ({ page, openSiteAlert }) => {
      await openSiteAlert("emergency");
      await expectFocusRingContrastOnEveryLink(page, "emergency");
    },
  );

  test("[SA-V03] Heading, message and link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency");
    await expectMessageTextContrast(page, "emergency");
  });

  test("[SA-V04] Links are underlined idle and hovered", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency");
    await expectLinksUnderlined(page, "emergency");
  });

  test("[SA-V05] The status icon has at least 3:1 contrast at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency");
    await expectIconContrast(page);
  });

  /**
   * Scenario: with forced colors emulated, hide the emergency icon and compare
   * the pixels.
   * Expected: forced colors apply and the icon stays painted with at least
   * 3:1 contrast against the alert behind it.
   */
  test(
    "[SA-V06] Forced colors keep the status icon visible",
    { tags: ["SA-ICON-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openSiteAlert }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openSiteAlert("emergency");
      await expectForcedColorsIconVisible(page);
    },
  );
});

describe("emergency-list variant", () => {
  test("[SA-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-list");
    await expectFocusPaintedOnEveryLink(page, "emergency-list");
  });

  /**
   * Scenario: at 1280px and at 320px, Tab through every link and sample the
   * colors on both sides of each focus ring.
   * Expected: each ring has at least 3:1 contrast with the dark orange fill
   * of the site alert around and under the link.
   */
  test(
    "[SA-V02] Focus rings have at least 3:1 contrast with their surroundings",
    { tags: ["SA-LINK-FOCUS-CONTRAST"] },
    async ({ page, openSiteAlert }) => {
      await openSiteAlert("emergency-list");
      await expectFocusRingContrastOnEveryLink(page, "emergency-list");
    },
  );

  test("[SA-V03] Heading, message and link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-list");
    await expectMessageTextContrast(page, "emergency-list");
  });

  test("[SA-V04] Links are underlined idle and hovered", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-list");
    await expectLinksUnderlined(page, "emergency-list");
  });

  test("[SA-V05] The status icon has at least 3:1 contrast at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-list");
    await expectIconContrast(page);
  });

  /**
   * Scenario: with forced colors emulated, hide the emergency icon and compare
   * the pixels.
   * Expected: forced colors apply and the icon stays painted with at least
   * 3:1 contrast against the alert behind it.
   */
  test(
    "[SA-V06] Forced colors keep the status icon visible",
    { tags: ["SA-ICON-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openSiteAlert }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openSiteAlert("emergency-list");
      await expectForcedColorsIconVisible(page);
    },
  );

  /**
   * Scenario: with forced colors emulated, at 1280px and at 320px, Tab
   * through every link comparing screenshots before and after each Tab.
   * Expected: forced colors apply and every link paints its focus ring color
   * on all four sides.
   */
  test(
    "[SA-V07] Forced colors keep a focus ring on every link at 1280px and 320px",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openSiteAlert }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openSiteAlert("emergency-list");
      await expectForcedColorsFocusPainted(page, "emergency-list");
    },
  );
});

describe("emergency-no-header variant", () => {
  test("[SA-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-no-header");
    await expectFocusPaintedOnEveryLink(page, "emergency-no-header");
  });

  /**
   * Scenario: at 1280px and at 320px, Tab through every link and sample the
   * colors on both sides of each focus ring.
   * Expected: each ring has at least 3:1 contrast with the dark orange fill
   * of the site alert around and under the link.
   */
  test(
    "[SA-V02] Focus rings have at least 3:1 contrast with their surroundings",
    { tags: ["SA-LINK-FOCUS-CONTRAST"] },
    async ({ page, openSiteAlert }) => {
      await openSiteAlert("emergency-no-header");
      await expectFocusRingContrastOnEveryLink(page, "emergency-no-header");
    },
  );

  test("[SA-V03] Heading, message and link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-no-header");
    await expectMessageTextContrast(page, "emergency-no-header");
  });

  test("[SA-V04] Links are underlined idle and hovered", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-no-header");
    await expectLinksUnderlined(page, "emergency-no-header");
  });

  test("[SA-V05] The status icon has at least 3:1 contrast at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-no-header");
    await expectIconContrast(page);
  });

  /**
   * Scenario: with forced colors emulated, hide the emergency icon and compare
   * the pixels.
   * Expected: forced colors apply and the icon stays painted with at least
   * 3:1 contrast against the alert behind it.
   */
  test(
    "[SA-V06] Forced colors keep the status icon visible",
    { tags: ["SA-ICON-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openSiteAlert }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openSiteAlert("emergency-no-header");
      await expectForcedColorsIconVisible(page);
    },
  );
});

describe("emergency-no-icon variant", () => {
  test("[SA-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-no-icon");
    await expectFocusPaintedOnEveryLink(page, "emergency-no-icon");
  });

  /**
   * Scenario: at 1280px and at 320px, Tab through every link and sample the
   * colors on both sides of each focus ring.
   * Expected: each ring has at least 3:1 contrast with the dark orange fill
   * of the site alert around and under the link.
   */
  test(
    "[SA-V02] Focus rings have at least 3:1 contrast with their surroundings",
    { tags: ["SA-LINK-FOCUS-CONTRAST"] },
    async ({ page, openSiteAlert }) => {
      await openSiteAlert("emergency-no-icon");
      await expectFocusRingContrastOnEveryLink(page, "emergency-no-icon");
    },
  );

  test("[SA-V03] Heading, message and link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-no-icon");
    await expectMessageTextContrast(page, "emergency-no-icon");
  });

  test("[SA-V04] Links are underlined idle and hovered", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-no-icon");
    await expectLinksUnderlined(page, "emergency-no-icon");
  });
});

describe("emergency-slim variant", () => {
  test("[SA-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-slim");
    await expectFocusPaintedOnEveryLink(page, "emergency-slim");
  });

  /**
   * Scenario: at 1280px and at 320px, Tab through every link and sample the
   * colors on both sides of each focus ring.
   * Expected: each ring has at least 3:1 contrast with the dark orange fill
   * of the site alert around and under the link.
   */
  test(
    "[SA-V02] Focus rings have at least 3:1 contrast with their surroundings",
    { tags: ["SA-LINK-FOCUS-CONTRAST"] },
    async ({ page, openSiteAlert }) => {
      await openSiteAlert("emergency-slim");
      await expectFocusRingContrastOnEveryLink(page, "emergency-slim");
    },
  );

  test("[SA-V03] Heading, message and link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-slim");
    await expectMessageTextContrast(page, "emergency-slim");
  });

  test("[SA-V04] Links are underlined idle and hovered", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-slim");
    await expectLinksUnderlined(page, "emergency-slim");
  });

  test("[SA-V05] The status icon has at least 3:1 contrast at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-slim");
    await expectIconContrast(page);
  });

  /**
   * Scenario: with forced colors emulated, hide the emergency icon and compare
   * the pixels.
   * Expected: forced colors apply and the icon stays painted with at least
   * 3:1 contrast against the alert behind it.
   */
  test(
    "[SA-V06] Forced colors keep the status icon visible",
    { tags: ["SA-ICON-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openSiteAlert }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openSiteAlert("emergency-slim");
      await expectForcedColorsIconVisible(page);
    },
  );
});
