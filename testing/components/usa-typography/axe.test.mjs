import { describe } from "vitest";
import { test } from "#components/usa-typography/browser.mjs";
import { expectNoAxeViolations } from "#support/axe.mjs";

for (const variant of [
  "default",
  "headings",
  "line-length",
  "spacing",
  "fonts",
]) {
  describe(`${variant} variant`, () => {
    test("[TY-A01] Axe reports no violations", async ({
      page,
      openTypography,
    }) => {
      await openTypography(variant);
      await expectNoAxeViolations(page);
    });
  });
}

describe("consumer display example", () => {
  test("[TY-A01] Axe reports no violations", async ({
    page,
    openTypography,
  }) => {
    await openTypography("display");
    await expectNoAxeViolations(page);
  });
});

describe("consumer dark background example", () => {
  test("[TY-A01] Axe reports no violations", async ({
    page,
    openTypography,
  }) => {
    await openTypography("dark-background");
    await expectNoAxeViolations(page);
  });
});
