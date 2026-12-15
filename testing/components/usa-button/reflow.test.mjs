import { describe } from "vitest";
import { test } from "#components/usa-button/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import {
  allButtons,
  expectButtonsFit,
} from "#components/usa-button/assertions.mjs";

const longLabel = "Submit your application for a replacement card and continue";

/**
 * Scenario: at 320px, give every button a long label.
 * Expected: labels wrap inside their buttons with no clipping, overlap or
 * horizontal scrolling. The long label is a test-only content seed.
 */
async function expectLongLabelsFit(page) {
  await allButtons(page).evaluateAll((elements, text) => {
    for (const element of elements) element.firstChild.textContent = text;
  }, longLabel);
  await expectButtonsFit(page);
}

/**
 * Scenario: apply the text spacing overrides.
 * Expected: every label stays inside its button with no clipping or overlap.
 */
async function expectTextSpacingFits(page) {
  await page.addStyleTag({ content: textSpacingCss() });
  await expectButtonsFit(page);
}

for (const variant of [
  "default",
  "secondary",
  "accent-cool",
  "accent-warm",
  "base",
  "outline",
  "outline-inverse",
  "big",
  "unstyled",
  "icon",
  "links",
]) {
  describe(`${variant} variant`, () => {
    test("[BT-R01] Long labels fit at 320px", async ({ page, openButton }) => {
      await page.setViewportSize(narrowViewport);
      await openButton(variant);
      await expectLongLabelsFit(page);
    });

    test("[BT-R02] Text spacing keeps labels readable", async ({
      page,
      openButton,
    }) => {
      await openButton(variant);
      await expectTextSpacingFits(page);
    });
  });
}

describe("consumer links outline-inverse example", () => {
  test("[BT-R01] Long labels fit at 320px", async ({ page, openButton }) => {
    await page.setViewportSize(narrowViewport);
    await openButton("links-outline-inverse");
    await expectLongLabelsFit(page);
  });

  test("[BT-R02] Text spacing keeps labels readable", async ({
    page,
    openButton,
  }) => {
    await openButton("links-outline-inverse");
    await expectTextSpacingFits(page);
  });
});
