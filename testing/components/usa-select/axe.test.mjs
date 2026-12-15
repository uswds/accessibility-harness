import { describe } from "vitest";
import { test, expect } from "#components/usa-select/browser.mjs";
import { expectNoAxeViolations } from "#support/axe.mjs";
import {
  chosen,
  selectState,
  tabToSelect,
} from "#components/usa-select/select.mjs";

describe("default variant", () => {
  test("[SL-A01] Axe reports no violations", async ({ page, openSelect }) => {
    await openSelect();
    await expectNoAxeViolations(page);
  });

  test("[SL-A02] Axe reports no violations after a keyboard choice", async ({
    page,
    openSelect,
  }) => {
    await openSelect();
    await tabToSelect(page);
    await page.keyboard.press("o");
    expect(await selectState(page)).toEqual(await chosen(page, 1));
    await expectNoAxeViolations(page);
  });
});

describe("disabled variant", () => {
  test("[SL-A01] Axe reports no violations", async ({ page, openSelect }) => {
    await openSelect("disabled");
    await expectNoAxeViolations(page);
  });
});

describe("aria-disabled variant", () => {
  test("[SL-A01] Axe reports no violations", async ({ page, openSelect }) => {
    await openSelect("aria-disabled");
    await expectNoAxeViolations(page);
  });
});

describe("multiple variant", () => {
  test("[SL-A01] Axe reports no violations", async ({ page, openSelect }) => {
    await openSelect("multiple");
    await expectNoAxeViolations(page);
  });
});

describe("consumer sticky header example", () => {
  test("[SL-A02] Axe reports no violations", async ({ page, openSelect }) => {
    await openSelect("default", { layout: "sticky" });
    await expectNoAxeViolations(page);
  });
});

describe("consumer card example", () => {
  test("[SL-A02] Axe reports no violations", async ({ page, openSelect }) => {
    await openSelect("default", { layout: "card" });
    await expectNoAxeViolations(page);
  });
});

describe("consumer review example", () => {
  test("[SL-A02] Axe reports no violations during review and after confirming", async ({
    page,
    openSelect,
  }) => {
    await openSelect("review");
    await page.locator("#options").selectOption({ index: 2 });
    await page.getByRole("button", { name: "Review request" }).click();
    expect(await page.locator("#request-review").isVisible()).toBe(true);
    await expectNoAxeViolations(page);
    await page.getByRole("button", { name: "Confirm request" }).click();
    expect(await page.locator("#request-receipt").innerText()).toBe(
      "Request confirmed. Choice: Option B.",
    );
    await expectNoAxeViolations(page);
  });
});
