import { describe } from "vitest";
import { test } from "#components/usa-button-group/browser.mjs";
import { narrowViewport } from "#support/layout.mjs";
import {
  expectCurrentSegmentDiffersInLightness,
  expectDisabledButtonsDifferInLightness,
  expectFocusRingContrastOnEachButton,
  expectFocusRingOnEachFocusableButton,
  expectOutlineStrokeInEachState,
  expectTextContrastInEachState,
} from "#components/usa-button-group/assertions.mjs";

describe("default variant", () => {
  /**
   * Scenario: Tab from the control before the group onto each focusable
   * button.
   * Expected: the button gains a painted focus ring in its ring color.
   */
  test("[BG-V01] Keyboard focus paints a visible ring on each focusable button", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("default");
    await expectFocusRingOnEachFocusableButton(page);
  });

  /**
   * Scenario: at 320px, where the group stacks Back above Continue, Tab onto
   * each button.
   * Expected: every edge of each ring is painted, including the part that
   * reaches toward the other button.
   */
  test("[BG-V01] Keyboard focus paints a complete ring on each stacked button at 320px", async ({
    page,
    openButtonGroup,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openButtonGroup("default");
    await expectFocusRingOnEachFocusableButton(page, { complete: true });
  });

  test("[BG-V02] Enabled labels have at least 4.5:1 contrast in each state", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("default");
    await expectTextContrastInEachState(page);
  });

  test("[BG-V03] Outline strokes have at least 3:1 contrast in each state", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("default");
    await expectOutlineStrokeInEachState(page);
  });

  test("[BG-V04] Focus rings have at least 3:1 contrast against their gap and the page beyond them", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("default");
    await expectFocusRingContrastOnEachButton(page);
  });
});

describe("segmented variant", () => {
  /**
   * Scenario: Tab onto each segment, whose neighbors overlap it by the
   * shared stroke and draw separators. Neighbors cover two edges of a middle
   * segment's ring, so only the complete check applies.
   * Expected: the focused segment is drawn above its neighbors and their
   * separators, so every edge of its ring is painted.
   */
  test("[BG-V01] Keyboard focus paints a complete ring over the neighboring segments", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented");
    await expectFocusRingOnEachFocusableButton(page, { complete: true });
  });

  test("[BG-V02] Enabled labels have at least 4.5:1 contrast in each state", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented");
    await expectTextContrastInEachState(page);
  });

  test("[BG-V03] Outline strokes have at least 3:1 contrast in each state", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented");
    await expectOutlineStrokeInEachState(page);
  });

  test("[BG-V04] Focus rings have at least 3:1 contrast against their gap and the page beyond them", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented");
    await expectFocusRingContrastOnEachButton(page);
  });

  /**
   * Scenario: in the first segmented group, compare the filled Map button
   * with the outline Hybrid and Satellite buttons.
   * Expected: Map's label or fill differs from each by at least 3:1 in
   * lightness, so the current segment does not rest on hue alone.
   */
  test("[BG-V05] The filled current segment differs from the others in lightness", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented");
    await expectCurrentSegmentDiffersInLightness(page);
  });
});

describe("text-wrapping variant", () => {
  /**
   * Scenario: Tab onto Back, the long Continue button and each segment of the
   * wrapping segmented group, whose neighbors overlap it by the shared stroke.
   * Neighbors cover two edges of the middle segment's ring, so only the
   * complete check applies.
   * Expected: every edge of each focused button's ring is painted, above the
   * neighboring segments.
   */
  test("[BG-V01] Keyboard focus paints a complete ring on each focusable button", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("text-wrapping");
    await expectFocusRingOnEachFocusableButton(page, { complete: true });
  });

  test("[BG-V02] Enabled labels have at least 4.5:1 contrast in each state", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("text-wrapping");
    await expectTextContrastInEachState(page);
  });

  test("[BG-V03] Outline strokes have at least 3:1 contrast in each state", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("text-wrapping");
    await expectOutlineStrokeInEachState(page);
  });

  test("[BG-V04] Focus rings have at least 3:1 contrast against their gap and the page beyond them", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("text-wrapping");
    await expectFocusRingContrastOnEachButton(page);
  });
});

describe("nested variant", () => {
  test("[BG-V01] Keyboard focus paints a visible ring on each focusable button", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("nested");
    await expectFocusRingOnEachFocusableButton(page);
  });

  /**
   * Scenario: Tab onto each button of the nested default and segmented
   * groups, where the inner group's buttons meet the outer group's.
   * Expected: no neighbor paints over any edge of the focused button's ring.
   */
  test("[BG-V01] Keyboard focus paints a complete ring on each nested button", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("nested");
    await expectFocusRingOnEachFocusableButton(page, { complete: true });
  });

  test("[BG-V02] Enabled labels have at least 4.5:1 contrast in each state", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("nested");
    await expectTextContrastInEachState(page);
  });

  test("[BG-V03] Outline strokes have at least 3:1 contrast in each state", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("nested");
    await expectOutlineStrokeInEachState(page);
  });

  test("[BG-V04] Focus rings have at least 3:1 contrast against their gap and the page beyond them", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("nested");
    await expectFocusRingContrastOnEachButton(page);
  });
});

describe("disabled configuration", () => {
  /**
   * Scenario: compare the disabled Continue button with the enabled one in
   * the default story.
   * Expected: its label or fill differs by at least 3:1 in lightness.
   */
  test("[BG-V06] Disabled buttons differ from enabled ones in lightness", async ({
    page,
    openButtonGroup,
  }) => {
    await expectDisabledButtonsDifferInLightness(page, openButtonGroup, {
      variant: "disabled",
      enabledVariant: "default",
    });
  });
});

describe("aria-disabled configuration", () => {
  test("[BG-V01] Keyboard focus paints a visible ring on each focusable button", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("aria-disabled");
    await expectFocusRingOnEachFocusableButton(page);
  });

  test("[BG-V04] Focus rings have at least 3:1 contrast against their gap and the page beyond them", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("aria-disabled");
    await expectFocusRingContrastOnEachButton(page);
  });

  test("[BG-V06] Disabled buttons differ from enabled ones in lightness", async ({
    page,
    openButtonGroup,
  }) => {
    await expectDisabledButtonsDifferInLightness(page, openButtonGroup, {
      variant: "aria-disabled",
      enabledVariant: "default",
    });
  });
});

describe("segmented-disabled configuration", () => {
  /**
   * Scenario: compare each disabled segment with the same segment, enabled,
   * in the segmented story.
   * Expected: its label or body differs by at least 3:1 in lightness, so the
   * unavailable state does not rest on hue alone.
   */
  test(
    "[BG-V06] Disabled buttons differ from enabled ones in lightness",
    { tags: ["BT-DISABLED-COLOR-ONLY"] },
    async ({ page, openButtonGroup }) => {
      await expectDisabledButtonsDifferInLightness(page, openButtonGroup, {
        variant: "segmented-disabled",
        enabledVariant: "segmented",
      });
    },
  );
});

describe("segmented-aria-disabled configuration", () => {
  /**
   * Scenario: Tab onto each aria-disabled segment.
   * Expected: the focused segment is drawn above its neighbors and their
   * separators, so every edge of its ring is painted.
   */
  test("[BG-V01] Keyboard focus paints a complete ring over the neighboring segments", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented-aria-disabled");
    await expectFocusRingOnEachFocusableButton(page, { complete: true });
  });

  test("[BG-V04] Focus rings have at least 3:1 contrast against their gap and the page beyond them", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented-aria-disabled");
    await expectFocusRingContrastOnEachButton(page);
  });

  /**
   * Scenario: compare each aria-disabled segment with the same segment,
   * enabled, in the segmented story.
   * Expected: its label or body differs by at least 3:1 in lightness, so the
   * unavailable state does not rest on hue alone.
   */
  test(
    "[BG-V06] Disabled buttons differ from enabled ones in lightness",
    { tags: ["BT-DISABLED-COLOR-ONLY"] },
    async ({ page, openButtonGroup }) => {
      await expectDisabledButtonsDifferInLightness(page, openButtonGroup, {
        variant: "segmented-aria-disabled",
        enabledVariant: "segmented",
      });
    },
  );
});
