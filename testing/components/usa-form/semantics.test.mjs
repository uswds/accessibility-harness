import { describe } from "vitest";
import { test, expect } from "#components/usa-form/browser.mjs";
import { expectInputPurpose } from "#support/forms.mjs";
import { narrowViewport } from "#support/layout.mjs";
import { normalizeSpace } from "#support/text.mjs";
import {
  city,
  fieldsOf,
  forms,
  multiple,
  multipleLinks,
  state,
  submitAddress,
  submitWithErrors,
  toggleButton,
  toggleState,
  valueProps,
} from "#components/usa-form/form.mjs";

const snapshot = (page) => page.locator("#form-example").ariaSnapshot();

/**
 * The legend is shown and names exactly one group, which holds `fields`.
 */
async function expectLegendNamesGroup(page, { legend, fields }) {
  const group = page.getByRole("group", { name: legend, exact: true });
  expect(await group.count(), `Groups named "${legend}"`).toBe(1);
  expect(
    normalizeSpace(await group.locator("legend").first().innerText()),
  ).toBe(legend);
  expect(
    await group.evaluate(
      (element, ids) =>
        ids.filter((id) => element.contains(document.getElementById(id))),
      fields.map(({ id }) => id),
    ),
    `Fields inside the "${legend}" group`,
  ).toEqual(fields.map(({ id }) => id));
}

const expectAllGroups = async (page, variant) => {
  for (const group of forms[variant].groups)
    await expectLegendNamesGroup(page, group);
};

/** The field's accessible name is exactly its visible label. */
async function expectNamedByLabel(page, field) {
  const named = page.getByRole(field.role, { name: field.label, exact: true });
  expect(
    await named.count(),
    `Count of ${field.role} elements named exactly "${field.label}"`,
  ).toBe(1);
  expect(await named.evaluate((element) => element.id)).toBe(field.id);
  const label = page.locator(`label[for="${field.id}"]`);
  expect(await label.isVisible()).toBe(true);
  expect(normalizeSpace(await label.innerText())).toBe(field.label);
}

const expectAllNamedByLabel = async (page, variant) => {
  for (const field of fieldsOf(variant)) await expectNamedByLabel(page, field);
};

/**
 * Each field with a hint is described by exactly that hint, which is shown,
 * and fields without one carry no description.
 */
async function expectHintsDescribe(page, variant) {
  for (const field of fieldsOf(variant)) {
    const description = await page.locator(`#${field.id}`).evaluate((element) =>
      (element.getAttribute("aria-describedby") ?? "")
        .split(/\s+/)
        .filter(Boolean)
        .map((id) => document.getElementById(id))
        .map((hint) => ({
          text: hint?.textContent.replace(/\s+/g, " ").trim(),
          shown: Boolean(hint?.getClientRects().length),
        })),
    );
    expect(description, `Description of ${field.id}`).toEqual(
      field.hint ? [{ text: field.hint, shown: true }] : [],
    );
  }
}

/**
 * Every field whose label shows the required asterisk is required, by the
 * required attribute or aria-required.
 */
async function expectMarkedFieldsRequired(page) {
  const marked = await page
    .locator("#form-example label:has(.usa-hint--required)")
    .evaluateAll((labels) =>
      labels.map((label) => {
        const field = document.getElementById(label.htmlFor);
        return {
          id: label.htmlFor,
          required:
            field.required || field.getAttribute("aria-required") === "true",
        };
      }),
    );
  expect(marked.length, "Fields marked with an asterisk").toBeGreaterThan(0);
  const optional = marked.filter(({ required }) => !required);
  expect(
    optional.map(({ id }) => id),
    `Fields marked with an asterisk but not required: ${optional.map(({ id }) => id).join(", ")}`,
  ).toEqual([]);
}

/**
 * The show password control is a button named by its shown text, and its
 * aria-controls lists exactly the password fields, each masked to start.
 */
async function expectToggleControlsFields(page, variant) {
  const { toggle } = forms[variant];
  expect(
    await page.getByRole("button", { name: toggle.show, exact: true }).count(),
    `Buttons named "${toggle.show}"`,
  ).toBe(1);
  expect(
    await toggleButton(page).getAttribute("aria-controls"),
    "The fields the button controls",
  ).toBe(toggle.controls.map(({ id }) => id).join(" "));
  expect(await toggleState(page)).toEqual({
    text: toggle.show,
    pressed: null,
    types: toggle.controls.map(() => "password"),
  });
}

/**
 * Before any click and after each of three clicks, the show password button
 * is pressed exactly while the password is shown: aria-pressed is "true"
 * then, and "false" or absent while it is masked.
 */
async function expectPressedWhileShown(page) {
  for (let clicks = 0; clicks <= 3; clicks += 1) {
    if (clicks > 0) await toggleButton(page).click();
    const { pressed, types } = await toggleState(page);
    const shown = types.every((type) => type === "text");
    expect(
      shown || types.every((type) => type === "password"),
      "Every controlled field must share one state",
    ).toBe(true);
    expect(
      (pressed === "true") === shown,
      `The button must be pressed exactly while the password is shown: after ${clicks} clicks the password is ${shown ? "shown" : "masked"} and aria-pressed is ${pressed === null ? "absent" : `"${pressed}"`}`,
    ).toBe(true);
  }
}

/** Each field of `variant` with a known purpose names it for autofill. */
async function expectInputPurposes(page, variant) {
  for (const field of fieldsOf(variant).filter(({ purpose }) => purpose))
    await expectInputPurpose(page, field, [field.purpose]);
}

/**
 * The English tagline and value propositions on the Spanish multiple sign-in
 * page sit in an element whose language is English.
 */
async function expectEnglishPartsMarked(page) {
  const parts = await page.locator("#form-example").evaluate(
    (root, texts) => {
      const normalize = (text) => text.replace(/\s+/g, " ").trim();
      return [...root.querySelectorAll("h2, p")]
        .filter((element) => texts.includes(normalize(element.textContent)))
        .map((element) => ({
          text: normalize(element.textContent),
          lang: element.closest("[lang]")?.getAttribute("lang") ?? "",
        }));
    },
    [valueProps.tagline, ...valueProps.items],
  );
  expect(parts, "English parts found").toHaveLength(
    1 + valueProps.items.length,
  );
  const unmarked = parts.filter(({ lang }) => !/^en\b/i.test(lang));
  expect(
    unmarked.map(({ text }) => text),
    `English text read in another language: ${unmarked.map(({ text, lang }) => `"${text}" as ${lang}`).join("; ")}`,
  ).toEqual([]);
}

/** No heading in the accessibility tree is without a name. */
async function expectHeadingsNamed(page, variant) {
  const tree = await snapshot(page);
  const unnamed = tree
    .split("\n")
    .filter((line) => /^\s*- heading \[level=\d\]/.test(line));
  expect(unnamed, `Headings without a name\n${tree}`).toEqual([]);
  expect(
    await page
      .getByRole("heading", { name: multiple[variant].title, exact: true })
      .count(),
  ).toBe(1);
}

/** The sign-in option links all have different names. */
async function expectDistinctOptionNames(page, variant) {
  const names = (
    await page.locator("#form-example main a").allInnerTexts()
  ).map(normalizeSpace);
  expect(names, "Links on the page").toHaveLength(
    multipleLinks(variant).length,
  );
  const repeated = names.filter((name, index) => names.indexOf(name) !== index);
  expect(
    repeated,
    `Sign-in options sharing a name: ${repeated.join(", ")}`,
  ).toEqual([]);
}

/**
 * The fields an error message can belong to: the hidden select behind a combo
 * box and the internal input behind a date picker are left out.
 */
const ownFieldSelector =
  ':is(input, select, textarea):not([type="hidden"], [aria-hidden="true"])';

/**
 * Each shown error message has an id that its own field, the first field
 * after it, lists in aria-describedby. Failures name each message by the
 * label or legend before it.
 */
async function expectErrorsTiedToFields(page, count) {
  const messages = await page
    .locator("#form-example")
    .evaluate((root, selector) => {
      const labels = [...root.querySelectorAll("label, legend")];
      const fields = [...root.querySelectorAll(selector)];
      const follows = (earlier, later) =>
        earlier.compareDocumentPosition(later) &
        Node.DOCUMENT_POSITION_FOLLOWING;
      return [...root.querySelectorAll(".usa-error-message")]
        .filter((message) => message.getClientRects().length > 0)
        .map((message) => ({
          where: labels
            .filter((label) => follows(label, message))
            .at(-1)
            ?.textContent.replace(/\s+/g, " ")
            .trim(),
          tied:
            message.id !== "" &&
            (
              fields
                .find((field) => follows(message, field))
                ?.getAttribute("aria-describedby") ?? ""
            )
              .split(/\s+/)
              .includes(message.id),
        }));
    }, ownFieldSelector);
  expect(messages, "Shown error messages").toHaveLength(count);
  const untied = messages.filter(({ tied }) => !tied);
  expect(
    untied.map(({ where }) => where),
    `Error messages not tied to their own field: ${untied.map(({ where }) => where).join(", ")}`,
  ).toEqual([]);
}

/** The images on the page have empty alt text and are absent from the tree. */
async function expectImagesDecorative(page) {
  const alts = await page
    .locator("#form-example img")
    .evaluateAll((images) => images.map((image) => image.getAttribute("alt")));
  expect(alts, "Image alt text").toEqual(["", "", ""]);
  const tree = await snapshot(page);
  expect(
    tree.split("\n").filter((line) => /^\s*- img\b/.test(line)),
    `Images in the accessibility tree\n${tree}`,
  ).toEqual([]);
}

/** Every control in the accessibility tree is exposed as disabled. */
async function expectControlsDisabled(page) {
  const controls = (await snapshot(page))
    .split("\n")
    .filter((line) =>
      /^\s*- (textbox|combobox|checkbox|radio|button|slider|spinbutton|link)\b/.test(
        line,
      ),
    )
    .map((line) => line.trim());
  expect(controls.length, "Controls in the example").toBeGreaterThan(15);
  expect(
    controls.filter((line) => !line.includes("[disabled]")),
    "Controls not exposed as disabled",
  ).toEqual([]);
}

describe("mailing address variant", () => {
  test("[FM-S01] The legend names a group holding every address field", async ({
    page,
    openForm,
  }) => {
    await openForm("mailing-address");
    await expectAllGroups(page, "mailing-address");
  });

  test("[FM-S02] Each field is named exactly by its visible label", async ({
    page,
    openForm,
  }) => {
    await openForm("mailing-address");
    await expectAllNamedByLabel(page, "mailing-address");
  });

  /**
   * State shows the asterisk but has no required attribute.
   * Scenario: read each field whose label shows the asterisk, which the
   * instruction above the fields says marks a required field.
   * Expected: City and State are both required.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/templates/usa-address-form.twig
   */
  test(
    "[FM-S04] Each field marked with the required asterisk is required",
    { tags: ["FM-STATE-REQUIRED-MISSING"] },
    async ({ page, openForm }) => {
      await openForm("mailing-address");
      await expectMarkedFieldsRequired(page);
    },
  );

  /**
   * The template sets no autocomplete.
   * Scenario: read the autocomplete attribute of the street, city, state
   * and ZIP code fields.
   * Expected: they name address-line1, address-line2, address-level2,
   * address-level1 and postal-code.
   * Source: https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill-field
   */
  test(
    "[FM-S07] Each address field names its purpose for autofill",
    { tags: ["FM-PURPOSE-MISSING"] },
    async ({ page, openForm }) => {
      await openForm("mailing-address");
      await expectInputPurposes(page, "mailing-address");
    },
  );
});

describe("name variant", () => {
  test("[FM-S01] Each legend names a group holding its name fields", async ({
    page,
    openForm,
  }) => {
    await openForm("name");
    await expectAllGroups(page, "name");
  });

  test("[FM-S02] Each field is named exactly by its visible label", async ({
    page,
    openForm,
  }) => {
    await openForm("name");
    await expectAllNamedByLabel(page, "name");
  });

  test("[FM-S03] Each field with an example hint is described by that hint", async ({
    page,
    openForm,
  }) => {
    await openForm("name");
    await expectHintsDescribe(page, "name");
  });

  /**
   * The template sets no autocomplete.
   * Scenario: read the autocomplete attribute of the given, middle, family
   * and full name fields.
   * Expected: they name given-name, additional-name, family-name and name.
   * Source: https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill-field
   */
  test(
    "[FM-S07] Each name field names its purpose for autofill",
    { tags: ["FM-PURPOSE-MISSING"] },
    async ({ page, openForm }) => {
      await openForm("name");
      await expectInputPurposes(page, "name");
    },
  );
});

describe("reset password variant", () => {
  /**
   * The "Reset password" legend sits outside any fieldset, so it names
   * nothing.
   * Scenario: look up the groups named "Reset password" and "Please enter
   * your new password".
   * Expected: each names one group holding both password fields.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/templates/usa-password-reset-form.twig
   */
  test(
    "[FM-S01] Each legend names a group holding the new password fields",
    { tags: ["FM-RESET-LEGEND-UNGROUPED"] },
    async ({ page, openForm }) => {
      await openForm("reset-password");
      await expectAllGroups(page, "reset-password");
    },
  );

  test("[FM-S02] Each field is named exactly by its visible label", async ({
    page,
    openForm,
  }) => {
    await openForm("reset-password");
    await expectAllNamedByLabel(page, "reset-password");
  });

  test("[FM-S05] The show password button controls both password fields", async ({
    page,
    openForm,
  }) => {
    await openForm("reset-password");
    await expectToggleControlsFields(page, "reset-password");
  });

  /**
   * The template sets no autocomplete.
   * Scenario: read the autocomplete attribute of the new and confirm
   * password fields.
   * Expected: both name new-password, so password managers offer a new
   * password.
   * Source: https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill-field
   */
  test(
    "[FM-S07] Each password field names its purpose for autofill",
    { tags: ["FM-PURPOSE-MISSING"] },
    async ({ page, openForm }) => {
      await openForm("reset-password");
      await expectInputPurposes(page, "reset-password");
    },
  );
});

describe("sign in variant", () => {
  test("[FM-S01] The legend names a group holding the email and password fields", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in");
    await expectAllGroups(page, "sign-in");
  });

  test("[FM-S02] Each field is named exactly by its visible label", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in");
    await expectAllNamedByLabel(page, "sign-in");
  });

  test("[FM-S05] The show password button controls the password field", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in");
    await expectToggleControlsFields(page, "sign-in");
  });

  /**
   * The first click shows the password and sets aria-pressed to "false",
   * and the second masks it and sets "true".
   * Scenario: click the show password button three times, reading its
   * aria-pressed and the password field's type before and after each click.
   * Expected: the button is pressed exactly while the password is shown.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/uswds-core/src/js/utils/toggle-form-input.js
   */
  test(
    "[FM-S06] The show password button is pressed exactly while the password is shown",
    { tags: ["FM-PASSWORD-PRESSED-INVERTED"] },
    async ({ page, openForm }) => {
      await openForm("sign-in");
      await expectPressedWhileShown(page);
    },
  );

  /**
   * The template sets no autocomplete.
   * Scenario: read the autocomplete attribute of the email and password
   * fields.
   * Expected: they name email and current-password, so password managers
   * can fill them.
   * Source: https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill-field
   */
  test(
    "[FM-S07] The email and password fields name their purpose for autofill",
    { tags: ["FM-PURPOSE-MISSING"] },
    async ({ page, openForm }) => {
      await openForm("sign-in");
      await expectInputPurposes(page, "sign-in");
    },
  );
});

describe("spanish sign in variant", () => {
  test("[FM-S01] The legend names a group holding the email and password fields", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in-spanish");
    await expectAllGroups(page, "sign-in-spanish");
  });

  test("[FM-S02] Each field is named exactly by its visible label", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in-spanish");
    await expectAllNamedByLabel(page, "sign-in-spanish");
  });

  test("[FM-S05] The show password button controls the password field", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in-spanish");
    await expectToggleControlsFields(page, "sign-in-spanish");
  });
});

describe("multiple sign in variant", () => {
  test("[FM-S09] Every heading has a name at 320px", async ({
    page,
    openForm,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openForm("sign-in-multiple");
    await expectHeadingsNamed(page, "sign-in-multiple");
  });

  test("[FM-S10] Each sign-in option has its own name", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in-multiple");
    await expectDistinctOptionNames(page, "sign-in-multiple");
  });

  test("[FM-S12] The value proposition images are decorative and hidden", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in-multiple");
    await expectImagesDecorative(page);
  });
});

describe("spanish multiple sign in variant", () => {
  /**
   * No element marks the English parts, so they take the page's Spanish.
   * Scenario: on the lang="es" page, find the elements holding the English
   * tagline and the three English value propositions and read the language
   * each inherits.
   * Expected: each is in English.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/templates/usa-sign-in/includes/_value-props.twig
   */
  test(
    "[FM-S08] The English tagline and value propositions are marked as English",
    { tags: ["FM-VALUE-PROPS-LANGUAGE"] },
    async ({ page, openForm }) => {
      await openForm("sign-in-multiple-spanish");
      await expectEnglishPartsMarked(page);
    },
  );

  /**
   * The narrow-screen tagline heading is shown with the empty tagline the
   * Spanish data leaves out.
   * Scenario: at 320px wide, read the accessibility tree of the Spanish
   * multiple sign-in page.
   * Expected: every heading has a name.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/templates/usa-sign-in/includes/_usa-sign-in-multiple-inner.twig
   */
  test(
    "[FM-S09] Every heading has a name at 320px",
    { tags: ["FM-SPANISH-TAGLINE-EMPTY"] },
    async ({ page, openForm }) => {
      await page.setViewportSize(narrowViewport);
      await openForm("sign-in-multiple-spanish");
      await expectHeadingsNamed(page, "sign-in-multiple-spanish");
    },
  );

  /**
   * The second and third options both read "Ingrese con <Legacy system 1>".
   * Scenario: read the names of the links on the Spanish multiple sign-in
   * page.
   * Expected: the three sign-in options have different names.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/templates/usa-sign-in/usa-sign-in--multiple/usa-sign-in--multiple~lang-es.json
   */
  test(
    "[FM-S10] Each sign-in option has its own name",
    { tags: ["FM-SPANISH-OPTION-DUPLICATE"] },
    async ({ page, openForm }) => {
      await openForm("sign-in-multiple-spanish");
      await expectDistinctOptionNames(page, "sign-in-multiple-spanish");
    },
  );

  test("[FM-S12] The value proposition images are decorative and hidden", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in-multiple-spanish");
    await expectImagesDecorative(page);
  });
});

describe("disabled variant", () => {
  test("[FM-S13] Every control in the collection is exposed as disabled", async ({
    page,
    openForm,
  }) => {
    await openForm("disabled");
    await expectControlsDisabled(page);
  });
});

describe("error variant", () => {
  /**
   * Only the memorable date message has an id and a field that lists it.
   * Scenario: find each shown error message in the error collection and
   * read whether its own field's aria-describedby lists its id.
   * Expected: all 14 messages are tied to their own fields.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-form/src/test/test-pattern/test-usa-form.twig
   */
  test(
    "[FM-S11] Each error message is tied to its field",
    { tags: ["FM-ERROR-RELATION-MISSING"] },
    async ({ page, openForm }) => {
      await openForm("error");
      await expectErrorsTiedToFields(page, 14);
    },
  );
});

describe("consumer validation example", () => {
  test("[FM-S11] Each error message is tied to its field", async ({
    page,
    openForm,
  }) => {
    await openForm("validation");
    await submitWithErrors(page);
    await expectErrorsTiedToFields(page, 3);
  });

  test("[FM-S02] Each field is named exactly by its visible label after errors are shown", async ({
    page,
    openForm,
  }) => {
    await openForm("validation");
    await submitAddress(page);
    for (const field of [city, state]) await expectNamedByLabel(page, field);
  });
});
