import { describe } from "vitest";
import { test, expect } from "#components/usa-form/browser.mjs";
import { isFocused } from "#support/focus.mjs";
import { narrowViewport } from "#support/layout.mjs";
import {
  clickCenter,
  expectLabelsInNames,
  pressAndRelease,
} from "#support/pointer.mjs";
import {
  expectTargetSizeMinimum,
  pointerControls,
} from "#support/target-size.mjs";
import {
  addressFields,
  fieldsOf,
  forms,
  multipleLinks,
  submitButton,
  toggleButton,
  toggleState,
} from "#components/usa-form/form.mjs";

const controls = (page) =>
  page.locator(`#form-example :is(${pointerControls})`);

/**
 * Every field, button and link of the example holds an uncovered 24 by 24 px
 * square. With `spacing`, a smaller target, such as the show password button
 * or a text link, passes when a 24px circle on it meets no other target;
 * stories whose targets are all full size pass `spacing: false`, so the
 * check asserts the size itself.
 */
async function expectTargetsMeetMinimumSize(
  page,
  count,
  { spacing = true } = {},
) {
  const measured = await expectTargetSizeMinimum(controls(page), { spacing });
  expect(measured, "Targets measured").toHaveLength(count);
}

/** A click on each visible label moves focus to its field. */
async function expectLabelClickFocusesField(page, variant) {
  for (const field of fieldsOf(variant)) {
    await clickCenter(page, page.locator(`label[for="${field.id}"]`));
    expect(
      await isFocused(page.locator(`#${field.id}`)),
      `The label click must focus ${field.id}`,
    ).toBe(true);
  }
}

/**
 * Speech input users say what they see: each field's accessible name
 * contains its visible label, and each button's its visible text.
 */
async function expectVisibleLabelsInNames(page, variant) {
  for (const { id, label, role } of fieldsOf(variant))
    expect(
      await page
        .getByRole(role, { name: label })
        .and(page.locator(`#${id}`))
        .count(),
      `Count of ${id} fields named with "${label}"`,
    ).toBe(1);
  await expectLabelsInNames(page, {
    fields: [],
    buttons: page.locator("#form-example button"),
  });
  const { submit } = forms[variant];
  if (submit)
    expect(
      await page.getByRole("button", { name: submit }).count(),
      `Buttons named with "${submit}"`,
    ).toBe(1);
}

/**
 * Pressing the mouse on the show password button and releasing it away from
 * the button leaves every password masked, during the press and after.
 */
async function expectPressOffToggleKeepsMasked(page, variant) {
  const masked = forms[variant].toggle.controls.map(() => "password");
  await pressAndRelease(page, toggleButton(page), true, async () =>
    expect((await toggleState(page)).types, "Fields during the press").toEqual(
      masked,
    ),
  );
  expect((await toggleState(page)).types, "Fields after the release").toEqual(
    masked,
  );
}

/**
 * Pressing the mouse on Continue and releasing it away from the button
 * neither submits the address nor shows errors.
 */
async function expectPressOffSubmitDoesNothing(page) {
  const shownErrors = () =>
    page.locator("#form-example .usa-error-message:visible").count();
  await pressAndRelease(page, submitButton(page), true, async () =>
    expect(await shownErrors(), "Errors during the press").toBe(0),
  );
  expect(await shownErrors(), "Errors after the release").toBe(0);
  expect(
    await page.evaluate(() => window.submissions.length),
    "Submissions after the release",
  ).toBe(0);
}

/**
 * A click on the show password button shows every controlled password and
 * names the hide action, and a second click masks them again.
 */
async function expectClicksShowAndHide(page, variant) {
  const { toggle } = forms[variant];
  for (const shown of [true, false]) {
    await toggleButton(page).click();
    const { text, types } = await toggleState(page);
    expect(
      { text, types },
      `Button and fields after a click that ${shown ? "shows" : "hides"} the password`,
    ).toEqual({
      text: shown ? toggle.hide : toggle.show,
      types: toggle.controls.map(() => (shown ? "text" : "password")),
    });
  }
}

describe("mailing address variant", () => {
  test("[FM-P01] Each field is at least 24px and uncovered", async ({
    page,
    openForm,
  }) => {
    await openForm("mailing-address");
    await expectTargetsMeetMinimumSize(page, addressFields.length, {
      spacing: false,
    });
  });

  test("[FM-P02] Clicking a label moves focus to its field", async ({
    page,
    openForm,
  }) => {
    await openForm("mailing-address");
    await expectLabelClickFocusesField(page, "mailing-address");
  });

  test("[FM-P03] Each field's accessible name contains its visible label", async ({
    page,
    openForm,
  }) => {
    await openForm("mailing-address");
    await expectVisibleLabelsInNames(page, "mailing-address");
  });
});

describe("name variant", () => {
  test("[FM-P01] Each field is at least 24px and uncovered", async ({
    page,
    openForm,
  }) => {
    await openForm("name");
    await expectTargetsMeetMinimumSize(page, fieldsOf("name").length, {
      spacing: false,
    });
  });

  test("[FM-P02] Clicking a label moves focus to its field", async ({
    page,
    openForm,
  }) => {
    await openForm("name");
    await expectLabelClickFocusesField(page, "name");
  });

  test("[FM-P03] Each field's accessible name contains its visible label", async ({
    page,
    openForm,
  }) => {
    await openForm("name");
    await expectVisibleLabelsInNames(page, "name");
  });
});

describe("reset password variant", () => {
  test("[FM-P01] Each field and button is at least 24px or spaced apart", async ({
    page,
    openForm,
  }) => {
    await openForm("reset-password");
    await expectTargetsMeetMinimumSize(page, 4);
  });

  test("[FM-P02] Clicking a label moves focus to its field", async ({
    page,
    openForm,
  }) => {
    await openForm("reset-password");
    await expectLabelClickFocusesField(page, "reset-password");
  });

  test("[FM-P03] Each field and button's accessible name contains its visible text", async ({
    page,
    openForm,
  }) => {
    await openForm("reset-password");
    await expectVisibleLabelsInNames(page, "reset-password");
  });

  test("[FM-P04] Pressing the show password button and releasing elsewhere keeps both passwords masked", async ({
    page,
    openForm,
  }) => {
    await openForm("reset-password");
    await expectPressOffToggleKeepsMasked(page, "reset-password");
  });

  test("[FM-P05] Clicking the show password button shows both passwords and a second click hides them", async ({
    page,
    openForm,
  }) => {
    await openForm("reset-password");
    await expectClicksShowAndHide(page, "reset-password");
  });
});

describe("sign in variant", () => {
  test("[FM-P01] Each field, button and link is at least 24px or spaced apart", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in");
    await expectTargetsMeetMinimumSize(page, 5);
  });

  test("[FM-P01] Each field, button and link is at least 24px or spaced apart at 320px", async ({
    page,
    openForm,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openForm("sign-in");
    await expectTargetsMeetMinimumSize(page, 5);
  });

  test("[FM-P02] Clicking a label moves focus to its field", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in");
    await expectLabelClickFocusesField(page, "sign-in");
  });

  test("[FM-P03] Each field and button's accessible name contains its visible text", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in");
    await expectVisibleLabelsInNames(page, "sign-in");
  });

  test("[FM-P04] Pressing the show password button and releasing elsewhere keeps the password masked", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in");
    await expectPressOffToggleKeepsMasked(page, "sign-in");
  });

  test("[FM-P05] Clicking the show password button shows the password and a second click hides it", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in");
    await expectClicksShowAndHide(page, "sign-in");
  });
});

describe("spanish sign in variant", () => {
  test("[FM-P01] Each field, button and link is at least 24px or spaced apart", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in-spanish");
    await expectTargetsMeetMinimumSize(page, 5);
  });

  test("[FM-P03] Each field and button's accessible name contains its visible text", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in-spanish");
    await expectVisibleLabelsInNames(page, "sign-in-spanish");
  });

  test("[FM-P05] Clicking the show password button shows the password and a second click hides it", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in-spanish");
    await expectClicksShowAndHide(page, "sign-in-spanish");
  });
});

describe("multiple sign in variant", () => {
  test("[FM-P01] Each sign-in option and call to action is at least 24px and uncovered", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in-multiple");
    await expectTargetsMeetMinimumSize(
      page,
      multipleLinks("sign-in-multiple").length,
      { spacing: false },
    );
  });

  test("[FM-P01] Each sign-in option and call to action is at least 24px and uncovered at 320px", async ({
    page,
    openForm,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openForm("sign-in-multiple");
    await expectTargetsMeetMinimumSize(
      page,
      multipleLinks("sign-in-multiple").length,
      { spacing: false },
    );
  });
});

describe("spanish multiple sign in variant", () => {
  test("[FM-P01] Each sign-in option and call to action is at least 24px and uncovered", async ({
    page,
    openForm,
  }) => {
    await openForm("sign-in-multiple-spanish");
    await expectTargetsMeetMinimumSize(
      page,
      multipleLinks("sign-in-multiple-spanish").length,
      { spacing: false },
    );
  });

  test("[FM-P01] Each sign-in option and call to action is at least 24px and uncovered at 320px", async ({
    page,
    openForm,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openForm("sign-in-multiple-spanish");
    await expectTargetsMeetMinimumSize(
      page,
      multipleLinks("sign-in-multiple-spanish").length,
      { spacing: false },
    );
  });
});

describe("consumer validation example", () => {
  test("[FM-P04] Pressing Continue and releasing elsewhere neither submits nor shows errors", async ({
    page,
    openForm,
  }) => {
    await openForm("validation");
    await expectPressOffSubmitDoesNothing(page);
  });
});
