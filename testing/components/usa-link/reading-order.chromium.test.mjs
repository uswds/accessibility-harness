import { describe } from "vitest";
import { axText } from "#support/accessibility-tree.mjs";
import { test, expect } from "#components/usa-link/browser.mjs";
import {
  layouts,
  sentenceSelector,
  sentenceText,
} from "#components/usa-link/links.mjs";

/**
 * Scenario: read the text Chromium's accessibility tree, which screen
 * readers read, holds for each paragraph.
 * Expected: each paragraph reads its words in order, with any hidden
 * external label right before the link's visible text, so the label is
 * announced with the link and not after it or apart from it.
 */
async function expectSentencesReadInOrder(page, variant) {
  for (const [index, link] of layouts[variant].entries())
    expect(
      await axText(page, await sentenceSelector(page, index)),
      `Sentence ${index + 1} text`,
    ).toBe(sentenceText(link));
}

describe("default variant", () => {
  test("[LK-O02] Each sentence reads in order with any hidden external label just before its link text", async ({
    page,
    openLink,
  }) => {
    await openLink("default");
    await expectSentencesReadInOrder(page, "default");
  });
});

describe("consumer long-labels example", () => {
  test("[LK-O02] Each sentence reads in order with any hidden external label just before its link text", async ({
    page,
    openLink,
  }) => {
    await openLink("long-labels");
    await expectSentencesReadInOrder(page, "long-labels");
  });
});
