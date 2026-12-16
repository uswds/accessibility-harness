import { describe, expect, test } from "vitest";
import { startFixtureServer } from "#components/usa-input-prefix-suffix/fixture.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import { deviceCapture } from "#support/pixels.mjs";
import {
  card,
  errorCard,
  typeValue,
  weight,
} from "#components/usa-input-prefix-suffix/fields.mjs";
import { expectTextAndFieldFit } from "#components/usa-input-prefix-suffix/fit.mjs";
import { atEachZoom } from "#components/usa-input-prefix-suffix/zoom.mjs";

const server = useFixtureServer(startFixtureServer);
const screenshot = deviceCapture;

/**
 * At each browser zoom factor, in its own profile, the labels stay readable
 * and uncut, every group, field and suffix fits, and after the first field in
 * `fields` is filled its affix stays clear of the typed text. At 400% the
 * viewport is 320px wide.
 */
const expectFitsAtZoom = (variant, fields, factors) =>
  atEachZoom(
    server.url,
    { variant, factors },
    async ({ page, current }, factor) => {
      if (factor === 4)
        expect(current.width, "Zoomed viewport width").toBe(320);
      await typeValue(page, fields[0]);
      await expectTextAndFieldFit(page, fields, { screenshot });
    },
  );

describe("prefix variant", () => {
  test("[PS-Z01] Text, fields and prefix icons fit from 125% to 200% zoom", async () => {
    await expectFitsAtZoom("prefix", [card, errorCard], resizeFactors);
  });

  test("[PS-Z02] Text, fields and prefix icons fit at 400% zoom", async () => {
    await expectFitsAtZoom("prefix", [card, errorCard], [4]);
  });
});

describe("suffix variant", () => {
  test("[PS-Z01] Text, field and suffix fit from 125% to 200% zoom", async () => {
    await expectFitsAtZoom("suffix", [weight], resizeFactors);
  });

  test("[PS-Z02] Text, field and suffix fit at 400% zoom", async () => {
    await expectFitsAtZoom("suffix", [weight], [4]);
  });
});
