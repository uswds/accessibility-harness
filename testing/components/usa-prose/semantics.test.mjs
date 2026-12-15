import { describe } from "vitest";
import { test, expect } from "#components/usa-prose/browser.mjs";
import { snapshotHeadings } from "#support/accessibility-tree.mjs";
import { sampleHeadings } from "#components/usa-prose/headings.mjs";

/** The prose section that holds the sample page content. */
const sample = (page) => page.locator("#prose-example .usa-prose:has(h1)");

/**
 * Playwright computes these roles from the DOM and ARIA in every browser.
 * Prose only styles the elements, so every role here comes from the plain
 * HTML element.
 */
const unorderedListTree = [
  "- list:",
  "  - listitem: Unordered list item",
  "  - listitem: Unordered list item",
  "  - listitem:",
  "    - text: Unordered list item",
  "    - list:",
  "      - listitem: Nested unordered list item",
  "      - listitem:",
  "        - text: Nested unordered list item",
  "        - list:",
  "          - listitem: 3rd level nesting",
  "          - listitem: 3rd level nesting",
  "          - listitem: 3rd level nesting",
  "      - listitem: Nested unordered list item",
  "      - listitem: Nested unordered list item",
].join("\n");

const orderedListTree = [
  "- list:",
  "  - listitem: Ordered list item",
  "  - listitem:",
  "    - text: Ordered list item",
  "    - list:",
  ...Array(4).fill("      - listitem: Nested ordered list item"),
  "  - listitem: Ordered list item",
].join("\n");

const documentRows = [
  [
    "Declaration of Independence",
    "Statement adopted by the Continental Congress declaring independence from the British Empire.",
    "1776",
  ],
  [
    "Bill of Rights",
    "The first ten amendments of the U.S. Constitution guaranteeing rights and freedoms.",
    "1791",
  ],
  [
    "Declaration of Sentiments",
    "A document written during the Seneca Falls Convention outlining the rights that American women should be entitled to as citizens.",
    "1848",
  ],
  [
    "Emancipation Proclamation",
    "An executive order granting freedom to slaves in designated southern states.",
    "1863",
  ],
];

const tableTree = [
  '- table "Bordered table":',
  "  - caption: Bordered table",
  "  - rowgroup:",
  '    - row "Document title Description Year":',
  '      - columnheader "Document title"',
  '      - columnheader "Description"',
  '      - columnheader "Year"',
  "  - rowgroup:",
  ...documentRows.flatMap(([title, description, year]) => [
    `    - row "${title} ${description} ${year}":`,
    `      - rowheader "${title}"`,
    `      - cell "${description}"`,
    `      - cell "${year}"`,
  ]),
].join("\n");

/**
 * The name and level of each heading in the sample, read from Playwright's
 * accessibility snapshot.
 */
async function headingOutline(page) {
  return snapshotHeadings(await sample(page).ariaSnapshot());
}

/**
 * The accessibility snapshot at `locator` is exactly `tree`. A failure names
 * the first line that differs.
 */
async function expectTree(locator, label, tree) {
  const actual = await locator.ariaSnapshot();
  const [lines, expected] = [actual.split("\n"), tree.split("\n")];
  const index = [...Array(Math.max(lines.length, expected.length)).keys()].find(
    (line) => lines[line] !== expected[line],
  );
  const difference =
    index === undefined
      ? ""
      : ` line ${index + 1}: ${lines[index]?.trim() ?? "nothing"}, not ${expected[index]?.trim() ?? "nothing"}`;
  expect(actual, `${label}${difference}`).toBe(tree);
}

/**
 * Scenario: read the sample's headings and their levels.
 * Expected: the outline starts at level 1, no heading is more than one level
 * below the heading before it, and the headings are the sample's five, from
 * level 1 to level 5.
 */
async function expectHeadingOutline(page) {
  const outline = await headingOutline(page);
  const problems = [];
  if (outline[0]?.level !== 1)
    problems.push(`The first heading is at level ${outline[0]?.level}`);
  for (let index = 1; index < outline.length; index += 1) {
    const { name, level } = outline[index];
    const previous = outline[index - 1].level;
    if (level > previous + 1)
      problems.push(
        `Heading "${name}" skips from level ${previous} to level ${level}`,
      );
  }
  expect(problems, `Problems: ${problems.join("; ")}`).toEqual([]);
  expect(outline, "Sample headings").toEqual(sampleHeadings);
}

describe("default variant", () => {
  test("[PR-S01] Sample headings run from level 1 to level 5 without skipping a level", async ({
    page,
    openProse,
  }) => {
    await openProse();
    await expectHeadingOutline(page);
  });

  /**
   * Expected: the bulleted list is a list of three items whose third item
   * holds a nested list of four, whose second item holds a list of three.
   */
  test("[PR-S02] Nested bulleted lists are exposed as lists inside their parent list items", async ({
    page,
    openProse,
  }) => {
    await openProse();
    await expectTree(
      sample(page).locator(":scope > ul"),
      "Bulleted list tree",
      unorderedListTree,
    );
  });

  /**
   * Expected: the numbered list is a list of three items whose second item
   * holds a nested list of four.
   */
  test("[PR-S02] The nested numbered list is exposed as a list inside its parent list item", async ({
    page,
    openProse,
  }) => {
    await openProse();
    await expectTree(
      sample(page).locator(":scope > ol"),
      "Numbered list tree",
      orderedListTree,
    );
  });

  /**
   * Expected: the table is named by its caption, its first row holds three
   * column headers and each body row starts with a row header followed by
   * two cells.
   */
  test("[PR-S03] The table is named by its caption with column headers and a row header in each row", async ({
    page,
    openProse,
  }) => {
    await openProse();
    await expectTree(sample(page).locator("table"), "Table tree", tableTree);
  });
});
