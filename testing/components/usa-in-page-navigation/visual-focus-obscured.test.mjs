import { describe } from "vitest";
import { createBrowserTest, expect } from "#support/browser.mjs";
import {
  expectFocusPaintedOnFocused,
  expectFocusRingContrastOnFocused,
} from "#support/color.mjs";
import { focusedDescription, isFocused } from "#support/focus.mjs";
import { expectClearOfStickyHeader } from "#support/layout.mjs";
import { unfocusedShot } from "#support/pixels.mjs";
import { startFixtureServer } from "#components/usa-in-page-navigation/fixture.mjs";
import {
  jumpWithEnter,
  linkLabels,
  navLinks,
  titleHeading,
} from "#components/usa-in-page-navigation/navigation.mjs";

// The suite's browser.mjs starts the stock server for every file that
// imports it. This file alone opens the sticky header example, so it alone
// starts a server that compiles that build before any test runs.
const test = createBrowserTest({
  startFixtureServer: () => startFixtureServer({ stickyHeader: true }),
  readySelector: ".usa-in-page-nav-container",
  openFixture: "openInPageNavigation",
});

/**
 * Scenario: on the sticky header example, Tab to the fourth link, press
 * Enter and wait for the scroll to end.
 * Expected: the focused section heading sits below the pinned header with
 * nothing covering it, and its focus ring paints on all four sides with at
 * least 3:1 contrast against what surrounds it.
 */
async function expectJumpedSectionClear(page) {
  const { section } = await jumpWithEnter(page, 3);
  expect(
    await isFocused(section),
    `Enter must move focus to the section heading, not ${await focusedDescription(page)}`,
  ).toBe(true);
  await expectClearOfStickyHeader(section);
  const before = await unfocusedShot(page);
  await expectFocusPaintedOnFocused(page, before);
  await expectFocusRingContrastOnFocused(page);
}

/**
 * Scenario: on the sticky header example, jump to the last section with
 * Enter, then Shift+Tab back through every link and the title.
 * Expected: while the page is scrolled, the sticky navigation keeps each
 * focused link and the title below the pinned header with nothing covering
 * it.
 */
async function expectFocusedLinksClear(page) {
  const links = await navLinks(page).all();
  expect(links.length, "Navigation links").toBe(
    linkLabels["sticky-header"].length,
  );
  await jumpWithEnter(page, links.length - 1);
  for (const target of [...links.reverse(), titleHeading(page)]) {
    await page.keyboard.press("Shift+Tab");
    expect(
      await isFocused(target),
      `Shift+Tab must reach the previous navigation item, not ${await focusedDescription(page)}`,
    ).toBe(true);
    await expectClearOfStickyHeader(target);
  }
}

describe("consumer sticky header example", () => {
  test("[IP-V08] Enter moves focus to a section heading below the sticky header", async ({
    page,
    openInPageNavigation,
  }) => {
    await openInPageNavigation("sticky-header");
    await expectJumpedSectionClear(page);
  });

  test("[IP-V09] Focused links stay visible below the sticky header", async ({
    page,
    openInPageNavigation,
  }) => {
    await openInPageNavigation("sticky-header");
    await expectFocusedLinksClear(page);
  });
});
