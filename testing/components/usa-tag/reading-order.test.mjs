import { describe } from "vitest";
import { test } from "#components/usa-tag/browser.mjs";
import { removeAuthorStyles } from "#support/layout.mjs";
import { expectRealTextInOrder } from "#support/reading-order.mjs";

/**
 * Scenario: remove author CSS and read the buttons around the example and the
 * tag in document order.
 * Expected: each is visible real text, with no image, and the tag's text is
 * read between the two buttons.
 */
async function expectTagTextWithoutCss(page, text) {
  await removeAuthorStyles(page);
  await expectRealTextInOrder(
    page.locator("#before-tag, .usa-tag, #after-tag"),
    ["Before tags", text, "After tags"],
  );
}

describe("default variant", () => {
  test("[TG-O01] The tag reads as visible real text between its neighbors without author CSS", async ({
    page,
    openTag,
  }) => {
    await openTag();
    await expectTagTextWithoutCss(page, "Info");
  });
});

describe("big variant", () => {
  test("[TG-O01] The tag reads as visible real text between its neighbors without author CSS", async ({
    page,
    openTag,
  }) => {
    await openTag("big");
    await expectTagTextWithoutCss(page, "Big");
  });
});
