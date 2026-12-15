import { describe } from "vitest";
import { test } from "#components/usa-form/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import {
  fieldsOf,
  fillFields,
  submitWithErrors,
} from "#components/usa-form/form.mjs";
import { expectFormFits, expectPageFits } from "#components/usa-form/fit.mjs";

// The multiple sign-in pages render their own main inside the example, not
// in the shared shell's, so the text spacing style sheet is scoped to the
// example, which every story has.
const textSpacing = textSpacingCss("#form-example");

describe("mailing address variant", () => {
  test("[FM-R01] Text and fields fit at 320px with an address entered", async ({
    page,
    openForm,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openForm("mailing-address");
    await fillFields(page, fieldsOf("mailing-address"));
    await expectFormFits(page, "mailing-address");
  });

  test("[FM-R02] Text spacing keeps text and fields fully visible with an address entered", async ({
    page,
    openForm,
  }) => {
    await openForm("mailing-address");
    await page.addStyleTag({ content: textSpacing });
    await fillFields(page, fieldsOf("mailing-address"));
    await expectFormFits(page, "mailing-address");
  });
});

describe("name variant", () => {
  test("[FM-R01] Text, hints and fields fit at 320px with a name entered", async ({
    page,
    openForm,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openForm("name");
    await fillFields(page, fieldsOf("name"));
    await expectFormFits(page, "name");
  });

  test("[FM-R02] Text spacing keeps text, hints and fields fully visible with a name entered", async ({
    page,
    openForm,
  }) => {
    await openForm("name");
    await page.addStyleTag({ content: textSpacing });
    await fillFields(page, fieldsOf("name"));
    await expectFormFits(page, "name");
  });
});

describe("reset password variant", () => {
  test("[FM-R01] Text, alert, fields and buttons fit at 320px with a password entered", async ({
    page,
    openForm,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openForm("reset-password");
    await fillFields(page, fieldsOf("reset-password"));
    await expectFormFits(page, "reset-password");
  });

  test("[FM-R02] Text spacing keeps text, alert, fields and buttons fully visible", async ({
    page,
    openForm,
  }) => {
    await openForm("reset-password");
    await page.addStyleTag({ content: textSpacing });
    await fillFields(page, fieldsOf("reset-password"));
    await expectFormFits(page, "reset-password");
  });
});

describe("sign in variant", () => {
  test("[FM-R01] Text, fields, buttons and link fit at 320px with credentials entered", async ({
    page,
    openForm,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openForm("sign-in");
    await fillFields(page, fieldsOf("sign-in"));
    await expectFormFits(page, "sign-in");
  });

  test("[FM-R02] Text spacing keeps text, fields, buttons and link fully visible", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in");
    await page.addStyleTag({ content: textSpacing });
    await fillFields(page, fieldsOf("sign-in"));
    await expectFormFits(page, "sign-in");
  });
});

describe("spanish sign in variant", () => {
  test("[FM-R01] Text, fields, buttons and link fit at 320px with credentials entered", async ({
    page,
    openForm,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openForm("sign-in-spanish");
    await fillFields(page, fieldsOf("sign-in-spanish"));
    await expectFormFits(page, "sign-in-spanish");
  });

  test("[FM-R02] Text spacing keeps text, fields, buttons and link fully visible", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in-spanish");
    await page.addStyleTag({ content: textSpacing });
    await fillFields(page, fieldsOf("sign-in-spanish"));
    await expectFormFits(page, "sign-in-spanish");
  });
});

describe("multiple sign in variant", () => {
  /**
   * The grid row overhangs its container by 4px on each side, so the
   * document is 324px wide.
   * Scenario: open the page at 320px wide.
   * Expected: the text and images sit inside the viewport and the document
   * is no wider than the viewport.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/templates/usa-sign-in/includes/_usa-sign-in-multiple-inner.twig
   */
  test(
    "[FM-R01] The sign-in card, value propositions and links fit at 320px",
    { tags: ["FM-MULTIPLE-ROW-OVERHANG"] },
    async ({ page, openForm }) => {
      await page.setViewportSize(narrowViewport);
      await openForm("sign-in-multiple");
      await expectPageFits(page, "sign-in-multiple");
    },
  );

  test("[FM-R02] Text spacing keeps the sign-in card and value propositions fully visible", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in-multiple");
    await page.addStyleTag({ content: textSpacing });
    await expectPageFits(page, "sign-in-multiple");
  });
});

describe("spanish multiple sign in variant", () => {
  /**
   * The grid row overhangs its container by 4px on each side, so the
   * document is 324px wide.
   * Scenario: open the Spanish page at 320px wide.
   * Expected: the text and images sit inside the viewport and the document
   * is no wider than the viewport.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/templates/usa-sign-in/includes/_usa-sign-in-multiple-inner.twig
   */
  test(
    "[FM-R01] The sign-in card, value propositions and links fit at 320px",
    { tags: ["FM-MULTIPLE-ROW-OVERHANG"] },
    async ({ page, openForm }) => {
      await page.setViewportSize(narrowViewport);
      await openForm("sign-in-multiple-spanish");
      await expectPageFits(page, "sign-in-multiple-spanish");
    },
  );

  test("[FM-R02] Text spacing keeps the sign-in card and value propositions fully visible", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in-multiple-spanish");
    await page.addStyleTag({ content: textSpacing });
    await expectPageFits(page, "sign-in-multiple-spanish");
  });
});

describe("consumer validation example", () => {
  test("[FM-R01] Error messages, text and fields fit at 320px after a failed submit", async ({
    page,
    openForm,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openForm("validation");
    await submitWithErrors(page);
    await expectFormFits(page, "validation");
  });

  test("[FM-R02] Text spacing keeps error messages, text and fields fully visible", async ({
    page,
    openForm,
  }) => {
    await openForm("validation");
    await page.addStyleTag({ content: textSpacing });
    await submitWithErrors(page);
    await expectFormFits(page, "validation");
  });
});

describe("disabled variant", () => {
  test("[FM-R02] Text spacing keeps every legend, label, hint, field and button fully visible", async ({
    page,
    openForm,
  }) => {
    await openForm("disabled");
    await page.addStyleTag({ content: textSpacing });
    await expectFormFits(page, "disabled");
  });
});

describe("error variant", () => {
  test("[FM-R02] Text spacing keeps the alert, error messages, labels, fields and buttons fully visible", async ({
    page,
    openForm,
  }) => {
    await openForm("error");
    await page.addStyleTag({ content: textSpacing });
    await expectFormFits(page, "error");
  });
});
