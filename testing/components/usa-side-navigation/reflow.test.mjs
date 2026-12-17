import { describe } from "vitest";
import { test } from "#components/usa-side-navigation/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import {
  expectLinksFit,
  lengthenLinks,
} from "#components/usa-side-navigation/fit.mjs";
import { layouts } from "#components/usa-side-navigation/sidenav.mjs";

/**
 * Scenario: at 320px, lengthen every label to several lines.
 * Expected: every link, nested ones included, wraps inside the viewport
 * without clipping or overlap, and nothing scrolls horizontally.
 */
async function expectLongLinksReflow(page, variant) {
  await page.setViewportSize(narrowViewport);
  await lengthenLinks(page);
  await expectLinksFit(page, layouts[variant].length);
}

/**
 * Scenario: apply the WCAG line, letter, word and paragraph spacing to the
 * page, then check the links at 1280px and, with long labels, at 320px.
 * Expected: link text stays inside its link without clipping or overlap in
 * both layouts.
 */
async function expectTextSpacingKeepsLinksReadable(page, variant) {
  await page.addStyleTag({ content: textSpacingCss() });
  await expectLinksFit(page, layouts[variant].length);
  await expectLongLinksReflow(page, variant);
}

describe("default variant", () => {
  test("[SN-R01] Long labels wrap inside the viewport at 320px", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("default");
    await expectLongLinksReflow(page, "default");
  });

  test("[SN-R02] Text spacing keeps every link readable at 1280px and 320px", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("default");
    await expectTextSpacingKeepsLinksReadable(page, "default");
  });
});

describe("one-level variant", () => {
  test("[SN-R01] Long labels wrap inside the viewport at 320px", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("one-level");
    await expectLongLinksReflow(page, "one-level");
  });
});

describe("two-levels variant", () => {
  test("[SN-R01] Long labels wrap inside the viewport at 320px", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("two-levels");
    await expectLongLinksReflow(page, "two-levels");
  });

  test("[SN-R02] Text spacing keeps every link readable at 1280px and 320px", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("two-levels");
    await expectTextSpacingKeepsLinksReadable(page, "two-levels");
  });
});

describe("three-levels variant", () => {
  test("[SN-R01] Long labels wrap inside the viewport at 320px", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("three-levels");
    await expectLongLinksReflow(page, "three-levels");
  });

  test("[SN-R02] Text spacing keeps every link readable at 1280px and 320px", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("three-levels");
    await expectTextSpacingKeepsLinksReadable(page, "three-levels");
  });
});
