import { describe, expect, test } from "vitest";
import { startFixtureServer } from "#components/usa-step-indicator/fixture.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import { expectIndicatorFits } from "#components/usa-step-indicator/fit.mjs";
import { atEachZoom } from "#components/usa-step-indicator/zoom.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * At each browser zoom factor, in its own profile, the segments and the
 * heading's parts fit inside the viewport, painted, unclipped and clear of
 * each other. Where the step labels show (a viewport of 640px and up, which
 * every factor to 200% keeps), each label stays inside its segment, and
 * where counters show, each counter's circle stays within its segment's
 * sides, clear of the next counter and its label, and holds its number's
 * line. At 400% the viewport is 320px wide and the labels and counters are
 * hidden.
 */
const expectFitsAtZoom = (variant, factors) =>
  atEachZoom(server.url, { variant, factors }, async (zoomed, factor) => {
    if (factor === 4)
      expect(zoomed.current.width, "Zoomed viewport width").toBe(320);
    await expectIndicatorFits(zoomed.page, variant);
  });

for (const shownVariant of ["default", "center", "short"]) {
  describe(`${shownVariant} variant`, () => {
    test("[SI-Z01] The segments, labels and heading fit from 125% to 200% zoom", async () => {
      await expectFitsAtZoom(shownVariant, resizeFactors);
    });

    test("[SI-Z02] The segments and heading fit at 400% zoom", async () => {
      await expectFitsAtZoom(shownVariant, [4]);
    });
  });
}

for (const shownVariant of [
  "center-counters-sm",
  "center-counters",
  "counters-sm",
  "counters",
]) {
  describe(`${shownVariant} variant`, () => {
    test("[SI-Z01] The segments, counters, labels and heading fit from 125% to 200% zoom", async () => {
      await expectFitsAtZoom(shownVariant, resizeFactors);
    });

    test("[SI-Z02] The segments and heading fit at 400% zoom", async () => {
      await expectFitsAtZoom(shownVariant, [4]);
    });
  });
}

for (const shownVariant of ["center-no-labels", "no-labels"]) {
  describe(`${shownVariant} variant`, () => {
    test("[SI-Z01] The segments and heading fit from 125% to 200% zoom", async () => {
      await expectFitsAtZoom(shownVariant, resizeFactors);
    });

    test("[SI-Z02] The segments and heading fit at 400% zoom", async () => {
      await expectFitsAtZoom(shownVariant, [4]);
    });
  });
}
