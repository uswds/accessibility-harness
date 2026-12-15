import { describe } from "vitest";
import { test, expect } from "#components/usa-text-input/browser.mjs";
import { expectNoAxeViolations } from "#support/axe.mjs";
import { expectFocus } from "#support/focus.mjs";
import { fillFields } from "#components/usa-text-input/fields.mjs";

for (const variant of ["default", "error"]) {
  describe(`${variant} variant`, () => {
    test("[TI-A01] Axe reports no violations with text typed in both fields", async ({
      page,
      openTextInput,
    }) => {
      await openTextInput(variant);
      await fillFields(page);
      await expectNoAxeViolations(page);
    });
  });
}

for (const variant of ["disabled", "aria-disabled", "showcase"]) {
  describe(`${variant} variant`, () => {
    test("[TI-A01] Axe reports no violations", async ({
      page,
      openTextInput,
    }) => {
      await openTextInput(variant);
      await expectNoAxeViolations(page);
    });
  });
}

for (const variant of ["success", "width-2xs"]) {
  describe(`${variant} configuration`, () => {
    test("[TI-A01] Axe reports no violations with text typed in both fields", async ({
      page,
      openTextInput,
    }) => {
      await openTextInput(variant);
      await fillFields(page);
      await expectNoAxeViolations(page);
    });
  });
}

describe("consumer sticky header example", () => {
  test("[TI-A01] Axe reports no violations", async ({
    page,
    openTextInput,
  }) => {
    await openTextInput("default", { layout: "sticky" });
    await expectNoAxeViolations(page);
  });
});

describe("consumer card example", () => {
  test("[TI-A01] Axe reports no violations", async ({
    page,
    openTextInput,
  }) => {
    await openTextInput("default", { layout: "card" });
    await expectNoAxeViolations(page);
  });
});

describe("consumer review example", () => {
  test("[TI-A01] Axe reports no violations with the errors shown and during review", async ({
    page,
    openTextInput,
  }) => {
    await openTextInput("review");
    await page.getByRole("button", { name: "Review text" }).click();
    expect(await page.locator(".usa-error-message").count()).toBe(2);
    await expectNoAxeViolations(page);
    await fillFields(page);
    await page.getByRole("button", { name: "Review text" }).click();
    await expectFocus(page, "review-heading");
    await expectNoAxeViolations(page);
  });
});
