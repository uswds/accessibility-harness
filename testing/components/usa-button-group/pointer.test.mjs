import { describe } from "vitest";
import { test, expect } from "#components/usa-button-group/browser.mjs";
import { expectMouseActivatesEachOnRelease } from "#support/activation.mjs";
import { nextFrames } from "#support/isolation.mjs";
import { narrowViewport } from "#support/layout.mjs";
import { clickCenter } from "#support/pointer.mjs";
import { expectTargetSizeMinimum } from "#support/target-size.mjs";
import {
  clicks,
  enabledControls,
  resetRecords,
} from "#components/usa-button/activation.mjs";
import { nameOf } from "#components/usa-button-group/assertions.mjs";

/** Every enabled control in the groups, named by its group. */
const groupControls = { ...enabledControls, nameOf };

/**
 * Scenario: click the center of each disabled or aria-disabled button.
 * Expected: no click reaches the page from any of them.
 */
async function expectClicksOnUnavailableIgnored(page) {
  const buttons = await page
    .locator('.usa-button:disabled, .usa-button[aria-disabled="true"]')
    .all();
  expect(buttons.length, "Unavailable buttons").toBeGreaterThan(0);
  for (const button of buttons) {
    const name = await nameOf(button);
    await resetRecords(page);
    await clickCenter(page, button);
    await nextFrames(page);
    expect(await clicks(page), `Clicks after a click on ${name}`).toEqual([]);
  }
}

/**
 * Scenario: measure every enabled button and link, segments included, where
 * each later segment paints over the 2px stroke it shares with the one
 * before.
 * Expected: each holds an uncovered 24px square, or its box is uncovered and a
 * 24px circle centered on it meets no other control and no other undersized
 * target's circle. Native disabled buttons are not targets.
 */
async function expectTargetsMeetMinimumSize(page) {
  await expectTargetSizeMinimum(page.locator(".usa-button"), {
    others: page.locator("button, a[href]"),
  });
}

for (const variant of ["default", "text-wrapping", "nested"]) {
  describe(`${variant} variant`, () => {
    test("[BG-P02] Mouse activation happens on release and moving off cancels it", async ({
      page,
      openButtonGroup,
    }) => {
      await openButtonGroup(variant);
      await expectMouseActivatesEachOnRelease(page, groupControls);
    });

    test("[BG-P03] Every enabled control is at least 24px or spaced apart", async ({
      page,
      openButtonGroup,
    }) => {
      await openButtonGroup(variant);
      await expectTargetsMeetMinimumSize(page);
    });

    test("[BG-P03] Stacked controls are at least 24px or spaced apart at 320px", async ({
      page,
      openButtonGroup,
    }) => {
      await page.setViewportSize(narrowViewport);
      await openButtonGroup(variant);
      await expectTargetsMeetMinimumSize(page);
    });
  });
}

describe("segmented variant", () => {
  test("[BG-P02] Mouse activation happens on release and moving off cancels it", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented");
    await expectMouseActivatesEachOnRelease(page, groupControls);
  });

  test("[BG-P03] Every enabled control is at least 24px or spaced apart", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented");
    await expectTargetsMeetMinimumSize(page);
  });

  test("[BG-P03] Segments are at least 24px or spaced apart at 320px", async ({
    page,
    openButtonGroup,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openButtonGroup("segmented");
    await expectTargetsMeetMinimumSize(page);
  });
});

for (const variant of ["disabled", "segmented-disabled"]) {
  describe(`${variant} configuration`, () => {
    test("[BG-P01] Clicking an unavailable button sends no click to the page", async ({
      page,
      openButtonGroup,
    }) => {
      await openButtonGroup(variant);
      await expectClicksOnUnavailableIgnored(page);
    });
  });
}

describe("aria-disabled configuration", () => {
  /**
   * Scenario: click the center of the aria-disabled Continue button.
   * Expected: no click reaches the page.
   */
  test(
    "[BG-P01] Clicking an unavailable button sends no click to the page",
    { tags: ["BG-ARIA-DISABLED"] },
    async ({ page, openButtonGroup }) => {
      await openButtonGroup("aria-disabled");
      await expectClicksOnUnavailableIgnored(page);
    },
  );

  test("[BG-P03] Every enabled control is at least 24px or spaced apart", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("aria-disabled");
    await expectTargetsMeetMinimumSize(page);
  });
});

describe("segmented-aria-disabled configuration", () => {
  /**
   * Scenario: click the center of each aria-disabled segment.
   * Expected: no click reaches the page.
   */
  test(
    "[BG-P01] Clicking an unavailable button sends no click to the page",
    { tags: ["BG-ARIA-DISABLED"] },
    async ({ page, openButtonGroup }) => {
      await openButtonGroup("segmented-aria-disabled");
      await expectClicksOnUnavailableIgnored(page);
    },
  );
});
