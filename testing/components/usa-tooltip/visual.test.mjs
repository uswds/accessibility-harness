import { describe } from "vitest";
import { test } from "#components/usa-tooltip/browser.mjs";
import {
  expectFocusRingContrastOnEachTrigger,
  expectFocusRingOnEachTrigger,
  expectTooltipTextContrast,
} from "#components/usa-tooltip/assertions.mjs";

describe("default variant", () => {
  test("[TT-V01] Keyboard focus paints a visible ring on each trigger", async ({
    page,
    openTooltip,
  }) => {
    await openTooltip("default");
    await expectFocusRingOnEachTrigger(page, "default");
  });

  test("[TT-V02] Tooltip text has at least 4.5:1 contrast with its background", async ({
    page,
    openTooltip,
  }) => {
    await openTooltip("default");
    await expectTooltipTextContrast(page, "default", "shown");
  });

  test("[TT-V03] Focus rings have at least 3:1 contrast with adjacent colors", async ({
    page,
    openTooltip,
  }) => {
    await openTooltip("default");
    await expectFocusRingContrastOnEachTrigger(page, "default");
  });
});

describe("utility variant", () => {
  test("[TT-V01] Keyboard focus paints a visible ring on each trigger", async ({
    page,
    openTooltip,
  }) => {
    await openTooltip("utility");
    await expectFocusRingOnEachTrigger(page, "utility");
  });

  test("[TT-V02] Tooltip text has at least 4.5:1 contrast with its background", async ({
    page,
    openTooltip,
  }) => {
    await openTooltip("utility");
    await expectTooltipTextContrast(page, "utility", "shown");
  });

  test("[TT-V03] Focus rings have at least 3:1 contrast with adjacent colors", async ({
    page,
    openTooltip,
  }) => {
    await openTooltip("utility");
    await expectFocusRingContrastOnEachTrigger(page, "utility");
  });
});

describe("test pattern", () => {
  test("[TT-V01] Keyboard focus paints a visible ring on each trigger", async ({
    page,
    openTooltip,
  }) => {
    await openTooltip("test");
    await expectFocusRingOnEachTrigger(page, "test");
  });

  test("[TT-V02] Tooltip text has at least 4.5:1 contrast with its background", async ({
    page,
    openTooltip,
  }) => {
    await openTooltip("test");
    await expectTooltipTextContrast(page, "test", "shown");
  });

  /**
   * Scenario: Tab onto each trigger, the footer social links included, and
   * press Escape.
   * Expected: every focus ring contrasts 3:1 with the fill it borders and the
   * surface beyond it.
   */
  test(
    "[TT-V03] Focus rings have at least 3:1 contrast with adjacent colors",
    { tags: ["FT-SOCIAL-LINK-FOCUS-CONTRAST"] },
    async ({ page, openTooltip }) => {
      await openTooltip("test");
      await expectFocusRingContrastOnEachTrigger(page, "test");
    },
  );
});

describe("non-button test pattern", () => {
  test("[TT-V01] Keyboard focus paints a visible ring on each trigger", async ({
    page,
    openTooltip,
  }) => {
    await openTooltip("non-button");
    await expectFocusRingOnEachTrigger(page, "non-button");
  });

  test("[TT-V02] Tooltip text has at least 4.5:1 contrast with its background", async ({
    page,
    openTooltip,
  }) => {
    await openTooltip("non-button");
    await expectTooltipTextContrast(page, "non-button", "shown");
  });

  test("[TT-V03] Focus rings have at least 3:1 contrast with adjacent colors", async ({
    page,
    openTooltip,
  }) => {
    await openTooltip("non-button");
    await expectFocusRingContrastOnEachTrigger(page, "non-button");
  });
});
