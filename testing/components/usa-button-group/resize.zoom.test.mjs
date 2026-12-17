import { describe, expect, test } from "vitest";
import { startFixtureServer } from "#components/usa-button-group/fixture.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { trimmedText } from "#support/text.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import { clicks } from "#components/usa-button/activation.mjs";
import {
  expectButtonsFit,
  expectTabOrder,
  focusableSelector,
} from "#components/usa-button-group/assertions.mjs";
import { atEachZoom } from "#components/usa-button-group/zoom.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * Tab from the sentinel through every focusable control and back, then Tab
 * onto the first one and press Enter, which the page records as one click.
 */
async function expectKeyboardUseWorks(page) {
  const controls = page.locator(focusableSelector);
  await expectTabOrder(page, await controls.count());
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  expect(await clicks(page), "Clicks after Enter on the first control").toEqual(
    [await trimmedText(controls.first())],
  );
}

/**
 * Scenario: fresh-profile tab zoom at each factor in turn. At 400% the
 * viewport is 320px wide.
 * Expected: every control lies inside the viewport with its label painted
 * inside it, unclipped and not overlapping, Tab reaches every control with
 * the layout intact, and Enter activates.
 */
const expectUsableAtEachZoom = (variant, factors) =>
  atEachZoom(server.url, { variant, factors }, async (zoomed, factor) => {
    const { page } = zoomed;
    if (factor === 4)
      expect(zoomed.current.width, "Zoomed viewport width").toBe(320);
    await expectButtonsFit(page);
    await expectKeyboardUseWorks(page);
    await expectButtonsFit(page);
  });

for (const shownVariant of ["default", "text-wrapping"]) {
  describe(`${shownVariant} variant`, () => {
    test("[BG-Z01] Controls fit and keyboard use works from 125% to 200% zoom", async () => {
      await expectUsableAtEachZoom(shownVariant, resizeFactors);
    });

    test("[BG-Z02] Controls fit and keyboard use works at 400% zoom", async () => {
      await expectUsableAtEachZoom(shownVariant, [4]);
    });
  });
}

describe("segmented variant", () => {
  test("[BG-Z01] Controls fit and keyboard use works from 125% to 200% zoom", async () => {
    await expectUsableAtEachZoom("segmented", resizeFactors);
  });

  /**
   * Scenario: fresh-profile tab zoom at 400%, which leaves a 320px viewport
   * for the nine segmented rows.
   * Expected: every segment lies inside the viewport with its label painted
   * inside it, and keyboard use works.
   */
  test(
    "[BG-Z02] Controls fit and keyboard use works at 400% zoom",
    { tags: ["BG-SEGMENTED-ROW-CUT"] },
    async () => {
      await expectUsableAtEachZoom("segmented", [4]);
    },
  );
});

describe("nested variant", () => {
  test("[BG-Z01] Controls fit and keyboard use works from 125% to 200% zoom", async () => {
    await expectUsableAtEachZoom("nested", resizeFactors);
  });

  /**
   * Scenario: fresh-profile tab zoom at 400%, which leaves a 320px viewport
   * for the segmented group and its nested segmented pair.
   * Expected: every control lies inside the viewport with its label painted
   * inside it, and keyboard use works.
   */
  test(
    "[BG-Z02] Controls fit and keyboard use works at 400% zoom",
    { tags: ["BG-SEGMENTED-ROW-CUT"] },
    async () => {
      await expectUsableAtEachZoom("nested", [4]);
    },
  );
});
