import { describe } from "vitest";
import { test, expect } from "#components/usa-identifier/browser.mjs";
import {
  expectNoContextChange,
  observeWindowRequests,
} from "#support/context.mjs";
import {
  clicks,
  focusedLinkIndex,
  walkLinks,
} from "#components/usa-identifier/identifier.mjs";

/**
 * Scenario: Tab from the sentinel before the identifier through every link,
 * then once more.
 * Expected: each press reaches the next link in document order, logos
 * first, then the disclaimer, required and USA.gov links, and the last press
 * leaves for the sentinel after the identifier.
 */
async function expectTabOrder(page, variant) {
  await walkLinks(page, variant, undefined, { leave: true });
}

/**
 * Scenario: Shift+Tab from the sentinel after the identifier through every
 * link, then once more.
 * Expected: each press reaches the previous link in document order, and the
 * last press leaves for the sentinel before the identifier.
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
  test("[ID-K01] Tab reaches every link in order and then leaves", async ({
    page,
    openIdentifier,
  }) => {
    await openIdentifier("default");
    await expectTabOrder(page, "default");
  });

  test("[ID-K02] Shift+Tab reaches every link in reverse order and then leaves", async ({
    page,
    openIdentifier,
  }) => {
    await openIdentifier("default");
    await expectReverseTabOrder(page, "default");
  });

  test("[ID-K03] Enter activates each focused link once", async ({
    page,
    openIdentifier,
  }) => {
    await openIdentifier("default");
    await expectEnterActivates(page, "default");
  });

  test("[ID-K04] Focusing each link leaves the page context unchanged", async ({
    page,
    openIdentifier,
  }) => {
    await observeWindowRequests(page);
    await openIdentifier("default");
    await expectFocusKeepsContext(page, "default");
  });
});

describe("default-spanish variant", () => {
  test("[ID-K01] Tab reaches every link in order and then leaves", async ({
    page,
    openIdentifier,
  }) => {
    await openIdentifier("default-spanish");
    await expectTabOrder(page, "default-spanish");
  });
});

describe("multiple-logos variant", () => {
  test("[ID-K01] Tab reaches both logos and every link in order and then leaves", async ({
    page,
    openIdentifier,
  }) => {
    await openIdentifier("multiple-logos");
    await expectTabOrder(page, "multiple-logos");
  });

  test("[ID-K02] Shift+Tab reaches every link and both logos in reverse order and then leaves", async ({
    page,
    openIdentifier,
  }) => {
    await openIdentifier("multiple-logos");
    await expectReverseTabOrder(page, "multiple-logos");
  });

  test("[ID-K03] Enter activates each focused logo and link once", async ({
    page,
    openIdentifier,
  }) => {
    await openIdentifier("multiple-logos");
    await expectEnterActivates(page, "multiple-logos");
  });
});

describe("multiple-logos-spanish variant", () => {
  test("[ID-K01] Tab reaches both logos and every link in order and then leaves", async ({
    page,
    openIdentifier,
  }) => {
    await openIdentifier("multiple-logos-spanish");
    await expectTabOrder(page, "multiple-logos-spanish");
  });

  test("[ID-K04] Focusing each logo and link leaves the page context unchanged", async ({
    page,
    openIdentifier,
  }) => {
    await observeWindowRequests(page);
    await openIdentifier("multiple-logos-spanish");
    await expectFocusKeepsContext(page, "multiple-logos-spanish");
  });
});

describe("no-logos variant", () => {
  test("[ID-K01] Tab starts at the disclaimer link, reaches every link in order and then leaves", async ({
    page,
    openIdentifier,
  }) => {
    await openIdentifier("no-logos");
    await expectTabOrder(page, "no-logos");
  });
});

describe("no-logos-spanish variant", () => {
  test("[ID-K01] Tab starts at the disclaimer link, reaches every link in order and then leaves", async ({
    page,
    openIdentifier,
  }) => {
    await openIdentifier("no-logos-spanish");
    await expectTabOrder(page, "no-logos-spanish");
  });

  test("[ID-K02] Shift+Tab reaches every link in reverse order and then leaves", async ({
    page,
    openIdentifier,
  }) => {
    await openIdentifier("no-logos-spanish");
    await expectReverseTabOrder(page, "no-logos-spanish");
  });

  test("[ID-K03] Enter activates each focused link once", async ({
    page,
    openIdentifier,
  }) => {
    await openIdentifier("no-logos-spanish");
    await expectEnterActivates(page, "no-logos-spanish");
  });
});

describe("taxpayer-disclaimer variant", () => {
  test("[ID-K01] Tab reaches every link in order and then leaves", async ({
    page,
    openIdentifier,
  }) => {
    await openIdentifier("taxpayer-disclaimer");
    await expectTabOrder(page, "taxpayer-disclaimer");
  });
});

describe("taxpayer-disclaimer-spanish variant", () => {
  test("[ID-K01] Tab reaches every link in order and then leaves", async ({
    page,
    openIdentifier,
  }) => {
    await openIdentifier("taxpayer-disclaimer-spanish");
    await expectTabOrder(page, "taxpayer-disclaimer-spanish");
  });

  test("[ID-K02] Shift+Tab reaches every link in reverse order and then leaves", async ({
    page,
    openIdentifier,
  }) => {
    await openIdentifier("taxpayer-disclaimer-spanish");
    await expectReverseTabOrder(page, "taxpayer-disclaimer-spanish");
  });
});
