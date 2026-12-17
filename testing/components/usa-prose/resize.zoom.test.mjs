import { describe, test } from "vitest";
import { startFixtureServer } from "#components/usa-prose/fixture.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { capturePageAtZoom } from "#support/pixels.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import {
  expectProseFits,
  expectProseMarkersBesideItems,
  expectTableReachable,
  expectTextReflows,
} from "#components/usa-prose/fit.mjs";
import {
  expectActualZoom,
  openZoomedProse,
} from "#components/usa-prose/zoom.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * Opens the example in a fresh browser profile at `factor` browser zoom,
 * checks the zoom took effect and closes it after `run`.
 */
async function withZoomedProse(factor, run) {
  const zoomed = await openZoomedProse(server.url, {
    variant: "default",
    factor,
  });
  try {
    await expectActualZoom(zoomed, factor);
    await run(zoomed.page);
  } finally {
    await zoomed.close();
  }
}

describe("default variant", () => {
  /**
   * Scenario: 125%, 150%, 175% and 200% browser zoom.
   * Expected: at each level every heading, paragraph, list item, the caption
   * and every table cell is painted, unclipped and clear of the others
   * without horizontal scrolling, and every marker stays beside its item.
   */
  test("[PR-Z01] Every block and marker fits from 125% to 200% zoom", async () => {
    for (const factor of resizeFactors)
      await withZoomedProse(factor, async (page) => {
        await expectProseFits(page);
        await expectProseMarkersBesideItems(page, capturePageAtZoom);
      });
  });

  /**
   * Scenario: 400% browser zoom of a 1280px window, a 320px viewport.
   * Expected: headings, paragraphs and list items wrap inside the viewport,
   * their text stays painted, unclipped and clear of the other blocks, and
   * every marker stays beside its item.
   */
  test("[PR-Z02] Headings, paragraphs and list items wrap inside the viewport at 400% zoom", async () => {
    await withZoomedProse(4, async (page) => {
      await expectTextReflows(page);
      await expectProseMarkersBesideItems(page, capturePageAtZoom);
    });
  });

  /**
   * Scenario: 400% browser zoom of a 1280px window.
   * Expected: the caption and every cell lie inside the viewport, or inside
   * a scroll container that does, so no part of the table is cut off.
   */
  test(
    "[PR-Z02] The caption and every table cell stay readable at 400% zoom",
    { tags: ["PR-TABLE-CLIPPED"] },
    async () => {
      await withZoomedProse(4, expectTableReachable);
    },
  );
});
