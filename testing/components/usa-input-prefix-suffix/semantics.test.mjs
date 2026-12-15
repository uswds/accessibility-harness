import { describe } from "vitest";
import { test, expect } from "#components/usa-input-prefix-suffix/browser.mjs";
import { expectInputPurpose } from "#support/forms.mjs";
import {
  card,
  errorCard,
  input,
  label,
  tabToField,
  typeValue,
  weight,
} from "#components/usa-input-prefix-suffix/fields.mjs";

const snapshot = (page) =>
  page.locator("#input-prefix-suffix-example").ariaSnapshot();

/**
 * Exactly one textbox is named by the field's visible label, and it is the
 * field.
 */
async function expectNamedByLabel(page, field) {
  expect(await label(page, field).isVisible()).toBe(true);
  const named = page.getByRole("textbox", { name: field.label, exact: true });
  expect(
    await named.count(),
    `The label "${field.label}" must name exactly one textbox`,
  ).toBe(1);
  expect(await named.getAttribute("id")).toBe(field.id);
}

/**
 * With the first field's value typed, the example reads each label and its
 * textbox, the value once, and nothing from the prefix icon or the suffix.
 * The snapshot quotes an all-digit value, so it does not read as a number.
 */
async function expectAffixHidden(page, fields) {
  const [first] = fields;
  await typeValue(page, first);
  const expected = fields
    .flatMap((field) => [
      `- text: ${field.label}`,
      `- textbox "${field.label}"${field === first ? `: "${field.value}"` : ""}`,
    ])
    .join("\n");
  expect(await snapshot(page), "Accessibility tree").toBe(expected);
}

/** The field reports unavailable in the accessibility tree. */
async function expectFieldDisabled(page, field) {
  expect(
    await input(page, field).ariaSnapshot(),
    "Accessibility tree of the field",
  ).toBe(`- textbox "${field.label}" [disabled]`);
}

/** Tabs to the field, types "1234" and expects the value to stay empty. */
async function expectTypingIgnored(page, field) {
  await tabToField(page, field, { limit: 1 });
  await page.keyboard.type("1234");
  expect(
    await input(page, field).inputValue(),
    "Value after typing into the field",
  ).toBe("");
}

describe("prefix variant", () => {
  test("[PS-S01] Each field is named by its visible label", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("prefix");
    await expectNamedByLabel(page, card);
    await expectNamedByLabel(page, errorCard);
  });

  test("[PS-S02] The prefix icon is hidden from the accessibility tree and the value is read once", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("prefix");
    await expectAffixHidden(page, [card, errorCard]);
  });

  /**
   * Scenario: read the autocomplete attribute of the card number field.
   * Expected: its field name is cc-number, so browsers can offer the user's
   * own card.
   * Source: https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill-field
   */
  test(
    "[PS-S05] The card number field names its personal data purpose for autofill",
    { tags: ["PS-PURPOSE-MISSING"] },
    async ({ page, openInputPrefixSuffix }) => {
      await openInputPrefixSuffix("prefix");
      await expectInputPurpose(page, card, ["cc-number"]);
    },
  );
});

describe("disabled prefix variant", () => {
  test("[PS-S01] The field is named by its visible label", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("prefix-disabled");
    await expectNamedByLabel(page, card);
  });

  test("[PS-S03] The field is exposed as disabled", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("prefix-disabled");
    await expectFieldDisabled(page, card);
  });
});

describe("aria-disabled prefix variant", () => {
  test("[PS-S01] The field is named by its visible label", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("prefix-aria-disabled");
    await expectNamedByLabel(page, card);
  });

  test("[PS-S03] The field is exposed as disabled", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("prefix-aria-disabled");
    await expectFieldDisabled(page, card);
  });

  /**
   * Scenario: Tab into the aria-disabled field and type "1234".
   * Expected: the value stays empty.
   */
  test(
    "[PS-S04] Typing into a field exposed as disabled leaves its value empty",
    { tags: ["PS-ARIA-DISABLED"] },
    async ({ page, openInputPrefixSuffix }) => {
      await openInputPrefixSuffix("prefix-aria-disabled");
      await expectTypingIgnored(page, card);
    },
  );
});

describe("suffix variant", () => {
  test("[PS-S01] The field is named by its visible label", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("suffix");
    await expectNamedByLabel(page, weight);
  });

  test("[PS-S02] The suffix is hidden from the accessibility tree and the value is read once", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("suffix");
    await expectAffixHidden(page, [weight]);
  });
});

describe("disabled suffix variant", () => {
  test("[PS-S01] The field is named by its visible label", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("suffix-disabled");
    await expectNamedByLabel(page, weight);
  });

  test("[PS-S03] The field is exposed as disabled", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("suffix-disabled");
    await expectFieldDisabled(page, weight);
  });
});

describe("aria-disabled suffix variant", () => {
  test("[PS-S01] The field is named by its visible label", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("suffix-aria-disabled");
    await expectNamedByLabel(page, weight);
  });

  test("[PS-S03] The field is exposed as disabled", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("suffix-aria-disabled");
    await expectFieldDisabled(page, weight);
  });

  /**
   * Scenario: Tab into the aria-disabled field and type "1234".
   * Expected: the value stays empty.
   */
  test(
    "[PS-S04] Typing into a field exposed as disabled leaves its value empty",
    { tags: ["PS-ARIA-DISABLED"] },
    async ({ page, openInputPrefixSuffix }) => {
      await openInputPrefixSuffix("suffix-aria-disabled");
      await expectTypingIgnored(page, weight);
    },
  );
});
