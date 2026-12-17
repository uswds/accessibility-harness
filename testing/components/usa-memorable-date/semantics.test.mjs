import { describe } from "vitest";
import { test, expect } from "#components/usa-memorable-date/browser.mjs";
import {
  emptyValues,
  fields,
  fillDate,
  groupHint,
  groupHintId,
  legend,
  month,
  tabToField,
  textFields,
  values,
} from "#components/usa-memorable-date/date.mjs";
import { expectInputPurpose } from "#support/forms.mjs";

const snapshot = (page) =>
  page.locator("#memorable-date-example").ariaSnapshot();

/**
 * The visible legend names exactly one group, and the month, day and year
 * fields are inside it in that order.
 */
async function expectLegendNamesGroup(page) {
  const legendElement = page.locator(".usa-legend");
  expect(await legendElement.isVisible()).toBe(true);
  expect((await legendElement.innerText()).trim()).toBe(legend);
  const group = page.getByRole("group", { name: legend, exact: true });
  expect(await group.count(), `Groups named "${legend}"`).toBe(1);
  const inside = [];
  for (const field of fields)
    inside.push(
      await group
        .getByRole(field.role, { name: field.label, exact: true })
        .evaluate((element) => element.id),
    );
  expect(inside, "Fields inside the group").toEqual(fields.map(({ id }) => id));
  expect(
    await page
      .locator(fields.map(({ id }) => `#${id}`).join(", "))
      .evaluateAll((elements) => elements.map(({ id }) => id)),
    "Fields in DOM order",
  ).toEqual(fields.map(({ id }) => id));
}

/** The field's accessible name is exactly its visible label. */
async function expectNamedByLabel(page, field) {
  const named = page.getByRole(field.role, { name: field.label, exact: true });
  expect(
    await named.count(),
    `${field.role} elements named exactly "${field.label}"`,
  ).toBe(1);
  expect(await named.evaluate((element) => element.id)).toBe(field.id);
  const label = page.locator(`label[for="${field.id}"]`);
  expect(await label.isVisible()).toBe(true);
  expect((await label.innerText()).trim()).toBe(field.label);
}

/**
 * The field's aria-describedby resolves to its one hint, which carries the
 * part of the visible group hint about that field. The visible group hint
 * itself is aria-hidden and absent from the accessibility tree, so its words
 * are read once, from each field's description.
 */
async function expectDescribedByOwnInstruction(page, field) {
  const description = await page.locator(`#${field.id}`).evaluate((element) =>
    (element.getAttribute("aria-describedby") ?? "")
      .split(/\s+/)
      .filter(Boolean)
      .map((id) => {
        const matches = document.querySelectorAll(`[id="${id}"]`);
        return { count: matches.length, text: matches[0]?.textContent.trim() };
      }),
  );
  expect(description, `${field.id} description`).toEqual([
    { count: 1, text: field.hint },
  ]);
  expect(field.hint).toContain(field.instruction);
  const hint = page.locator(`#${groupHintId}`);
  expect((await hint.innerText()).trim()).toBe(groupHint);
  expect(groupHint).toContain(field.instruction);
  expect(await hint.isVisible()).toBe(true);
  const tree = await snapshot(page);
  expect(
    tree.includes(groupHint),
    `The accessibility tree must not read the visible group hint\n${tree}`,
  ).toBe(false);
}

/** The field's line in the snapshot of its role and exact name. */
const fieldLine = async (page, field) =>
  (
    await page
      .getByRole(field.role, { name: field.label, exact: true })
      .ariaSnapshot()
  ).split("\n")[0];

/**
 * After filling in a date, the month is a combobox that selects December and
 * the day and year are textboxes holding the typed digits.
 */
async function expectRolesAndValues(page) {
  await fillDate(page);
  expect(
    await page
      .getByRole("combobox", { name: month.label, exact: true })
      .getByRole("option", { name: month.text, exact: true, selected: true })
      .count(),
    "Selected month options",
  ).toBe(1);
  // The snapshot is YAML, so an all-digit value is quoted.
  for (const field of textFields)
    expect(await fieldLine(page, field)).toBe(
      `- textbox "${field.label}": "${field.value}"`,
    );
}

/** Every field reports unavailable in the accessibility tree. */
async function expectFieldsDisabled(page) {
  for (const field of fields)
    expect(await fieldLine(page, field)).toMatch(
      new RegExp(`^- ${field.role} "${field.label}" \\[disabled\\]`),
    );
}

/**
 * Each field's autocomplete field name tells browsers and assistive
 * technology which part of the user's birth date it asks for.
 */
async function expectInputPurposes(page) {
  for (const field of fields)
    await expectInputPurpose(page, field, [field.purpose]);
}

describe("default variant", () => {
  test("[MM-S01] The legend names a group holding the month, day and year fields", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate();
    await expectLegendNamesGroup(page);
  });

  test("[MM-S02] Each field is named exactly by its visible label", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate();
    for (const field of fields) await expectNamedByLabel(page, field);
  });

  test("[MM-S03] Each field is described by its part of the group hint, which is read once", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate();
    for (const field of fields)
      await expectDescribedByOwnInstruction(page, field);
  });

  test("[MM-S04] The month is a combobox and the day and year are textboxes exposing their values", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate();
    await expectRolesAndValues(page);
  });

  /**
   * Scenario: read the autocomplete attribute of the month, day and year
   * fields, which the template always renders under the legend "Date of
   * Birth".
   * Expected: their field names are bday-month, bday-day and bday-year, so
   * browsers can offer the user's own birth date.
   * Source: https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill-field
   */
  test(
    "[MM-S07] Each field names its birth date purpose for autofill",
    { tags: ["MM-PURPOSE-MISSING"] },
    async ({ page, openMemorableDate }) => {
      await openMemorableDate();
      await expectInputPurposes(page);
    },
  );
});

describe("disabled variant", () => {
  test("[MM-S05] Every field is exposed as disabled", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate("disabled");
    await expectFieldsDisabled(page);
  });

  test("[MM-S01] The legend names a group holding the month, day and year fields", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate("disabled");
    await expectLegendNamesGroup(page);
  });
});

describe("aria-disabled variant", () => {
  test("[MM-S05] Every field is exposed as disabled", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate("aria-disabled");
    await expectFieldsDisabled(page);
  });

  /**
   * Scenario: Tab into each aria-disabled field and type its sample entry:
   * "dec" in the month, "12" in the day and "1987" in the year.
   * Expected: every field keeps its empty value.
   */
  test(
    "[MM-S06] Typing into fields exposed as disabled changes none of their values",
    { tags: ["MM-ARIA-DISABLED"] },
    async ({ page, openMemorableDate }) => {
      await openMemorableDate("aria-disabled");
      for (const field of fields) {
        await tabToField(page, field);
        await page.keyboard.type(field.keys);
      }
      expect(await values(page)).toEqual(emptyValues);
    },
  );

  test("[MM-S03] Each field is described by its part of the group hint, which is read once", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate("aria-disabled");
    for (const field of fields)
      await expectDescribedByOwnInstruction(page, field);
  });
});
