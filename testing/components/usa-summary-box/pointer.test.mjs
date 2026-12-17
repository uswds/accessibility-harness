import { describe } from "vitest";
import { test, expect } from "#components/usa-summary-box/browser.mjs";
import { expectLabelsInNames, pressAndRelease } from "#support/pointer.mjs";
import { expectTargetSizeMinimum } from "#support/target-size.mjs";
import { desktopContext } from "#support/isolation.mjs";
import {
  clicks,
  expectEachLinkOnOneLine,
  labels,
  links,
  viewports,
} from "#components/usa-summary-box/summary-box.mjs";

/**
 * Scenario: at 1280px, where every link fits on one line, measure every link.
 * Expected: each is an uncovered 24px square, or its 24px spacing circle
 * meets no other link.
 */
async function expectLinksLargeEnough(page) {
  await page.setViewportSize(desktopContext.viewport);
  await expectEachLinkOnOneLine(page);
  await expectTargetSizeMinimum(page.locator(links), {
    minimumCount: labels.length,
  });
}

/**
 * Scenario: at 1280px and at 320px, read each link's display and the words of
 * its list item outside every link.
 * Expected: every link is inline and its item has words of its own, so each
 * link sits in a sentence and its size follows the sentence's line height,
 * which the inline exception covers, including the link that wraps at
 * 320px.
 */
async function expectLinksInSentences(page) {
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    const facts = await page.locator(links).evaluateAll((elements) =>
      elements.map((link) => {
        const item = link.closest("li");
        let words = item.textContent;
        for (const other of item.querySelectorAll("a"))
          words = words.replace(other.textContent, " ");
        return {
          display: getComputedStyle(link).display,
          words: words.split(/\s+/).filter((word) => /\w/.test(word)).length,
        };
      }),
    );
    expect(facts, "Links").toHaveLength(labels.length);
    for (const [index, { display, words }] of facts.entries()) {
      expect(
        display,
        `Display of "${labels[index]}" at ${viewport.width}px`,
      ).toBe("inline");
      expect(
        words,
        `Words of the sentence around "${labels[index]}" at ${viewport.width}px`,
      ).toBeGreaterThan(0);
    }
  }
}

/**
 * Scenario: at 1280px, where every link fits on one line, press the mouse on
 * each link, move to the page corner and release; then press and release on
 * the link.
 * Expected: nothing is activated on the press or the cancelled release; a
 * release on the link activates it once.
 */
async function expectPressCancels(page) {
  await page.setViewportSize(desktopContext.viewport);
  await expectEachLinkOnOneLine(page);
  const all = page.locator(links);
  const activated = [];
  for (const [index, label] of labels.entries()) {
    const pending = async () =>
      expect(
        await clicks(page),
        `Pressing "${label}" must not activate it`,
      ).toEqual(activated);
    await pressAndRelease(page, all.nth(index), true, pending);
    expect(
      await clicks(page),
      `Releasing off "${label}" must not activate it`,
    ).toEqual(activated);
    await pressAndRelease(page, all.nth(index), false, pending);
    activated.push(index);
    expect(
      await clicks(page),
      `Releasing on "${label}" must activate it once`,
    ).toEqual(activated);
  }
}

/**
 * Scenario: compare each link's accessible name with its visible text.
 * Expected: every name contains the text shown, so speech input can say
 * what it sees.
 */
async function expectNamesContainLabels(page) {
  await expectLabelsInNames(page, { fields: [], buttons: page.locator(links) });
}

describe("default variant", () => {
  test("[SB-P01] Links are at least 24px or spaced apart at 1280px", async ({
    page,
    openSummaryBox,
  }) => {
    await openSummaryBox("default");
    await expectLinksLargeEnough(page);
  });

  test("[SB-P02] Every link sits inline in a sentence at 1280px and 320px", async ({
    page,
    openSummaryBox,
  }) => {
    await openSummaryBox("default");
    await expectLinksInSentences(page);
  });

  test("[SB-P03] A link activates only when the mouse is released on it", async ({
    page,
    openSummaryBox,
  }) => {
    await openSummaryBox("default");
    await expectPressCancels(page);
  });

  test("[SB-P04] Accessible names contain the visible labels", async ({
    page,
    openSummaryBox,
  }) => {
    await openSummaryBox("default");
    await expectNamesContainLabels(page);
  });
});
