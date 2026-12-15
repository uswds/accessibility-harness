import { describe } from "vitest";
import { test, expect } from "#components/usa-accordion/browser.mjs";
import { removeAuthorStyles } from "#support/layout.mjs";
import { expectAriaOrder } from "#support/reading-order.mjs";
import {
  buttonAt,
  example,
  titles,
} from "#components/usa-accordion/assertions.mjs";

/** The opening words of each panel, as read in the accessibility tree. */
const panelOpenings = [
  "Congress shall make no law",
  "A well regulated Militia",
  "No Soldier shall",
  "The right of the people to be secure",
  "No person shall be held to answer",
];

/**
 * Scenario: remove author CSS and read the accessibility tree in order.
 * Expected: each heading and its button come before their panel, the open
 * panel's text follows its button, and the next heading follows that text.
 */
async function expectReadingOrderWithoutCss(page, open) {
  await removeAuthorStyles(page);
  const tree = await expectAriaOrder(
    example(page),
    titles.flatMap((title, index) => [
      `heading "${title}"`,
      `button "${title}"`,
      ...(open.includes(index) ? [panelOpenings[index]] : []),
    ]),
  );
  for (const [index, title] of titles.entries())
    if (!open.includes(index))
      expect(
        tree.indexOf(panelOpenings[index]),
        `${title} closed panel text position`,
      ).toBe(-1);
}

describe("default variant", () => {
  test("[AC-O01] Headings, buttons and open panels read in order without CSS", async ({
    page,
    openAccordion,
  }) => {
    await openAccordion("default");
    await expectReadingOrderWithoutCss(page, [0]);
  });
});

describe("bordered variant", () => {
  test("[AC-O01] Headings, buttons and open panels read in order without CSS", async ({
    page,
    openAccordion,
  }) => {
    await openAccordion("bordered");
    await expectReadingOrderWithoutCss(page, [0]);
  });
});

describe("multiselectable variant", () => {
  test("[AC-O01] Headings, buttons and open panels read in order without CSS", async ({
    page,
    openAccordion,
  }) => {
    await openAccordion("multiselectable");
    await buttonAt(page, 2).click();
    await expectReadingOrderWithoutCss(page, [0, 2]);
  });
});
