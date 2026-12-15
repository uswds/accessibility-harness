import { describe } from "vitest";
import { test, expect } from "#components/usa-memorable-date/browser.mjs";
import { isFocused } from "#support/focus.mjs";
import {
  clickCenter,
  expectLabelsInNames,
  pressAndRelease,
} from "#support/pointer.mjs";
import { expectTargetSizeMinimum } from "#support/target-size.mjs";
import {
  emptyValues,
  fields,
  month,
  textFields,
  values,
} from "#components/usa-memorable-date/date.mjs";

/** Each of the three fields holds an uncovered 24 by 24 px square. */
async function expectFieldTargetsMeetMinimumSize(page) {
  const targets = page.locator(fields.map(({ id }) => `#${id}`).join(", "));
  const measured = await expectTargetSizeMinimum(targets, { spacing: false });
  expect(measured).toHaveLength(fields.length);
}

/** A click on each visible label moves focus to its field. */
async function expectLabelClickFocusesField(page) {
  for (const field of fields) {
    await clickCenter(
      page,
      page.locator(`.usa-label:text-is("${field.label}")`),
    );
    expect(
      await isFocused(page.locator(`#${field.id}`)),
      `The label click must focus ${field.id}`,
    ).toBe(true);
  }
}

/**
 * Speech input users say what they see: each field's accessible name
 * contains its visible label. The month is the one combobox named with
 * "Month"; the component has no buttons.
 */
async function expectVisibleLabelsInNames(page) {
  expect(
    await page.getByRole("combobox", { name: month.label }).count(),
    `Comboboxes named with "${month.label}"`,
  ).toBe(1);
  await expectLabelsInNames(page, {
    fields: textFields.map(({ label }) => label),
    buttons: page.locator("#memorable-date-example button"),
  });
}

/**
 * Pressing the mouse on the day or year and releasing it away from the field
 * only moves focus there: nothing is typed on press or release.
 */
async function expectPressOnlyFocuses(page, field) {
  await pressAndRelease(page, page.locator(`#${field.id}`), true, async () =>
    expect(await values(page), "Field values on press").toEqual(emptyValues),
  );
  expect(
    await isFocused(page.locator(`#${field.id}`)),
    `${field.id} must have focus after the press`,
  ).toBe(true);
  expect(await values(page), "Field values on release").toEqual(emptyValues);
}

describe("default variant", () => {
  test("[MM-P01] Each field is at least 24px and uncovered", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate();
    await expectFieldTargetsMeetMinimumSize(page);
  });

  test("[MM-P02] Clicking a label moves focus to its field", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate();
    await expectLabelClickFocusesField(page);
  });

  test("[MM-P03] Each field's accessible name contains its visible label", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate();
    await expectVisibleLabelsInNames(page);
  });

  test("[MM-P04] Pressing the day or year and releasing elsewhere only moves focus to it", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate();
    for (const field of textFields) await expectPressOnlyFocuses(page, field);
  });
});

describe("aria-disabled variant", () => {
  test("[MM-P01] Each field is at least 24px and uncovered", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate("aria-disabled");
    await expectFieldTargetsMeetMinimumSize(page);
  });
});
