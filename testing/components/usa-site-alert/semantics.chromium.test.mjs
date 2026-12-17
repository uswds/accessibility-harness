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

describe("default variant", () => {
  test("[SA-S02] The accessibility tree holds the message text and nothing from the icon", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("default");
    await expectOnlyMessageText(page, "default");
  });
});

describe("info variant", () => {
  test("[SA-S02] The accessibility tree holds the message text and nothing from the icon", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("info");
    await expectOnlyMessageText(page, "info");
  });
});

describe("emergency variant", () => {
  test("[SA-S02] The accessibility tree holds the message text and nothing from the icon", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency");
    await expectOnlyMessageText(page, "emergency");
  });
});

describe("emergency-list variant", () => {
  test("[SA-S02] The accessibility tree holds the message text and nothing from the icon", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-list");
    await expectOnlyMessageText(page, "emergency-list");
  });
});

describe("emergency-no-header variant", () => {
  test("[SA-S02] The accessibility tree holds the message text and nothing from the icon", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-no-header");
    await expectOnlyMessageText(page, "emergency-no-header");
  });
});

describe("emergency-no-icon variant", () => {
  test("[SA-S02] The accessibility tree holds the message text and nothing from the icon", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-no-icon");
    await expectOnlyMessageText(page, "emergency-no-icon");
  });
});

describe("emergency-slim variant", () => {
  test("[SA-S02] The accessibility tree holds the message text and nothing from the icon", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-slim");
    await expectOnlyMessageText(page, "emergency-slim");
  });
});
