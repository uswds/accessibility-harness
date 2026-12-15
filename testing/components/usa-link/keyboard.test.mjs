import { describe } from "vitest";
import { test, expect } from "#components/usa-link/browser.mjs";
import {
  expectNoContextChange,
  observeWindowRequests,
  windowRequests,
} from "#support/context.mjs";
import {
  focusedLinkIndex,
  layouts,
  linkClicks,
  routeExternalLinks,
  walkLinks,
} from "#components/usa-link/links.mjs";

/**
 * Scenario: Tab from the sentinel before the example through every link,
 * then once more.
 * Expected: each press reaches the next link in document order, and the last
 * press leaves for the sentinel after the example.
 */
async function expectTabOrder(page, variant) {
  await walkLinks(page, variant, undefined, { leave: true });
}

/**
 * Scenario: Shift+Tab from the sentinel after the example through every
 * link, then once more.
 * Expected: each press reaches the previous link in document order, and the
 * last press leaves for the sentinel before the example.
 */
async function expectReverseTabOrder(page, variant) {
  await walkLinks(page, variant, undefined, { key: "Shift+Tab", leave: true });
}

/**
 * Scenario: with the external site answered offline, Tab to each link in
 * turn and press Enter.
 * Expected: each Enter activates the focused link once, and focus stays on
 * it.
 */
async function expectEnterActivates(page, variant) {
  const external = await routeExternalLinks(page);
  const opened = [];
  await walkLinks(page, variant, async (index) => {
    const link = layouts[variant][index];
    await page.keyboard.press("Enter");
    // Firefox drops a key pressed while a new tab is still opening.
    if (link.external === "new-tab") {
      opened.push(link.href);
      await expect
        .poll(external.opened, {
          message: `Tabs opened after Enter on link ${index + 1}`,
        })
        .toEqual(opened);
    }
    expect(
      await linkClicks(page),
      `Enter must activate link ${index + 1} once`,
    ).toEqual(Array.from({ length: index + 1 }, (_, position) => position));
    expect(
      await focusedLinkIndex(page),
      `Focus must stay on link ${index + 1}`,
    ).toBe(index);
  });
}

/**
 * Scenario: with the external site answered offline, Tab to each link in
 * turn and press Enter, recording the requests the page makes, its
 * window.open calls and the tabs that open. Call observeWindowRequests
 * before the fixture loads.
 * Expected: the link whose hidden label says it opens in a new tab opens one
 * tab at its href, every other external link requests its href in the same
 * tab, a link to `javascript:void(0);` does neither, and no link calls
 * window.open, so each link does what its name announces.
 */
async function expectNewTabOnlyWhereNamed(page, variant) {
  const external = await routeExternalLinks(page);
  const requested = [];
  const opened = [];
  await walkLinks(page, variant, async (index) => {
    const link = layouts[variant][index];
    await page.keyboard.press("Enter");
    if (link.external === "new-tab") opened.push(link.href);
    else if (link.external) requested.push(link.href);
    const message = `Tabs opened after Enter on link ${index + 1}`;
    // Waits first for what the link should do, then checks the rest. A
    // window.open call in a click handler is counted before the link's own
    // request, but its tab can be listed later.
    if (link.external === "new-tab") await external.expectTabs(opened, message);
    await expect
      .poll(external.requested, {
        message: `Same-tab requests after Enter on link ${index + 1}`,
      })
      .toEqual(requested);
    expect(
      await windowRequests(page),
      `Window requests after Enter on link ${index + 1}`,
    ).toBe(0);
    if (link.external !== "new-tab") await external.expectTabs(opened, message);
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
  test("[LK-K01] Tab reaches every link in order and then leaves", async ({
    page,
    openLink,
  }) => {
    await openLink("default");
    await expectTabOrder(page, "default");
  });

  test("[LK-K02] Shift+Tab reaches every link in reverse order and then leaves", async ({
    page,
    openLink,
  }) => {
    await openLink("default");
    await expectReverseTabOrder(page, "default");
  });

  test("[LK-K03] Enter activates each focused link once", async ({
    page,
    openLink,
  }) => {
    await openLink("default");
    await expectEnterActivates(page, "default");
  });

  test("[LK-K04] Enter opens a new tab only from the link whose name says it does", async ({
    page,
    openLink,
  }) => {
    await observeWindowRequests(page);
    await openLink("default");
    await expectNewTabOnlyWhereNamed(page, "default");
  });

  test("[LK-K05] Focusing each link leaves the page context unchanged", async ({
    page,
    openLink,
  }) => {
    await observeWindowRequests(page);
    await openLink("default");
    await expectFocusKeepsContext(page, "default");
  });
});

describe("consumer long-labels example", () => {
  test("[LK-K01] Tab reaches every link in order and then leaves", async ({
    page,
    openLink,
  }) => {
    await openLink("long-labels");
    await expectTabOrder(page, "long-labels");
  });

  test("[LK-K02] Shift+Tab reaches every link in reverse order and then leaves", async ({
    page,
    openLink,
  }) => {
    await openLink("long-labels");
    await expectReverseTabOrder(page, "long-labels");
  });

  test("[LK-K03] Enter activates each focused link once", async ({
    page,
    openLink,
  }) => {
    await openLink("long-labels");
    await expectEnterActivates(page, "long-labels");
  });

  test("[LK-K04] Enter opens a new tab only from the link whose name says it does", async ({
    page,
    openLink,
  }) => {
    await observeWindowRequests(page);
    await openLink("long-labels");
    await expectNewTabOnlyWhereNamed(page, "long-labels");
  });

  test("[LK-K05] Focusing each link leaves the page context unchanged", async ({
    page,
    openLink,
  }) => {
    await observeWindowRequests(page);
    await openLink("long-labels");
    await expectFocusKeepsContext(page, "long-labels");
  });
});
