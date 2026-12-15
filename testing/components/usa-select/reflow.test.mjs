import { describe } from "vitest";
import { test } from "#components/usa-select/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import { selectLocator } from "#components/usa-select/select.mjs";
import {
  expectLabelAndSelectFit,
  expectOptionTextFits,
} from "#components/usa-select/fit.mjs";

/** The label, the select and the chosen option's text fit. */
async function expectSelectFits(page) {
  await expectLabelAndSelectFit(page);
  await expectOptionTextFits(page);
}

/** Chooses Option C, the last and widest option of the single story. */
const chooseLast = (page) =>
  selectLocator(page).selectOption({ label: "Option C" });

describe("default variant", () => {
  test("[SL-R01] The label, select and chosen option fit at 320px", async ({
    page,
    openSelect,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openSelect();
    await chooseLast(page);
    await expectSelectFits(page);
  });

  test("[SL-R03] Text spacing keeps the label and chosen option readable", async ({
    page,
    openSelect,
  }) => {
    await openSelect();
    await page.addStyleTag({ content: textSpacingCss() });
    await chooseLast(page);
    await expectSelectFits(page);
  });
});

describe("multiple variant", () => {
  /**
   * Scenario: at 320px, measure the label, the list and the text of each
   * option in the list that allows several choices, including "Option C - A
   * longer text option than the select box".
   * Expected: they stay inside the viewport and every option has room for
   * its whole text inside the list. Firefox lays the long option out past
   * the list and the viewport, so the list itself is measured here rather
   * than in a separate check.
   */
  test(
    "[SL-R02] The label, list and each option's whole text fit at 320px",
    { tags: ["SL-LONG-OPTION-CUT"] },
    async ({ page, openSelect }) => {
      await page.setViewportSize(narrowViewport);
      await openSelect("multiple");
      await expectSelectFits(page);
    },
  );

  /**
   * Scenario: apply the text spacing style sheet, then measure the text of
   * each option in the list.
   * Expected: every option has room for its whole text inside the list.
   */
  test(
    "[SL-R03] Text spacing keeps the label and each option readable",
    { tags: ["SL-LONG-OPTION-CUT"] },
    async ({ page, openSelect }) => {
      await openSelect("multiple");
      await page.addStyleTag({ content: textSpacingCss() });
      await expectSelectFits(page);
    },
  );
});
