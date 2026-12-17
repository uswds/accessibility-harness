import { describe, expect, test } from "vitest";
import { startFixtureServer } from "#components/usa-card/fixture.mjs";
import { recordsOf } from "#support/activation.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { isFocused } from "#support/focus.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import {
  expectCardsFit,
  expectCardsInOneColumn,
  layouts,
  walkCards,
} from "#components/usa-card/cards.mjs";
import {
  expectActualZoom,
  expectZoomUnchanged,
  openZoomedCard,
} from "#components/usa-card/zoom.mjs";

const server = useFixtureServer(startFixtureServer);
const clicks = recordsOf("cardClicks");

/**
 * Opens `variant` in a fresh Chromium tab at each factor in turn, checks the
 * zoom took effect, applies `style` when a control breaks the page, runs
 * `check` on the page and prefixes any failure with the factor.
 */
async function atEachZoom(variant, factors, check, style) {
  for (const factor of factors) {
    const browser = await openZoomedCard(server.url, { variant, factor });
    try {
      await expectActualZoom(browser, factor);
      if (style) await browser.page.addStyleTag({ content: style });
      await check(browser.page);
      await expectZoomUnchanged(browser, factor);
    } catch (error) {
      error.message = `${factor * 100}%: ${error.message}`;
      throw error;
    } finally {
      await browser.close();
    }
  }
}

/**
 * Scenario: on the zoomed page, Tab from the sentinel through every card
 * link and on to the sentinel after the cards, then Shift+Tab back to the
 * last link and press Enter.
 * Expected: with `oneColumn`, the cards show one to a row in reading order;
 * every card fits its heading, image, text and link before and at each stop,
 * and Enter activates the last link once.
 */
async function expectCardsUsable(page, variant, { oneColumn = false } = {}) {
  if (oneColumn) await expectCardsInOneColumn(page, variant);
  await expectCardsFit(page, variant);
  await walkCards(page, variant, () => expectCardsFit(page, variant));
  await page.keyboard.press("Tab");
  expect(
    await isFocused(page.locator("#after-card")),
    "Tab from the last card link must reach the sentinel after",
  ).toBe(true);
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Enter");
  expect(await clicks(page), "Card links activated").toEqual([
    layouts[variant].length - 1,
  ]);
}

/** The 400% check: the cards also stack in one column. */
const expectCardsUsableInOneColumn = (page, variant) =>
  expectCardsUsable(page, variant, { oneColumn: true });

for (const shownVariant of ["default", "flag", "media", "test"]) {
  describe(`${shownVariant} variant`, () => {
    test("[CD-Z01] Cards fit and keyboard use works from 125% to 200% zoom", async () => {
      await atEachZoom(shownVariant, resizeFactors, (page) =>
        expectCardsUsable(page, shownVariant),
      );
    });

    test("[CD-Z02] Cards fit in one column and keyboard use works at 400% zoom", async () => {
      await atEachZoom(shownVariant, [4], (page) =>
        expectCardsUsableInOneColumn(page, shownVariant),
      );
    });
  });
}
