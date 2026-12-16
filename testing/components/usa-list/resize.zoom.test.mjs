import { describe, test } from "vitest";
import { startFixtureServer } from "#components/usa-list/fixture.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import {
  expectItemsFit,
  expectListsStacked,
  expectListMarkersBesideItems,
  lengthenItems,
} from "#components/usa-list/fit.mjs";
import { capturePageAtZoom } from "#support/pixels.mjs";
import { atEachZoom } from "#components/usa-list/zoom.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * Opens a variant or integration in a fresh browser profile at `factor`
 * browser zoom, checks the zoom took effect and runs `check` on the page.
 */
const atListZoom = (variant, factor, check) =>
  atEachZoom(server.url, { variant, factors: [factor] }, ({ page }) =>
    check(page),
  );

describe("default variant", () => {
  /**
   * Scenario: 200% browser zoom, the three columns still side by side.
   * Expected: items are unclipped and do not overlap, and every bullet and
   * number stays visible beside its item.
   */
  test("[LS-Z01] Items and their markers fit at 200% zoom", async () => {
    await atListZoom("default", 2, async (page) => {
      await expectItemsFit(page, 9);
      await expectListMarkersBesideItems(page, capturePageAtZoom);
    });
  });

  /**
   * Scenario: 400% browser zoom of a 1280px window, a 320px viewport.
   * Expected: the columns stack, items fit, markers and their indent stay
   * visible and nothing scrolls horizontally.
   */
  test("[LS-Z02] The columns stack and every marker stays visible at 400% zoom", async () => {
    await atListZoom("default", 4, async (page) => {
      await expectListsStacked(page);
      await expectItemsFit(page, 9);
      await expectListMarkersBesideItems(page, capturePageAtZoom);
    });
  });

  test("[LS-Z02] Long items wrap with their markers visible at 400% zoom", async () => {
    await atListZoom("default", 4, async (page) => {
      await lengthenItems(page);
      await expectListsStacked(page);
      await expectItemsFit(page, 9);
      await expectListMarkersBesideItems(page, capturePageAtZoom);
    });
  });
});

describe("consumer nested example", () => {
  test("[LS-Z02] Nested items keep their indent and markers at 400% zoom", async () => {
    await atListZoom("nested", 4, async (page) => {
      await lengthenItems(page);
      await expectItemsFit(page, 4);
      await expectListMarkersBesideItems(page, capturePageAtZoom);
    });
  });
});
