import { describe } from "vitest";
import { PNG } from "pngjs";
import { test, expect } from "#components/usa-link/browser.mjs";
import { expectPaintContrast, textContrastMinimum } from "#support/color.mjs";
import { capture, colorsMatch, pixelAt } from "#support/pixels.mjs";
import {
  layouts,
  links,
  sentenceSelector,
} from "#components/usa-link/links.mjs";
import {
  expectExternalIconsPainted,
  expectUnderlinedInEachState,
} from "#components/usa-link/assertions.mjs";

/**
 * The visited color of `.usa-link` on the light background, #54278f. The
 * dark background keeps #dfe1e2 for visited links.
 */
const visitedColor = [84, 39, 143];

/** How many pixels of `link`'s box paint the visited color. */
async function visitedPixels(page, link) {
  const box = await link.boundingBox();
  const png = PNG.sync.read(
    await capture(page, {
      x: Math.floor(box.x),
      y: Math.floor(box.y),
      width: Math.ceil(box.width),
      height: Math.ceil(box.height),
    }),
  );
  let visited = 0;
  for (let y = 0; y < png.height; y += 1)
    for (let x = 0; x < png.width; x += 1)
      if (colorsMatch(pixelAt(png, x, y), visitedColor)) visited += 1;
  return visited;
}

/**
 * Scenario: screenshot each link of the visited example until it paints the
 * visited color.
 * Expected: every link on the light background paints the visited color, so
 * the checks that follow measure visited links and not unvisited ones.
 * Browsers hide visited styles from scripts, and of the three only Firefox
 * paints them under Playwright, after it has looked the link up in its
 * history, which can be after the page has loaded.
 */
async function expectVisitedPainted(page) {
  const all = page.locator(links);
  for (const [index, { label, dark }] of layouts.visited.entries()) {
    if (dark) continue;
    await expect
      .poll(() => visitedPixels(page, all.nth(index)), {
        message: `Visited prerequisite: link ${index + 1}, "${label}", must paint the visited color`,
      })
      .toBeGreaterThanOrEqual(20);
  }
}

/**
 * Scenario: open the default story, then the visited example, whose links all
 * point at the page just opened.
 * Expected: the links paint as visited.
 */
async function openVisited(page, openLink) {
  await openLink("default");
  await openLink("visited");
  await expectVisitedPainted(page);
}

/**
 * Scenario: take the underline and the external icon off every visited link,
 * since both paint in the text color, then hide the text of each link and
 * compare the pixels.
 * Expected: the darkest or lightest text pixel contrasts at least 4.5:1 with
 * the background behind it, on the light background and the dark one.
 */
async function expectVisitedTextContrast(page) {
  const all = page.locator(links);
  const textOnly = await page.addStyleTag({
    content: `${links} { text-decoration: none !important; } ${links}::after { visibility: hidden !important; }`,
  });
  for (const [index, { label }] of layouts.visited.entries())
    await expectPaintContrast(
      page,
      all.nth(index),
      `${await sentenceSelector(page, index)} a { color: transparent !important; }`,
      `Visited text of "${label}"`,
      { minimum: textContrastMinimum, glyph: true },
    );
  await textOnly.evaluate((element) => element.remove());
}

describe("consumer visited example", () => {
  test("[LK-V03-visited] Visited link text has at least 4.5:1 contrast", async ({
    page,
    openLink,
  }) => {
    await openVisited(page, openLink);
    await expectVisitedTextContrast(page);
  });

  test("[LK-V04-visited] Every visited link is underlined idle, hovered, pressed and focused", async ({
    page,
    openLink,
  }) => {
    await openVisited(page, openLink);
    await expectUnderlinedInEachState(page, "visited");
  });

  test("[LK-V05-visited] The visited external link icon has at least 3:1 contrast at 1280px and 320px", async ({
    page,
    openLink,
  }) => {
    await openVisited(page, openLink);
    await expectExternalIconsPainted(page, "visited");
  });
});
