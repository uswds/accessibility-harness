import { describe } from "vitest";
import { test, expect } from "#components/usa-side-navigation/browser.mjs";
import {
  expectFocusRingContrastOnFocused,
  expectPaintContrast,
  expectTextContrast,
  paintRemovedBy,
} from "#support/color.mjs";
import { expectForcedColorsApplied } from "#support/forced-colors.mjs";
import {
  currentLinks,
  hideCurrentBar,
  layouts,
  linkSelector,
  links,
  walkLinks,
} from "#components/usa-side-navigation/sidenav.mjs";
import {
  expectFocusPaintedOnEveryLink,
  expectForcedColorsKeepCurrentDistinct,
  fontWeight,
  viewports,
} from "#components/usa-side-navigation/assertions.mjs";

/**
 * Scenario: at 1280px and at 320px, Tab through every link, sampling the
 * pixels just inside and just outside each focus ring.
 * Expected: the ring contrasts at least 3:1 with both.
 */
async function expectFocusRingContrastOnEveryLink(page, variant) {
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await walkLinks(page, variant, () =>
      expectFocusRingContrastOnFocused(page),
    );
  }
}

/**
 * Scenario: every link idle, then each hovered in turn.
 * Expected: its text is at least 4.5:1 against its background in both
 * states.
 */
async function expectLinkTextContrast(page, variant) {
  const all = await page.locator(links).all();
  expect(all.length, "Links").toBe(layouts[variant].length);
  for (const link of all) await expectTextContrast(link);
  for (const link of all) {
    await link.hover();
    await expectTextContrast(link, { state: "hovered" });
  }
  await page.mouse.move(0, 0);
}

// The CSS that removes any ::after bar from link `index` alone, so a
// neighbor's bar in the screenshot margin does not count.
const hideBarOn = async (page, index) =>
  `${await linkSelector(page, index)}::after { display: none !important; }`;

/**
 * Scenario: with the pointer away from the links, compare each link styled as
 * current with every other link.
 * Expected: each current link is at least 300 heavier than every other link,
 * a current link in the top list also shows a bar, and no other link shows
 * one, so the current page never depends on color alone.
 */
async function expectCurrentNotColorOnly(page, variant) {
  await page.mouse.move(0, 0);
  const all = page.locator(links);
  const layout = layouts[variant];
  expect(await page.locator(currentLinks).count(), "Current links").toBe(
    layout.filter(({ current }) => current).length,
  );
  for (const [index, { label, level, current }] of layout.entries()) {
    const bar = await paintRemovedBy(
      page,
      all.nth(index),
      await hideBarOn(page, index),
    );
    if (!current) {
      expect(bar.count, `"${label}" must not show the current bar`).toBe(0);
      continue;
    }
    if (level === 1)
      expect(
        bar.count,
        "The current link's bar must be painted",
      ).toBeGreaterThan(20);
    const weight = await fontWeight(all.nth(index));
    for (const [other, item] of layout.entries())
      if (!item.current)
        expect(
          weight - (await fontWeight(all.nth(other))),
          `The current link "${label}" must be bolder than link ${other + 1}`,
        ).toBeGreaterThanOrEqual(300);
  }
}

/**
 * Scenario: at 1280px and at 320px, remove the bar from the current link in
 * the top list and compare the pixels.
 * Expected: the bar contrasts at least 3:1 with the background beside it.
 */
async function expectCurrentBarContrast(page) {
  const current = page.locator(".usa-sidenav > li > .usa-current");
  expect(await current.count(), "Current links in the top list").toBe(1);
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await expectPaintContrast(page, current, hideCurrentBar, "Current bar");
  }
}

/**
 * Scenario: with forced colors emulated, at 1280px and at 320px, Tab through
 * every link comparing screenshots before and after each Tab.
 * Expected: forced colors apply, and every link paints its focus ring color
 * on all four sides.
 */
async function expectForcedColorsFocusPainted(page, variant) {
  await expectForcedColorsApplied(page);
  await expectFocusPaintedOnEveryLink(page, variant);
}

describe("default variant", () => {
  test("[SN-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("default");
    await expectFocusPaintedOnEveryLink(page, "default");
  });

  test("[SN-V02] Focus rings have at least 3:1 contrast with their surroundings", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("default");
    await expectFocusRingContrastOnEveryLink(page, "default");
  });

  test("[SN-V03] Link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("default");
    await expectLinkTextContrast(page, "default");
  });

  test("[SN-V04] The current link does not rely on color alone", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("default");
    await expectCurrentNotColorOnly(page, "default");
  });

  test("[SN-V05] The current bar has at least 3:1 contrast at 1280px and 320px", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("default");
    await expectCurrentBarContrast(page);
  });
});

describe("one-level variant", () => {
  test("[SN-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("one-level");
    await expectFocusPaintedOnEveryLink(page, "one-level");
  });

  test("[SN-V04] The current link does not rely on color alone", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("one-level");
    await expectCurrentNotColorOnly(page, "one-level");
  });
});

describe("two-levels variant", () => {
  test("[SN-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("two-levels");
    await expectFocusPaintedOnEveryLink(page, "two-levels");
  });

  test("[SN-V02] Focus rings have at least 3:1 contrast with their surroundings", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("two-levels");
    await expectFocusRingContrastOnEveryLink(page, "two-levels");
  });

  test("[SN-V03] Link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("two-levels");
    await expectLinkTextContrast(page, "two-levels");
  });

  test("[SN-V04] The current links do not rely on color alone", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("two-levels");
    await expectCurrentNotColorOnly(page, "two-levels");
  });

  /**
   * Scenario: with forced colors emulated, compare the current parent and
   * child links with the others.
   * Expected: forced colors apply and both current links stay bolder than
   * every other link.
   */
  test(
    "[SN-V07] Forced colors keep the current links bolder than the others",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openSideNavigation }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openSideNavigation("two-levels");
      await expectForcedColorsKeepCurrentDistinct(page, "two-levels");
    },
  );
});

describe("three-levels variant", () => {
  test("[SN-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("three-levels");
    await expectFocusPaintedOnEveryLink(page, "three-levels");
  });

  test("[SN-V02] Focus rings have at least 3:1 contrast with their surroundings", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("three-levels");
    await expectFocusRingContrastOnEveryLink(page, "three-levels");
  });

  test("[SN-V03] Link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("three-levels");
    await expectLinkTextContrast(page, "three-levels");
  });

  test("[SN-V04] The current links do not rely on color alone", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("three-levels");
    await expectCurrentNotColorOnly(page, "three-levels");
  });

  /**
   * Scenario: with forced colors emulated, compare the current parent and
   * grandchild links with the others.
   * Expected: forced colors apply and both current links stay bolder than
   * every other link.
   */
  test(
    "[SN-V07] Forced colors keep the current links bolder than the others",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openSideNavigation }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openSideNavigation("three-levels");
      await expectForcedColorsKeepCurrentDistinct(page, "three-levels");
    },
  );

  /**
   * Scenario: with forced colors emulated, at 1280px and at 320px, Tab
   * through all nine links comparing screenshots before and after each Tab.
   * Expected: forced colors apply and every link paints its focus ring color
   * on all four sides.
   */
  test(
    "[SN-V06] Forced colors keep a focus ring on every link at 1280px and 320px",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openSideNavigation }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openSideNavigation("three-levels");
      await expectForcedColorsFocusPainted(page, "three-levels");
    },
  );
});
