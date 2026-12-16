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
  atEachZoom,
  expectSizesGrow,
  itemSizes,
} from "#components/usa-icon-list/zoom.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * Measures `variant` at 100%, then runs `check` with the page, the 100% sizes
 * and the factor in a fresh profile at each of `factors` in turn.
 */
async function atZoom(variant, factors, check) {
  let baseline;
  await atEachZoom(server.url, { variant, factors: [1] }, async ({ page }) => {
    baseline = await itemSizes(page);
  });
  await atEachZoom(server.url, { variant, factors }, ({ page }, factor) =>
    check(page, { baseline, factor }),
  );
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

for (const shownVariant of ["default", "custom-rich", "custom-size", "rich"]) {
  describe(`${shownVariant} variant`, () => {
    test("[IL-Z01] Icons and text grow together and fit from 125% to 200% zoom", async () => {
      await atZoom(shownVariant, resizeFactors, itemsGrowAndFit(3));
    });

    test("[IL-Z02] Items wrap with every icon visible beside its text at 400% zoom", async () => {
      await atZoom(shownVariant, [4], itemsReflowWithIcons(3));
    });
  });
}

describe("simple variant", () => {
  test("[IL-Z01] Icons and text grow together and fit from 125% to 200% zoom", async () => {
    await atZoom("simple", resizeFactors, itemsGrowAndFit(4));
  });

  test("[IL-Z02] Items wrap with every icon visible beside its text at 400% zoom", async () => {
    await atZoom("simple", [4], itemsReflowWithIcons(4));
  });
});
