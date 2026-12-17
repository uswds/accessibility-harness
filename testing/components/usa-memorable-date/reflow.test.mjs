import { describe } from "vitest";
import { test } from "#components/usa-memorable-date/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import { fillDate } from "#components/usa-memorable-date/date.mjs";
import { expectTextAndFieldsFit } from "#components/usa-memorable-date/fit.mjs";

describe("default variant", () => {
  test("[MM-R01] Text and fields fit at 320px with a date entered", async ({
    page,
    openMemorableDate,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openMemorableDate("default");
    await fillDate(page);
    await expectTextAndFieldsFit(page);
  });

  test("[MM-R02] Text spacing keeps text and fields fully visible with a date entered", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate("default");
    await page.addStyleTag({ content: textSpacingCss() });
    await fillDate(page);
    await expectTextAndFieldsFit(page);
  });
});

describe("disabled variant", () => {
  test("[MM-R01] Text and fields fit at 320px", async ({
    page,
    openMemorableDate,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openMemorableDate("disabled");
    await expectTextAndFieldsFit(page);
  });
});
