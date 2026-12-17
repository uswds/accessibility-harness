import { describe } from "vitest";
import { test, expect } from "#components/usa-search/browser.mjs";
import { expectFocus, isFocused } from "#support/focus.mjs";
import { expectClearOfStickyHeader, stickyViewport } from "#support/layout.mjs";
import { field, submit } from "#components/usa-search/assertions.mjs";

/**
 * Scenario: on a 390 by 650px page with a sticky header, Tab from the control
 * before the example onto the field, then onto the button.
 * Expected: each scrolls fully into view below the header.
 */
async function expectFocusedBelowStickyHeader(page) {
  await page.keyboard.press("Tab");
  await expectFocus(page, "before-search");
  await page.keyboard.press("Tab");
  await expectFocus(page, await field(page).getAttribute("id"));
  await expectClearOfStickyHeader(field(page));
  await page.keyboard.press("Tab");
  expect(
    await isFocused(submit(page)),
    "The button must have focus after Tab from the field",
  ).toBe(true);
  await expectClearOfStickyHeader(submit(page));
}

describe("default variant", () => {
  test("[SR-V10] The focused field and button stay visible below the sticky header", async ({
    page,
    openSearch,
  }) => {
    await page.setViewportSize(stickyViewport);
    await openSearch("default", { layout: "sticky" });
    await expectFocusedBelowStickyHeader(page);
  });
});

describe("big variant", () => {
  test("[SR-V10] The focused field and button stay visible below the sticky header", async ({
    page,
    openSearch,
  }) => {
    await page.setViewportSize(stickyViewport);
    await openSearch("big", { layout: "sticky" });
    await expectFocusedBelowStickyHeader(page);
  });
});

describe("small variant", () => {
  test("[SR-V10] The focused field and button stay visible below the sticky header", async ({
    page,
    openSearch,
  }) => {
    await page.setViewportSize(stickyViewport);
    await openSearch("small", { layout: "sticky" });
    await expectFocusedBelowStickyHeader(page);
  });
});
