import { describe } from "vitest";
import { test, expect } from "#components/usa-form/browser.mjs";
import { fontsSettled } from "#support/isolation.mjs";
import { narrowViewport } from "#support/layout.mjs";
import { expectAriaOrder, expectFlowOrder } from "#support/reading-order.mjs";
import { validationErrors } from "#components/usa-form/fixture.mjs";
import {
  forms,
  multiple,
  submitWithErrors,
} from "#components/usa-form/form.mjs";

/**
 * The painted box of each element at `locator` that takes up space, in DOM
 * order. Elements hidden with display: none, and empty elements with no
 * height, are neither seen nor read as a block.
 */
const boxesOf = (locator) =>
  locator.evaluateAll((elements) =>
    elements
      .map((element) => element.getBoundingClientRect())
      .filter(({ height }) => height > 0)
      .map(({ x, y, width, height }) => ({ x, y, width, height })),
  );

/**
 * Each block of a single form: its legends, any instruction or alert text,
 * labels, hints, error messages, fields and buttons, and its link, but not
 * the paragraph that only wraps the link.
 */
const formParts = (page) =>
  page.locator(
    "#form-example :is(legend, p:not(:has(a)), .usa-alert__heading, label, div.usa-hint, .usa-error-message, input, select, button, a)",
  );

/**
 * What the accessibility tree reads for a single form story, in order: each
 * group's legend, then any alert heading after the last legend, then the
 * label, hint, any of `errors` keyed by its id and field of each field the
 * group holds and no later group holds, then its buttons and link.
 */
function treeOrderOf(variant, errors = {}) {
  const { groups, alert, toggle, submit, link } = forms[variant];
  const groupParts = groups.flatMap(({ legend, fields }, index) => [
    legend,
    ...(alert && index === groups.length - 1 ? [alert.heading] : []),
    ...fields
      .filter(
        (field) =>
          !groups
            .slice(index + 1)
            .some((later) => later.fields.includes(field)),
      )
      .flatMap(({ id, label, hint, role }) => [
        label,
        ...(hint ? [hint] : []),
        ...(errors[id] ? [errors[id]] : []),
        `${role} "${label}"`,
      ]),
  ]);
  return [
    ...groupParts,
    ...(toggle ? [`button "${toggle.show}"`] : []),
    ...(submit ? [`button "${submit}"`] : []),
    ...(link ? [`link "${link.text}"`] : []),
  ];
}

/**
 * The accessibility tree reads the story, with any shown `errors`, in DOM
 * order, and each of its `count` blocks paints entirely below the block read
 * before it.
 */
async function expectFormReadInPaintedOrder(page, variant, count, errors) {
  await fontsSettled(page);
  await expectAriaOrder(
    page.locator("#form-example"),
    treeOrderOf(variant, errors),
  );
  const boxes = await boxesOf(formParts(page));
  expect(boxes, "Painted blocks").toHaveLength(count);
  expectFlowOrder(boxes, { description: "Form blocks", stacked: true });
}

/**
 * The page's sign-in column holds any narrow-screen tagline and the sign-in
 * card, the second column the value propositions and the federal employee
 * section.
 */
const columns = "#form-example .grid-row > div";
const columnParts = (page, column) =>
  page.locator(
    `${columns}:nth-child(${column}) :is(h1, h2, p:not(:has(a)), a)`,
  );

/**
 * The accessibility tree reads the title, each sign-in option, the create
 * account link, then the federal employee heading and its link. Within each
 * column every block paints below the one read before it, and the second
 * column paints right of the first or below it.
 */
async function expectPageReadInPaintedOrder(page, variant) {
  const { title, options, create, federal, sso } = multiple[variant];
  await fontsSettled(page);
  await expectAriaOrder(page.locator("#form-example"), [
    `heading "${title}"`,
    ...new Set(options.map((option) => `link "${option}"`)),
    `link "${create}"`,
    `heading "${federal}"`,
    `link "${sso}"`,
  ]);
  expectFlowOrder(await boxesOf(columnParts(page, 1)), {
    description: "Sign-in column",
    stacked: true,
  });
  expectFlowOrder(await boxesOf(columnParts(page, 2)), {
    description: "Value proposition column",
    stacked: true,
  });
  expectFlowOrder(await boxesOf(page.locator(columns)), {
    description: "Sign-in and value proposition columns",
  });
}

describe("mailing address variant", () => {
  test("[FM-O01] The legend, instruction, labels and fields are read in the order they are painted", async ({
    page,
    openForm,
  }) => {
    await openForm("mailing-address");
    await expectFormReadInPaintedOrder(page, "mailing-address", 14);
  });
});

describe("name variant", () => {
  test("[FM-O01] The legends, labels, hints and fields are read in the order they are painted", async ({
    page,
    openForm,
  }) => {
    await openForm("name");
    await expectFormReadInPaintedOrder(page, "name", 17);
  });
});

describe("reset password variant", () => {
  test("[FM-O01] The legends, alert, fields and buttons are read in the order they are painted", async ({
    page,
    openForm,
  }) => {
    await openForm("reset-password");
    await expectFormReadInPaintedOrder(page, "reset-password", 10);
  });
});

describe("sign in variant", () => {
  test("[FM-O01] The legend, fields, buttons and link are read in the order they are painted", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in");
    await expectFormReadInPaintedOrder(page, "sign-in", 8);
  });

  test("[FM-O01] The legend, fields, buttons and link are read in the order they are painted at 320px", async ({
    page,
    openForm,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openForm("sign-in");
    await expectFormReadInPaintedOrder(page, "sign-in", 8);
  });
});

describe("spanish sign in variant", () => {
  test("[FM-O01] The legend, fields, buttons and link are read in the order they are painted", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in-spanish");
    await expectFormReadInPaintedOrder(page, "sign-in-spanish", 8);
  });
});

describe("consumer validation example", () => {
  test("[FM-O01] Each error message is read and painted between its label and its field", async ({
    page,
    openForm,
  }) => {
    await openForm("validation");
    await submitWithErrors(page);
    expect(
      await page.locator(".usa-error-message:visible").count(),
      "Shown error messages",
    ).toBe(3);
    await expectFormReadInPaintedOrder(
      page,
      "mailing-address",
      18,
      validationErrors,
    );
  });
});

describe("multiple sign in variant", () => {
  test("[FM-O02] The sign-in card is read before the value propositions beside it", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in-multiple");
    await expectPageReadInPaintedOrder(page, "sign-in-multiple");
  });

  test("[FM-O02] The tagline and sign-in card are read before the value propositions below at 320px", async ({
    page,
    openForm,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openForm("sign-in-multiple");
    await expectPageReadInPaintedOrder(page, "sign-in-multiple");
  });
});

describe("spanish multiple sign in variant", () => {
  test("[FM-O02] The sign-in card is read before the value propositions beside it", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in-multiple-spanish");
    await expectPageReadInPaintedOrder(page, "sign-in-multiple-spanish");
  });

  test("[FM-O02] The sign-in card is read before the value propositions below at 320px", async ({
    page,
    openForm,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openForm("sign-in-multiple-spanish");
    await expectPageReadInPaintedOrder(page, "sign-in-multiple-spanish");
  });
});
