import { describe } from "vitest";
import { axProperties } from "#support/accessibility-tree.mjs";
import { test, expect } from "#components/usa-memorable-date/browser.mjs";
import { fields, groupHintId } from "#components/usa-memorable-date/date.mjs";

/**
 * In the engine's own accessibility tree the fieldset is a group, each field
 * keeps its role and the visible group hint is ignored, so screen readers
 * meet the hint's words only in each field's description.
 */
async function expectEngineTree(page) {
  expect(
    await axProperties(page, ".usa-fieldset"),
    "Fieldset in the accessibility tree",
  ).toMatchObject({ ignored: false, role: "group" });
  for (const field of fields)
    expect(
      await axProperties(page, `#${field.id}`),
      `${field.id} in the accessibility tree`,
    ).toMatchObject({ ignored: false, role: field.role });
  expect(
    (await axProperties(page, `#${groupHintId}`)).ignored,
    `${groupHintId} must be ignored in the accessibility tree`,
  ).toBe(true);
}

/** Every field carries the engine's disabled property. */
async function expectEngineDisabled(page) {
  for (const field of fields)
    expect(
      (await axProperties(page, `#${field.id}`)).disabled,
      `${field.id} disabled in the accessibility tree`,
    ).toBe(true);
}

describe("default variant", () => {
  test("[MM-S08] The engine tree exposes the group and field roles and ignores the group hint", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate();
    await expectEngineTree(page);
  });
});

describe("disabled variant", () => {
  test("[MM-S09] The engine tree marks every field disabled", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate("disabled");
    await expectEngineDisabled(page);
  });
});

describe("aria-disabled variant", () => {
  test("[MM-S09] The engine tree marks every field disabled", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate("aria-disabled");
    await expectEngineDisabled(page);
  });
});
