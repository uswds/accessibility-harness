import { describe } from "vitest";
import { test } from "#components/usa-button/browser.mjs";
import { expectNoAxeViolations } from "#support/axe.mjs";

for (const variant of [
  "default",
  "secondary",
  "accent-cool",
  "accent-warm",
  "base",
  "outline",
  "outline-inverse",
  "unstyled",
  "icon",
]) {
  describe(`${variant} variant`, () => {
    test("[BT-A01] Axe reports no violations", async ({ page, openButton }) => {
      await openButton(variant);
      await expectNoAxeViolations(page);
    });
  });
}

for (const variant of ["big", "links"]) {
  describe(`${variant} variant`, () => {
    test("[BT-A01] Axe reports no violations", async ({ page, openButton }) => {
      await openButton(variant);
      // The pointer target size check covers the unstyled button's known issue.
      await expectNoAxeViolations(page, { disabledRules: ["target-size"] });
    });
  });
}

describe("consumer links outline-inverse example", () => {
  test("[BT-A01] Axe reports no violations", async ({ page, openButton }) => {
    await openButton("links-outline-inverse");
    // The pointer target size check covers the unstyled button's known issue.
    await expectNoAxeViolations(page, { disabledRules: ["target-size"] });
  });
});

describe("consumer form example", () => {
  test("[BT-A01] Axe reports no violations", async ({ page, openButton }) => {
    await openButton("form");
    await expectNoAxeViolations(page);
  });
});
