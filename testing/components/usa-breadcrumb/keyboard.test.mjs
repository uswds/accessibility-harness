import { describe } from "vitest";
import { test, expect } from "#components/usa-breadcrumb/browser.mjs";
import { recordsOf } from "#support/activation.mjs";
import {
  expectNoContextChange,
  observeWindowRequests,
} from "#support/context.mjs";
import {
  focusedLinkIndex,
  walkLinks,
} from "#components/usa-breadcrumb/breadcrumb.mjs";

const clicks = recordsOf("breadcrumbClicks");

/**
 * Scenario: at 1280px, where the whole trail shows, Tab from the sentinel
 * before the breadcrumb through every link, then once more.
 * Expected: each press reaches the next link in document order, from Home
 * down, and the last press leaves for the sentinel after the breadcrumb. The
 * current page is plain text and takes no focus.
 */
async function expectTabOrder(page, variant) {
  await walkLinks(page, variant, undefined, { leave: true });
}

/**
 * Scenario: at 1280px, Shift+Tab from the sentinel after the breadcrumb
 * through every link, then once more.
 * Expected: each press reaches the previous link in document order, and the
 * last press leaves for the sentinel before the breadcrumb.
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
  test("[BC-K01] Tab reaches every link in order and then leaves", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("default");
    await expectTabOrder(page, "default");
  });

  test("[BC-K02] Shift+Tab reaches every link in reverse order and then leaves", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("default");
    await expectReverseTabOrder(page, "default");
  });

  test("[BC-K03] Enter activates each focused link once", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("default");
    await expectEnterActivates(page, "default");
  });

  test("[BC-K04] Focusing each link leaves the page context unchanged", async ({
    page,
    openBreadcrumb,
  }) => {
    await observeWindowRequests(page);
    await openBreadcrumb("default");
    await expectFocusKeepsContext(page, "default");
  });
});

describe("truncate variant", () => {
  test("[BC-K01] Tab reaches every link in order and then leaves", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("truncate");
    await expectTabOrder(page, "truncate");
  });

  test("[BC-K02] Shift+Tab reaches every link in reverse order and then leaves", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("truncate");
    await expectReverseTabOrder(page, "truncate");
  });
});

describe("metadata integration", () => {
  test("[BC-K01] Tab reaches every link in order and then leaves", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("metadata");
    await expectTabOrder(page, "metadata");
  });

  test("[BC-K02] Shift+Tab reaches every link in reverse order and then leaves", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("metadata");
    await expectReverseTabOrder(page, "metadata");
  });

  test("[BC-K03] Enter activates each focused link once", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("metadata");
    await expectEnterActivates(page, "metadata");
  });

  test("[BC-K04] Focusing each link leaves the page context unchanged", async ({
    page,
    openBreadcrumb,
  }) => {
    await observeWindowRequests(page);
    await openBreadcrumb("metadata");
    await expectFocusKeepsContext(page, "metadata");
  });
});
