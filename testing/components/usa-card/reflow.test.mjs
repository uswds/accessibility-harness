import { describe } from "vitest";
import { test } from "#components/usa-card/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import {
  cards,
  expectCardsFit,
  viewports,
} from "#components/usa-card/cards.mjs";

/** Test-only content seeds, longer than any story's title or text. */
const longTitle =
  "Apply for a replacement card and check the status of your request online";
const longText =
  "Requests made before the end of the month are processed in the order they arrive, and you will get a letter with your new card and the steps to activate it.";

/**
 * Gives every card the long title and adds the long sentence to the last
 * paragraph or list item in its body.
 */
async function lengthenCards(page) {
  await page.locator(cards).evaluateAll(
    (elements, { title, text }) => {
      for (const card of elements) {
        card.querySelector(".usa-card__heading").textContent = title;
        const last = [
          ...card.querySelectorAll(".usa-card__body :is(p, li)"),
        ].findLast((element) => element.textContent.trim());
        last.append(` ${text}`);
      }
    },
    { title: longTitle, text: longText },
  );
}

/**
 * Scenario: at 320px, every card gets a long title and a long sentence.
 * Expected: every card stays inside the viewport with its text wrapped
 * inside it, unclipped and not overlapping another card; each image shows
 * inside its card without covering text; the links fit their labels; and
 * nothing scrolls horizontally.
 */
async function expectLongCardsFit(page, variant) {
  await page.setViewportSize(narrowViewport);
  await lengthenCards(page);
  await expectCardsFit(page, variant);
}

/**
 * Scenario: apply the text spacing overrides at 1280px and at 320px.
 * Expected: every card still fits its heading, image, text and link.
 */
async function expectTextSpacingFits(page, variant) {
  await page.addStyleTag({ content: textSpacingCss() });
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await expectCardsFit(page, variant);
  }
}

describe("default variant", () => {
  test("[CD-R01] Long titles and text fit inside each card at 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("default");
    await expectLongCardsFit(page, "default");
  });

  test("[CD-R02] Text spacing keeps every card readable at 1280px and 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("default");
    await expectTextSpacingFits(page, "default");
  });
});

describe("flag variant", () => {
  test("[CD-R01] Long titles and text fit inside each card at 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("flag");
    await expectLongCardsFit(page, "flag");
  });

  test("[CD-R02] Text spacing keeps every card readable at 1280px and 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("flag");
    await expectTextSpacingFits(page, "flag");
  });
});

describe("media variant", () => {
  test("[CD-R01] Long titles and text fit inside each card at 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("media");
    await expectLongCardsFit(page, "media");
  });

  test("[CD-R02] Text spacing keeps every card readable at 1280px and 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("media");
    await expectTextSpacingFits(page, "media");
  });
});

describe("test variant", () => {
  test("[CD-R01] Long titles and text fit inside each card at 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("test");
    await expectLongCardsFit(page, "test");
  });

  test("[CD-R02] Text spacing keeps every card readable at 1280px and 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("test");
    await expectTextSpacingFits(page, "test");
  });
});
