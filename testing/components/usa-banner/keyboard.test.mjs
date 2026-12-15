import { describe } from "vitest";
import { test } from "#components/usa-banner/browser.mjs";
import {
  expectNoContextChange,
  observeWindowRequests,
} from "#support/context.mjs";
import { narrowViewport } from "#support/layout.mjs";
import { expectFocusOn } from "#support/focus.mjs";
import {
  after,
  before,
  expectGuidanceOpen,
  tabToToggle,
  toggle,
} from "#components/usa-banner/assertions.mjs";

const buttonName = "the banner's button";

/**
 * Scenario: Tab to the button and press `key`, then press it again.
 * Expected: the first press opens the guidance, the second closes it, and
 * focus stays on the button.
 * Source: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
 */
async function expectKeyTogglesGuidance(page, key) {
  const button = await tabToToggle(page);
  await expectGuidanceOpen(button, false);
  for (const open of [true, false]) {
    await page.keyboard.press(key);
    await expectGuidanceOpen(button, open);
    await expectFocusOn(page, button, buttonName);
  }
}

/**
 * Scenario: from the control before the banner, Tab once, then again; Shift+Tab
 * back, open the guidance with Enter and Tab again.
 * Expected: the first Tab lands on the button and the next on the control
 * after the banner, closed or open: the guidance holds no tab stop, and
 * leaving does not change it.
 */
async function expectTabPassesThrough(page) {
  const button = toggle(page);
  await page.locator(before).focus();
  await page.keyboard.press("Tab");
  await expectFocusOn(page, button, buttonName);
  await page.keyboard.press("Tab");
  await expectFocusOn(page, page.locator(after), after);
  await expectGuidanceOpen(button, false);
  await page.keyboard.press("Shift+Tab");
  await expectFocusOn(page, button, buttonName);
  await page.keyboard.press("Enter");
  await expectGuidanceOpen(button, true);
  await page.keyboard.press("Tab");
  await expectFocusOn(page, page.locator(after), after);
  await expectGuidanceOpen(button, true);
}

/**
 * Scenario: open the guidance with the keyboard, focus the control after the
 * banner and press Shift+Tab twice.
 * Expected: the first Shift+Tab skips the open guidance and lands on the
 * button, and the second lands on the control before the banner.
 */
async function expectShiftTabPassesThrough(page) {
  const button = await tabToToggle(page);
  await page.keyboard.press("Enter");
  await expectGuidanceOpen(button, true);
  await page.locator(after).focus();
  await page.keyboard.press("Shift+Tab");
  await expectFocusOn(page, button, buttonName);
  await page.keyboard.press("Shift+Tab");
  await expectFocusOn(page, page.locator(before), before);
  await expectGuidanceOpen(button, true);
}

/**
 * Scenario: Tab from the control before the banner across the button to the
 * control after it, without pressing anything else.
 * Expected: the guidance stays closed, focus lands where Tab sends it, and
 * the URL, document focus and window set stay the same. Call
 * observeWindowRequests before the fixture loads.
 */
async function expectFocusChangesNothing(page) {
  const button = toggle(page);
  await expectNoContextChange(page, async () => {
    await tabToToggle(page);
    await expectGuidanceOpen(button, false);
    await page.keyboard.press("Tab");
    await expectFocusOn(page, page.locator(after), after);
    await expectGuidanceOpen(button, false);
  });
}

describe("default variant", () => {
  test("[BN-K01] Enter opens the guidance and closes it again", async ({
    page,
    openBanner,
  }) => {
    await openBanner("default");
    await expectKeyTogglesGuidance(page, "Enter");
  });

  test("[BN-K02] Space opens the guidance and closes it again", async ({
    page,
    openBanner,
  }) => {
    await openBanner("default");
    await expectKeyTogglesGuidance(page, "Space");
  });

  test("[BN-K03] Tab moves from the button past the guidance, closed or open", async ({
    page,
    openBanner,
  }) => {
    await openBanner("default");
    await expectTabPassesThrough(page);
  });

  test("[BN-K04] Shift+Tab moves back past the open guidance to the button, then before the banner", async ({
    page,
    openBanner,
  }) => {
    await openBanner("default");
    await expectShiftTabPassesThrough(page);
  });

  test("[BN-K05] Focus alone opens nothing and moves nothing", async ({
    page,
    openBanner,
  }) => {
    await observeWindowRequests(page);
    await openBanner("default");
    await expectFocusChangesNothing(page);
  });

  test("[BN-K01-mobile] Enter on the mobile button opens the guidance and closes it again", async ({
    page,
    openBanner,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openBanner("default");
    await expectKeyTogglesGuidance(page, "Enter");
  });

  test("[BN-K02-mobile] Space on the mobile button opens the guidance and closes it again", async ({
    page,
    openBanner,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openBanner("default");
    await expectKeyTogglesGuidance(page, "Space");
  });

  test("[BN-K03-mobile] Tab moves from the mobile button past the guidance, closed or open", async ({
    page,
    openBanner,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openBanner("default");
    await expectTabPassesThrough(page);
  });

  test("[BN-K04-mobile] Shift+Tab moves back past the open guidance to the mobile button, then before the banner", async ({
    page,
    openBanner,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openBanner("default");
    await expectShiftTabPassesThrough(page);
  });
});

describe("default-spanish variant", () => {
  test("[BN-K01] Enter opens the guidance and closes it again", async ({
    page,
    openBanner,
  }) => {
    await openBanner("default-spanish");
    await expectKeyTogglesGuidance(page, "Enter");
  });

  test("[BN-K02] Space opens the guidance and closes it again", async ({
    page,
    openBanner,
  }) => {
    await openBanner("default-spanish");
    await expectKeyTogglesGuidance(page, "Space");
  });

  test("[BN-K03] Tab moves from the button past the guidance, closed or open", async ({
    page,
    openBanner,
  }) => {
    await openBanner("default-spanish");
    await expectTabPassesThrough(page);
  });

  test("[BN-K04] Shift+Tab moves back past the open guidance to the button, then before the banner", async ({
    page,
    openBanner,
  }) => {
    await openBanner("default-spanish");
    await expectShiftTabPassesThrough(page);
  });

  test("[BN-K05] Focus alone opens nothing and moves nothing", async ({
    page,
    openBanner,
  }) => {
    await observeWindowRequests(page);
    await openBanner("default-spanish");
    await expectFocusChangesNothing(page);
  });
});

describe("mil variant", () => {
  test("[BN-K01] Enter opens the guidance and closes it again", async ({
    page,
    openBanner,
  }) => {
    await openBanner("mil");
    await expectKeyTogglesGuidance(page, "Enter");
  });

  test("[BN-K02] Space opens the guidance and closes it again", async ({
    page,
    openBanner,
  }) => {
    await openBanner("mil");
    await expectKeyTogglesGuidance(page, "Space");
  });

  test("[BN-K03] Tab moves from the button past the guidance, closed or open", async ({
    page,
    openBanner,
  }) => {
    await openBanner("mil");
    await expectTabPassesThrough(page);
  });

  test("[BN-K04] Shift+Tab moves back past the open guidance to the button, then before the banner", async ({
    page,
    openBanner,
  }) => {
    await openBanner("mil");
    await expectShiftTabPassesThrough(page);
  });

  test("[BN-K05] Focus alone opens nothing and moves nothing", async ({
    page,
    openBanner,
  }) => {
    await observeWindowRequests(page);
    await openBanner("mil");
    await expectFocusChangesNothing(page);
  });
});

describe("mil-spanish variant", () => {
  test("[BN-K01] Enter opens the guidance and closes it again", async ({
    page,
    openBanner,
  }) => {
    await openBanner("mil-spanish");
    await expectKeyTogglesGuidance(page, "Enter");
  });

  test("[BN-K02] Space opens the guidance and closes it again", async ({
    page,
    openBanner,
  }) => {
    await openBanner("mil-spanish");
    await expectKeyTogglesGuidance(page, "Space");
  });

  test("[BN-K03] Tab moves from the button past the guidance, closed or open", async ({
    page,
    openBanner,
  }) => {
    await openBanner("mil-spanish");
    await expectTabPassesThrough(page);
  });

  test("[BN-K04] Shift+Tab moves back past the open guidance to the button, then before the banner", async ({
    page,
    openBanner,
  }) => {
    await openBanner("mil-spanish");
    await expectShiftTabPassesThrough(page);
  });

  test("[BN-K05] Focus alone opens nothing and moves nothing", async ({
    page,
    openBanner,
  }) => {
    await observeWindowRequests(page);
    await openBanner("mil-spanish");
    await expectFocusChangesNothing(page);
  });
});

describe("consumer web component example", () => {
  test("[BN-K01] Enter opens the guidance and closes it again", async ({
    page,
    openBanner,
  }) => {
    await openBanner("web-component");
    await expectKeyTogglesGuidance(page, "Enter");
  });

  test("[BN-K02] Space opens the guidance and closes it again", async ({
    page,
    openBanner,
  }) => {
    await openBanner("web-component");
    await expectKeyTogglesGuidance(page, "Space");
  });

  test("[BN-K03] Tab moves from the button past the guidance, closed or open", async ({
    page,
    openBanner,
  }) => {
    await openBanner("web-component");
    await expectTabPassesThrough(page);
  });

  test("[BN-K04] Shift+Tab moves back past the open guidance to the button, then before the banner", async ({
    page,
    openBanner,
  }) => {
    await openBanner("web-component");
    await expectShiftTabPassesThrough(page);
  });

  test("[BN-K05] Focus alone opens nothing and moves nothing", async ({
    page,
    openBanner,
  }) => {
    await observeWindowRequests(page);
    await openBanner("web-component");
    await expectFocusChangesNothing(page);
  });

  test("[BN-K01-mobile] Enter on the mobile button opens the guidance and closes it again", async ({
    page,
    openBanner,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openBanner("web-component");
    await expectKeyTogglesGuidance(page, "Enter");
  });

  test("[BN-K02-mobile] Space on the mobile button opens the guidance and closes it again", async ({
    page,
    openBanner,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openBanner("web-component");
    await expectKeyTogglesGuidance(page, "Space");
  });

  test("[BN-K03-mobile] Tab moves from the mobile button past the guidance, closed or open", async ({
    page,
    openBanner,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openBanner("web-component");
    await expectTabPassesThrough(page);
  });

  test("[BN-K04-mobile] Shift+Tab moves back past the open guidance to the mobile button, then before the banner", async ({
    page,
    openBanner,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openBanner("web-component");
    await expectShiftTabPassesThrough(page);
  });
});
