import { describe, test } from "vitest";
import { startFixtureServer } from "#components/usa-icon-list/fixture.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { zoomedCapture } from "#support/pixels.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import {
  expectIconsBesideText,
  expectItemsFit,
} from "#components/usa-icon-list/fit.mjs";
import { expectIconsVisible } from "#components/usa-icon-list/paint.mjs";
import {
  expectActualZoom,
  expectSizesGrow,
  itemSizes,
  openZoomedIconList,
} from "#components/usa-icon-list/zoom.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * Opens `variant` in a fresh Chromium profile at `factor` browser zoom, adds
 * `css` when given, returns what `run` returns and closes it.
 */
async function withZoomedIconList(variant, factor, css, run) {
  const zoomed = await openZoomedIconList(server.url, { variant, factor });
  try {
    if (css) await zoomed.page.addStyleTag({ content: css });
    return await run(zoomed);
  } finally {
    await zoomed.close();
  }
}

/**
 * Measures `variant` at 100%, then opens it in a fresh profile at each of
 * `factors` in turn, checks the zoom took effect, runs `check` with the page,
 * the 100% sizes and the factor, and prefixes any failure with the factor.
 * `css` is added at every zoom level, for controls.
 */
async function atEachZoom(variant, factors, check, { css } = {}) {
  const baseline = await withZoomedIconList(variant, 1, css, ({ page }) =>
    itemSizes(page),
  );
  for (const factor of factors) {
    try {
      await withZoomedIconList(variant, factor, css, async (zoomed) => {
        await expectActualZoom(zoomed, factor);
        await check(zoomed.page, { baseline, factor });
      });
    } catch (error) {
      error.message = `${factor * 100}%: ${error.message}`;
      throw error;
    }
  }
}

/**
 * Scenario: fresh-profile Chromium tab zoom at each factor from 125% to 200%.
 * Expected: the `count` items fit without clipping, overlap or horizontal
 * scrolling, each icon stays beside its first line, and icons, text and
 * titles are drawn at least the zoom factor larger than at 100%.
 */
const itemsGrowAndFit =
  (count) =>
  async (page, { baseline, factor }) => {
    await expectItemsFit(page, count);
    await expectIconsBesideText(page, count);
    expectSizesGrow(baseline, await itemSizes(page), factor);
  };

/**
 * Scenario: fresh-profile Chromium tab zoom at 400%, a 320px viewport.
 * Expected: the `count` items wrap and fit, each icon stays beside its first
 * line and paints with at least 3:1 contrast with the page.
 */
const itemsReflowWithIcons = (count) => async (page) => {
  await expectItemsFit(page, count);
  await expectIconsBesideText(page, count);
  await expectIconsVisible(page, count, { screenshot: zoomedCapture });
};

describe("default variant", () => {
  test("[IL-Z01] Icons and text grow together and fit from 125% to 200% zoom", async () => {
    await atEachZoom("default", resizeFactors, itemsGrowAndFit(3));
  });

  test("[IL-Z02] Items wrap with every icon visible beside its text at 400% zoom", async () => {
    await atEachZoom("default", [4], itemsReflowWithIcons(3));
  });
});

describe("custom-rich variant", () => {
  test("[IL-Z01] Icons and text grow together and fit from 125% to 200% zoom", async () => {
    await atEachZoom("custom-rich", resizeFactors, itemsGrowAndFit(3));
  });

  test("[IL-Z02] Items wrap with every icon visible beside its text at 400% zoom", async () => {
    await atEachZoom("custom-rich", [4], itemsReflowWithIcons(3));
  });
});

describe("custom-size variant", () => {
  test("[IL-Z01] Icons and text grow together and fit from 125% to 200% zoom", async () => {
    await atEachZoom("custom-size", resizeFactors, itemsGrowAndFit(3));
  });

  test("[IL-Z02] Items wrap with every icon visible beside its text at 400% zoom", async () => {
    await atEachZoom("custom-size", [4], itemsReflowWithIcons(3));
  });
});

describe("rich variant", () => {
  test("[IL-Z01] Icons and text grow together and fit from 125% to 200% zoom", async () => {
    await atEachZoom("rich", resizeFactors, itemsGrowAndFit(3));
  });

  test("[IL-Z02] Items wrap with every icon visible beside its text at 400% zoom", async () => {
    await atEachZoom("rich", [4], itemsReflowWithIcons(3));
  });
});

describe("simple variant", () => {
  test("[IL-Z01] Icons and text grow together and fit from 125% to 200% zoom", async () => {
    await atEachZoom("simple", resizeFactors, itemsGrowAndFit(4));
  });

  test("[IL-Z02] Items wrap with every icon visible beside its text at 400% zoom", async () => {
    await atEachZoom("simple", [4], itemsReflowWithIcons(4));
  });
});
