import { describe } from "vitest";
import { test, expect } from "#components/usa-side-navigation/browser.mjs";
import { recordsOf } from "#support/activation.mjs";
import {
  expectNoContextChange,
  observeWindowRequests,
} from "#support/context.mjs";
import {
  focusedLinkIndex,
  walkLinks,
} from "#components/usa-side-navigation/sidenav.mjs";

const clicks = recordsOf("sidenavClicks");

/**
 * Scenario: Tab from the sentinel before the side navigation through every
 * link, then once more.
 * Expected: each press reaches the next link in document order, nested links
 * right after their parent, and the last press leaves for the sentinel after
 * the side navigation.
 */
async function expectTabOrder(page, variant) {
  await walkLinks(page, variant, undefined, { leave: true });
}

/**
 * Scenario: Shift+Tab from the sentinel after the side navigation through
 * every link, then once more.
 * Expected: each press reaches the previous link in document order, and the
 * last press leaves for the sentinel before the side navigation.
 */
async function expectReverseTabOrder(page, variant) {
  await walkLinks(page, variant, undefined, { key: "Shift+Tab", leave: true });
}

/**
 * Scenario: Tab to each link in turn and press Enter.
 * Expected: each Enter activates the focused link once, and focus stays on
 * it.
 */
async function expectEnterActivates(page, variant) {
  await walkLinks(page, variant, async (index) => {
    await page.keyboard.press("Enter");
    expect(
      await clicks(page),
      `Enter must activate link ${index + 1} once`,
    ).toEqual(Array.from({ length: index + 1 }, (_, link) => link));
    expect(
      await focusedLinkIndex(page),
      `Focus must stay on link ${index + 1}`,
    ).toBe(index);
  });
}

/**
 * Scenario: Tab through every link, observing the page context.
 * Expected: focus alone opens no window and changes neither the URL nor the
 * document.
 */
async function expectFocusKeepsContext(page, variant) {
  await expectNoContextChange(page, () => walkLinks(page, variant));
}

describe("default variant", () => {
  test("[SN-K01] Tab reaches every link in order and then leaves", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("default");
    await expectTabOrder(page, "default");
  });

  test("[SN-K02] Shift+Tab reaches every link in reverse order and then leaves", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("default");
    await expectReverseTabOrder(page, "default");
  });

  test("[SN-K03] Enter activates each focused link once", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("default");
    await expectEnterActivates(page, "default");
  });

  test("[SN-K04] Focusing each link leaves the page context unchanged", async ({
    page,
    openSideNavigation,
  }) => {
    await observeWindowRequests(page);
    await openSideNavigation("default");
    await expectFocusKeepsContext(page, "default");
  });
});

describe("one-level variant", () => {
  test("[SN-K01] Tab reaches every link in order and then leaves", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("one-level");
    await expectTabOrder(page, "one-level");
  });
});

describe("two-levels variant", () => {
  test("[SN-K01] Tab reaches every link in order and then leaves", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("two-levels");
    await expectTabOrder(page, "two-levels");
  });

  test("[SN-K02] Shift+Tab reaches every link in reverse order and then leaves", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("two-levels");
    await expectReverseTabOrder(page, "two-levels");
  });

  test("[SN-K03] Enter activates each focused link once", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("two-levels");
    await expectEnterActivates(page, "two-levels");
  });
});

describe("three-levels variant", () => {
  test("[SN-K01] Tab reaches every link in order and then leaves", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("three-levels");
    await expectTabOrder(page, "three-levels");
  });

  test("[SN-K02] Shift+Tab reaches every link in reverse order and then leaves", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("three-levels");
    await expectReverseTabOrder(page, "three-levels");
  });

  test("[SN-K03] Enter activates each focused link once", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("three-levels");
    await expectEnterActivates(page, "three-levels");
  });

  test("[SN-K04] Focusing each link leaves the page context unchanged", async ({
    page,
    openSideNavigation,
  }) => {
    await observeWindowRequests(page);
    await openSideNavigation("three-levels");
    await expectFocusKeepsContext(page, "three-levels");
  });
});
