import { describe } from "vitest";
import { test, expect } from "#components/usa-tag/browser.mjs";

/**
 * Playwright computes the accessibility tree of the example from the DOM and
 * ARIA. The tag is a plain span, so its text belongs to the page with no role
 * of its own, in the letter case the template writes; the uppercase styling
 * is not part of this tree.
 */
async function expectTagTextExposed(page, text) {
  expect(
    await page.locator("#tag-example").ariaSnapshot(),
    "Tag text in the accessibility tree",
  ).toBe(`- text: ${text}`);
}

describe("default variant", () => {
  /** Expected: the example exposes only the text "Info", with no role. */
  test("[TG-S01] The tag text is plain page text in the accessibility tree", async ({
    page,
    openTag,
  }) => {
    await openTag();
    await expectTagTextExposed(page, "Info");
  });
});

describe("big variant", () => {
  /** Expected: the example exposes only the text "Big", with no role. */
  test("[TG-S01] The tag text is plain page text in the accessibility tree", async ({
    page,
    openTag,
  }) => {
    await openTag("big");
    await expectTagTextExposed(page, "Big");
  });
});
