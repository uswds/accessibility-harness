import { describe } from "vitest";
import { test } from "#components/usa-modal/browser.mjs";
import { expectNoAxeViolations } from "#support/axe.mjs";
import { openByClick } from "#components/usa-modal/dialog.mjs";

for (const variant of ["default", "large", "forced-action", "nested-form"]) {
  describe(`${variant} variant`, () => {
    test("[MD-A01] Axe reports no violations with the dialog open", async ({
      page,
      openModal,
    }) => {
      await openByClick(page, openModal, variant);
      await expectNoAxeViolations(page);
    });
  });
}
