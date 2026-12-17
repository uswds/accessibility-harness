import { describe, test } from "vitest";
import { startFixtureServer } from "#components/usa-process-list/fixture.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { capturePageAtZoom } from "#support/pixels.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import { expectStepsReadable } from "#components/usa-process-list/assertions.mjs";
import { lengthenTitles } from "#components/usa-process-list/fit.mjs";
import { atEachZoom } from "#components/usa-process-list/zoom.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * Runs `check` on the page of `variant` in a fresh browser profile at each of
 * `factors`.
 */
const atEachStepsZoom = (variant, factors, check) =>
  atEachZoom(server.url, { variant, factors }, ({ page }) => check(page));

/**
 * Steps fit and wrap, and every number stays painted in its circle clear of
 * the text, read from a capture of the zoomed tab.
 */
const expectStepsReadableAtZoom = (page) =>
  expectStepsReadable(page, capturePageAtZoom);

/** As expectStepsReadableAtZoom, with every step title lengthened first. */
async function expectLongStepsReadableAtZoom(page) {
  await lengthenTitles(page);
  await expectStepsReadableAtZoom(page);
}

describe("default variant", () => {
  /**
   * Scenario: 125%, 150%, 175% and 200% browser zoom.
   * Expected: steps are unclipped and do not overlap, and every number stays
   * painted in its circle clear of the text.
   */
  test("[PL-Z01] Steps and their numbers fit from 125% to 200% zoom", async () => {
    await atEachStepsZoom("default", resizeFactors, expectStepsReadableAtZoom);
  });

  /**
   * Scenario: 400% browser zoom of a 1280px window, a 320px viewport, with
   * every step title lengthened.
   * Expected: steps wrap without clipping or overlap, numbers stay painted in
   * their circles clear of the text and nothing scrolls horizontally.
   */
  test("[PL-Z02] Long steps wrap with their numbers visible at 400% zoom", async () => {
    await atEachStepsZoom("default", [4], expectLongStepsReadableAtZoom);
  });
});

describe("custom-sizing variant", () => {
  test("[PL-Z01] Steps and their numbers fit from 125% to 200% zoom", async () => {
    await atEachStepsZoom(
      "custom-sizing",
      resizeFactors,
      expectStepsReadableAtZoom,
    );
  });

  test("[PL-Z02] Long steps wrap with their numbers visible at 400% zoom", async () => {
    await atEachStepsZoom("custom-sizing", [4], expectLongStepsReadableAtZoom);
  });
});

describe("no-text variant", () => {
  test("[PL-Z01] Step titles and their numbers fit from 125% to 200% zoom", async () => {
    await atEachStepsZoom("no-text", resizeFactors, expectStepsReadableAtZoom);
  });

  test("[PL-Z02] Long step titles wrap with their numbers visible at 400% zoom", async () => {
    await atEachStepsZoom("no-text", [4], expectLongStepsReadableAtZoom);
  });
});
