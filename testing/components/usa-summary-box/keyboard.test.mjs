import { describe } from "vitest";
import { test, expect } from "#components/usa-summary-box/browser.mjs";
import {
  expectNoContextChange,
  observeWindowRequests,
} from "#support/context.mjs";
import {
  clicks,
  focusedLinkIndex,
  walkLinks,
} from "#components/usa-summary-box/summary-box.mjs";

/**
 * Scenario: Tab from the sentinel before the summary box through every link,
 * then once more.
 * Expected: each press reaches the next link in reading order, the two links
 * in one item one after the other, and the last press leaves for the sentinel
 * after the summary box.
 */
async function expectTabOrder(page) {
  await walkLinks(page, undefined, { leave: true });
}

/**
 * Scenario: Shift+Tab from the sentinel after the summary box through every
 * link, then once more.
 * Expected: each press reaches the previous link in reading order, and the
 * last press leaves for the sentinel before the summary box.
 */
async function expectReverseTabOrder(page) {
  await walkLinks(page, undefined, { key: "Shift+Tab", leave: true });
}

/**
 * Scenario: Tab to each link in turn and press Enter.
 * Expected: each Enter activates the focused link once, and focus stays on
 * it.
 */
async function expectEnterActivates(page) {
  await walkLinks(page, async (index) => {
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
async function expectFocusKeepsContext(page) {
  await expectNoContextChange(page, () => walkLinks(page));
}

describe("default variant", () => {
  test("[SB-K01] Tab reaches every link in order and then leaves", async ({
    page,
    openSummaryBox,
  }) => {
    await openSummaryBox("default");
    await expectTabOrder(page);
  });

  test("[SB-K02] Shift+Tab reaches every link in reverse order and then leaves", async ({
    page,
    openSummaryBox,
  }) => {
    await openSummaryBox("default");
    await expectReverseTabOrder(page);
  });

  test("[SB-K03] Enter activates each focused link once", async ({
    page,
    openSummaryBox,
  }) => {
    await openSummaryBox("default");
    await expectEnterActivates(page);
  });

  test("[SB-K04] Focusing each link leaves the page context unchanged", async ({
    page,
    openSummaryBox,
  }) => {
    await observeWindowRequests(page);
    await openSummaryBox("default");
    await expectFocusKeepsContext(page);
  });
});
