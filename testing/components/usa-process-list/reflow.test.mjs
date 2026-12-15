import { describe } from "vitest";
import { test } from "#components/usa-process-list/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import { expectStepsReadable } from "#components/usa-process-list/assertions.mjs";
import { lengthenTitles } from "#components/usa-process-list/fit.mjs";

describe("default variant", () => {
  /**
   * Scenario: 320px, every step title lengthened to several lines.
   * Expected: titles, descriptions and the nested list wrap without clipping
   * or overlap, each number stays painted in its circle clear of the text and
   * nothing scrolls horizontally.
   */
  test("[PL-R01] Long steps wrap with their numbers visible at 320px", async ({
    page,
    openProcessList,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openProcessList("default");
    await lengthenTitles(page);
    await expectStepsReadable(page);
  });

  /**
   * Scenario: the specified line, paragraph, letter and word spacing on long
   * titles at 320px.
   * Expected: titles, descriptions and the nested list neither clip nor
   * overlap, within a step or across steps, and every number stays painted
   * in its circle clear of the text.
   */
  test("[PL-R02] Text spacing keeps long steps readable with their numbers visible at 320px", async ({
    page,
    openProcessList,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openProcessList("default");
    await page.addStyleTag({ content: textSpacingCss() });
    await lengthenTitles(page);
    await expectStepsReadable(page);
  });

  test("[PL-R02] Text spacing keeps steps readable with their numbers visible at 1280px", async ({
    page,
    openProcessList,
  }) => {
    await openProcessList("default");
    await page.addStyleTag({ content: textSpacingCss() });
    await expectStepsReadable(page);
  });
});

describe("custom-sizing variant", () => {
  test("[PL-R01] Long steps wrap with their numbers visible at 320px", async ({
    page,
    openProcessList,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openProcessList("custom-sizing");
    await lengthenTitles(page);
    await expectStepsReadable(page);
  });

  test("[PL-R02] Text spacing keeps long steps readable with their numbers visible at 320px", async ({
    page,
    openProcessList,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openProcessList("custom-sizing");
    await page.addStyleTag({ content: textSpacingCss() });
    await lengthenTitles(page);
    await expectStepsReadable(page);
  });

  test("[PL-R02] Text spacing keeps steps readable with their numbers visible at 1280px", async ({
    page,
    openProcessList,
  }) => {
    await openProcessList("custom-sizing");
    await page.addStyleTag({ content: textSpacingCss() });
    await expectStepsReadable(page);
  });
});

describe("no-text variant", () => {
  test("[PL-R01] Long step titles wrap with their numbers visible at 320px", async ({
    page,
    openProcessList,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openProcessList("no-text");
    await lengthenTitles(page);
    await expectStepsReadable(page);
  });

  test("[PL-R02] Text spacing keeps long step titles readable with their numbers visible at 320px", async ({
    page,
    openProcessList,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openProcessList("no-text");
    await page.addStyleTag({ content: textSpacingCss() });
    await lengthenTitles(page);
    await expectStepsReadable(page);
  });

  test("[PL-R02] Text spacing keeps step titles readable with their numbers visible at 1280px", async ({
    page,
    openProcessList,
  }) => {
    await openProcessList("no-text");
    await page.addStyleTag({ content: textSpacingCss() });
    await expectStepsReadable(page);
  });
});
