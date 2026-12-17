import { describe } from "vitest";
import { test, expect } from "#components/usa-pagination/browser.mjs";
import { focusedDescription, tabTo } from "#support/focus.mjs";
import { normalizeSpace } from "#support/text.mjs";
import { statusPages } from "#components/usa-pagination/fixture.mjs";

const statusRegion = (page) => page.getByRole("status");
const focusedLabel = (page) =>
  page.evaluate(
    () => document.activeElement.getAttribute("aria-label")?.trim() ?? null,
  );

/**
 * Scenario: open the consumer status example, check its status region, then
 * make each choice in turn: `choose` picks a page, `target` is its number
 * and `focus` the name of the control focus moves to.
 * Expected: on load there is one atomic status region, and it is empty;
 * after each choice it reads "Page N of 24", the results line and current
 * page follow the new page and focus is on the same arrow or the new current
 * page, so it is never lost with the replaced pagination.
 */
async function expectChoicesAnnounced(page, choices) {
  expect(await statusRegion(page).count(), "Status regions").toBe(1);
  expect(
    await statusRegion(page).getAttribute("aria-atomic"),
    "Status region aria-atomic",
  ).toBe("true");
  expect(
    normalizeSpace(await statusRegion(page).textContent()),
    "Status text on load",
  ).toBe("");
  for (const { choose, target, focus } of choices) {
    await choose();
    expect(
      normalizeSpace(await statusRegion(page).textContent()),
      `Status text after choosing page ${target}`,
    ).toBe(`Page ${target} of ${statusPages}`);
    expect(
      await page.locator("#pagination-results").textContent(),
      "Results line",
    ).toBe(
      `Results ${target * 10 - 9} to ${target * 10} of ${statusPages * 10}`,
    );
    expect(
      normalizeSpace(await page.locator("[aria-current=page]").textContent()),
      "Current page",
    ).toBe(String(target));
    expect(
      await focusedLabel(page),
      `Focus must move to "${focus}", not ${await focusedDescription(page)}`,
    ).toBe(focus);
  }
}

/**
 * A click on page 11, Enter on the next arrow, then Space on the previous
 * arrow, each reached with real Tab presses from the control before.
 */
const clickEnterAndSpace = (page) => [
  {
    choose: () =>
      page.getByRole("button", { name: "Page 11", exact: true }).click(),
    target: 11,
    focus: "Page 11",
  },
  {
    choose: async () => {
      await tabTo(page, ".usa-pagination__next-page");
      await page.keyboard.press("Enter");
    },
    target: 12,
    focus: "Next page",
  },
  {
    choose: async () => {
      await tabTo(page, ".usa-pagination__previous-page", { key: "Shift+Tab" });
      await page.keyboard.press("Space");
    },
    target: 11,
    focus: "Previous page",
  },
];

describe("consumer status example", () => {
  test("[PG-L01] A page chosen by click, Enter or Space is announced in the status region", async ({
    page,
    openPagination,
  }) => {
    await openPagination("status");
    await expectChoicesAnnounced(page, clickEnterAndSpace(page));
  });
});
