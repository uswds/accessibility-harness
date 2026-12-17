import { describe, test } from "vitest";
import { startFixtureServer } from "#components/usa-alert/fixture.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import { alerts, walkLinks } from "#components/usa-alert/alerts.mjs";
import {
  expectAlertTextFits,
  expectListLevelsIndented,
  lengthenText,
} from "#components/usa-alert/fit.mjs";
import {
  expectActualZoom,
  openZoomedAlert,
} from "#components/usa-alert/zoom.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * Scenario: open the variant at each browser zoom factor in `factors`, with
 * `prepare` run on the page first; check the alert, then Tab through its
 * links.
 * Expected: at each factor the alert's text fits unclipped, clear of the
 * icon and without horizontal scrolling, nested list levels stay indented,
 * and Tab reaches every link in order with the text still fitting.
 */
async function expectUsableAtEachZoom(
  variant,
  factors,
  prepare = async () => {},
) {
  for (const factor of factors) {
    const zoomed = await openZoomedAlert(server.url, { variant, factor });
    try {
      await expectActualZoom(zoomed, factor);
      await prepare(zoomed.page);
      await expectAlertTextFits(zoomed.page, variant);
      if (alerts[variant].list)
        await expectListLevelsIndented(zoomed.page, `at ${factor * 100}%`);
      await walkLinks(zoomed.page, variant);
      await expectAlertTextFits(zoomed.page, variant);
    } finally {
      await zoomed.close();
    }
  }
}

for (const shownVariant of [
  "default",
  "emergency",
  "error",
  "info",
  "no-header",
  "no-icon",
  "slim",
  "success",
  "warning",
]) {
  describe(`${shownVariant} variant`, () => {
    test("[AL-Z01] Text fits and keyboard use works from 125% to 200% zoom", async () => {
      await expectUsableAtEachZoom(shownVariant, resizeFactors);
    });

    test("[AL-Z02] Long text wraps and keyboard use works at 400% zoom", async () => {
      await expectUsableAtEachZoom(shownVariant, [4], lengthenText);
    });
  });
}

describe("test variant", () => {
  test("[AL-Z01] Text fits, list levels stay indented and keyboard use works from 125% to 200% zoom", async () => {
    await expectUsableAtEachZoom("test", resizeFactors);
  });

  test("[AL-Z02] Long text wraps, list levels stay indented and keyboard use works at 400% zoom", async () => {
    await expectUsableAtEachZoom("test", [4], lengthenText);
  });
});
