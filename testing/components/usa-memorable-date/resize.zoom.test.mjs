import { describe, expect, test } from "vitest";
import { startFixtureServer } from "#components/usa-memorable-date/fixture.mjs";
import { forRow } from "#support/rows.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import { expectTextAndFieldsFit } from "#components/usa-memorable-date/fit.mjs";
import { fillDate } from "#components/usa-memorable-date/date.mjs";
import {
  expectActualZoom,
  expectZoomUnchanged,
  openZoomedMemorableDate,
} from "#components/usa-memorable-date/zoom.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * Opens the default example in a fresh browser profile at `factor` tab zoom
 * and closes it after `run`.
 */
async function withZoomedMemorableDate(factor, run) {
  const zoomed = await openZoomedMemorableDate(server.url, {
    variant: "default",
    factor,
  });
  try {
    await run(zoomed);
  } finally {
    await zoomed.close();
  }
}

/**
 * At each browser zoom factor, in its own profile, a date is entered and the
 * legend, group hint and labels stay readable and uncut and the three fields
 * fit, wrapping onto new rows as the viewport narrows. At 400% the viewport
 * is 320px wide.
 */
async function expectFitsAtZoom(factors) {
  for (const factor of factors)
    await forRow(`${factor * 100}%`, () =>
      withZoomedMemorableDate(factor, async (zoomed) => {
        const current = await expectActualZoom(zoomed, factor);
        if (factor === 4)
          expect(current.width, "Zoomed viewport width").toBe(320);
        await fillDate(zoomed.page);
        await expectTextAndFieldsFit(zoomed.page);
        await expectZoomUnchanged(zoomed, factor);
      }),
    );
}

describe("default variant", () => {
  test("[MM-Z01] Text and fields fit with a date entered from 125% to 200% zoom", async () => {
    await expectFitsAtZoom(resizeFactors);
  });

  test("[MM-Z02] Text and fields fit with a date entered at 400% zoom", async () => {
    await expectFitsAtZoom([4]);
  });
});
