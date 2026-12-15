import { describe, expect, test } from "vitest";
import { startFixtureServer } from "#components/usa-site-alert/fixture.mjs";
import { forRow } from "#support/rows.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import { expectMessageFits } from "#components/usa-site-alert/fit.mjs";
import { walkLinks } from "#components/usa-site-alert/site-alert.mjs";
import {
  expectActualZoom,
  expectZoomUnchanged,
  openZoomedSiteAlert,
} from "#components/usa-site-alert/zoom.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * Scenario: open the variant at each browser zoom factor in `factors`, each in
 * its own profile, with `prepare` run on the page first; check the message,
 * then Tab through the links. At 400% the viewport is 320px wide.
 * Expected: at each factor every block of the message fits unclipped without
 * horizontal scrolling and clear of the status icon, Tab reaches each link in
 * order, the zoom holds and the message still fits.
 */
async function expectUsableAtEachZoom(
  variant,
  factors,
  prepare = async () => {},
) {
  for (const factor of factors)
    await forRow(`${factor * 100}%`, async () => {
      const zoomed = await openZoomedSiteAlert(server.url, { variant, factor });
      try {
        const current = await expectActualZoom(zoomed, factor);
        if (factor === 4)
          expect(current.width, "Zoomed viewport width").toBe(320);
        await prepare(zoomed.page);
        await expectMessageFits(zoomed.page, variant);
        await walkLinks(zoomed.page, variant);
        await expectZoomUnchanged(zoomed, factor);
        await expectMessageFits(zoomed.page, variant);
      } finally {
        await zoomed.close();
      }
    });
}

describe("default variant", () => {
  test("[SA-Z01] The message fits and keyboard use works from 125% to 200% zoom", async () => {
    await expectUsableAtEachZoom("default", resizeFactors);
  });

  test("[SA-Z02] The message fits and keyboard use works at 400% zoom", async () => {
    await expectUsableAtEachZoom("default", [4]);
  });
});

describe("info variant", () => {
  test("[SA-Z01] The message fits and keyboard use works from 125% to 200% zoom", async () => {
    await expectUsableAtEachZoom("info", resizeFactors);
  });

  test("[SA-Z02] The message fits and keyboard use works at 400% zoom", async () => {
    await expectUsableAtEachZoom("info", [4]);
  });
});

describe("emergency variant", () => {
  test("[SA-Z01] The message fits and keyboard use works from 125% to 200% zoom", async () => {
    await expectUsableAtEachZoom("emergency", resizeFactors);
  });

  test("[SA-Z02] The message fits and keyboard use works at 400% zoom", async () => {
    await expectUsableAtEachZoom("emergency", [4]);
  });
});

describe("emergency-list variant", () => {
  test("[SA-Z01] The message fits and keyboard use works from 125% to 200% zoom", async () => {
    await expectUsableAtEachZoom("emergency-list", resizeFactors);
  });

  test("[SA-Z02] The message fits and keyboard use works at 400% zoom", async () => {
    await expectUsableAtEachZoom("emergency-list", [4]);
  });
});

describe("emergency-no-header variant", () => {
  test("[SA-Z01] The message fits and keyboard use works from 125% to 200% zoom", async () => {
    await expectUsableAtEachZoom("emergency-no-header", resizeFactors);
  });

  test("[SA-Z02] The message fits and keyboard use works at 400% zoom", async () => {
    await expectUsableAtEachZoom("emergency-no-header", [4]);
  });
});

describe("emergency-no-icon variant", () => {
  test("[SA-Z01] The message fits and keyboard use works from 125% to 200% zoom", async () => {
    await expectUsableAtEachZoom("emergency-no-icon", resizeFactors);
  });

  test("[SA-Z02] The message fits and keyboard use works at 400% zoom", async () => {
    await expectUsableAtEachZoom("emergency-no-icon", [4]);
  });
});

describe("emergency-slim variant", () => {
  test("[SA-Z01] The message fits and keyboard use works from 125% to 200% zoom", async () => {
    await expectUsableAtEachZoom("emergency-slim", resizeFactors);
  });

  test("[SA-Z02] The message fits and keyboard use works at 400% zoom", async () => {
    await expectUsableAtEachZoom("emergency-slim", [4]);
  });
});
