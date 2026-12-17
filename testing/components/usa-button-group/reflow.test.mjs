import { describe } from "vitest";
import { test } from "#components/usa-button-group/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import { expectButtonsFit } from "#components/usa-button-group/assertions.mjs";

/**
 * Scenario: at 320px, lay out the story as shipped.
 * Expected: every button lies inside the viewport with its label painted
 * inside it, unclipped, and no two buttons overlap beyond their shared
 * stroke.
 */
async function expectNarrowLayoutFits(page, variant, open) {
  await page.setViewportSize(narrowViewport);
  await open(variant);
  await expectButtonsFit(page);
}

/**
 * Scenario: apply the text spacing overrides.
 * Expected: every label stays inside its button with no clipping, overlap or
 * horizontal scrolling.
 */
async function expectTextSpacingFits(page) {
  await page.addStyleTag({ content: textSpacingCss() });
  await expectButtonsFit(page);
}

describe("default variant", () => {
  test("[BG-R01] Every control fits at 320px", async ({
    page,
    openButtonGroup,
  }) => {
    await expectNarrowLayoutFits(page, "default", openButtonGroup);
  });

  test("[BG-R02] Text spacing keeps labels readable", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("default");
    await expectTextSpacingFits(page);
  });
});

describe("segmented variant", () => {
  /**
   * Scenario: at 320px, lay out the nine segmented groups as shipped. Each
   * row keeps its three segments side by side.
   * Expected: every segment lies inside the viewport with its label painted
   * inside it, as the default rows do when they stack.
   */
  test(
    "[BG-R01] Every control fits at 320px",
    { tags: ["BG-SEGMENTED-ROW-CUT"] },
    async ({ page, openButtonGroup }) => {
      await expectNarrowLayoutFits(page, "segmented", openButtonGroup);
    },
  );

  test("[BG-R02] Text spacing keeps labels readable", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented");
    await expectTextSpacingFits(page);
  });
});

describe("text-wrapping variant", () => {
  test("[BG-R01] Every control fits at 320px", async ({
    page,
    openButtonGroup,
  }) => {
    await expectNarrowLayoutFits(page, "text-wrapping", openButtonGroup);
  });

  test("[BG-R02] Text spacing keeps labels readable", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("text-wrapping");
    await expectTextSpacingFits(page);
  });
});

describe("nested variant", () => {
  /**
   * Scenario: at 320px, lay out the nested groups as shipped. The segmented
   * group holds a nested segmented pair beside its own two segments.
   * Expected: every control lies inside the viewport with its label painted
   * inside it.
   */
  test(
    "[BG-R01] Every control fits at 320px",
    { tags: ["BG-SEGMENTED-ROW-CUT"] },
    async ({ page, openButtonGroup }) => {
      await expectNarrowLayoutFits(page, "nested", openButtonGroup);
    },
  );

  test("[BG-R02] Text spacing keeps labels readable", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("nested");
    await expectTextSpacingFits(page);
  });
});
