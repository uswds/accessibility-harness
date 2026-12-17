import { describe } from "vitest";
import { test, expect } from "#components/usa-identifier/browser.mjs";
import {
  expectedTree,
  identifier,
  linksOf,
  logoLinks,
  withoutUrls,
} from "#components/usa-identifier/identifier.mjs";

/**
 * Scenario: read the accessibility tree of the identifier, leaving out the
 * stories' placeholder link URLs.
 * Expected: a named masthead region holds each logo link and a named
 * identity region with the domain and the disclaimer, a named navigation
 * landmark holds the required links as a list, and a named region holds the
 * USA.gov text and link, so each part and its links are exposed.
 * Source: https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/
 */
async function expectIdentifierTree(page, variant) {
  expect(
    withoutUrls(await page.locator(identifier).ariaSnapshot()),
    "The identifier tree",
  ).toBe(expectedTree(variant));
}

/**
 * Scenario: read each logo link's content and its subtree in the
 * accessibility tree.
 * Expected: the link holds one image and no text, the image's alt text names
 * the agency the logo stands for, and the link and image both take that
 * name, so the link is named by its image.
 * Source: https://www.w3.org/WAI/tutorials/images/functional/
 */
async function expectLogosNamedByImages(page, variant) {
  const logos = linksOf(variant).filter(({ kind }) => kind === "logo");
  const found = page.locator(logoLinks);
  expect(await found.count(), "Logo links").toBe(logos.length);
  for (const [index, { label }] of logos.entries()) {
    const link = found.nth(index);
    expect(
      await link.evaluate((element) => ({
        children: [...element.children].map((child) => child.localName),
        text: element.textContent.trim(),
        alt: element.querySelector("img")?.getAttribute("alt") ?? null,
      })),
      `Logo link ${index + 1} content`,
    ).toEqual({ children: ["img"], text: "", alt: label });
    expect(
      withoutUrls(await link.ariaSnapshot()),
      `Logo link ${index + 1} tree`,
    ).toBe(`- link "${label}":\n  - img "${label}"`);
  }
}

for (const shownVariant of [
  "default",
  "default-spanish",
  "multiple-logos",
  "multiple-logos-spanish",
  "taxpayer-disclaimer",
  "taxpayer-disclaimer-spanish",
]) {
  describe(`${shownVariant} variant`, () => {
    test("[ID-S01] The regions, landmark and list expose every part and link", async ({
      page,
      openIdentifier,
    }) => {
      await openIdentifier(shownVariant);
      await expectIdentifierTree(page, shownVariant);
    });

    test("[ID-S02] Each logo link is named by its image, which names its agency", async ({
      page,
      openIdentifier,
    }) => {
      await openIdentifier(shownVariant);
      await expectLogosNamedByImages(page, shownVariant);
    });
  });
}

for (const shownVariant of ["no-logos", "no-logos-spanish"]) {
  describe(`${shownVariant} variant`, () => {
    test("[ID-S01] The regions, landmark and list expose every part and link", async ({
      page,
      openIdentifier,
    }) => {
      await openIdentifier(shownVariant);
      await expectIdentifierTree(page, shownVariant);
    });
  });
}
