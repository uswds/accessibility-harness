import { describe } from "vitest";
import { test, expect } from "#components/usa-input-prefix-suffix/browser.mjs";
import {
  contrast,
  expectDisabledLightnessDifference,
  expectPaintContrast,
  expectTabPaintsFieldRing,
  expectTextContrast,
  nonTextContrastMinimum,
  paintedBorder,
  solidColors,
} from "#support/color.mjs";
import { expectFocus } from "#support/focus.mjs";
import { expectClearOfStickyHeader, stickyViewport } from "#support/layout.mjs";
import {
  affix,
  before,
  card,
  errorCard,
  group,
  input,
  label,
  previousStop,
  typeValue,
  weight,
} from "#components/usa-input-prefix-suffix/fields.mjs";
import {
  expectAffixClearOfValue,
  expectRingContrast,
  textParts,
} from "#components/usa-input-prefix-suffix/paint.mjs";

/** Hides the prefix icon, so its paint can be told from what is behind it. */
const hidePrefixIcon =
  ".usa-input-prefix .usa-icon { visibility: hidden !important; }";

/** Tab paints a complete ring around `field`. */
const expectFocusRing = (page, field) =>
  expectTabPaintsFieldRing(page, field, { previous: previousStop(field) });

/** Tab to `field` must paint a ring with 3:1 against every adjacent color. */
const expectFieldRingContrast = (page, field) =>
  expectRingContrast(page, field, { previous: previousStop(field) });

/**
 * With a value typed into each field, every label, typed value and suffix of
 * `fields` has at least 4.5:1 contrast with its background.
 */
async function expectAllTextContrast(page, fields) {
  for (const field of fields) await typeValue(page, field);
  for (const field of fields)
    for (const part of textParts(page, field)) await expectTextContrast(part);
}

/** Each prefix icon of `fields` paints with at least 3:1 against the field. */
async function expectPrefixIconContrast(page, fields) {
  for (const field of fields)
    await expectPaintContrast(
      page,
      affix(page, field).locator(".usa-icon"),
      hidePrefixIcon,
      `The prefix icon of ${field.id}`,
    );
}

/**
 * The painted group border of `field`, which outlines the field and its affix
 * together, has at least 3:1 contrast with the page around it.
 */
async function expectGroupBorderContrast(page, field) {
  const { background } = await solidColors(group(page, field).locator(".."));
  const border = await paintedBorder(page, group(page, field));
  expect(
    contrast(border.color, background),
    `${field.id} group border contrast`,
  ).toBeGreaterThanOrEqual(nonTextContrastMinimum);
}

/** The field's fill and its group's painted border. */
const surfaces = async (page, field) => ({
  fill: (await solidColors(input(page, field))).fill,
  border: (await paintedBorder(page, group(page, field))).color,
});

/**
 * An unavailable field in `variant` must differ from the same field in
 * `enabledVariant` by at least 3:1 in lightness in its fill or its group
 * border, measured with relative luminance, which ignores hue.
 */
async function expectUnavailableFieldDiffersInLightness(
  page,
  openInputPrefixSuffix,
  { field, enabledVariant, variant },
) {
  await openInputPrefixSuffix(enabledVariant);
  const enabled = await surfaces(page, field);
  await openInputPrefixSuffix(variant);
  const disabled = await surfaces(page, field);
  expectDisabledLightnessDifference(enabled, disabled, {
    description: "Unavailable and available fields",
  });
}

/**
 * The field in its error state shows more than a red border: its label names
 * the error and its group border grows from 1px to 4px, each compared with
 * the same field outside the error state.
 */
async function expectErrorNotColorAlone(page) {
  const cues = async (field) => ({
    label: await label(page, field).innerText(),
    border: (await paintedBorder(page, group(page, field))).width,
  });
  const normal = await cues(card);
  const error = await cues(errorCard);
  expect(
    [normal.label, error.label],
    "The label must name the error state",
  ).toEqual([card.label, `${card.label} (Error)`]);
  expect(
    [normal.border, error.border],
    "The group border must thicken in the error state",
  ).toEqual([1, 4]);
}

/**
 * The affix stays clear of the typed value, then of a value typed on until it
 * overflows the field, so the field has scrolled its text under the edge the
 * affix sits on.
 */
async function expectAffixClearOfLongValue(page, field) {
  await typeValue(page, field);
  await expectAffixClearOfValue(page, field);
  await page.keyboard.type(field.value.repeat(4));
  expect(
    await input(page, field).evaluate(
      (element) => element.scrollWidth > element.clientWidth,
    ),
    "The typed text must overflow the field",
  ).toBe(true);
  await expectAffixClearOfValue(page, field);
}

/**
 * In the consumer sticky header example, Tab brings the field into view
 * below the header, and the header covers none of it.
 */
async function expectFocusedFieldClearOfStickyHeader(page) {
  await page.locator(`#${before}`).focus();
  await page.keyboard.press("Tab");
  await expectFocus(page, card.id);
  await expectClearOfStickyHeader(input(page, card));
}

describe("prefix variant", () => {
  test("[PS-V01] Keyboard focus paints a focus ring around each field", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("prefix");
    await expectFocusRing(page, card);
    await expectFocusRing(page, errorCard);
  });

  test("[PS-V02] The focus ring on the card number field has at least 3:1 contrast", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("prefix");
    await expectFieldRingContrast(page, card);
  });

  /**
   * Scenario: Tab from the card number field to the same field in its error
   * state, and sample the colors on both sides of the ring.
   * Expected: the ring has at least 3:1 contrast with the red error border
   * it touches and with the page outside it.
   */
  test(
    "[PS-V02] The focus ring on the field in its error state has at least 3:1 contrast",
    { tags: ["PS-ERROR-FIELD-FOCUS-CONTRAST"] },
    async ({ page, openInputPrefixSuffix }) => {
      await openInputPrefixSuffix("prefix");
      await expectFieldRingContrast(page, errorCard);
    },
  );

  test("[PS-V03] Each label and typed number has at least 4.5:1 contrast", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("prefix");
    await expectAllTextContrast(page, [card, errorCard]);
  });

  test("[PS-V04] Each prefix icon has at least 3:1 contrast", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("prefix");
    await expectPrefixIconContrast(page, [card, errorCard]);
  });

  test("[PS-V05] Each group border has at least 3:1 contrast", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("prefix");
    await expectGroupBorderContrast(page, card);
    await expectGroupBorderContrast(page, errorCard);
  });

  test("[PS-V07] The error state shows in the label and a thicker border, not color alone", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("prefix");
    await expectErrorNotColorAlone(page);
  });

  test("[PS-V08] The prefix icon stays clear of the typed text, even text longer than the field", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("prefix");
    await expectAffixClearOfLongValue(page, card);
  });
});

describe("disabled prefix variant", () => {
  /**
   * Scenario: read the card number field's fill and painted group border in
   * the prefix story, then in the disabled prefix story.
   * Expected: the disabled fill or border differs from the enabled one by at
   * least 3:1 in lightness, so the unavailable state does not rest on a
   * slight shade.
   */
  test(
    "[PS-V06] The disabled field differs from an enabled one by at least 3:1 in lightness",
    { tags: ["PS-DISABLED-COLOR-ONLY"] },
    async ({ page, openInputPrefixSuffix }) => {
      await expectUnavailableFieldDiffersInLightness(
        page,
        openInputPrefixSuffix,
        { field: card, enabledVariant: "prefix", variant: "prefix-disabled" },
      );
    },
  );
});

describe("aria-disabled prefix variant", () => {
  test("[PS-V01] Keyboard focus paints a focus ring around the aria-disabled field", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("prefix-aria-disabled");
    await expectFocusRing(page, card);
  });

  /**
   * Scenario: read the card number field's fill and painted group border in
   * the prefix story, then in the aria-disabled prefix story.
   * Expected: the aria-disabled fill or border differs from the enabled one
   * by at least 3:1 in lightness.
   */
  test(
    "[PS-V06] The aria-disabled field differs from an enabled one by at least 3:1 in lightness",
    { tags: ["PS-DISABLED-COLOR-ONLY"] },
    async ({ page, openInputPrefixSuffix }) => {
      await expectUnavailableFieldDiffersInLightness(
        page,
        openInputPrefixSuffix,
        {
          field: card,
          enabledVariant: "prefix",
          variant: "prefix-aria-disabled",
        },
      );
    },
  );
});

describe("suffix variant", () => {
  test("[PS-V01] Keyboard focus paints a focus ring around the field", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("suffix");
    await expectFocusRing(page, weight);
  });

  test("[PS-V02] The focus ring has at least 3:1 contrast", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("suffix");
    await expectFieldRingContrast(page, weight);
  });

  test("[PS-V03] The label, typed weight and suffix have at least 4.5:1 contrast", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("suffix");
    await expectAllTextContrast(page, [weight]);
  });

  test("[PS-V05] The group border has at least 3:1 contrast", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("suffix");
    await expectGroupBorderContrast(page, weight);
  });

  test("[PS-V08] The suffix stays clear of the typed text, even text longer than the field", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("suffix");
    await expectAffixClearOfLongValue(page, weight);
  });
});

describe("disabled suffix variant", () => {
  /**
   * Scenario: read the weight field's fill and painted group border in the
   * suffix story, then in the disabled suffix story.
   * Expected: the disabled fill or border differs from the enabled one by at
   * least 3:1 in lightness.
   */
  test(
    "[PS-V06] The disabled field differs from an enabled one by at least 3:1 in lightness",
    { tags: ["PS-DISABLED-COLOR-ONLY"] },
    async ({ page, openInputPrefixSuffix }) => {
      await expectUnavailableFieldDiffersInLightness(
        page,
        openInputPrefixSuffix,
        { field: weight, enabledVariant: "suffix", variant: "suffix-disabled" },
      );
    },
  );
});

describe("aria-disabled suffix variant", () => {
  test("[PS-V01] Keyboard focus paints a focus ring around the aria-disabled field", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("suffix-aria-disabled");
    await expectFocusRing(page, weight);
  });

  /**
   * Scenario: read the weight field's fill and painted group border in the
   * suffix story, then in the aria-disabled suffix story.
   * Expected: the aria-disabled fill or border differs from the enabled one
   * by at least 3:1 in lightness.
   */
  test(
    "[PS-V06] The aria-disabled field differs from an enabled one by at least 3:1 in lightness",
    { tags: ["PS-DISABLED-COLOR-ONLY"] },
    async ({ page, openInputPrefixSuffix }) => {
      await expectUnavailableFieldDiffersInLightness(
        page,
        openInputPrefixSuffix,
        {
          field: weight,
          enabledVariant: "suffix",
          variant: "suffix-aria-disabled",
        },
      );
    },
  );
});

describe("consumer sticky header example", () => {
  test("[PS-V09] The focused field stays visible below the sticky header", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await page.setViewportSize(stickyViewport);
    await openInputPrefixSuffix("prefix", { layout: "sticky" });
    await expectFocusedFieldClearOfStickyHeader(page);
  });
});
