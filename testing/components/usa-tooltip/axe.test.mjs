import { describe } from "vitest";
import { test } from "#components/usa-tooltip/browser.mjs";
import { expectNoAxeViolations } from "#support/axe.mjs";

for (const variant of ["default", "utility"]) {
  describe(`${variant} variant`, () => {
    test("[TT-A01] Axe reports no violations", async ({
      page,
      openTooltip,
    }) => {
      await openTooltip(variant);
      await expectNoAxeViolations(page);
    });
  });
}

describe("test pattern", () => {
  test("[TT-A01] Axe reports no violations", async ({ page, openTooltip }) => {
    await openTooltip("test");
    // The pointer target size check covers the footer contact links' known issue.
    await expectNoAxeViolations(page, { disabledRules: ["target-size"] });
  });
});

describe("no-wrapper test pattern", () => {
  test("[TT-A01] Axe reports no violations", async ({ page, openTooltip }) => {
    await openTooltip("no-wrapper");
    await expectNoAxeViolations(page);
  });
});

describe("non-button test pattern", () => {
  test("[TT-A01] Axe reports no violations", async ({ page, openTooltip }) => {
    await openTooltip("non-button");
    await expectNoAxeViolations(page);
  });
});
