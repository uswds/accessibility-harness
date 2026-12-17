import { describe } from "vitest";
import { test, expect } from "#components/usa-alert/browser.mjs";
import {
  expectNoContextChange,
  observeWindowRequests,
} from "#support/context.mjs";
import {
  alerts,
  clicks,
  focusedLinkIndex,
  storyLink,
  walkLinks,
} from "#components/usa-alert/alerts.mjs";

/**
 * Scenario: Tab from the sentinel before the example through every link,
 * then once more.
 * Expected: each press reaches the next link in document order, the link in
 * the alert's text included, and the last press leaves for the sentinel
 * after the example.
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
 * Scenario: Tab to the link in the alert's text, the last link of the
 * example, and press Enter. Links outside the alert are passed over, since
 * the Test page's issue link leads off the page.
 * Expected: Enter activates the alert's link once, and focus stays on it.
 */
async function expectEnterActivates(page, variant) {
  const last = alerts[variant].links.length - 1;
  await walkLinks(page, variant, async (index) => {
    if (index !== last) return;
    await page.keyboard.press("Enter");
    expect(
      await clicks(page),
      "Enter must activate the alert's link once",
    ).toEqual([storyLink]);
    expect(
      await focusedLinkIndex(page),
      "Focus must stay on the alert's link",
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
  test("[AL-K01] Tab reaches the alert's link and then leaves", async ({
    page,
    openAlert,
  }) => {
    await openAlert("default");
    await expectTabOrder(page, "default");
  });

  test("[AL-K02] Shift+Tab reaches the alert's link and then leaves", async ({
    page,
    openAlert,
  }) => {
    await openAlert("default");
    await expectReverseTabOrder(page, "default");
  });

  test("[AL-K03] Enter activates the focused alert link once", async ({
    page,
    openAlert,
  }) => {
    await openAlert("default");
    await expectEnterActivates(page, "default");
  });
});

describe("emergency variant", () => {
  test("[AL-K01] Tab reaches the alert's link and then leaves", async ({
    page,
    openAlert,
  }) => {
    await openAlert("emergency");
    await expectTabOrder(page, "emergency");
  });
});

describe("error variant", () => {
  test("[AL-K01] Tab reaches the alert's link and then leaves", async ({
    page,
    openAlert,
  }) => {
    await openAlert("error");
    await expectTabOrder(page, "error");
  });

  test("[AL-K02] Shift+Tab reaches the alert's link and then leaves", async ({
    page,
    openAlert,
  }) => {
    await openAlert("error");
    await expectReverseTabOrder(page, "error");
  });

  test("[AL-K03] Enter activates the focused alert link once", async ({
    page,
    openAlert,
  }) => {
    await openAlert("error");
    await expectEnterActivates(page, "error");
  });

  test("[AL-K04] Focusing each link leaves the page context unchanged", async ({
    page,
    openAlert,
  }) => {
    await observeWindowRequests(page);
    await openAlert("error");
    await expectFocusKeepsContext(page, "error");
  });
});

describe("info variant", () => {
  test("[AL-K01] Tab reaches the alert's link and then leaves", async ({
    page,
    openAlert,
  }) => {
    await openAlert("info");
    await expectTabOrder(page, "info");
  });
});

describe("no-header variant", () => {
  test("[AL-K01] Tab reaches the alert's link and then leaves", async ({
    page,
    openAlert,
  }) => {
    await openAlert("no-header");
    await expectTabOrder(page, "no-header");
  });
});

describe("no-icon variant", () => {
  test("[AL-K01] Tab reaches the alert's link and then leaves", async ({
    page,
    openAlert,
  }) => {
    await openAlert("no-icon");
    await expectTabOrder(page, "no-icon");
  });
});

describe("slim variant", () => {
  test("[AL-K01] Tab reaches the alert's link and then leaves", async ({
    page,
    openAlert,
  }) => {
    await openAlert("slim");
    await expectTabOrder(page, "slim");
  });
});

describe("success variant", () => {
  test("[AL-K01] Tab reaches the alert's link and then leaves", async ({
    page,
    openAlert,
  }) => {
    await openAlert("success");
    await expectTabOrder(page, "success");
  });
});

describe("warning variant", () => {
  test("[AL-K01] Tab reaches the alert's link and then leaves", async ({
    page,
    openAlert,
  }) => {
    await openAlert("warning");
    await expectTabOrder(page, "warning");
  });
});

describe("test variant", () => {
  test("[AL-K01] Tab reaches the issue link, then the alert's link and then leaves", async ({
    page,
    openAlert,
  }) => {
    await openAlert("test");
    await expectTabOrder(page, "test");
  });

  test("[AL-K02] Shift+Tab reaches the alert's link, then the issue link and then leaves", async ({
    page,
    openAlert,
  }) => {
    await openAlert("test");
    await expectReverseTabOrder(page, "test");
  });

  test("[AL-K03] Enter activates the focused alert link once", async ({
    page,
    openAlert,
  }) => {
    await openAlert("test");
    await expectEnterActivates(page, "test");
  });

  test("[AL-K04] Focusing each link leaves the page context unchanged", async ({
    page,
    openAlert,
  }) => {
    await observeWindowRequests(page);
    await openAlert("test");
    await expectFocusKeepsContext(page, "test");
  });
});
