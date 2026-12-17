import { describe } from "vitest";
import { test, expect } from "#components/usa-validation/browser.mjs";
import { nextFrames } from "#support/isolation.mjs";
import { narrowViewport } from "#support/layout.mjs";
import { expectLabelsInNames, pressAndRelease } from "#support/pointer.mjs";
import { expectTargetSizeMinimum } from "#support/target-size.mjs";
import {
  code,
  comment,
  expectSubmissions,
  submitButton,
  typeValue,
} from "#components/usa-validation/validation.mjs";

/**
 * Scenario: type the value that meets every requirement, press the mouse on
 * the submit button, then release it on the button or away from it.
 * Expected: the press alone submits nothing; release on the button submits
 * the value once; release away from it submits nothing.
 */
async function expectReleaseDecides(page, field, outside) {
  await typeValue(page, field, field.met);
  await pressAndRelease(page, submitButton(page), outside, () =>
    expectSubmissions(page, [], "Submissions while pressed"),
  );
  await nextFrames(page);
  await expectSubmissions(
    page,
    outside ? [] : [[[field.id, field.met]]],
    `Submissions after release ${outside ? "away" : "on the button"}`,
  );
}

/**
 * Scenario: measure the field and the submit button, and hit-test each
 * center and area.
 * Expected: the pointer reaches both at their centers, and each holds an
 * uncovered 24 by 24px square or is spaced from the other.
 */
async function expectTargetsMeetMinimum(page, field) {
  const controls = page.locator(`#${field.id}, .usa-form .usa-button`);
  const targets = await expectTargetSizeMinimum(controls, { minimumCount: 2 });
  expect(targets, "Validation targets").toHaveLength(2);
}

/**
 * Scenario: compare the field's accessible name with its visible label, and
 * the submit button's name with the text it shows, its value.
 * Expected: both names contain the visible text.
 */
async function expectVisibleTextInNames(page, field) {
  await expectLabelsInNames(page, {
    fields: [field.label],
    buttons: submitButton(page),
  });
  const text = (await submitButton(page).inputValue()).trim();
  expect(text, "Visible button text").not.toBe("");
  expect(
    await page.locator(".usa-form").getByRole("button", { name: text }).count(),
    `Buttons named with "${text}"`,
  ).toBe(1);
}

describe("default variant", () => {
  test("[VL-P01] A mouse press submits nothing until release on the button", async ({
    page,
    openValidation,
  }) => {
    await openValidation("default");
    await expectReleaseDecides(page, code, false);
  });

  test("[VL-P01] A mouse release away from the button cancels the submission", async ({
    page,
    openValidation,
  }) => {
    await openValidation("default");
    await expectReleaseDecides(page, code, true);
  });

  test("[VL-P02] The field and the button are at least 24px or spaced apart", async ({
    page,
    openValidation,
  }) => {
    await openValidation("default");
    await expectTargetsMeetMinimum(page, code);
  });

  test("[VL-P02-narrow] The field and the button are at least 24px or spaced apart at 320px", async ({
    page,
    openValidation,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openValidation("default");
    await expectTargetsMeetMinimum(page, code);
  });

  test("[VL-P03] The field and button names contain their visible label and text", async ({
    page,
    openValidation,
  }) => {
    await openValidation("default");
    await expectVisibleTextInNames(page, code);
  });
});

describe("textarea variant", () => {
  test("[VL-P01] A mouse press submits nothing until release on the button", async ({
    page,
    openValidation,
  }) => {
    await openValidation("textarea");
    await expectReleaseDecides(page, comment, false);
  });

  test("[VL-P01] A mouse release away from the button cancels the submission", async ({
    page,
    openValidation,
  }) => {
    await openValidation("textarea");
    await expectReleaseDecides(page, comment, true);
  });

  test("[VL-P02] The field and the button are at least 24px or spaced apart", async ({
    page,
    openValidation,
  }) => {
    await openValidation("textarea");
    await expectTargetsMeetMinimum(page, comment);
  });

  test("[VL-P02-narrow] The field and the button are at least 24px or spaced apart at 320px", async ({
    page,
    openValidation,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openValidation("textarea");
    await expectTargetsMeetMinimum(page, comment);
  });

  test("[VL-P03] The field and button names contain their visible label and text", async ({
    page,
    openValidation,
  }) => {
    await openValidation("textarea");
    await expectVisibleTextInNames(page, comment);
  });
});
