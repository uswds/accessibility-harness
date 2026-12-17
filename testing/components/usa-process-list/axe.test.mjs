import { describe } from "vitest";
import { test } from "#components/usa-process-list/browser.mjs";
import { expectNoAxeViolations } from "#support/axe.mjs";

for (const variant of ["default", "custom-sizing", "no-text"]) {
  describe(`${variant} variant`, () => {
    test("[PL-A01] Axe reports no violations", async ({
      page,
      openProcessList,
    }) => {
      await openProcessList(variant);
      await expectNoAxeViolations(page);
    });
  });
}
