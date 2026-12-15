import { describe } from "vitest";
import { test, expect } from "#components/usa-validation/browser.mjs";
import { codeHint } from "#components/usa-validation/fixture.mjs";
import {
  code,
  comment,
  fieldDescription,
  fields,
  itemName,
  submitButton,
  summaryFor,
  tabToField,
  typeValue,
} from "#components/usa-validation/validation.mjs";

/** The accessible name of the form's submit button, read from its snapshot. */
async function buttonName(page) {
  const snapshot = await submitButton(page).ariaSnapshot();
  expect(snapshot, "Submit button snapshot").toMatch(/^- button "[^"]*"$/);
  return snapshot.slice('- button "'.length, -1);
}

/**
 * Before typing, the legend names a group that holds the requirements heading,
 * a list with one item per requirement, the label, the field it names and the
 * submit button, in that order.
 */
async function expectGroupStructure(page, field) {
  const items = field.requirements.map(
    (requirement) =>
      `    - listitem "${itemName(requirement, "")}": ${requirement.text}`,
  );
  expect(
    await page.locator("#validation-example").ariaSnapshot(),
    "Accessibility tree of the example",
  ).toBe(
    [
      `- group "${field.legend}":`,
      `  - text: ${field.legend}`,
      `  - heading "${field.heading}" [level=3]`,
      "  - list:",
      ...items,
      `  - text: ${field.label}`,
      `  - textbox "${field.label}"`,
      `  - button "${await buttonName(page)}"`,
    ].join("\n"),
  );
}

/** Each requirement item is named by its text and its status for `value`. */
async function expectItemNames(page, field, value) {
  for (const requirement of field.requirements) {
    const name = itemName(requirement, value);
    expect(
      await page.getByRole("listitem", { name, exact: true }).count(),
      `Items named "${name}"`,
    ).toBe(1);
  }
}

/**
 * Each requirement item names its status as text: incomplete before typing,
 * complete once a value meets it and incomplete again once it does not.
 */
async function expectStatusInItemNames(page, field) {
  await expectItemNames(page, field, "");
  await typeValue(page, field, field.met);
  await expectItemNames(page, field, field.met);
  await typeValue(page, field, field.unmet);
  await expectItemNames(page, field, field.unmet);
}

/**
 * The consumer's hint stays visible and in the code field's description
 * before typing and, with each requirement's status, once typing pauses.
 */
async function expectHintDescribesField(page) {
  expect(
    await page.locator(`#${codeHint.id}`).isVisible(),
    "Hint must be visible",
  ).toBe(true);
  expect(
    await fieldDescription(page, code),
    "Field description before typing",
  ).toContain(codeHint.text);
  await typeValue(page, code, code.met);
  const description = await fieldDescription(page, code);
  expect(description, "Field description after typing").toContain(
    codeHint.text,
  );
  expect(description, "Field description after typing").toContain(
    summaryFor(code, code.met).trim(),
  );
}

/**
 * Once typing pauses, the field's description reads each requirement's status
 * for the typed value.
 */
async function expectStatusDescribesField(page, field) {
  for (const value of [field.unmet, field.met]) {
    await typeValue(page, field, value);
    expect(
      await fieldDescription(page, field),
      `Field description after typing "${value}"`,
    ).toContain(summaryFor(field, value).trim());
  }
}

/**
 * The submit button's name names nothing its form does not collect: not the
 * noun of the other example's field.
 */
async function expectButtonNamesOwnField(page, field) {
  const name = await buttonName(page);
  for (const other of fields.filter((each) => each !== field))
    expect(
      name,
      `Submit button name "${name}" must not name a ${other.noun}`,
    ).not.toMatch(new RegExp(`\\b${other.noun}\\b`, "i"));
}

/**
 * The field is a textbox named exactly by its visible label, and its value is
 * the typed text.
 */
async function expectTextboxRoleAndValue(page, field) {
  const label = page.locator(`label[for="${field.id}"]`);
  expect(await label.isVisible(), "Label must be visible").toBe(true);
  expect((await label.innerText()).trim(), "Label text").toBe(field.label);
  const textbox = page.getByRole("textbox", { name: field.label, exact: true });
  expect(await textbox.count(), `Textboxes named "${field.label}"`).toBe(1);
  await tabToField(page, field);
  await page.keyboard.type("Draft 1");
  expect(await textbox.ariaSnapshot(), "Textbox snapshot").toBe(
    `- textbox "${field.label}": Draft 1`,
  );
}

describe("default variant", () => {
  test("[VL-S01] The legend names a group holding the heading, requirement list, labeled field and button", async ({
    page,
    openValidation,
  }) => {
    await openValidation("default");
    await expectGroupStructure(page, code);
  });

  test("[VL-S02] Each requirement item names its status as incomplete or complete for the typed value", async ({
    page,
    openValidation,
  }) => {
    await openValidation("default");
    await expectStatusInItemNames(page, code);
  });

  test("[VL-S04] The field's description reads each requirement's status once typing pauses", async ({
    page,
    openValidation,
  }) => {
    await openValidation("default");
    await expectStatusDescribesField(page, code);
  });

  test("[VL-S05] The submit button's name names nothing the form does not collect", async ({
    page,
    openValidation,
  }) => {
    await openValidation("default");
    await expectButtonNamesOwnField(page, code);
  });

  test("[VL-S06] The field is a textbox named by its label whose value is the typed text", async ({
    page,
    openValidation,
  }) => {
    await openValidation("default");
    await expectTextboxRoleAndValue(page, code);
  });
});

describe("textarea variant", () => {
  test("[VL-S01] The legend names a group holding the heading, requirement list, labeled field and button", async ({
    page,
    openValidation,
  }) => {
    await openValidation("textarea");
    await expectGroupStructure(page, comment);
  });

  test("[VL-S02] Each requirement item names its status as incomplete or complete for the typed value", async ({
    page,
    openValidation,
  }) => {
    await openValidation("textarea");
    await expectStatusInItemNames(page, comment);
  });

  test("[VL-S04] The field's description reads each requirement's status once typing pauses", async ({
    page,
    openValidation,
  }) => {
    await openValidation("textarea");
    await expectStatusDescribesField(page, comment);
  });

  /**
   * Scenario: open the comment example and read its submit button's name.
   * Expected: the name does not name a code, which the comment form does not
   * collect.
   */
  test(
    "[VL-S05] The submit button's name names nothing the form does not collect",
    { tags: ["VL-COMMENT-SUBMIT-MISLABELED"] },
    async ({ page, openValidation }) => {
      await openValidation("textarea");
      await expectButtonNamesOwnField(page, comment);
    },
  );

  test("[VL-S06] The field is a textbox named by its label whose value is the typed text", async ({
    page,
    openValidation,
  }) => {
    await openValidation("textarea");
    await expectTextboxRoleAndValue(page, comment);
  });
});

describe("consumer hint example", () => {
  /**
   * Scenario: open the consumer hint example, whose code field has
   * aria-describedby="code-hint" in its markup, read the field's description
   * before typing, then type "A1".
   * Expected: the hint stays visible and the description reads the hint before
   * typing, and the hint and both requirements' status once typing pauses.
   */
  test(
    "[VL-S03] The field's description keeps the consumer's hint before and after typing",
    { tags: ["VL-HINT-RELATION-MISSING"] },
    async ({ page, openValidation }) => {
      await openValidation("hint");
      await expectHintDescribesField(page);
    },
  );
});
