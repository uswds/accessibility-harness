import { describe } from "vitest";
import { test, expect } from "#components/usa-input-prefix-suffix/browser.mjs";
import { fontsSettled } from "#support/isolation.mjs";
import { expectAriaOrder } from "#support/reading-order.mjs";
import {
  card,
  errorCard,
  typeValue,
  weight,
} from "#components/usa-input-prefix-suffix/fields.mjs";

/** Sub-pixel rounding allowed where one box meets the next. */
const edgeTolerance = 1;

/**
 * The boxes of each field's label, group and input, the input's content
 * edges and the affix's painted box: the prefix icon, or the suffix text,
 * since the suffix box itself has no height.
 */
const layoutOf = (page, fields) =>
  page.evaluate(
    (parts) =>
      parts.map(({ id, affix }) => {
        const input = document.getElementById(id);
        const group = input.parentElement;
        const marker = group.querySelector(`.usa-input-${affix}`);
        const range = document.createRange();
        range.selectNodeContents(marker);
        const painted =
          affix === "prefix"
            ? marker.querySelector("svg").getBoundingClientRect()
            : range.getBoundingClientRect();
        const box = ({ top, right, bottom, left }) => ({
          top,
          right,
          bottom,
          left,
        });
        const style = getComputedStyle(input);
        const inputBox = input.getBoundingClientRect();
        return {
          id,
          affix,
          label: box(
            document
              .querySelector(`label[for="${id}"]`)
              .getBoundingClientRect(),
          ),
          group: box(group.getBoundingClientRect()),
          painted: box(painted),
          contentLeft:
            inputBox.left +
            Number.parseFloat(style.borderLeftWidth) +
            Number.parseFloat(style.paddingLeft),
          contentRight:
            inputBox.right -
            Number.parseFloat(style.borderRightWidth) -
            Number.parseFloat(style.paddingRight),
        };
      }),
    fields.map(({ id, affix }) => ({ id, affix })),
  );

/**
 * The accessibility tree reads each label, then its textbox, and nothing for
 * the hidden affix. The painted page matches: each label sits above its
 * group, each group below the field before it, and the affix paints inside
 * its group, the prefix icon before the typed text and the suffix after it.
 */
async function expectReadingOrderMatchesLayout(page, fields) {
  await fontsSettled(page);
  await expectAriaOrder(
    page.locator("#input-prefix-suffix-example"),
    fields.flatMap((field) => [field.label, `textbox "${field.label}"`]),
  );
  const layout = await layoutOf(page, fields);
  for (const [index, part] of layout.entries()) {
    const geometry = JSON.stringify(part);
    expect(
      part.label.bottom,
      `The label of ${part.id} must paint above its field: ${geometry}`,
    ).toBeLessThanOrEqual(part.group.top + edgeTolerance);
    if (index > 0)
      expect(
        part.label.top,
        `The label of ${part.id} must paint below the field before it: ${geometry}`,
      ).toBeGreaterThanOrEqual(layout[index - 1].group.bottom - edgeTolerance);
    const { painted, group } = part;
    expect(
      painted.top >= group.top - edgeTolerance &&
        painted.bottom <= group.bottom + edgeTolerance &&
        painted.left >= group.left - edgeTolerance &&
        painted.right <= group.right + edgeTolerance,
      `The ${part.affix} of ${part.id} must paint inside its group: ${geometry}`,
    ).toBe(true);
    if (part.affix === "prefix")
      expect(
        painted.right,
        `The prefix of ${part.id} must paint before the typed text: ${geometry}`,
      ).toBeLessThanOrEqual(part.contentLeft + edgeTolerance);
    else
      expect(
        painted.left,
        `The suffix of ${part.id} must paint after the typed text: ${geometry}`,
      ).toBeGreaterThanOrEqual(part.contentRight - edgeTolerance);
  }
}

describe("prefix variant", () => {
  test("[PS-O01] Labels and fields are read in painted order, and the icon paints before the typed text", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("prefix");
    await typeValue(page, card);
    await expectReadingOrderMatchesLayout(page, [card, errorCard]);
  });
});

describe("suffix variant", () => {
  test("[PS-O01] Label and field are read in painted order, and the suffix paints after the typed text", async ({
    page,
    openInputPrefixSuffix,
  }) => {
    await openInputPrefixSuffix("suffix");
    await typeValue(page, weight);
    await expectReadingOrderMatchesLayout(page, [weight]);
  });
});
