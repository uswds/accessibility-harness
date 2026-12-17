import { describe } from "vitest";
import { test, expect } from "#components/usa-site-alert/browser.mjs";
import { recordsOf } from "#support/activation.mjs";
import {
  expectNoContextChange,
  observeWindowRequests,
} from "#support/context.mjs";
import { isFocused } from "#support/focus.mjs";
import { links, walkLinks } from "#components/usa-site-alert/site-alert.mjs";

const clicks = recordsOf("siteAlertClicks");

/**
 * Scenario: Tab from the sentinel before the site alert through every link,
 * then once more.
 * Expected: each press reaches the next link in document order, and the last
 * press leaves for the sentinel after the site alert.
 */
async function expectTabOrder(page, variant) {
  await walkLinks(page, variant, undefined, { leave: true });
}

/**
 * Scenario: Shift+Tab from the sentinel after the site alert through every
 * link, then once more.
 * Expected: each press reaches the previous link in document order, and the
 * last press leaves for the sentinel before the site alert.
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
  const all = page.locator(links);
  await walkLinks(page, variant, async (index) => {
    await page.keyboard.press("Enter");
    expect(
      await clicks(page),
      `Enter must activate link ${index + 1} once`,
    ).toEqual(Array.from({ length: index + 1 }, (_, link) => link));
    expect(
      await isFocused(all.nth(index)),
      `Focus must stay on link ${index + 1}`,
    ).toBe(true);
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

for (const shownVariant of ["default", "emergency-list"]) {
  describe(`${shownVariant} variant`, () => {
    test("[SA-K01] Tab reaches every link in order and then leaves", async ({
      page,
      openSiteAlert,
    }) => {
      await openSiteAlert(shownVariant);
      await expectTabOrder(page, shownVariant);
    });

    test("[SA-K02] Shift+Tab reaches every link in reverse order and then leaves", async ({
      page,
      openSiteAlert,
    }) => {
      await openSiteAlert(shownVariant);
      await expectReverseTabOrder(page, shownVariant);
    });

    test("[SA-K03] Enter activates each focused link once", async ({
      page,
      openSiteAlert,
    }) => {
      await openSiteAlert(shownVariant);
      await expectEnterActivates(page, shownVariant);
    });

    test("[SA-K04] Focusing each link leaves the page context unchanged", async ({
      page,
      openSiteAlert,
    }) => {
      await observeWindowRequests(page);
      await openSiteAlert(shownVariant);
      await expectFocusKeepsContext(page, shownVariant);
    });
  });
}

for (const shownVariant of [
  "info",
  "emergency",
  "emergency-no-header",
  "emergency-no-icon",
  "emergency-slim",
]) {
  describe(`${shownVariant} variant`, () => {
    test("[SA-K01] Tab reaches every link in order and then leaves", async ({
      page,
      openSiteAlert,
    }) => {
      await openSiteAlert(shownVariant);
      await expectTabOrder(page, shownVariant);
    });
  });
}
