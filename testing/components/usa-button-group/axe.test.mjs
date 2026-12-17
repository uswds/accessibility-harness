import { describe } from "vitest";
import { test } from "#components/usa-button-group/browser.mjs";
import { expectNoAxeViolations } from "#support/axe.mjs";

describe("default variant", () => {
  test("[BG-A01] Axe reports no violations", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("default");
    await expectNoAxeViolations(page);
  });
});

describe("segmented variant", () => {
  test("[BG-A01] Axe reports no violations", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented");
    await expectNoAxeViolations(page);
  });
});

describe("text-wrapping variant", () => {
  test("[BG-A01] Axe reports no violations", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("text-wrapping");
    await expectNoAxeViolations(page);
  });
});

describe("nested variant", () => {
  test("[BG-A01] Axe reports no violations", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("nested");
    await expectNoAxeViolations(page);
  });
});

describe("disabled configuration", () => {
  test("[BG-A01] Axe reports no violations", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("disabled");
    await expectNoAxeViolations(page);
  });
});

describe("aria-disabled configuration", () => {
  test("[BG-A01] Axe reports no violations", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("aria-disabled");
    await expectNoAxeViolations(page);
  });
});

describe("segmented-disabled configuration", () => {
  test("[BG-A01] Axe reports no violations", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented-disabled");
    await expectNoAxeViolations(page);
  });
});

describe("segmented-aria-disabled configuration", () => {
  test("[BG-A01] Axe reports no violations", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented-aria-disabled");
    await expectNoAxeViolations(page);
  });
});
