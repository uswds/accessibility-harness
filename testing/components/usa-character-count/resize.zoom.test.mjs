import { describe, test } from "vitest";
import { startFixtureServer } from "#components/usa-character-count/fixture.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { expectTextAndFieldsFit } from "#components/usa-character-count/fit.mjs";
import { atEachZoom } from "#components/usa-character-count/zoom.mjs";
import {
  typeOverLimit,
  typeUnderLimit,
} from "#components/usa-character-count/count.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * Opens the default example in a fresh browser profile at `factor` tab zoom
 * (200%, or 400% for a 320px viewport): the labels, hints and counts stay
 * readable and uncut and both fields fit, first under the limit and again
 * after typing both fields past it, when the count turns bold and gets longer.
 */
const expectZoomedCountsFit = (factor) =>
  atEachZoom(
    server.url,
    { variant: "default", factors: [factor] },
    async ({ page }) => {
      await typeUnderLimit(page);
      await expectTextAndFieldsFit(page);
      await typeOverLimit(page);
      await expectTextAndFieldsFit(page);
    },
  );

describe("default variant", () => {
  test("[CC-Z01] Text and fields fit under and over the limit at 200% zoom", async () => {
    await expectZoomedCountsFit(2);
  });

  test("[CC-Z02] Text and fields fit under and over the limit at 400% zoom", async () => {
    await expectZoomedCountsFit(4);
  });
});
