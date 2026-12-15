import { describe } from "vitest";
import { test } from "#components/usa-icon-list/browser.mjs";
import { expectNoAxeViolations } from "#support/axe.mjs";

for (const variant of [
  "default",
  "custom-rich",
  "custom-size",
  "rich",
  "simple",
]) {
  describe(`${variant} variant`, () => {
    test("[IL-A01] Axe reports no violations", async ({
      page,
      openIconList,
    }) => {
      await openIconList(variant);
      await expectNoAxeViolations(page);
    });
  });
}
