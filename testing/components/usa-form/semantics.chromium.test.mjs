import { describe } from "vitest";
import { axProperties } from "#support/accessibility-tree.mjs";
import { test, expect } from "#components/usa-form/browser.mjs";
import { validationErrors } from "#components/usa-form/fixture.mjs";
import {
  errorStoryFields,
  fieldsOf,
  submitWithErrors,
} from "#components/usa-form/form.mjs";

/**
 * Every text field of `variant` the form requires carries the engine's
 * required property. The protocol reports no required property for a
 * select, even one with the required attribute, so selects are left out.
 */
async function expectEngineRequired(page, variant) {
  const required = fieldsOf(variant).filter(
    (field) => field.required && field.role === "textbox",
  );
  expect(required.length, "Required fields").toBeGreaterThan(0);
  for (const field of required)
    expect(
      (await axProperties(page, `#${field.id}`)).required,
      `The ${field.id} field must be required in the accessibility tree`,
    ).toBe(true);
}

/**
 * Each field in error carries the engine's invalid property and, with
 * `described`, a description that lists its `<id>-error` message.
 */
async function expectEngineInvalid(page, ids, { described = false } = {}) {
  for (const id of ids) {
    const properties = await axProperties(page, `#${id}`);
    expect(
      properties.invalid,
      `The ${id} field must be invalid in the accessibility tree`,
    ).toBe("true");
    if (described)
      expect(
        properties.describedby ?? "",
        `The ${id} field must be described by its error`,
      ).toContain(`${id}-error`);
  }
}

describe("sign in variant", () => {
  test("[FM-S14] The engine tree marks the email and password fields required", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in");
    await expectEngineRequired(page, "sign-in");
  });
});

describe("mailing address variant", () => {
  test("[FM-S14] The engine tree marks City required", async ({
    page,
    openForm,
  }) => {
    await openForm("mailing-address");
    await expectEngineRequired(page, "mailing-address");
  });
});

describe("error variant", () => {
  /**
   * No field sets aria-invalid, so the engine reports every one as valid.
   * Scenario: read the engine's invalid property for each field the error
   * collection styles as in error.
   * Expected: each is invalid.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-form/src/test/test-pattern/test-usa-form.twig
   */
  test(
    "[FM-S15] The engine tree marks each field in error invalid",
    { tags: ["FM-ERROR-STATE-MISSING"] },
    async ({ page, openForm }) => {
      await openForm("error");
      await expectEngineInvalid(page, errorStoryFields);
    },
  );
});

describe("consumer validation example", () => {
  test("[FM-S15] The engine tree marks each field in error invalid and described by its error", async ({
    page,
    openForm,
  }) => {
    await openForm("validation");
    await submitWithErrors(page);
    await expectEngineInvalid(page, Object.keys(validationErrors), {
      described: true,
    });
  });
});
