import { describe, expect, test } from "vitest";
import { recordsOf } from "#support/activation.mjs";
import { recordTouches, useDeviceBrowser } from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-site-alert/fixture.mjs";
import { expectMessageFits } from "#components/usa-site-alert/fit.mjs";
import { alerts, links } from "#components/usa-site-alert/site-alert.mjs";

/**
 * Emulated Pixel 7 and iPhone 13 viewports and trusted browser tap input are
 * useful browser evidence, not a claim about physical-device behavior.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });
const clicks = recordsOf("siteAlertClicks");

/**
 * Scenario: at the emulated device width, a trusted single-finger tap on
 * each link in turn.
 * Expected: the message fits the narrow viewport, and each tap lands on the
 * tapped link and activates it exactly once.
 */
async function expectEachTapActivatesOnce(page, variant) {
  const labels = alerts[variant].links;
  await expectMessageFits(page, variant);
  const touches = await recordTouches(page, {
    within: links,
    describe: "text",
  });
  for (const link of await page.locator(links).all()) await link.tap();
  expect(await touches.events(), "Touch starts").toMatchObject(
    labels.map((label) => ({
      type: "touchstart",
      count: 1,
      trusted: true,
      target: label,
    })),
  );
  expect(await clicks(page), "Links activated by the taps").toEqual(
    labels.map((_, index) => index),
  );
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
    test("[SA-T01] A single-finger tap activates each link once", async () => {
      await withDevicePage(shownVariant, (page) =>
        expectEachTapActivatesOnce(page, shownVariant),
      );
    });
  });
}
