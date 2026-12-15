import { describe, test } from "vitest";
import { startFixtureServer } from "#components/usa-icon/fixture.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { capturePageAtZoom } from "#support/pixels.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import {
  expectIconsFit,
  expectStoryTextFits,
} from "#components/usa-icon/fit.mjs";
import { expectIconsPainted } from "#components/usa-icon/paint.mjs";
import {
  expectActualZoom,
  openZoomedIcon,
} from "#components/usa-icon/zoom.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * Opens a variant or integration in a fresh browser profile at `factor`
 * browser zoom and closes it after `run`.
 */
async function withZoomedIcon(variant, factor, run) {
  const zoomed = await openZoomedIcon(server.url, { variant, factor });
  try {
    await expectActualZoom(zoomed, factor);
    await run(zoomed.page);
  } finally {
    await zoomed.close();
  }
}

/** Every icon, measured from captures of the whole zoomed page in bands. */
const paintEveryIcon = (page, count) =>
  expectIconsPainted(page, { count, capture: capturePageAtZoom });

/**
 * Every icon, `count` of them, stays sized to its text or its size class and
 * lies unclipped inside the viewport and its containers at `factor` browser
 * zoom, and paints its symbol with at least 3:1 contrast. With `text`, the
 * story's text also stays painted, unclipped and inside the viewport.
 */
function expectIconsWholeAtZoom(variant, factor, count, { text = false } = {}) {
  return withZoomedIcon(variant, factor, async (page) => {
    if (text) await expectStoryTextFits(page, variant);
    await expectIconsFit(page, count);
    await paintEveryIcon(page, count);
  });
}

/**
 * Scenario: fresh-profile Chromium tab zoom at each factor from 125% to 200%
 * in turn.
 * Expected: every icon, `count` of them, stays sized to its text or its size
 * class, lies unclipped inside the viewport and its containers and paints
 * its symbol with at least 3:1 contrast, and with `text` the story's text
 * stays painted, unclipped and inside the viewport.
 */
async function expectIconsWholeAtEachZoom(variant, count, options) {
  for (const factor of resizeFactors) {
    try {
      await expectIconsWholeAtZoom(variant, factor, count, options);
    } catch (error) {
      error.message = `${factor * 100}%: ${error.message}`;
      throw error;
    }
  }
}

describe("default variant", () => {
  test("[IC-Z01] Icons keep their size, unclipped and painted, from 125% to 200% zoom", async () => {
    await expectIconsWholeAtEachZoom("default", 243);
  });

  /**
   * Scenario: 400% browser zoom of a 1280px window, a 320px viewport, where
   * the gallery tiles stack in one column.
   * Expected: every icon stays sized to its text, lies unclipped inside the
   * viewport and paints its symbol at 3:1, measured in bands of the 39,000px
   * page.
   */
  test("[IC-Z02] Icons keep their size, unclipped and painted, at 400% zoom", async () => {
    await expectIconsWholeAtZoom("default", 4, 243);
  });
});

describe("sizes variant", () => {
  test("[IC-Z01] Text fits and icons keep their size, unclipped and painted, from 125% to 200% zoom", async () => {
    await expectIconsWholeAtEachZoom("sizes", 9, { text: true });
  });

  test("[IC-Z02] Icons keep their size, unclipped and painted, at 400% zoom", async () => {
    await expectIconsWholeAtZoom("sizes", 4, 9);
  });

  /**
   * Scenario: the sizes story at 400% browser zoom of a 1280px window, a
   * 320px viewport.
   * Expected: both paragraphs, the caption and every header and code cell are
   * painted, unclipped, not overlapping and inside the viewport, and the page
   * does not scroll horizontally.
   */
  test(
    "[IC-Z02] Text fits at 400% zoom",
    { tags: ["IC-SIZES-TABLE-CLIPPED"] },
    async () => {
      await withZoomedIcon("sizes", 4, (page) =>
        expectStoryTextFits(page, "sizes"),
      );
    },
  );
});

describe("consumer standalone example", () => {
  test("[IC-Z01] Icons keep their size, unclipped and painted, from 125% to 200% zoom", async () => {
    await expectIconsWholeAtEachZoom("standalone", 4);
  });

  test("[IC-Z02] Icons keep their size, unclipped and painted, at 400% zoom", async () => {
    await expectIconsWholeAtZoom("standalone", 4, 4);
  });
});

describe("consumer controls example", () => {
  test("[IC-Z01] Icons keep their size, unclipped and painted, from 125% to 200% zoom", async () => {
    await expectIconsWholeAtEachZoom("controls", 2);
  });

  test("[IC-Z02] Icons keep their size, unclipped and painted, at 400% zoom", async () => {
    await expectIconsWholeAtZoom("controls", 4, 2);
  });
});
