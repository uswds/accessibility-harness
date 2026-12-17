import { describe } from "vitest";
import { test, expect } from "#components/usa-link/browser.mjs";
import { normalizeSpace } from "#support/text.mjs";
import {
  hiddenLabels,
  layouts,
  links,
  sentenceText,
} from "#components/usa-link/links.mjs";

/**
 * Scenario: read each link's visible text, the text `external-link.scss`
 * generates in its ::before and the sentence around it, in the story's
 * literal copy.
 * Expected: every link is named by its reviewed visible label with no
 * aria-label, each external link generates "External." or "External, opens
 * in a new tab." to match its target, other links generate nothing, and each
 * sentence keeps the words that give its link a purpose in context.
 */
async function expectCopyDescribesPurpose(page, variant) {
  const layout = layouts[variant];
  const read = await page.locator(links).evaluateAll((elements) =>
    elements.map((link) => ({
      label: link.textContent,
      ariaLabel: link.getAttribute("aria-label"),
      generated: getComputedStyle(link, "::before").content,
      sentence: link.closest("p").textContent,
    })),
  );
  expect(
    read.map(({ label }) => normalizeSpace(label)),
    "Link labels",
  ).toEqual(layout.map(({ label }) => label));
  for (const [index, link] of layout.entries()) {
    const { ariaLabel, generated, sentence } = read[index];
    expect(
      ariaLabel,
      `The link "${link.label}" must be named by its label`,
    ).toBeNull();
    expect(
      generated,
      `The hidden label of link ${index + 1}, "${link.label}"`,
    ).toBe(link.external ? `"${hiddenLabels[link.external]}"` : "none");
    expect(
      normalizeSpace(sentence),
      `The sentence around link ${index + 1}, "${link.label}"`,
    ).toBe(sentenceText({ ...link, external: undefined }));
  }
}

describe("default variant", () => {
  test(
    "[LK-C01] Link text, hidden external labels and sentences describe each link's purpose",
    { tags: ["reviewed-copy"] },
    async ({ page, openLink }) => {
      await openLink("default");
      await expectCopyDescribesPurpose(page, "default");
    },
  );
});

describe("consumer long-labels example", () => {
  test(
    "[LK-C01] Link text, hidden external labels and sentences describe each link's purpose",
    { tags: ["reviewed-copy"] },
    async ({ page, openLink }) => {
      await openLink("long-labels");
      await expectCopyDescribesPurpose(page, "long-labels");
    },
  );
});
