import { describe } from "vitest";
import { test } from "#components/usa-input-prefix-suffix/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import {
  card,
  errorCard,
  typeValue,
  weight,
} from "#components/usa-input-prefix-suffix/fields.mjs";
import { expectTextAndFieldFit } from "#components/usa-input-prefix-suffix/fit.mjs";

describe("prefix variant", () => {
  test("[PS-R01] Text, fields and prefix icons fit at 320px", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openInputPrefixSuffix("prefix");
    await typeValue(page, card);
    await expectTextAndFieldFit(page, [card, errorCard]);
  });

  test("[PS-R02] Text spacing keeps text readable and the prefix icon clear of the typed text", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("prefix");
    await page.addStyleTag({ content: textSpacingCss() });
    await typeValue(page, card);
    await expectTextAndFieldFit(page, [card, errorCard]);
  });
});

describe("suffix variant", () => {
  test("[PS-R01] Text, field and suffix fit at 320px", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openInputPrefixSuffix("suffix");
    await typeValue(page, weight);
    await expectTextAndFieldFit(page, [weight]);
  });

  test("[PS-R02] Text spacing keeps text readable and the suffix clear of the typed text", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("suffix");
    await page.addStyleTag({ content: textSpacingCss() });
    await typeValue(page, weight);
    await expectTextAndFieldFit(page, [weight]);
  });
});
