import { describe } from "vitest";
import { test, expect } from "#components/usa-collection/browser.mjs";
import {
  expectNoContextChange,
  observeWindowRequests,
} from "#support/context.mjs";
import {
  activations,
  focusedLinkIndex,
  walkLinks,
} from "#components/usa-collection/collection.mjs";

/**
 * Scenario: Tab from the sentinel before the collection through every title
 * link, then once more.
 * Expected: each press reaches the next title link in document order, with
 * no stop on a picture, date, description or tag, and the last press leaves
 * for the sentinel after the collection.
 */
async function expectTabOrder(page, variant) {
  await walkLinks(page, variant, undefined, { leave: true });
}

/**
 * Scenario: Shift+Tab from the sentinel after the collection through every
 * title link, then once more.
 * Expected: each press reaches the previous title link in document order,
 * and the last press leaves for the sentinel before the collection.
 */
async function expectReverseTabOrder(page, variant) {
  await walkLinks(page, variant, undefined, { key: "Shift+Tab", leave: true });
}

/**
 * Scenario: Tab to each title link in turn and press Enter.
 * Expected: each Enter activates the focused link once, and focus stays on
 * it.
 */
async function expectEnterActivates(page, variant) {
  await walkLinks(page, variant, async (index) => {
    await page.keyboard.press("Enter");
    expect(
      await activations(page),
      `Enter must activate link ${index + 1} once`,
    ).toEqual(Array.from({ length: index + 1 }, (_, link) => link));
    expect(
      await focusedLinkIndex(page),
      `Focus must stay on link ${index + 1}`,
    ).toBe(index);
  });
}

/**
 * Scenario: Tab through every title link, observing the page context.
 * Expected: focus alone opens no window and changes neither the URL nor the
 * document.
 */
async function expectFocusKeepsContext(page, variant) {
  await expectNoContextChange(page, () => walkLinks(page, variant));
}

describe("default variant", () => {
  test("[CL-K01] Tab reaches every title link in order and then leaves", async ({
    page,
    openCollection,
  }) => {
    await openCollection("default");
    await expectTabOrder(page, "default");
  });

  test("[CL-K02] Shift+Tab reaches every title link in reverse order and then leaves", async ({
    page,
    openCollection,
  }) => {
    await openCollection("default");
    await expectReverseTabOrder(page, "default");
  });

  test("[CL-K03] Enter activates each focused title link once", async ({
    page,
    openCollection,
  }) => {
    await openCollection("default");
    await expectEnterActivates(page, "default");
  });

  test("[CL-K04] Focusing each title link leaves the page context unchanged", async ({
    page,
    openCollection,
  }) => {
    await observeWindowRequests(page);
    await openCollection("default");
    await expectFocusKeepsContext(page, "default");
  });
});

describe("fancy-date variant", () => {
  test("[CL-K01] Tab reaches every title link in order and then leaves", async ({
    page,
    openCollection,
  }) => {
    await openCollection("fancy-date");
    await expectTabOrder(page, "fancy-date");
  });
});

describe("media variant", () => {
  test("[CL-K01] Tab reaches every title link in order and then leaves", async ({
    page,
    openCollection,
  }) => {
    await openCollection("media");
    await expectTabOrder(page, "media");
  });

  test("[CL-K02] Shift+Tab reaches every title link in reverse order and then leaves", async ({
    page,
    openCollection,
  }) => {
    await openCollection("media");
    await expectReverseTabOrder(page, "media");
  });
});

describe("only-headers variant", () => {
  test("[CL-K01] Tab reaches every title link in order and then leaves", async ({
    page,
    openCollection,
  }) => {
    await openCollection("only-headers");
    await expectTabOrder(page, "only-headers");
  });

  test("[CL-K02] Shift+Tab reaches every title link in reverse order and then leaves", async ({
    page,
    openCollection,
  }) => {
    await openCollection("only-headers");
    await expectReverseTabOrder(page, "only-headers");
  });

  test("[CL-K03] Enter activates each focused title link once", async ({
    page,
    openCollection,
  }) => {
    await openCollection("only-headers");
    await expectEnterActivates(page, "only-headers");
  });

  test("[CL-K04] Focusing each title link leaves the page context unchanged", async ({
    page,
    openCollection,
  }) => {
    await observeWindowRequests(page);
    await openCollection("only-headers");
    await expectFocusKeepsContext(page, "only-headers");
  });
});
