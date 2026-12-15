import { describe } from "vitest";
import { test } from "#components/usa-search/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import { expectSearchFits } from "#components/usa-search/fit.mjs";

/**
 * Scenario: apply the text spacing overrides (line, paragraph, letter and
 * word spacing) to the page at 1280px, where the button shows its text.
 * Expected: the button text stays painted, unclipped and inside the button,
 * and the field and button stay inside the viewport without overlapping.
 */
async function expectTextSpacingFits(page) {
  await page.addStyleTag({ content: textSpacingCss("body") });
  await expectSearchFits(page);
}

describe("default variant", () => {
  test("[SR-R01] Text spacing keeps the button text readable", async ({
    page,
    openSearch,
  }) => {
    await openSearch("default");
    await expectTextSpacingFits(page);
  });

  test("[SR-R02] The field and button fit at 320px", async ({
    page,
    openSearch,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openSearch("default");
    await expectSearchFits(page);
  });
});

describe("big variant", () => {
  test("[SR-R01] Text spacing keeps the button text readable", async ({
    page,
    openSearch,
  }) => {
    await openSearch("big");
    await expectTextSpacingFits(page);
  });

  test("[SR-R02] The field and button fit at 320px", async ({
    page,
    openSearch,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openSearch("big");
    await expectSearchFits(page);
  });
});

describe("small variant", () => {
  test("[SR-R02] The field and button fit at 320px", async ({
    page,
    openSearch,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openSearch("small");
    await expectSearchFits(page);
  });
});
