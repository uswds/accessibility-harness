import { describe, test } from "vitest";
import { startFixtureServer } from "#components/usa-link/fixture.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import { walkLinks } from "#components/usa-link/links.mjs";
import { expectLinksFit } from "#components/usa-link/assertions.mjs";
import {
  expectActualZoom,
  openZoomedLink,
} from "#components/usa-link/zoom.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * Scenario: open the variant at each browser zoom factor in `factors`, with
 * `prepare` run on the page first; check the links, then Tab through them.
 * Expected: at each factor every link wraps unclipped inside the viewport
 * with its icon beside its last word, nothing scrolls horizontally, and Tab
 * reaches every link in order with the links still fitting.
 */
async function expectUsableAtEachZoom(
  variant,
  factors,
  prepare = async () => {},
) {
  for (const factor of factors) {
    const zoomed = await openZoomedLink(server.url, { variant, factor });
    try {
      await expectActualZoom(zoomed, factor);
      await prepare(zoomed.page);
      await expectLinksFit(zoomed.page, variant);
      await walkLinks(zoomed.page, variant);
      await expectLinksFit(zoomed.page, variant);
    } finally {
      await zoomed.close();
    }
  }
}

describe("default variant", () => {
  test("[LK-Z01] Links fit and keyboard use works from 125% to 200% zoom", async () => {
    await expectUsableAtEachZoom("default", resizeFactors);
  });

  test("[LK-Z02] Links fit and keyboard use works at 400% zoom", async () => {
    await expectUsableAtEachZoom("default", [4]);
  });
});

describe("consumer long-labels example", () => {
  test("[LK-Z01] Links fit and keyboard use works from 125% to 200% zoom", async () => {
    await expectUsableAtEachZoom("long-labels", resizeFactors);
  });

  test("[LK-Z02] Links fit and keyboard use works at 400% zoom", async () => {
    await expectUsableAtEachZoom("long-labels", [4]);
  });
});
