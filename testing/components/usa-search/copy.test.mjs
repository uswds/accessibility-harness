import { describe } from "vitest";
import { test, expect } from "#components/usa-search/browser.mjs";
import { normalizeSpace } from "#support/text.mjs";
import { stories, submit } from "#components/usa-search/assertions.mjs";

/**
 * Scenario: read the story's hidden label, the button's text where it has
 * one, and the icon's alt text.
 * Expected: each reads the story's word, Search or Buscar, the word a search
 * form's purpose is known by.
 */
async function expectWordEverywhere(page, variant) {
  const { label } = stories[variant];
  expect(
    normalizeSpace(await page.locator(".usa-search label").textContent()),
    "Label text",
  ).toBe(label);
  const text = submit(page).locator(".usa-search__submit-text");
  expect(await text.count(), "Button text elements").toBe(
    variant.startsWith("small") ? 0 : 1,
  );
  if (!variant.startsWith("small"))
    expect(normalizeSpace(await text.textContent()), "Button text").toBe(label);
  expect(
    await submit(page).locator("img").getAttribute("alt"),
    "Icon alt text",
  ).toBe(label);
}

for (const shownVariant of ["default", "big"]) {
  describe(`${shownVariant} variant`, () => {
    test(
      "[SR-C01] The label, button text and icon alt text read Search",
      { tags: ["reviewed-copy"] },
      async ({ page, openSearch }) => {
        await openSearch(shownVariant);
        await expectWordEverywhere(page, shownVariant);
      },
    );
  });
}

describe("small variant", () => {
  test(
    "[SR-C01] The label and icon alt text read Search",
    { tags: ["reviewed-copy"] },
    async ({ page, openSearch }) => {
      await openSearch("small");
      await expectWordEverywhere(page, "small");
    },
  );
});

for (const shownVariant of ["lang-es", "big-lang-es"]) {
  describe(`${shownVariant} variant`, () => {
    test(
      "[SR-C01] The label, button text and icon alt text read Buscar",
      { tags: ["reviewed-copy"] },
      async ({ page, openSearch }) => {
        await openSearch(shownVariant);
        await expectWordEverywhere(page, shownVariant);
      },
    );
  });
}

describe("small-lang-es variant", () => {
  test(
    "[SR-C01] The label and icon alt text read Buscar",
    { tags: ["reviewed-copy"] },
    async ({ page, openSearch }) => {
      await openSearch("small-lang-es");
      await expectWordEverywhere(page, "small-lang-es");
    },
  );
});
