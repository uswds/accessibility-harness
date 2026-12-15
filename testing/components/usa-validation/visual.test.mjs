import { describe } from "vitest";
import { test } from "#components/usa-validation/browser.mjs";
import { expectEachTextContrast, expectTextContrast } from "#support/color.mjs";
import { fontsSettled } from "#support/isolation.mjs";
import {
  expectBoundaries,
  expectFocusRingsContrast,
  expectFocusRingsPainted,
  expectMarksFollowValue,
} from "#components/usa-validation/paint.mjs";
import {
  code,
  comment,
  fieldLocator,
  submitButton,
  typeValue,
} from "#components/usa-validation/validation.mjs";

const textParts =
  "#validation-example :is(.usa-legend, .usa-alert__heading, .usa-checklist__item, .usa-label)";

/**
 * Scenario: read the legend, heading, requirement items and label before
 * typing and the items again with every requirement met, then the submit
 * button's value idle, hovered and held down with the mouse.
 * Expected: each text contrasts at least 4.5:1 with its background, or 3:1
 * when it is large, and the button's value at least 4.5:1 in each state.
 */
async function expectTextsContrast(page, field) {
  await expectEachTextContrast(page.locator(textParts), {
    state: "before typing",
    largeText: true,
    minimumCount: field.requirements.length + 3,
  });
  await typeValue(page, field, field.met);
  await expectEachTextContrast(
    page.locator(`#${field.listId} .usa-checklist__item`),
    { state: "met", largeText: true, minimumCount: field.requirements.length },
  );
  const button = submitButton(page);
  await expectTextContrast(button);
  await button.hover();
  await expectTextContrast(button, { state: "hovered" });
  await page.mouse.down();
  try {
    await expectTextContrast(button, { state: "pressed" });
  } finally {
    await page.mouse.up();
  }
}

/**
 * Scenario: type the value that meets every requirement and read it.
 * Expected: the typed text contrasts at least 4.5:1 with the field.
 */
async function expectTypedTextContrast(page, field) {
  await typeValue(page, field, field.met);
  await fontsSettled(page);
  await expectTextContrast(fieldLocator(page, field));
}

describe("default variant", () => {
  test("[VL-V01] Keyboard focus paints a ring on the field and the submit button", async ({
    page,
    openValidation,
  }) => {
    await openValidation("default");
    await expectFocusRingsPainted(page);
  });

  test("[VL-V02] The field and button focus rings have at least 3:1 contrast with their surroundings", async ({
    page,
    openValidation,
  }) => {
    await openValidation("default");
    await expectFocusRingsContrast(page);
  });

  test("[VL-V03] The form's text and the button's idle, hovered and pressed text have at least 4.5:1 contrast", async ({
    page,
    openValidation,
  }) => {
    await openValidation("default");
    await expectTextsContrast(page, code);
  });

  test("[VL-V04] Typed text has at least 4.5:1 contrast with the field", async ({
    page,
    openValidation,
  }) => {
    await openValidation("default");
    await expectTypedTextContrast(page, code);
  });

  test("[VL-V05] A met requirement shows a check mark with at least 3:1 contrast and an unmet one shows none", async ({
    page,
    openValidation,
  }) => {
    await openValidation("default");
    await expectMarksFollowValue(page, code);
  });

  test("[VL-V06] The field border and the button have at least 3:1 contrast with the page", async ({
    page,
    openValidation,
  }) => {
    await openValidation("default");
    await expectBoundaries(page, code);
  });
});

describe("textarea variant", () => {
  test("[VL-V01] Keyboard focus paints a ring on the field and the submit button", async ({
    page,
    openValidation,
  }) => {
    await openValidation("textarea");
    await expectFocusRingsPainted(page);
  });

  test("[VL-V02] The field and button focus rings have at least 3:1 contrast with their surroundings", async ({
    page,
    openValidation,
  }) => {
    await openValidation("textarea");
    await expectFocusRingsContrast(page);
  });

  test("[VL-V03] The form's text and the button's idle, hovered and pressed text have at least 4.5:1 contrast", async ({
    page,
    openValidation,
  }) => {
    await openValidation("textarea");
    await expectTextsContrast(page, comment);
  });

  test("[VL-V04] Typed text has at least 4.5:1 contrast with the field", async ({
    page,
    openValidation,
  }) => {
    await openValidation("textarea");
    await expectTypedTextContrast(page, comment);
  });

  test("[VL-V05] A met requirement shows a check mark with at least 3:1 contrast and an unmet one shows none", async ({
    page,
    openValidation,
  }) => {
    await openValidation("textarea");
    await expectMarksFollowValue(page, comment);
  });

  test("[VL-V06] The field border and the button have at least 3:1 contrast with the page", async ({
    page,
    openValidation,
  }) => {
    await openValidation("textarea");
    await expectBoundaries(page, comment);
  });
});
