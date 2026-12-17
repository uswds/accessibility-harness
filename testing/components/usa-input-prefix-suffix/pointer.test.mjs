import { describe } from "vitest";
import { test, expect } from "#components/usa-input-prefix-suffix/browser.mjs";
import { isFocused } from "#support/focus.mjs";
import { pressAndRelease } from "#support/pointer.mjs";
import { expectTargetSizeMinimum } from "#support/target-size.mjs";
import {
  affix,
  card,
  errorCard,
  input,
  weight,
} from "#components/usa-input-prefix-suffix/fields.mjs";

/**
 * Each field in `fields`, past the affix painted over its edge, holds an
 * uncovered 24 by 24 px square.
 */
async function expectFieldTargetsMeetMinimumSize(page, fields) {
  const inputs = page.locator(".usa-input-group input");
  expect(await inputs.evaluateAll((all) => all.map(({ id }) => id))).toEqual(
    fields.map(({ id }) => id),
  );
  const targets = await expectTargetSizeMinimum(inputs, { spacing: false });
  expect(targets).toHaveLength(fields.length);
}

/**
 * Pressing the mouse on the middle of the field and releasing it away from
 * the field only moves focus to the field: nothing is typed on press or
 * release.
 */
async function expectPressOnFieldOnlyFocuses(page, field) {
  const value = () => input(page, field).inputValue();
  await pressAndRelease(page, input(page, field), true, async () =>
    expect(await value(), "Field value on press").toBe(""),
  );
  expect(
    await isFocused(input(page, field)),
    "The field must have focus after the press",
  ).toBe(true);
  expect(await value(), "Field value on release").toBe("");
}

/**
 * Pressing the mouse on the prefix icon or suffix and releasing it away from
 * the field types nothing, on press or on release, and at most moves focus to
 * the field: focus stays on the page, as the shipped affix leaves it, or a
 * press that reaches the field only focuses it. The suffix box has no
 * height, but the middle of its top edge falls on its text, which overflows
 * the box.
 */
async function expectPressOnAffixTypesNothing(page, field) {
  const value = () => input(page, field).inputValue();
  await pressAndRelease(page, affix(page, field), true, async () =>
    expect(await value(), "Field value on press").toBe(""),
  );
  expect(await value(), "Field value on release").toBe("");
  const focused = await page.evaluate(() => {
    const active = document.activeElement;
    return active === document.body
      ? "body"
      : `${active.tagName.toLowerCase()}#${active.id}`;
  });
  expect(
    ["body", `input#${field.id}`],
    "Focus after the press must stay on the page or move to the field",
  ).toContain(focused);
}

describe("prefix variant", () => {
  test("[PS-P01] Each field is at least 24px and uncovered", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("prefix");
    await expectFieldTargetsMeetMinimumSize(page, [card, errorCard]);
  });

  test("[PS-P02] Pressing the field and releasing elsewhere only moves focus to the field", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("prefix");
    await expectPressOnFieldOnlyFocuses(page, card);
  });

  test("[PS-P03] Pressing the prefix icon and releasing elsewhere types nothing", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("prefix");
    await expectPressOnAffixTypesNothing(page, card);
  });
});

describe("suffix variant", () => {
  test("[PS-P01] The field is at least 24px and uncovered", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("suffix");
    await expectFieldTargetsMeetMinimumSize(page, [weight]);
  });

  test("[PS-P02] Pressing the field and releasing elsewhere only moves focus to the field", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("suffix");
    await expectPressOnFieldOnlyFocuses(page, weight);
  });

  test("[PS-P03] Pressing the suffix and releasing elsewhere types nothing", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("suffix");
    await expectPressOnAffixTypesNothing(page, weight);
  });
});
