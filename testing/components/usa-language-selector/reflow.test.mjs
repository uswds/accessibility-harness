import { describe } from "vitest";
import { test } from "#components/usa-language-selector/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import { toggle } from "#components/usa-language-selector/assertions.mjs";
import { expectSelectorFits } from "#components/usa-language-selector/fit.mjs";

/**
 * Scenario: open a list story's list with a click, then check the button and
 * each link.
 * Expected: every label is painted, uncovered, unclipped and inside the
 * viewport, no two overlap, and the page does not scroll horizontally.
 */
async function expectOpenSelectorFits(page, variant) {
  const button = toggle(page);
  if (variant !== "default") await button.click();
  await expectSelectorFits(page, variant);
}

/**
 * Scenario: apply the text spacing overrides (line, paragraph, letter and
 * word spacing) to the page, then open the list.
 * Expected: the button and each link keep their text readable, unclipped
 * and apart, without horizontal scrolling.
 */
async function expectTextSpacingFits(page, variant) {
  await page.addStyleTag({ content: textSpacingCss("body") });
  await expectOpenSelectorFits(page, variant);
}

describe("default variant", () => {
  test("[LN-R01] Text spacing keeps the button label readable", async ({
    page,
    openLanguageSelector,
  }) => {
    await openLanguageSelector("default");
    await expectTextSpacingFits(page, "default");
  });

  test("[LN-R02] The button fits at 320px", async ({
    page,
    openLanguageSelector,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openLanguageSelector("default");
    await expectOpenSelectorFits(page, "default");
  });
});

for (const shownVariant of ["three-or-more", "unstyled"]) {
  describe(`${shownVariant} variant`, () => {
    test("[LN-R01] Text spacing keeps the button and every link readable", async ({
      page,
      openLanguageSelector,
    }) => {
      await openLanguageSelector(shownVariant);
      await expectTextSpacingFits(page, shownVariant);
    });

    test("[LN-R02] The button and open list fit at 320px", async ({
      page,
      openLanguageSelector,
    }) => {
      await page.setViewportSize(narrowViewport);
      await openLanguageSelector(shownVariant);
      await expectOpenSelectorFits(page, shownVariant);
    });
  });
}

describe("in-header variant", () => {
  test("[LN-R01] Text spacing keeps the button and every link readable", async ({
    page,
    openLanguageSelector,
  }) => {
    await openLanguageSelector("in-header");
    await expectTextSpacingFits(page, "in-header");
  });

  test("[LN-R02] The mobile button and open list fit at 320px", async ({
    page,
    openLanguageSelector,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openLanguageSelector("in-header");
    await expectOpenSelectorFits(page, "in-header");
  });
});
