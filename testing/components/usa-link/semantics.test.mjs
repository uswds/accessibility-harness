import { describe } from "vitest";
import { test, expect } from "#components/usa-link/browser.mjs";
import { expectedName, layouts, links } from "#components/usa-link/links.mjs";

/**
 * Scenario: read each link's accessibility tree.
 * Expected: every link has the link role, its href and a name made of any
 * hidden external label followed by its visible text, so the external icon
 * adds no text of its own and the label reaches assistive technology.
 * Source: https://www.w3.org/TR/html-aam-1.0/#el-a
 */
async function expectLinkRolesAndNames(page, variant) {
  const all = page.locator(links);
  const layout = layouts[variant];
  expect(await all.count(), "Links").toBe(layout.length);
  for (const [index, link] of layout.entries())
    expect(await all.nth(index).ariaSnapshot(), `Link ${index + 1} tree`).toBe(
      `- link "${expectedName(link)}":\n  - /url: ${link.href}`,
    );
}

describe("default variant", () => {
  test("[LK-S01] Each link exposes the link role and a name with any hidden external label first", async ({
    page,
    openLink,
  }) => {
    await openLink("default");
    await expectLinkRolesAndNames(page, "default");
  });
});

describe("consumer visited example", () => {
  test("[LK-S01] Each link exposes the link role and a name with any hidden external label first", async ({
    page,
    openLink,
  }) => {
    await openLink("default");
    await openLink("visited");
    await expectLinkRolesAndNames(page, "visited");
  });
});

describe("consumer long-labels example", () => {
  test("[LK-S01] Each link exposes the link role and a name with any hidden external label first", async ({
    page,
    openLink,
  }) => {
    await openLink("long-labels");
    await expectLinkRolesAndNames(page, "long-labels");
  });
});
