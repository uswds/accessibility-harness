import { describe } from "vitest";
import { test } from "#components/usa-tooltip/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import { expectEachTooltipFits } from "#components/usa-tooltip/assertions.mjs";

/**
 * Scenario: at 320px, Tab onto each trigger, the edge ones included.
 * Expected: each shown tooltip stays between the viewport's edges and below
 * the top of the page, shows all its text and leaves its trigger uncovered,
 * so no tooltip needs horizontal scrolling to read.
 */
async function expectTooltipsFitNarrow(page, variant) {
  await expectEachTooltipFits(page, variant);
}

/**
 * Scenario: apply the criterion's line, paragraph, letter and word spacing,
 * then Tab onto each trigger.
 * Expected: each shown tooltip still fits the viewport, shows all its text
 * and leaves its trigger uncovered.
 */
async function expectTextSpacingFits(page, variant) {
  await page.addStyleTag({ content: textSpacingCss() });
  await expectEachTooltipFits(page, variant);
}

describe("default variant", () => {
  test("[TT-R01] Each tooltip fits beside its trigger at 320px", async ({
    page,
    openTooltip,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTooltip("default");
    await expectTooltipsFitNarrow(page, "default");
  });

  test("[TT-R02] Text spacing keeps each tooltip readable beside its trigger", async ({
    page,
    openTooltip,
  }) => {
    await openTooltip("default");
    await expectTextSpacingFits(page, "default");
  });
});

describe("utility variant", () => {
  test("[TT-R01] Each tooltip fits beside its trigger at 320px", async ({
    page,
    openTooltip,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTooltip("utility");
    await expectTooltipsFitNarrow(page, "utility");
  });

  test("[TT-R02] Text spacing keeps each tooltip readable beside its trigger", async ({
    page,
    openTooltip,
  }) => {
    await openTooltip("utility");
    await expectTextSpacingFits(page, "utility");
  });
});

describe("test pattern", () => {
  /**
   * Scenario: at 320px, Tab onto each footer link and utility button, so
   * focus reaches the Show on top button while it is still below the screen.
   * Expected: each shown tooltip, the long ones included, stays inside the
   * viewport beside its trigger once the trigger scrolls into view.
   */
  test(
    "[TT-R01] Each tooltip fits beside its trigger at 320px",
    { tags: ["TT-OFFSCREEN-TRIGGER-POSITION"] },
    async ({ page, openTooltip }) => {
      await page.setViewportSize(narrowViewport);
      await openTooltip("test");
      await expectTooltipsFitNarrow(page, "test");
    },
  );

  test("[TT-R02] Text spacing keeps each tooltip readable beside its trigger", async ({
    page,
    openTooltip,
  }) => {
    await openTooltip("test");
    await expectTextSpacingFits(page, "test");
  });
});

describe("no-wrapper test pattern", () => {
  test("[TT-R01] Each tooltip fits beside its trigger at 320px", async ({
    page,
    openTooltip,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTooltip("no-wrapper");
    await expectTooltipsFitNarrow(page, "no-wrapper");
  });

  test("[TT-R02] Text spacing keeps each tooltip readable beside its trigger", async ({
    page,
    openTooltip,
  }) => {
    await openTooltip("no-wrapper");
    await expectTextSpacingFits(page, "no-wrapper");
  });
});

describe("non-button test pattern", () => {
  test("[TT-R01] Each tooltip fits beside its trigger at 320px", async ({
    page,
    openTooltip,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTooltip("non-button");
    await expectTooltipsFitNarrow(page, "non-button");
  });

  /**
   * Scenario: apply text spacing, which widens the icon's tooltip past the
   * room above and below the icon, then Tab onto each trigger.
   * Expected: each tooltip, the icon's included, sits beside its trigger
   * without covering it.
   */
  test(
    "[TT-R02] Text spacing keeps each tooltip readable beside its trigger",
    { tags: ["TT-ICON-SIDE-POSITION"] },
    async ({ page, openTooltip }) => {
      await openTooltip("non-button");
      await expectTextSpacingFits(page, "non-button");
    },
  );
});
