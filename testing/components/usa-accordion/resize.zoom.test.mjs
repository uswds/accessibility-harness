import { describe, test } from "vitest";
import { startFixtureServer } from "#components/usa-accordion/fixture.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { zoomedCapture } from "#support/pixels.mjs";
import {
  expectFocusedControl,
  expectOpenPanels,
  panelIds,
} from "#components/usa-accordion/assertions.mjs";
import {
  expectAccordionFits,
  expectIconsClearOfText,
} from "#components/usa-accordion/fit.mjs";
import { atEachZoom } from "#components/usa-accordion/zoom.mjs";

const server = useFixtureServer(startFixtureServer);

/** Tab to the second button, open it with Enter and close it with Space. */
async function expectKeyboardTogglesSecondPanel(page, prefix) {
  await page.locator("#before-accordion").focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expectFocusedControl(page, panelIds(prefix)[1]);
  await page.keyboard.press("Enter");
  await expectOpenPanels(page, [1]);
  await expectAccordionFits(page);
  await page.keyboard.press("Space");
  await expectOpenPanels(page, []);
  await expectFocusedControl(page, panelIds(prefix)[1]);
}

/**
 * Scenario: fresh-profile Chromium tab zoom at 200%.
 * Expected: titles and the open panel fit without clipping or horizontal
 * scrolling, and the keyboard opens and closes a panel.
 */
const expectUsableAtDoubleZoom = (variant, prefix = "") =>
  atEachZoom(server.url, { variant, factors: [2] }, async ({ page }) => {
    await expectAccordionFits(page);
    await expectKeyboardTogglesSecondPanel(page, prefix);
  });

/**
 * Scenario: fresh-profile Chromium tab zoom at 400%, a 320px viewport.
 * Expected: titles wrap clear of the icon, the open panel fits, nothing needs
 * horizontal scrolling and the keyboard opens and closes a panel.
 */
const expectReflowAtQuadrupleZoom = (variant, prefix = "") =>
  atEachZoom(server.url, { variant, factors: [4] }, async ({ page }) => {
    await expectAccordionFits(page);
    await expectIconsClearOfText(page, { screenshot: zoomedCapture });
    await expectKeyboardTogglesSecondPanel(page, prefix);
  });

for (const shownVariant of ["default", "icon-end"]) {
  describe(`${shownVariant} variant`, () => {
    test("[AC-Z01] Titles and panels fit and the keyboard toggles at 200% zoom", async () => {
      await expectUsableAtDoubleZoom(shownVariant);
    });

    test("[AC-Z02] Titles and panels fit and the keyboard toggles at 400% zoom", async () => {
      await expectReflowAtQuadrupleZoom(shownVariant);
    });
  });
}

describe("bordered variant", () => {
  test("[AC-Z01] Titles and panels fit and the keyboard toggles at 200% zoom", async () => {
    await expectUsableAtDoubleZoom("bordered", "b-");
  });
});

describe("consumer long title example", () => {
  test("[AC-Z02] Titles and panels fit and the keyboard toggles at 400% zoom", async () => {
    await expectReflowAtQuadrupleZoom("long-title");
  });
});

describe("consumer long title icon-end example", () => {
  test("[AC-Z02] Titles and panels fit and the keyboard toggles at 400% zoom", async () => {
    await expectReflowAtQuadrupleZoom("long-title-end");
  });
});
