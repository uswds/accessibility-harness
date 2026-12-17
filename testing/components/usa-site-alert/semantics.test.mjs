import { describe } from "vitest";
import { test, expect } from "#components/usa-site-alert/browser.mjs";
import { alerts } from "#components/usa-site-alert/site-alert.mjs";

/** The snapshot of the stories' shared sentence and its link, indented. */
const sentence = (indent) =>
  [
    "- text: Additional context and followup information including",
    '- link "a link":',
    "  - /url: javascript:void(0);",
    "- text: .",
  ].map((line) => `${indent}${line}`);

const messageList = [
  "  - list:",
  "    - listitem:",
  "      - text: The primary emergency message and",
  '      - link "a link":',
  "        - /url: javascript:void(0);",
  "      - text: for supporting context.",
  "    - listitem:",
  "      - text: Another message,",
  '      - link "and another link":',
  "        - /url: javascript:void(0);",
  "      - text: .",
  "    - listitem: A final emergency message.",
];

/**
 * The accessibility tree each story's data implies: a region with the story's
 * name, the heading at level 3 when there is one, then the message as a
 * paragraph, or as a list with one item per message, with each link inside
 * its sentence.
 */
function expectedTree(variant) {
  const { name, heading } = alerts[variant];
  const lines = [`- region "${name}":`];
  if (heading) lines.push(`  - heading "${heading}" [level=3]`);
  if (variant === "emergency-list") lines.push(...messageList);
  else if (heading) lines.push("  - paragraph:", ...sentence("    "));
  else
    lines.push(
      "  - paragraph:",
      "    - strong: Short alert message.",
      ...sentence("    "),
    );
  return lines.join("\n");
}

/**
 * Scenario: read the accessibility tree of the site alert.
 * Expected: one region with the story's name holds the heading at level 3
 * when the story has one, then the message as a paragraph or a list, with
 * each link in its sentence, so the structure the styling shows is exposed.
 * Source: https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/examples/region.html
 */
async function expectRegionTree(page, variant) {
  expect(
    await page.locator(".usa-site-alert").ariaSnapshot(),
    "The site alert tree",
  ).toBe(expectedTree(variant));
}

describe("default variant", () => {
  test("[SA-S01] The region holds a level 3 heading and the message with its link", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("default");
    await expectRegionTree(page, "default");
  });
});

describe("info variant", () => {
  test("[SA-S01] The region holds a level 3 heading and the message with its link", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("info");
    await expectRegionTree(page, "info");
  });
});

describe("emergency variant", () => {
  test("[SA-S01] The region holds a level 3 heading and the message with its link", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency");
    await expectRegionTree(page, "emergency");
  });
});

describe("emergency-list variant", () => {
  test("[SA-S01] The region holds a level 3 heading and the message list with its links", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-list");
    await expectRegionTree(page, "emergency-list");
  });
});

describe("emergency-no-header variant", () => {
  test("[SA-S01] The region holds the message with its link and no heading", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-no-header");
    await expectRegionTree(page, "emergency-no-header");
  });
});

describe("emergency-no-icon variant", () => {
  test("[SA-S01] The region holds the message with its link and no heading", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-no-icon");
    await expectRegionTree(page, "emergency-no-icon");
  });
});

describe("emergency-slim variant", () => {
  test("[SA-S01] The region holds the message with its link and no heading", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-slim");
    await expectRegionTree(page, "emergency-slim");
  });
});
