import { describe } from "vitest";
import { test, expect } from "#components/usa-alert/browser.mjs";
import { expectedTree } from "#components/usa-alert/alerts.mjs";

/**
 * Scenario: read the accessibility tree of the example.
 * Expected: the tree the story's data implies: a heading, when the story has
 * a title, at level 4 before the text, the link inside the text, the Test
 * page's lists nested in their parent items, and the alert role around them
 * only when the story sets it.
 * Source: https://www.w3.org/WAI/ARIA/apg/patterns/alert/
 */
async function expectAlertTree(page, variant) {
  expect(
    await page.locator("#alert-example").ariaSnapshot(),
    "The alert tree",
  ).toBe(expectedTree(variant));
}

/**
 * Scenario: read the computed style of the alert's type icon, the
 * .usa-alert__body::before pseudo-element.
 * Expected: the icon is displayed and drawn by a mask image, and its
 * generated content is empty, so it adds no text to the alert's name or to
 * what a screen reader reads. The heading and text carry the alert's
 * meaning.
 * Source: https://www.w3.org/WAI/tutorials/images/decorative/
 */
async function expectIconDecorative(page) {
  const icon = await page.locator(".usa-alert__body").evaluate((body) => {
    const style = getComputedStyle(body, "::before");
    return {
      display: style.display,
      content: style.content,
      mask: style.maskImage || style.webkitMaskImage,
    };
  });
  expect(icon.display, "The alert icon must be displayed").not.toBe("none");
  expect(icon.mask, "The alert icon must be drawn by a mask image").toMatch(
    /^url\(/,
  );
  expect(icon.content, "The alert icon's generated text").toBe('""');
}

for (const shownVariant of ["default", "no-icon"]) {
  describe(`${shownVariant} variant`, () => {
    test("[AL-S01] The alert exposes its text and link without a role of its own", async ({
      page,
      openAlert,
    }) => {
      await openAlert(shownVariant);
      await expectAlertTree(page, shownVariant);
    });
  });
}

for (const shownVariant of ["emergency", "error"]) {
  describe(`${shownVariant} variant`, () => {
    test("[AL-S01] The alert role holds the level 4 heading, then the text and its link", async ({
      page,
      openAlert,
    }) => {
      await openAlert(shownVariant);
      await expectAlertTree(page, shownVariant);
    });

    test("[AL-S02] The type icon is generated content without text", async ({
      page,
      openAlert,
    }) => {
      await openAlert(shownVariant);
      await expectIconDecorative(page);
    });
  });
}

for (const shownVariant of ["info", "success", "warning"]) {
  describe(`${shownVariant} variant`, () => {
    test("[AL-S01] The level 4 heading comes before the text and its link", async ({
      page,
      openAlert,
    }) => {
      await openAlert(shownVariant);
      await expectAlertTree(page, shownVariant);
    });

    test("[AL-S02] The type icon is generated content without text", async ({
      page,
      openAlert,
    }) => {
      await openAlert(shownVariant);
      await expectIconDecorative(page);
    });
  });
}

for (const shownVariant of ["no-header", "slim"]) {
  describe(`${shownVariant} variant`, () => {
    test("[AL-S01] The alert exposes its text and link without a role of its own", async ({
      page,
      openAlert,
    }) => {
      await openAlert(shownVariant);
      await expectAlertTree(page, shownVariant);
    });

    test("[AL-S02] The type icon is generated content without text", async ({
      page,
      openAlert,
    }) => {
      await openAlert(shownVariant);
      await expectIconDecorative(page);
    });
  });
}

describe("test variant", () => {
  test("[AL-S01] The text, its link and the three nested list levels keep their structure", async ({
    page,
    openAlert,
  }) => {
    await openAlert("test");
    await expectAlertTree(page, "test");
  });
});
