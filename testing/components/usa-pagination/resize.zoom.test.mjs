import { describe, test } from "vitest";
import { startFixtureServer } from "#components/usa-pagination/fixture.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import {
  expectListsFit,
  expectShortListsFit,
} from "#components/usa-pagination/fit.mjs";
import {
  shortLists,
  shownItems,
  walkControls,
} from "#components/usa-pagination/pagination.mjs";
import { atEachZoom } from "#components/usa-pagination/zoom.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * Scenario: open the variant at each browser zoom factor in `factors`, with
 * `prepare` run on the page first; check the lists, then Tab through every
 * control. With `shortOnly`, only the test pattern's single-page and
 * four-page lists are checked and walked.
 * Expected: at each factor every item the layout shows fits unclipped
 * without horizontal scrolling, and Tab reaches every control in order with
 * the items still fitting.
 */
function expectUsableAtEachZoom(
  variant,
  factors,
  { prepare = async () => {}, shortOnly = false } = {},
) {
  const navCount = shortOnly ? shortLists.count : undefined;
  return atEachZoom(server.url, { variant, factors }, async ({ page }) => {
    await prepare(page);
    const fit = async () =>
      shortOnly
        ? expectShortListsFit(page)
        : expectListsFit(page, {
            count: (await shownItems(page, variant)).length,
          });
    await fit();
    await walkControls(page, variant, undefined, { navCount });
    await fit();
  });
}

describe("default variant", () => {
  test("[PG-Z01] Items fit and keyboard use works from 125% to 200% zoom", async () => {
    await expectUsableAtEachZoom("default", resizeFactors);
  });

  /**
   * Scenario: at 400% zoom, where 1280px leaves a 320px layout viewport and
   * the arrows are hidden, check the seven items and Tab through the pages.
   * Expected: every item fits inside the viewport without horizontal
   * scrolling, so the first and last pages are not cut off.
   */
  test(
    "[PG-Z02] Items fit and keyboard use works at 400% zoom",
    { tags: ["PG-PAGE-LIST-CLIPPED"] },
    async () => {
      await expectUsableAtEachZoom("default", [4]);
    },
  );
});

for (const shownVariant of ["buttons", "spanish"]) {
  describe(`${shownVariant} variant`, () => {
    test("[PG-Z01] Items fit and keyboard use works from 125% to 200% zoom", async () => {
      await expectUsableAtEachZoom(shownVariant, resizeFactors);
    });
  });
}

describe("test variant", () => {
  test("[PG-Z01] Items fit and keyboard use works at 200% zoom", async () => {
    await expectUsableAtEachZoom("test", [2]);
  });

  test("[PG-Z02] The single-page and four-page lists fit and work by keyboard at 400% zoom", async () => {
    await expectUsableAtEachZoom("test", [4], { shortOnly: true });
  });
});
