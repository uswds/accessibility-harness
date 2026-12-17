import { describe, expect, test } from "vitest";
import { startFixtureServer } from "#components/usa-site-alert/fixture.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import { expectMessageFits } from "#components/usa-site-alert/fit.mjs";
import { walkLinks } from "#components/usa-site-alert/site-alert.mjs";
import { atEachZoom } from "#components/usa-site-alert/zoom.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * Scenario: open the variant at each browser zoom factor in `factors`, each in
 * its own profile, with `prepare` run on the page first; check the message,
 * then Tab through the links. At 400% the viewport is 320px wide.
 * Expected: at each factor every block of the message fits unclipped without
 * horizontal scrolling and clear of the status icon, Tab reaches each link in
 * order, the zoom holds and the message still fits.
 */
const expectUsableAtEachZoom = (variant, factors, prepare = async () => {}) =>
  atEachZoom(server.url, { variant, factors }, async (zoomed, factor) => {
    if (factor === 4)
      expect(zoomed.current.width, "Zoomed viewport width").toBe(320);
    await prepare(zoomed.page);
    await expectMessageFits(zoomed.page, variant);
    await walkLinks(zoomed.page, variant);
    await expectMessageFits(zoomed.page, variant);
  });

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
    test("[SA-Z01] The message fits and keyboard use works from 125% to 200% zoom", async () => {
      await expectUsableAtEachZoom(shownVariant, resizeFactors);
    });

    test("[SA-Z02] The message fits and keyboard use works at 400% zoom", async () => {
      await expectUsableAtEachZoom(shownVariant, [4]);
    });
  });
}
