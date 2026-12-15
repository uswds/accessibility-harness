import { describe } from "vitest";
import { test, expect } from "#components/usa-pagination/browser.mjs";
import {
  expectNoContextChange,
  observeWindowRequests,
} from "#support/context.mjs";
import {
  expectKeyLeavesToSentinel,
  expectShiftTabThroughControls,
} from "#support/focus.mjs";
import { narrowViewport } from "#support/layout.mjs";
import {
  clicks,
  focusedControl,
  shownItems,
  walkControls,
} from "#components/usa-pagination/pagination.mjs";

/**
 * Scenario: Tab from the sentinel before the paginations through every
 * control the layout shows, then once more.
 * Expected: each press reaches the next control in document order, skipping
 * the overflow items, and the last press leaves for the sentinel after the
 * paginations.
 */
async function expectTabOrder(page, variant) {
  await walkControls(page, variant);
  await expectKeyLeavesToSentinel(page, "Tab", {
    name: "pagination",
    noun: "control",
  });
}

/**
 * Scenario: Shift+Tab from the sentinel after the paginations through every
 * control the layout shows, then once more.
 * Expected: each press reaches the previous control in document order, and
 * the last press leaves for the sentinel before the paginations.
 */
async function expectReverseTabOrder(page, variant) {
  const controls = await shownItems(page, variant, { controlsOnly: true });
  await expectShiftTabThroughControls(page, {
    name: "pagination",
    count: controls.length,
    focused: focusedControl,
    expected: (index) => ({
      nav: controls[index].nav,
      position: controls[index].position,
    }),
    describe: (index) =>
      `"${controls[index].label}" in navigation ${controls[index].nav + 1}`,
    noun: "control",
  });
}

/**
 * Scenario: Tab to each control in turn and press `key`.
 * Expected: each press activates the focused control once, and focus stays
 * on it.
 */
async function expectKeyActivates(page, variant, key) {
  const activated = [];
  await walkControls(page, variant, async (control, index) => {
    activated.push(control.label);
    await page.keyboard.press(key);
    expect(
      await clicks(page),
      `${key} must activate control ${index + 1}, "${control.label}", once`,
    ).toEqual(activated);
    expect(
      await focusedControl(page),
      `Focus must stay on control ${index + 1}, "${control.label}"`,
    ).toEqual({ nav: control.nav, position: control.position });
  });
}

/**
 * Scenario: Tab through every control, observing the page context.
 * Expected: focus alone opens no window and changes neither the URL nor the
 * document.
 */
async function expectFocusKeepsContext(page, variant) {
  await expectNoContextChange(page, () => walkControls(page, variant));
}

describe("default variant", () => {
  test("[PG-K01] Tab reaches every control in order and then leaves", async ({
    page,
    openPagination,
  }) => {
    await openPagination("default");
    await expectTabOrder(page, "default");
  });

  test("[PG-K01-narrow] Tab reaches every page in order and then leaves at 320px", async ({
    page,
    openPagination,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openPagination("default");
    await expectTabOrder(page, "default");
  });

  test("[PG-K02] Shift+Tab reaches every control in reverse order and then leaves", async ({
    page,
    openPagination,
  }) => {
    await openPagination("default");
    await expectReverseTabOrder(page, "default");
  });

  test("[PG-K03] Enter activates each focused control once", async ({
    page,
    openPagination,
  }) => {
    await openPagination("default");
    await expectKeyActivates(page, "default", "Enter");
  });

  test("[PG-K05] Focusing each control leaves the page context unchanged", async ({
    page,
    openPagination,
  }) => {
    await observeWindowRequests(page);
    await openPagination("default");
    await expectFocusKeepsContext(page, "default");
  });
});

describe("unbounded variant", () => {
  test("[PG-K01] Tab reaches every control in order and then leaves", async ({
    page,
    openPagination,
  }) => {
    await openPagination("unbounded");
    await expectTabOrder(page, "unbounded");
  });

  test("[PG-K03] Enter activates each focused control once", async ({
    page,
    openPagination,
  }) => {
    await openPagination("unbounded");
    await expectKeyActivates(page, "unbounded", "Enter");
  });
});

describe("buttons variant", () => {
  test("[PG-K01] Tab reaches every control in order and then leaves", async ({
    page,
    openPagination,
  }) => {
    await openPagination("buttons");
    await expectTabOrder(page, "buttons");
  });

  test("[PG-K01-narrow] Tab reaches every page in order and then leaves at 320px", async ({
    page,
    openPagination,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openPagination("buttons");
    await expectTabOrder(page, "buttons");
  });

  test("[PG-K02] Shift+Tab reaches every control in reverse order and then leaves", async ({
    page,
    openPagination,
  }) => {
    await openPagination("buttons");
    await expectReverseTabOrder(page, "buttons");
  });

  test("[PG-K03] Enter activates each focused control once", async ({
    page,
    openPagination,
  }) => {
    await openPagination("buttons");
    await expectKeyActivates(page, "buttons", "Enter");
  });

  test("[PG-K04] Space activates each focused button once", async ({
    page,
    openPagination,
  }) => {
    await openPagination("buttons");
    await expectKeyActivates(page, "buttons", "Space");
  });

  test("[PG-K05] Focusing each control leaves the page context unchanged", async ({
    page,
    openPagination,
  }) => {
    await observeWindowRequests(page);
    await openPagination("buttons");
    await expectFocusKeepsContext(page, "buttons");
  });
});

describe("spanish variant", () => {
  test("[PG-K01] Tab reaches every control in order and then leaves", async ({
    page,
    openPagination,
  }) => {
    await openPagination("spanish");
    await expectTabOrder(page, "spanish");
  });

  test("[PG-K03] Enter activates each focused control once", async ({
    page,
    openPagination,
  }) => {
    await openPagination("spanish");
    await expectKeyActivates(page, "spanish", "Enter");
  });
});

describe("spanish-unbounded variant", () => {
  test("[PG-K01] Tab reaches every control in order and then leaves", async ({
    page,
    openPagination,
  }) => {
    await openPagination("spanish-unbounded");
    await expectTabOrder(page, "spanish-unbounded");
  });

  test("[PG-K03] Enter activates each focused control once", async ({
    page,
    openPagination,
  }) => {
    await openPagination("spanish-unbounded");
    await expectKeyActivates(page, "spanish-unbounded", "Enter");
  });
});

describe("test variant", () => {
  test("[PG-K01] Tab reaches every control in order and then leaves", async ({
    page,
    openPagination,
  }) => {
    await openPagination("test");
    await expectTabOrder(page, "test");
  });

  test("[PG-K01-narrow] Tab reaches every page in order and then leaves at 320px", async ({
    page,
    openPagination,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openPagination("test");
    await expectTabOrder(page, "test");
  });

  test("[PG-K02] Shift+Tab reaches every control in reverse order and then leaves", async ({
    page,
    openPagination,
  }) => {
    await openPagination("test");
    await expectReverseTabOrder(page, "test");
  });

  test("[PG-K03] Enter activates each focused control once", async ({
    page,
    openPagination,
  }) => {
    await openPagination("test");
    await expectKeyActivates(page, "test", "Enter");
  });

  test("[PG-K05] Focusing each control leaves the page context unchanged", async ({
    page,
    openPagination,
  }) => {
    await observeWindowRequests(page);
    await openPagination("test");
    await expectFocusKeepsContext(page, "test");
  });
});

describe("test-elements variant", () => {
  test("[PG-K01] Tab reaches every control in order and then leaves", async ({
    page,
    openPagination,
  }) => {
    await openPagination("test-elements");
    await expectTabOrder(page, "test-elements");
  });

  test("[PG-K02] Shift+Tab reaches every control in reverse order and then leaves", async ({
    page,
    openPagination,
  }) => {
    await openPagination("test-elements");
    await expectReverseTabOrder(page, "test-elements");
  });

  test("[PG-K03] Enter activates each focused control once", async ({
    page,
    openPagination,
  }) => {
    await openPagination("test-elements");
    await expectKeyActivates(page, "test-elements", "Enter");
  });
});
