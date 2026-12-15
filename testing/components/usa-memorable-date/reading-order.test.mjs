import { describe } from "vitest";
import { test } from "#components/usa-memorable-date/browser.mjs";
import { fontsSettled } from "#support/isolation.mjs";
import { expectAriaOrder, expectFlowOrder } from "#support/reading-order.mjs";
import {
  fields,
  fillDate,
  groupHintId,
  legend,
} from "#components/usa-memorable-date/date.mjs";

/** The painted box of each element at `selectors`, in the order given. */
const boxes = (page, selectors) =>
  page.evaluate(
    (list) =>
      list.map((selector) => {
        const { x, y, width, height } = document
          .querySelector(selector)
          .getBoundingClientRect();
        return { x, y, width, height };
      }),
    selectors,
  );

/**
 * The accessibility tree reads the group name, then each field's label, hint
 * and field in DOM order. The legend and visible group hint stack above the
 * fields, the fields paint left to right or wrap below in that order, and
 * each label paints above its field.
 */
async function expectReadingOrderMatchesLayout(page) {
  await fontsSettled(page);
  await expectAriaOrder(
    page.locator("#memorable-date-example"),
    [`group "${legend}"`].concat(
      fields.flatMap(({ label, hint, role }) => [
        label,
        hint,
        `${role} "${label}"`,
      ]),
    ),
  );
  expectFlowOrder(
    await boxes(page, [
      ".usa-legend",
      `#${groupHintId}`,
      ".usa-memorable-date",
    ]),
    { description: "Legend, group hint and fields", stacked: true },
  );
  expectFlowOrder(
    await boxes(
      page,
      fields.map(({ id }) => `.usa-form-group:has(> #${id})`),
    ),
    { description: "Fields in reading order" },
  );
  for (const { id, label } of fields)
    expectFlowOrder(await boxes(page, [`label[for="${id}"]`, `#${id}`]), {
      description: `${label} label and field`,
      stacked: true,
    });
}

describe("default variant", () => {
  test("[MM-O01] Legend, labels, hints and fields are read in the order they are painted", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate("default");
    await fillDate(page);
    await expectReadingOrderMatchesLayout(page);
  });
});

describe("disabled variant", () => {
  test("[MM-O01] Legend, labels, hints and fields are read in the order they are painted", async ({
    page,
    openMemorableDate,
  }) => {
    await openMemorableDate("disabled");
    await expectReadingOrderMatchesLayout(page);
  });
});
