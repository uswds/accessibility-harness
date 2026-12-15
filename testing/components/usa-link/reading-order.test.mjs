import { describe } from "vitest";
import { test, expect } from "#components/usa-link/browser.mjs";
import { readingTree } from "#components/usa-link/links.mjs";

/**
 * Scenario: read the accessibility tree of the whole example.
 * Expected: each link is read inside its own paragraph, after the words
 * before it and before the words after it, and the paragraphs come in
 * document order, so no link is announced away from the sentence that
 * explains it.
 */
async function expectLinksReadInTheirSentences(page, variant) {
  expect(
    await page.locator("#link-example").ariaSnapshot(),
    "The link example tree",
  ).toBe(readingTree(variant));
}

describe("default variant", () => {
  test("[LK-O01] Each link is read in its place within its sentence", async ({
    page,
    openLink,
  }) => {
    await openLink("default");
    await expectLinksReadInTheirSentences(page, "default");
  });
});

describe("consumer visited example", () => {
  test("[LK-O01] Each link is read in its place within its sentence", async ({
    page,
    openLink,
  }) => {
    await openLink("default");
    await openLink("visited");
    await expectLinksReadInTheirSentences(page, "visited");
  });
});

describe("consumer long-labels example", () => {
  test("[LK-O01] Each link is read in its place within its sentence", async ({
    page,
    openLink,
  }) => {
    await openLink("long-labels");
    await expectLinksReadInTheirSentences(page, "long-labels");
  });
});
