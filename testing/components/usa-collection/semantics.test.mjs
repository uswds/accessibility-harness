import { describe } from "vitest";
import { test, expect } from "#components/usa-collection/browser.mjs";
import { layouts } from "#components/usa-collection/collection.mjs";

// The stories wrap each publication date in an item's author and date list
// in a time element.
const publicationDate = /^[A-Z][a-z]+ \d{1,2}, \d{4}$/;

// The accessibility tree the layout implies, without link URLs and with
// each description reduced to its paragraph role.
function expectedTree(variant) {
  const lines = ["- list:"];
  for (const { title, picture, date, description, details, topics } of layouts[
    variant
  ]) {
    lines.push("  - listitem:");
    if (picture) lines.push(`    - img "${picture}"`);
    if (date) lines.push(`    - time: ${date.join(" ")}`);
    lines.push(
      `    - heading "${title}" [level=3]:`,
      `      - link "${title}"`,
    );
    if (description) lines.push("    - paragraph");
    if (details) {
      lines.push('    - list "More information":');
      for (const detail of details)
        lines.push(
          ...(publicationDate.test(detail)
            ? ["      - listitem:", `        - time: ${detail}`]
            : [`      - listitem: ${detail}`]),
        );
    }
    if (topics)
      lines.push(
        '    - list "Topics":',
        ...topics.map((topic) => `      - listitem: ${topic}`),
      );
  }
  return lines.join("\n");
}

/**
 * Scenario: read the accessibility tree of the collection, leaving out link
 * URLs and description text.
 * Expected: the collection is a list with one item per entry. Each item
 * gives its picture's alt text or its date, then a level 3 heading holding
 * the title link, the description paragraph, a list named "More
 * information" with each date as a time, and a list named "Topics". The
 * source icons are hidden.
 * Source: https://html.spec.whatwg.org/multipage/text-level-semantics.html#the-time-element
 */
async function expectCollectionTree(page, variant) {
  const tree = (await page.locator(".usa-collection").ariaSnapshot())
    .split("\n")
    .filter((line) => !line.trim().startsWith("- /url:"))
    .map((line) =>
      line
        .replace(/^(\s*- paragraph):.*$/, "$1")
        .replace(/^(\s*- link "[^"]*"):$/, "$1"),
    )
    .join("\n");
  expect(tree, "The collection tree").toBe(expectedTree(variant));
}

describe("default variant", () => {
  test("[CL-S01] The collection is a list of items with title headings and named lists", async ({
    page,
    openCollection,
  }) => {
    await openCollection("default");
    await expectCollectionTree(page, "default");
  });
});

describe("fancy-date variant", () => {
  test("[CL-S01] The collection is a list of items with dates and title headings", async ({
    page,
    openCollection,
  }) => {
    await openCollection("fancy-date");
    await expectCollectionTree(page, "fancy-date");
  });
});

describe("media variant", () => {
  test("[CL-S01] The collection is a list of items with pictures, title headings and named lists", async ({
    page,
    openCollection,
  }) => {
    await openCollection("media");
    await expectCollectionTree(page, "media");
  });
});

describe("only-headers variant", () => {
  test("[CL-S01] The collection is a list of title headings with hidden source icons", async ({
    page,
    openCollection,
  }) => {
    await openCollection("only-headers");
    await expectCollectionTree(page, "only-headers");
  });
});
