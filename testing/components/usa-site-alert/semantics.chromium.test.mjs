import { describe } from "vitest";
import { axImages, axText } from "#support/accessibility-tree.mjs";
import { test, expect } from "#components/usa-site-alert/browser.mjs";
import { alerts } from "#components/usa-site-alert/site-alert.mjs";

/**
 * Chromium's accessibility tree, which screen readers read, holds only the
 * message text inside the site alert, in tree order, and no image: the status
 * icon, a mask on the alert body's ::before, adds neither text nor an image
 * with alternative text to it.
 */
async function expectOnlyMessageText(page, variant) {
  expect(
    await axText(page, ".usa-site-alert"),
    "The site alert's accessibility text",
  ).toBe(alerts[variant].blocks.join(""));
  expect(
    await axImages(page, ".usa-site-alert"),
    "Images in the site alert",
  ).toEqual([]);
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
    test("[SA-S02] The accessibility tree holds the message text and nothing from the icon", async ({
      page,
      openSiteAlert,
    }) => {
      await openSiteAlert(shownVariant);
      await expectOnlyMessageText(page, shownVariant);
    });
  });
}
