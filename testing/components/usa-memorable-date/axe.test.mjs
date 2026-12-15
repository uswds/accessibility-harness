import { describe } from "vitest";
import { test } from "#components/usa-memorable-date/browser.mjs";
import { expectNoAxeViolations } from "#support/axe.mjs";
import { fillDate } from "#components/usa-memorable-date/date.mjs";

describe("default variant", () => {
  test("[MM-A01] Axe reports no violations empty", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate("default");
    await expectNoAxeViolations(page);
  });

  test("[MM-A01] Axe reports no violations with a date entered", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate("default");
    await fillDate(page);
    await expectNoAxeViolations(page);
  });
});

for (const variant of ["disabled", "aria-disabled"]) {
  describe(`${variant} variant`, () => {
    test("[MM-A01] Axe reports no violations", async ({
      page,
      openMemorableDate,
    }) => {
      await openMemorableDate(variant);
      await expectNoAxeViolations(page);
    });
  });
}

describe("consumer sticky header example", () => {
  test("[MM-A01] Axe reports no violations", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate("default", { layout: "sticky" });
    await expectNoAxeViolations(page);
  });
});

describe("consumer card example", () => {
  test("[MM-A01] Axe reports no violations", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate("default", { layout: "card" });
    await expectNoAxeViolations(page);
  });
});
