import { describe } from "vitest";
import { test } from "#components/usa-link/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import { viewports } from "#components/usa-link/links.mjs";
import { expectLinksFit } from "#components/usa-link/assertions.mjs";

/**
 * Scenario: at 320px, check every link.
 * Expected: each stays inside the viewport with its text unclipped and its
 * icon beside its last word. No default link wraps there; the long labels
 * wrap inside their sentences.
 */
async function expectLinksReflow(page, variant) {
  await page.setViewportSize(narrowViewport);
  await expectLinksFit(page, variant);
}

/**
 * Scenario: apply the WCAG line, letter, word and paragraph spacing to the
 * page, then check every link at 1280px and at 320px.
 * Expected: link text stays inside its link and the viewport without
 * clipping or overlap, with each icon beside its last word, in both layouts.
 */
async function expectTextSpacingKeepsLinksReadable(page, variant) {
  await page.addStyleTag({ content: textSpacingCss() });
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await expectLinksFit(page, variant);
  }
}

describe("default variant", () => {
  test("[LK-R01] Links fit inside the viewport at 320px", async ({
    page,
    openLink,
  }) => {
    await openLink("default");
    await expectLinksReflow(page, "default");
  });

  test("[LK-R02] Text spacing keeps every link readable at 1280px and 320px", async ({
    page,
    openLink,
  }) => {
    await openLink("default");
    await expectTextSpacingKeepsLinksReadable(page, "default");
  });
});

describe("consumer long-labels example", () => {
  test("[LK-R01] Links fit inside the viewport at 320px", async ({
    page,
    openLink,
  }) => {
    await openLink("long-labels");
    await expectLinksReflow(page, "long-labels");
  });

  test("[LK-R02] Text spacing keeps every link readable at 1280px and 320px", async ({
    page,
    openLink,
  }) => {
    await openLink("long-labels");
    await expectTextSpacingKeepsLinksReadable(page, "long-labels");
  });
});
