import { describe } from "vitest";
import { test } from "#components/usa-accordion/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import { expectOpenPanels } from "#components/usa-accordion/assertions.mjs";
import {
  expectAccordionFits,
  expectIconsClearOfText,
} from "#components/usa-accordion/fit.mjs";

/**
 * Scenario: at 320px, long titles on every button with the open panel shown,
 * then Enter opens the second panel.
 * Expected: titles wrap inside their buttons clear of the icon, panel text
 * fits, nothing needs horizontal scrolling and the keyboard still toggles.
 */
async function expectLongTitlesFitAndToggle(page) {
  await expectAccordionFits(page);
  await expectIconsClearOfText(page);
  await page.locator("#before-accordion").focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expectOpenPanels(page, [1]);
  await expectAccordionFits(page);
}

/**
 * Scenario: apply the criterion's line, paragraph, letter and word spacing.
 * Expected: button titles and panel text are not clipped or covered by the
 * icon, and Enter still opens the second panel.
 */
async function expectTextSpacingKeepsAccordionUsable(page) {
  await page.addStyleTag({ content: textSpacingCss() });
  await expectLongTitlesFitAndToggle(page);
}

describe("default variant", () => {
  test("[AC-R02] Text spacing keeps titles, panels and toggling usable", async ({
    page,
    openAccordion,
  }) => {
    await openAccordion("default");
    await expectTextSpacingKeepsAccordionUsable(page);
  });
});

describe("icon-end variant", () => {
  test("[AC-R02] Text spacing keeps titles, panels and toggling usable", async ({
    page,
    openAccordion,
  }) => {
    await openAccordion("icon-end");
    await expectTextSpacingKeepsAccordionUsable(page);
  });
});

describe("consumer long title example", () => {
  test("[AC-R01] Long titles wrap clear of the icon at 320px", async ({
    page,
    openAccordion,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openAccordion("long-title");
    await expectLongTitlesFitAndToggle(page);
  });

  test("[AC-R02] Text spacing keeps long titles clear of the icon at 320px", async ({
    page,
    openAccordion,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openAccordion("long-title");
    await expectTextSpacingKeepsAccordionUsable(page);
  });
});

describe("consumer long title icon-end example", () => {
  test("[AC-R01] Long titles wrap clear of the icon at 320px", async ({
    page,
    openAccordion,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openAccordion("long-title-end");
    await expectLongTitlesFitAndToggle(page);
  });
});
