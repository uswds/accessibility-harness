import { describe } from "vitest";
import { test, expect } from "#components/usa-range-slider/browser.mjs";
import { expectValidMarkup } from "#support/markup.mjs";
import { readoutLocator } from "#components/usa-range-slider/slider.mjs";

describe("default variant", () => {
  test("[RS-M01-consumer] The page keeps valid structure and unique IDs after USWDS adds the painted value", async ({
    page,
    openRangeSlider,
  }) => {
    await openRangeSlider();
    expect(await readoutLocator(page).count()).toBe(1);
    await expectValidMarkup(await page.content(), "Scripted page");
  });
});

describe("consumer review example", () => {
  test("[RS-M01-consumer] The page keeps valid structure and unique IDs during review", async ({
    page,
    openRangeSlider,
  }) => {
    await openRangeSlider("review");
    await page.getByRole("button", { name: "Review pledge" }).click();
    expect(await page.locator("#pledge-summary").innerText()).toBe(
      "Pledge: 20 of 100.",
    );
    await expectValidMarkup(await page.content(), "Scripted page");
  });
});
