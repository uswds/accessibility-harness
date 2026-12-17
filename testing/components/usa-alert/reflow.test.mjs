import { describe } from "vitest";
import { test } from "#components/usa-alert/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import {
  expectAlertTextFits,
  lengthenText,
} from "#components/usa-alert/fit.mjs";

/**
 * Scenario: at 320px, lengthen the heading and the text to several lines and
 * add an email address to the text.
 * Expected: the heading, text and list wrap inside the viewport without
 * clipping or overlap, the type icon overlaps no text, and nothing scrolls
 * horizontally.
 */
async function expectLongTextReflows(page, variant) {
  await page.setViewportSize(narrowViewport);
  await lengthenText(page);
  await expectAlertTextFits(page, variant);
}

/**
 * Scenario: apply the WCAG line, letter, word and paragraph spacing to the
 * page, then check the alert at 1280px and, with long text, at 320px.
 * Expected: the alert's text stays inside the alert without clipping or
 * overlap, and clear of the icon, in both layouts.
 */
async function expectTextSpacingKeepsTextReadable(page, variant) {
  await page.addStyleTag({ content: textSpacingCss() });
  await expectAlertTextFits(page, variant);
  await expectLongTextReflows(page, variant);
}

for (const shownVariant of [
  "default",
  "error",
  "no-header",
  "no-icon",
  "slim",
  "test",
]) {
  describe(`${shownVariant} variant`, () => {
    test("[AL-R01] Long text wraps inside the viewport at 320px", async ({
      page,
      openAlert,
    }) => {
      await openAlert(shownVariant);
      await expectLongTextReflows(page, shownVariant);
    });

    test("[AL-R02] Text spacing keeps the alert's text readable at 1280px and 320px", async ({
      page,
      openAlert,
    }) => {
      await openAlert(shownVariant);
      await expectTextSpacingKeepsTextReadable(page, shownVariant);
    });
  });
}

for (const shownVariant of ["emergency", "info", "success", "warning"]) {
  describe(`${shownVariant} variant`, () => {
    test("[AL-R01] Long text wraps inside the viewport at 320px", async ({
      page,
      openAlert,
    }) => {
      await openAlert(shownVariant);
      await expectLongTextReflows(page, shownVariant);
    });
  });
}
