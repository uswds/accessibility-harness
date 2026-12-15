import { describe } from "vitest";
import { test, expect } from "#components/usa-card/browser.mjs";
import {
  cards,
  desktopRows,
  expectCardsInOneColumn,
  imageAlt,
  layouts,
  linkLabel,
} from "#components/usa-card/cards.mjs";
import { narrowViewport } from "#support/layout.mjs";
import {
  expectAriaOrder,
  expectFlowOrder,
  expectReadingOrder,
} from "#support/reading-order.mjs";

// Sub-pixel rounding allowed where an image meets the text beside it.
const edgeTolerance = 1;

/**
 * Scenario: read the accessibility tree of each card in turn.
 * Expected: the card's heading comes first, then its image when it has one,
 * then the first words of its text, then its link, so a screen reader user
 * meets the title before what it introduces.
 */
async function expectCardsReadInOrder(page, variant) {
  for (const [index, { title, media }] of layouts[variant].entries()) {
    const card = page.locator(cards).nth(index);
    const opening = (await card.locator(".usa-card__body").innerText())
      .trim()
      .split(/\s+/)
      .slice(0, 3)
      .join(" ");
    await expectAriaOrder(card, [
      `heading "${title}"`,
      ...(media ? [`img "${imageAlt}"`] : []),
      opening,
      `link "${linkLabel}"`,
    ]);
  }
}

/** The four parts of each card as boxes, null where a card has no image. */
const cardParts = (page) =>
  page.locator(cards).evaluateAll((elements) =>
    elements.map((card) =>
      Object.fromEntries(
        ["header", "media", "body", "footer"].map((part) => {
          const element = card.querySelector(`.usa-card__${part}`);
          if (!element) return [part, null];
          const { x, y, width, height } = element.getBoundingClientRect();
          return [part, { x, y, width, height }];
        }),
      ),
    ),
  );

/**
 * Scenario: measure each card's heading, image, text and link boxes.
 * Expected: the heading, text and link stack top to bottom in the order they
 * are read. The image is the one part the card styles may show out of that
 * order: .usa-card__media has `order: first`, so it shows above the heading
 * it follows in the source; usa-card--header-first keeps it between the
 * heading and the text; and from the tablet breakpoint usa-card--flag sets it
 * beside the text, left or, with usa-card--media-right, right. Every card
 * must take the place its classes give it, which proves the layout applied.
 */
async function expectCardSequence(page, variant, { flagApplies }) {
  const problems = [];
  for (const [index, parts] of (await cardParts(page)).entries()) {
    const { headerFirst, flag } = layouts[variant][index];
    const label = `Card ${index + 1}`;
    expectFlowOrder([parts.header, parts.body, parts.footer], {
      description: label,
      stacked: true,
    });
    const { media, header, body } = parts;
    if (!media) continue;
    if (flagApplies && flag === "left") {
      if (media.x + media.width > header.x + edgeTolerance)
        problems.push(`${label} image is not left of its heading`);
    } else if (flagApplies && flag === "right") {
      if (media.x < header.x + header.width - edgeTolerance)
        problems.push(`${label} image is not right of its heading`);
    } else if (headerFirst) {
      if (media.y < header.y + header.height - edgeTolerance)
        problems.push(`${label} image is not below its heading`);
      if (body.y < media.y + media.height - edgeTolerance)
        problems.push(`${label} text is not below its image`);
    } else if (media.y + media.height > header.y + edgeTolerance)
      problems.push(`${label} image is not above its heading`);
  }
  expect(problems, `Problems: ${problems.join("; ")}`).toEqual([]);
}

/**
 * Scenario: the cards at 1280px, where the grid classes set them in rows,
 * and at 320px, where each card takes the full width.
 * Expected: read top to bottom and left to right, the visual rows list the
 * cards in DOM order, with the number of cards on each row the grid classes
 * give.
 */
async function expectCardsShownInOrder(page, variant) {
  await expectReadingOrder(page.locator(cards), {
    count: layouts[variant].length,
    lines: desktopRows[variant],
  });
  await page.setViewportSize(narrowViewport);
  await expectCardsInOneColumn(page, variant);
}

describe("default variant", () => {
  test("[CD-O01] Each card reads its heading, image, text and link in that order", async ({
    page,
    openCard,
  }) => {
    await openCard("default");
    await expectCardsReadInOrder(page, "default");
  });

  test("[CD-O02] Cards are shown in reading order in rows at 1280px and stacked at 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("default");
    await expectCardsShownInOrder(page, "default");
  });

  test("[CD-O03] Each card stacks its heading, text and link in reading order at 1280px and 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("default");
    await expectCardSequence(page, "default", { flagApplies: true });
    await page.setViewportSize(narrowViewport);
    await expectCardSequence(page, "default", { flagApplies: false });
  });
});

describe("flag variant", () => {
  test("[CD-O01] Each card reads its heading, image, text and link in that order", async ({
    page,
    openCard,
  }) => {
    await openCard("flag");
    await expectCardsReadInOrder(page, "flag");
  });

  test("[CD-O02] Cards are shown in reading order in rows at 1280px and stacked at 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("flag");
    await expectCardsShownInOrder(page, "flag");
  });

  test("[CD-O03] Each card stacks its heading, text and link in reading order at 1280px and 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("flag");
    await expectCardSequence(page, "flag", { flagApplies: true });
    await page.setViewportSize(narrowViewport);
    await expectCardSequence(page, "flag", { flagApplies: false });
  });
});

describe("media variant", () => {
  test("[CD-O01] Each card reads its heading, image, text and link in that order", async ({
    page,
    openCard,
  }) => {
    await openCard("media");
    await expectCardsReadInOrder(page, "media");
  });

  test("[CD-O02] Cards are shown in reading order in rows at 1280px and stacked at 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("media");
    await expectCardsShownInOrder(page, "media");
  });

  test("[CD-O03] Each card stacks its heading, text and link in reading order at 1280px and 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("media");
    await expectCardSequence(page, "media", { flagApplies: true });
    await page.setViewportSize(narrowViewport);
    await expectCardSequence(page, "media", { flagApplies: false });
  });
});

describe("test variant", () => {
  test("[CD-O01] Each card reads its heading, image, text and link in that order", async ({
    page,
    openCard,
  }) => {
    await openCard("test");
    await expectCardsReadInOrder(page, "test");
  });

  test("[CD-O02] Cards are shown in reading order in rows at 1280px and stacked at 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("test");
    await expectCardsShownInOrder(page, "test");
  });

  test("[CD-O03] Each card stacks its heading, text and link in reading order at 1280px and 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("test");
    await expectCardSequence(page, "test", { flagApplies: true });
    await page.setViewportSize(narrowViewport);
    await expectCardSequence(page, "test", { flagApplies: false });
  });
});
