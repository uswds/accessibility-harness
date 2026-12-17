import { describe } from "vitest";
import { test, expect } from "#components/usa-icon/browser.mjs";
import { nextFrames } from "#support/isolation.mjs";
import { narrowViewport } from "#support/layout.mjs";
import { expectLabelsInNames, pressAndRelease } from "#support/pointer.mjs";
import { expectTargetSizeMinimum } from "#support/target-size.mjs";
import { galleryIcons } from "#components/usa-icon/fixture.mjs";
import { copiedMessages, copyButtons } from "#components/usa-icon/gallery.mjs";

/**
 * Scenario: press the mouse on the first copy button, then release it on the
 * button or away from it.
 * Expected: the press alone copies nothing; release on the button shows the
 * copied message in its tile; release away from it copies nothing.
 */
async function expectReleaseDecides(page, outside) {
  const [first] = await galleryIcons();
  await pressAndRelease(page, copyButtons(page).first(), outside, async () =>
    expect(await copiedMessages(page), "Copied messages while pressed").toEqual(
      [],
    ),
  );
  await nextFrames(page);
  expect(
    await copiedMessages(page),
    `Copied messages after release ${outside ? "away" : "on the button"}`,
  ).toEqual(outside ? [] : [`${first.name} icon. Copied to clipboard!`]);
}

/**
 * Scenario: measure the filter field and every copy button, and hit-test
 * each center and area.
 * Expected: the pointer reaches each at its center, and each holds an
 * uncovered 24 by 24px square or is spaced from the others.
 */
async function expectTargetsMeetMinimum(page) {
  const controls = page.locator("#icon-example :is(input, button)");
  const targets = await expectTargetSizeMinimum(controls, {
    minimumCount: 244,
  });
  expect(targets, "Gallery targets").toHaveLength(244);
}

/**
 * Scenario: compare the filter field's name with its visible label, and
 * each copy button's name with the icon name it shows.
 * Expected: the field is named with its label, and each button's name
 * contains its icon's name.
 */
const expectVisibleTextInNames = (page) =>
  expectLabelsInNames(page, {
    fields: ["Type to filter icons"],
    buttons: copyButtons(page),
  });

describe("default variant", () => {
  test("[IC-P01] A mouse press copies nothing until release on the copy button", async ({
    page,
    openIcon,
  }) => {
    await openIcon("default");
    await expectReleaseDecides(page, false);
  });

  test("[IC-P01] A mouse release away from the copy button cancels the copy", async ({
    page,
    openIcon,
  }) => {
    await openIcon("default");
    await expectReleaseDecides(page, true);
  });

  test("[IC-P02] The filter field and every copy button are at least 24px or spaced apart", async ({
    page,
    openIcon,
  }) => {
    await openIcon("default");
    await expectTargetsMeetMinimum(page);
  });

  test("[IC-P02-narrow] The filter field and every copy button are at least 24px or spaced apart at 320px", async ({
    page,
    openIcon,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openIcon("default");
    await expectTargetsMeetMinimum(page);
  });

  /**
   * Scenario: compare each copy button's name, Copy icon to clipboard, with
   * the icon name it shows, which is hidden from screen readers.
   * Expected: each button's name contains the icon name it shows, so a
   * speech user can say what they see.
   */
  test(
    "[IC-P03] The filter field and copy button names contain their visible text",
    { tags: ["IC-COPY-BUTTON-NAME-MISMATCH"] },
    async ({ page, openIcon }) => {
      await openIcon("default");
      await expectVisibleTextInNames(page);
    },
  );
});
