import { describe, test } from "vitest";
import { startFixtureServer } from "#components/usa-tag/fixture.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import { zoomedCapture } from "#support/pixels.mjs";
import {
  expectLongTagWraps,
  expectTagFits,
  expectWrappedTextUncovered,
} from "#components/usa-tag/fit.mjs";
import { atEachZoom } from "#components/usa-tag/zoom.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * Runs `check` on the page of `variant`, the long tag when `long` is set, in
 * a fresh Chromium tab at each factor in turn.
 */
const atEachTagZoom = (variant, factors, check, { long = false } = {}) =>
  atEachZoom(
    long ? `${server.url}/?long=1` : server.url,
    { variant, factors },
    ({ page }) => check(page),
  );

/** The uncovered text check, read through tab zoom's device pixels. */
const expectZoomedTextUncovered = (page) =>
  expectWrappedTextUncovered(page, { screenshot: zoomedCapture });

describe("default variant", () => {
  /**
   * Scenario: fresh-profile Chromium tab zoom at each factor from 125% to
   * 200%.
   * Expected: the tag text grows with the zoom, stays inside its background
   * and the viewport, and nothing scrolls horizontally.
   */
  test("[TG-Z01] The tag text fits from 125% to 200% zoom", async () => {
    await atEachTagZoom("default", resizeFactors, expectTagFits);
  });

  test("[TG-Z01] A long tag wraps and fits from 125% to 200% zoom", async () => {
    await atEachTagZoom("default", resizeFactors, expectLongTagWraps, {
      long: true,
    });
  });

  /**
   * Scenario: fresh-profile Chromium tab zoom at each factor from 125% to
   * 200%, with the long tag, whose commas, semicolon, parentheses, Q and Ç
   * reach below the baseline.
   * Expected: each line's background leaves the text of the line above
   * uncovered, so every character keeps its shape.
   */
  test(
    "[TG-Z01] Each line of a long tag leaves the text above it uncovered from 125% to 200% zoom",
    { tags: ["TG-WRAPPED-TEXT-GLYPH"] },
    async () => {
      await atEachTagZoom("default", resizeFactors, expectZoomedTextUncovered, {
        long: true,
      });
    },
  );

  /**
   * Scenario: fresh-profile Chromium tab zoom at 400% of a 1280px window, a
   * 320px viewport, with the long tag.
   * Expected: the tag wraps onto several lines inside the viewport and
   * nothing scrolls horizontally.
   */
  test("[TG-Z02] A long tag wraps inside the viewport at 400% zoom", async () => {
    await atEachTagZoom("default", [4], expectLongTagWraps, { long: true });
  });
});

describe("big variant", () => {
  test("[TG-Z01] The tag text fits from 125% to 200% zoom", async () => {
    await atEachTagZoom("big", resizeFactors, expectTagFits);
  });

  test("[TG-Z01] A long tag wraps and fits from 125% to 200% zoom", async () => {
    await atEachTagZoom("big", resizeFactors, expectLongTagWraps, {
      long: true,
    });
  });

  /**
   * Scenario: fresh-profile Chromium tab zoom at each factor from 125% to
   * 200%, with the long big tag, whose commas, semicolon, parentheses, Q and
   * Ç reach below the baseline.
   * Expected: each line's background leaves the text of the line above
   * uncovered, so every character keeps its shape.
   */
  test(
    "[TG-Z01] Each line of a long tag leaves the text above it uncovered from 125% to 200% zoom",
    { tags: ["TG-WRAPPED-TEXT-GLYPH"] },
    async () => {
      await atEachTagZoom("big", resizeFactors, expectZoomedTextUncovered, {
        long: true,
      });
    },
  );

  test("[TG-Z02] A long tag wraps inside the viewport at 400% zoom", async () => {
    await atEachTagZoom("big", [4], expectLongTagWraps, { long: true });
  });
});
