import { describe } from "vitest";
import { test } from "#components/usa-identifier/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import {
  tabletViewport,
  wideViewport,
} from "#components/usa-identifier/assertions.mjs";
import {
  expectPartsFit,
  lengthenLinks,
} from "#components/usa-identifier/fit.mjs";
import { linksOf } from "#components/usa-identifier/identifier.mjs";

const logoCount = (variant) =>
  linksOf(variant).filter(({ kind }) => kind === "logo").length;

/**
 * Scenario: at 320px, lengthen every text link label, the disclaimer's
 * agency names included, to several lines.
 * Expected: the logos, the domain, the disclaimer, every required link and
 * the USA.gov text and link wrap inside the viewport without clipping or
 * overlap, and nothing scrolls horizontally.
 */
async function expectLongLinksReflow(page, variant) {
  await page.setViewportSize(narrowViewport);
  await lengthenLinks(page);
  await expectPartsFit(page, logoCount(variant));
}

/**
 * Scenario: apply the WCAG line, letter, word and paragraph spacing to the
 * identifier, then check it at 1280px, at 640px and, with long labels, at
 * 320px, the widths where the required links take four, two and one
 * columns.
 * Expected: every text block keeps its text inside it without clipping or
 * overlap in each layout. Each failure starts with its viewport width.
 */
async function expectTextSpacingKeepsTextReadable(page, variant) {
  await page.addStyleTag({ content: textSpacingCss(".usa-identifier") });
  for (const [viewport, longLabels] of [
    [wideViewport, false],
    [tabletViewport, false],
    [narrowViewport, true],
  ]) {
    await page.setViewportSize(viewport);
    try {
      if (longLabels) await lengthenLinks(page);
      await expectPartsFit(page, logoCount(variant));
    } catch (error) {
      error.message = `${viewport.width}px: ${error.message}`;
      throw error;
    }
  }
}

for (const shownVariant of ["default", "multiple-logos-spanish", "no-logos"]) {
  describe(`${shownVariant} variant`, () => {
    test("[ID-R01] Long labels wrap inside the viewport at 320px", async ({
      page,
      openIdentifier,
    }) => {
      await openIdentifier(shownVariant);
      await expectLongLinksReflow(page, shownVariant);
    });

    test("[ID-R02] Text spacing keeps every part readable at 1280px, 640px and 320px", async ({
      page,
      openIdentifier,
    }) => {
      await openIdentifier(shownVariant);
      await expectTextSpacingKeepsTextReadable(page, shownVariant);
    });
  });
}

for (const shownVariant of [
  "default-spanish",
  "multiple-logos",
  "no-logos-spanish",
  "taxpayer-disclaimer",
]) {
  describe(`${shownVariant} variant`, () => {
    test("[ID-R01] Long labels wrap inside the viewport at 320px", async ({
      page,
      openIdentifier,
    }) => {
      await openIdentifier(shownVariant);
      await expectLongLinksReflow(page, shownVariant);
    });
  });
}

describe("taxpayer-disclaimer-spanish variant", () => {
  test("[ID-R01] Long labels wrap inside the viewport at 320px", async ({
    page,
    openIdentifier,
  }) => {
    await openIdentifier("taxpayer-disclaimer-spanish");
    await expectLongLinksReflow(page, "taxpayer-disclaimer-spanish");
  });

  test("[ID-R02] Text spacing keeps every part readable at 1280px, 640px and 320px", async ({
    page,
    openIdentifier,
  }) => {
    await openIdentifier("taxpayer-disclaimer-spanish");
    await expectTextSpacingKeepsTextReadable(
      page,
      "taxpayer-disclaimer-spanish",
    );
  });
});
