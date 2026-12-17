import { describe } from "vitest";
import { test, expect } from "#components/usa-summary-box/browser.mjs";
import { heading } from "#components/usa-summary-box/summary-box.mjs";

/**
 * The accessibility tree the markup implies: a region named by its level 3
 * heading, then a list whose items hold each sentence with its links. The
 * story's empty href is the page itself, which the tree shows as an empty
 * URL.
 */
const expectedTree = `- region "Key information":
  - heading "Key information" [level=3]
  - list:
    - listitem:
      - text: If you are under a winter storm warning,
      - link "find shelter":
        - /url: ""
      - text: right away.
    - listitem:
      - text: Sign up for
      - link "your community’s warning system":
        - /url: ""
      - text: .
    - listitem:
      - text: Learn the signs of, and basic treatments for,
      - link "frostbite":
        - /url: ""
      - text: and
      - link "hypothermia":
        - /url: ""
      - text: .
    - listitem:
      - text: Gather emergency supplies for your
      - link "home":
        - /url: ""
      - text: and your
      - link "car":
        - /url: ""
      - text: .`;

/**
 * Scenario: read the accessibility tree of the summary box.
 * Expected: a region named "Key information" holds a level 3 heading and a
 * list of four items, each with its sentence and links in order, so the
 * grouping, heading and list the box shows are exposed.
 * Source: https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/examples/region.html
 */
async function expectSummaryTree(page) {
  expect(
    await page.locator(".usa-summary-box").ariaSnapshot(),
    "The summary box tree",
  ).toBe(expectedTree);
}

/**
 * Scenario: find the regions named by the heading's text and follow the
 * summary box's aria-labelledby.
 * Expected: exactly one region is named "Key information", and its
 * aria-labelledby names only the visible heading, so the region's name
 * follows the heading.
 */
async function expectRegionNamedByHeading(page) {
  expect(
    await page.getByRole("region", { name: heading, exact: true }).count(),
    `Regions named "${heading}"`,
  ).toBe(1);
  const references = await page.locator(".usa-summary-box").evaluate((region) =>
    (region.getAttribute("aria-labelledby") ?? "")
      .split(/\s+/)
      .filter(Boolean)
      .map((id) => document.getElementById(id)?.className ?? `no #${id}`),
  );
  expect(references, "Elements that name the region").toEqual([
    "usa-summary-box__heading",
  ]);
}

describe("default variant", () => {
  test("[SB-S01] The region holds its heading and a list of four items with their links", async ({
    page,
    openSummaryBox,
  }) => {
    await openSummaryBox("default");
    await expectSummaryTree(page);
  });

  test("[SB-S02] The region is named by its visible heading", async ({
    page,
    openSummaryBox,
  }) => {
    await openSummaryBox("default");
    await expectRegionNamedByHeading(page);
  });
});
