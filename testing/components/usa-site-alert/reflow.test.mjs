import { describe } from "vitest";
import { test } from "#components/usa-site-alert/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import {
  expectMessageFits,
  lengthenMessage,
} from "#components/usa-site-alert/fit.mjs";

/**
 * Scenario: at 320px, lengthen the heading and every block of the message to
 * several lines.
 * Expected: every block wraps inside the viewport without clipping or
 * overlap, the status icon stays clear of the text, and nothing scrolls
 * horizontally.
 */
async function expectLongMessageReflows(page, variant) {
  await page.setViewportSize(narrowViewport);
  await lengthenMessage(page);
  await expectMessageFits(page, variant);
}

/**
 * Scenario: apply the WCAG line, letter, word and paragraph spacing to the
 * page, then check the site alert at 1280px and, with a long message, at
 * 320px.
 * Expected: the text stays inside its blocks without clipping or overlap,
 * clear of the status icon, in both layouts.
 */
async function expectTextSpacingKeepsMessageReadable(page, variant) {
  await page.addStyleTag({ content: textSpacingCss("body") });
  await expectMessageFits(page, variant);
  await expectLongMessageReflows(page, variant);
}

for (const shownVariant of [
  "default",
  "info",
  "emergency",
  "emergency-list",
  "emergency-no-header",
  "emergency-no-icon",
  "emergency-slim",
]) {
  describe(`${shownVariant} variant`, () => {
    test("[SA-R01] A long message wraps inside the viewport at 320px", async ({
      page,
      openSiteAlert,
    }) => {
      await openSiteAlert(shownVariant);
      await expectLongMessageReflows(page, shownVariant);
    });

    test("[SA-R02] Text spacing keeps the message readable at 1280px and 320px", async ({
      page,
      openSiteAlert,
    }) => {
      await openSiteAlert(shownVariant);
      await expectTextSpacingKeepsMessageReadable(page, shownVariant);
    });
  });
}
