import { describe } from "vitest";
import { test } from "#components/usa-icon/browser.mjs";
import { expectNoAxeViolations } from "#support/axe.mjs";

for (const variant of ["default", "sizes"]) {
  describe(`${variant} variant`, () => {
    test("[IC-A01] Axe reports no violations", async ({ page, openIcon }) => {
      await openIcon(variant);
      await expectNoAxeViolations(page);
    });
  });
}

describe("consumer standalone example", () => {
  test("[IC-A01] Axe reports no violations", async ({ page, openIcon }) => {
    await openIcon("standalone");
    await expectNoAxeViolations(page);
  });
});

describe("consumer controls example", () => {
  test("[IC-A01] Axe reports no violations", async ({ page, openIcon }) => {
    await openIcon("controls");
    await expectNoAxeViolations(page);
  });
});
