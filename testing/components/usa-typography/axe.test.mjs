import { describe } from "vitest";
import { test } from "#components/usa-typography/browser.mjs";
import { expectNoAxeViolations } from "#support/axe.mjs";

describe("default variant", () => {
  test("[TY-A01] Axe reports no violations", async ({
    page,
    openTypography,
  }) => {
    await openTypography("default");
    await expectNoAxeViolations(page);
  });
});

describe("headings variant", () => {
  test("[TY-A01] Axe reports no violations", async ({
    page,
    openTypography,
  }) => {
    await openTypography("headings");
    await expectNoAxeViolations(page);
  });
});

describe("line-length variant", () => {
  test("[TY-A01] Axe reports no violations", async ({
    page,
    openTypography,
  }) => {
    await openTypography("line-length");
    await expectNoAxeViolations(page);
  });
});

describe("spacing variant", () => {
  test("[TY-A01] Axe reports no violations", async ({
    page,
    openTypography,
  }) => {
    await openTypography("spacing");
    await expectNoAxeViolations(page);
  });
});

describe("fonts variant", () => {
  test("[TY-A01] Axe reports no violations", async ({
    page,
    openTypography,
  }) => {
    await openTypography("fonts");
    await expectNoAxeViolations(page);
  });
});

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
