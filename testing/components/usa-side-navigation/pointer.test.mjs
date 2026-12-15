import { describe } from "vitest";
import { test, expect } from "#components/usa-side-navigation/browser.mjs";
import { recordsOf } from "#support/activation.mjs";
import { expectLabelsInNames, pressAndRelease } from "#support/pointer.mjs";
import { expectTargetSizeMinimum } from "#support/target-size.mjs";
import { layouts, links } from "#components/usa-side-navigation/sidenav.mjs";
import { viewports } from "#components/usa-side-navigation/assertions.mjs";

const clicks = recordsOf("sidenavClicks");

/**
 * Scenario: at 1280px and at 320px, measure every link, nested links
 * included.
 * Expected: each is an uncovered 24px square, or its 24px spacing circle
 * meets no other link.
 */
async function expectLinksLargeEnough(page, variant) {
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await expectTargetSizeMinimum(page.locator(links), {
      minimumCount: layouts[variant].length,
    });
  }
}

/**
 * Scenario: press the mouse on each link, move to the page corner and
 * release; then press and release on the link.
 * Expected: nothing is activated on the press or the cancelled release; a
 * release on the link activates it once.
 */
async function expectPressCancels(page, variant) {
  const all = page.locator(links);
  const activated = [];
  for (const [index, { label }] of layouts[variant].entries()) {
    const pending = async () =>
      expect(
        await clicks(page),
        `Pressing "${label}" must not activate it`,
      ).toEqual(activated);
    await pressAndRelease(page, all.nth(index), true, pending);
    expect(
      await clicks(page),
      `Releasing off "${label}" must not activate it`,
    ).toEqual(activated);
    await pressAndRelease(page, all.nth(index), false, pending);
    activated.push(index);
    expect(
      await clicks(page),
      `Releasing on "${label}" must activate it once`,
    ).toEqual(activated);
  }
}

/**
 * Scenario: compare each link's accessible name with its visible text.
 * Expected: every name contains the text shown, so speech input can say
 * what it sees.
 */
async function expectNamesContainLabels(page) {
  await expectLabelsInNames(page, { fields: [], buttons: page.locator(links) });
}

describe("default variant", () => {
  test("[SN-P01] Links are at least 24px or spaced apart at 1280px and 320px", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("default");
    await expectLinksLargeEnough(page, "default");
  });

  test("[SN-P02] A link activates only when the mouse is released on it", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("default");
    await expectPressCancels(page, "default");
  });

  test("[SN-P03] Accessible names contain the visible labels", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("default");
    await expectNamesContainLabels(page);
  });
});

describe("one-level variant", () => {
  test("[SN-P01] Links are at least 24px or spaced apart at 1280px and 320px", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("one-level");
    await expectLinksLargeEnough(page, "one-level");
  });
});

describe("two-levels variant", () => {
  test("[SN-P01] Links are at least 24px or spaced apart at 1280px and 320px", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("two-levels");
    await expectLinksLargeEnough(page, "two-levels");
  });

  test("[SN-P02] A link activates only when the mouse is released on it", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("two-levels");
    await expectPressCancels(page, "two-levels");
  });
});

describe("three-levels variant", () => {
  test("[SN-P01] Links are at least 24px or spaced apart at 1280px and 320px", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("three-levels");
    await expectLinksLargeEnough(page, "three-levels");
  });

  test("[SN-P02] A link activates only when the mouse is released on it", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("three-levels");
    await expectPressCancels(page, "three-levels");
  });

  test("[SN-P03] Accessible names contain the visible labels", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("three-levels");
    await expectNamesContainLabels(page);
  });
});
