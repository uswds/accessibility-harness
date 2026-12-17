import { describe } from "vitest";
import { test } from "#components/usa-character-count/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import {
  typeOverLimit,
  typeUnderLimit,
} from "#components/usa-character-count/count.mjs";
import { expectTextAndFieldsFit } from "#components/usa-character-count/fit.mjs";

describe("default variant", () => {
  test("[CC-R01] Text and fields fit at 320px under the limit", async ({
    page,
    openCharacterCount,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openCharacterCount();
    await typeUnderLimit(page);
    await expectTextAndFieldsFit(page);
  });

  test("[CC-R01] Text and fields fit at 320px over the limit", async ({
    page,
    openCharacterCount,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openCharacterCount();
    await typeOverLimit(page);
    await expectTextAndFieldsFit(page);
  });

  test("[CC-R02] Text spacing keeps text and fields fully visible under the limit", async ({
    page,
    openCharacterCount,
  }) => {
    await openCharacterCount();
    await page.addStyleTag({ content: textSpacingCss() });
    await typeUnderLimit(page);
    await expectTextAndFieldsFit(page);
  });

  test("[CC-R02] Text spacing keeps text and fields fully visible over the limit", async ({
    page,
    openCharacterCount,
  }) => {
    await openCharacterCount();
    await page.addStyleTag({ content: textSpacingCss() });
    await typeOverLimit(page);
    await expectTextAndFieldsFit(page);
  });
});
