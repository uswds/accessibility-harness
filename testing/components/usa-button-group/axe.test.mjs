import { describe } from "vitest";
import { test } from "#components/usa-button-group/browser.mjs";
import { expectNoAxeViolations } from "#support/axe.mjs";

for (const variant of ["default", "segmented", "text-wrapping", "nested"]) {
  describe(`${variant} variant`, () => {
    test("[BG-A01] Axe reports no violations", async ({
      page,
      openButtonGroup,
    }) => {
      await openButtonGroup(variant);
      await expectNoAxeViolations(page);
    });
  });
}

for (const variant of [
  "disabled",
  "aria-disabled",
  "segmented-disabled",
  "segmented-aria-disabled",
]) {
  describe(`${variant} configuration`, () => {
    test("[BG-A01] Axe reports no violations", async ({
      page,
      openButtonGroup,
    }) => {
      await openButtonGroup(variant);
      await expectNoAxeViolations(page);
    });
  });
}
