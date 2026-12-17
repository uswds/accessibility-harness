import { describe, expect, test } from "vitest";
import { startFixtureServer } from "#components/usa-memorable-date/fixture.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import { expectTextAndFieldsFit } from "#components/usa-memorable-date/fit.mjs";
import { fillDate } from "#components/usa-memorable-date/date.mjs";
import { atEachZoom } from "#components/usa-memorable-date/zoom.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * At each browser zoom factor, in its own profile, a date is entered and the
 * legend, group hint and labels stay readable and uncut and the three fields
 * fit, wrapping onto new rows as the viewport narrows. At 400% the viewport
 * is 320px wide.
 */
const expectFitsAtZoom = (factors) =>
  atEachZoom(
    server.url,
    { variant: "default", factors },
    async ({ page, current }, factor) => {
      if (factor === 4)
        expect(current.width, "Zoomed viewport width").toBe(320);
      await fillDate(page);
      await expectTextAndFieldsFit(page);
    },
  );

describe("default variant", () => {
  test("[MM-Z01] Text and fields fit with a date entered from 125% to 200% zoom", async () => {
    await expectFitsAtZoom(resizeFactors);
  });

  test("[MM-Z02] Text and fields fit with a date entered at 400% zoom", async () => {
    await expectFitsAtZoom([4]);
  });
});
