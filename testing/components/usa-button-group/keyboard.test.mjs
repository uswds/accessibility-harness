import { describe } from "vitest";
import { test, expect } from "#components/usa-button-group/browser.mjs";
import {
  expectEnterActivatesEach,
  expectKeyFollowsEachLink,
  expectSpaceActivatesEach,
} from "#support/activation.mjs";
import {
  expectNoContextChange,
  observeWindowRequests,
} from "#support/context.mjs";
import { nextFrames } from "#support/isolation.mjs";
import {
  clicks,
  records,
  resetRecords,
} from "#components/usa-button/activation.mjs";
import { enabledSelector } from "#components/usa-button/assertions.mjs";
import {
  beforeGroups,
  expectTabOrder,
  focusableSelector,
  focusedName,
  nameOf,
  namesOf,
  tabToButton,
} from "#components/usa-button-group/assertions.mjs";

/** The group's buttons and links, named and reached as its other checks do. */
const groupButtonsOnly = {
  selector: `button${enabledSelector}`,
  nameOf,
  tab: tabToButton,
  records,
  noun: "buttons",
};
const groupLinksOnly = {
  selector: `a${enabledSelector}`,
  nameOf,
  tab: tabToButton,
  records,
};

/**
 * Scenario: Tab onto each aria-disabled button and press Enter, then Space.
 * Expected: it is exposed as disabled, so neither key sends a click to the
 * page. The pointer checks cover clicks.
 */
async function expectAriaDisabledIgnoresKeys(page) {
  const buttons = await page.locator('.usa-button[aria-disabled="true"]').all();
  expect(buttons.length, "aria-disabled buttons").toBeGreaterThan(0);
  for (const button of buttons) {
    const name = await nameOf(button);
    for (const [key, label] of [
      ["Enter", "Enter"],
      [" ", "Space"],
    ]) {
      await tabToButton(page, button);
      await resetRecords(page);
      await page.keyboard.press(key);
      await nextFrames(page);
      expect(await clicks(page), `Clicks after ${label} on ${name}`).toEqual(
        [],
      );
    }
  }
}

/** Each button's classes and pressed and current states, in order. */
const looks = (page) =>
  page
    .locator(".usa-button")
    .evaluateAll((elements) =>
      elements.map((element) =>
        [
          element.className,
          element.getAttribute("aria-pressed"),
          element.getAttribute("aria-current"),
        ].join("|"),
      ),
    );

/**
 * Scenario: Tab onto each focusable control in turn.
 * Expected: receiving focus clicks and navigates nothing, opens no window and
 * changes no button's classes, pressed state or current state, so focus
 * never changes which segment looks selected. Call observeWindowRequests
 * before the fixture loads.
 */
async function expectFocusChangesNothing(page) {
  const names = await namesOf(page.locator(focusableSelector));
  expect(names.length, "Focusable controls").toBeGreaterThan(0);
  const before = await looks(page);
  await beforeGroups(page).focus();
  await resetRecords(page);
  await expectNoContextChange(page, async () => {
    for (const [index, name] of names.entries()) {
      await page.keyboard.press("Tab");
      await nextFrames(page);
      expect(await focusedName(page), `Focus after Tab ${index + 1}`).toBe(
        name,
      );
      expect(await clicks(page), `Clicks after focus on ${name}`).toEqual([]);
      expect(await looks(page), `Buttons after focus on ${name}`).toEqual(
        before,
      );
    }
  });
}

describe("default variant", () => {
  test("[BG-K01] Tab and Shift+Tab visit focusable buttons in order and leave the groups", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("default");
    await expectTabOrder(page, 2);
  });

  test("[BG-K02] Enter activates each enabled button once", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("default");
    await expectEnterActivatesEach(page, groupButtonsOnly);
  });

  test("[BG-K03] Space activates each enabled button once on release", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("default");
    await expectSpaceActivatesEach(page, groupButtonsOnly);
  });

  test("[BG-K04] Enter follows each enabled link", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("default");
    await expectKeyFollowsEachLink(page, "Enter", groupLinksOnly);
  });

  test("[BG-K05] Space follows each enabled link", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("default");
    await expectKeyFollowsEachLink(page, " ", groupLinksOnly);
  });

  test("[BG-K07] Focusing a control does not click, navigate or change the buttons", async ({
    page,
    openButtonGroup,
  }) => {
    await observeWindowRequests(page);
    await openButtonGroup("default");
    await expectFocusChangesNothing(page);
  });
});

describe("segmented variant", () => {
  test("[BG-K01] Tab and Shift+Tab visit focusable buttons in order and leave the groups", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented");
    await expectTabOrder(page, 27);
  });

  test("[BG-K02] Enter activates each enabled button once", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented");
    await expectEnterActivatesEach(page, groupButtonsOnly);
  });

  test("[BG-K03] Space activates each enabled button once on release", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented");
    await expectSpaceActivatesEach(page, groupButtonsOnly);
  });

  test("[BG-K07] Focusing a control does not click, navigate or change the buttons", async ({
    page,
    openButtonGroup,
  }) => {
    await observeWindowRequests(page);
    await openButtonGroup("segmented");
    await expectFocusChangesNothing(page);
  });
});

describe("text-wrapping variant", () => {
  test("[BG-K01] Tab and Shift+Tab visit focusable buttons in order and leave the groups", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("text-wrapping");
    await expectTabOrder(page, 5);
  });

  test("[BG-K02] Enter activates each enabled button once", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("text-wrapping");
    await expectEnterActivatesEach(page, groupButtonsOnly);
  });

  test("[BG-K03] Space activates each enabled button once on release", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("text-wrapping");
    await expectSpaceActivatesEach(page, groupButtonsOnly);
  });

  test("[BG-K04] Enter follows each enabled link", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("text-wrapping");
    await expectKeyFollowsEachLink(page, "Enter", groupLinksOnly);
  });

  test("[BG-K05] Space follows each enabled link", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("text-wrapping");
    await expectKeyFollowsEachLink(page, " ", groupLinksOnly);
  });

  test("[BG-K07] Focusing a control does not click, navigate or change the buttons", async ({
    page,
    openButtonGroup,
  }) => {
    await observeWindowRequests(page);
    await openButtonGroup("text-wrapping");
    await expectFocusChangesNothing(page);
  });
});

describe("nested variant", () => {
  test("[BG-K01] Tab and Shift+Tab visit focusable buttons in order and leave the groups", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("nested");
    await expectTabOrder(page, 8);
  });

  test("[BG-K02] Enter activates each enabled button once", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("nested");
    await expectEnterActivatesEach(page, groupButtonsOnly);
  });

  test("[BG-K03] Space activates each enabled button once on release", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("nested");
    await expectSpaceActivatesEach(page, groupButtonsOnly);
  });

  test("[BG-K04] Enter follows each enabled link", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("nested");
    await expectKeyFollowsEachLink(page, "Enter", groupLinksOnly);
  });

  test("[BG-K05] Space follows each enabled link", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("nested");
    await expectKeyFollowsEachLink(page, " ", groupLinksOnly);
  });

  test("[BG-K07] Focusing a control does not click, navigate or change the buttons", async ({
    page,
    openButtonGroup,
  }) => {
    await observeWindowRequests(page);
    await openButtonGroup("nested");
    await expectFocusChangesNothing(page);
  });
});

describe("disabled configuration", () => {
  test("[BG-K01] Tab and Shift+Tab visit focusable buttons in order and leave the groups", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("disabled");
    await expectTabOrder(page, 1);
  });
});

describe("aria-disabled configuration", () => {
  test("[BG-K01] Tab and Shift+Tab visit focusable buttons in order and leave the groups", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("aria-disabled");
    await expectTabOrder(page, 2);
  });

  /**
   * Scenario: Tab onto the aria-disabled Continue button and press Enter,
   * then Space.
   * Expected: no click reaches the page.
   */
  test(
    "[BG-K06] Aria-disabled buttons ignore Enter and Space",
    { tags: ["BG-ARIA-DISABLED"] },
    async ({ page, openButtonGroup }) => {
      await openButtonGroup("aria-disabled");
      await expectAriaDisabledIgnoresKeys(page);
    },
  );

  test("[BG-K07] Focusing a control does not click, navigate or change the buttons", async ({
    page,
    openButtonGroup,
  }) => {
    await observeWindowRequests(page);
    await openButtonGroup("aria-disabled");
    await expectFocusChangesNothing(page);
  });
});

describe("segmented-disabled configuration", () => {
  test("[BG-K01] Tab and Shift+Tab visit focusable buttons in order and leave the groups", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented-disabled");
    await expectTabOrder(page, 0);
  });
});

describe("segmented-aria-disabled configuration", () => {
  test("[BG-K01] Tab and Shift+Tab visit focusable buttons in order and leave the groups", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented-aria-disabled");
    await expectTabOrder(page, 27);
  });

  /**
   * Scenario: Tab onto each aria-disabled segment and press Enter, then
   * Space.
   * Expected: no click reaches the page.
   */
  test(
    "[BG-K06] Aria-disabled buttons ignore Enter and Space",
    { tags: ["BG-ARIA-DISABLED"] },
    async ({ page, openButtonGroup }) => {
      await openButtonGroup("segmented-aria-disabled");
      await expectAriaDisabledIgnoresKeys(page);
    },
  );
});
