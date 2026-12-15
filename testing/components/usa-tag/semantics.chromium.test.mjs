import { describe } from "vitest";
import { axText } from "#support/accessibility-tree.mjs";
import { test, expect } from "#components/usa-tag/browser.mjs";

/**
 * Reads the example's text from the accessibility tree the browser builds for
 * assistive technology. The browser applies the tag's uppercase styling to
 * that text, which changes only letter case, so the check compares the words
 * without case. Missing or different words fail.
 */
async function expectTreeText(page, text) {
  const exposed = await axText(page, "#tag-example");
  expect(
    exposed.toLowerCase(),
    `Tag text in the browser accessibility tree: "${exposed}"`,
  ).toBe(text.toLowerCase());
}

describe("default variant", () => {
  test("[TG-S02] The browser accessibility tree carries the tag's words in any letter case", async ({
    page,
    openTag,
  }) => {
    await openTag();
    await expectTreeText(page, "Info");
  });
});

describe("big variant", () => {
  test("[TG-S02] The browser accessibility tree carries the tag's words in any letter case", async ({
    page,
    openTag,
  }) => {
    await openTag("big");
    await expectTreeText(page, "Big");
  });
});
