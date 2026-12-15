import { describe } from "vitest";
import { test, expect } from "#components/usa-text-input/browser.mjs";
import { expectFocus } from "#support/focus.mjs";
import { expectValidMarkup } from "#support/markup.mjs";
import { fillFields } from "#components/usa-text-input/fields.mjs";

/** Submits the blank review form, so the consumer inserts both errors. */
async function showErrors(page) {
  await page.getByRole("button", { name: "Review text" }).click();
  expect(await page.locator(".usa-error-message").count()).toBe(2);
}

describe("consumer review example", () => {
  test("[TI-M01-consumer] The page keeps valid structure and unique IDs with the errors shown", async ({
    page,
    openTextInput,
  }) => {
    await openTextInput("review");
    await showErrors(page);
    await expectValidMarkup(await page.content(), "Scripted page");
  });

  test("[TI-M01-consumer] The page keeps valid structure and unique IDs during review", async ({
    page,
    openTextInput,
  }) => {
    await openTextInput("review");
    await showErrors(page);
    await fillFields(page);
    await page.getByRole("button", { name: "Review text" }).click();
    await expectFocus(page, "review-heading");
    await expectValidMarkup(await page.content(), "Scripted page");
  });
});
