import { describe, expect, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-form/fixture.mjs";
import {
  addressFields,
  fillFields,
  forms,
  submitButton,
  toggleButton,
  toggleState,
} from "#components/usa-form/form.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/**
 * The options of a trusted touch on `button`, released on it or, with
 * `moveOff`, first moved to the page's left edge, off every button. Every
 * touch phase must reach the button.
 */
const touchOn = async (button, moveOff) => ({
  ending: moveOff ? "away" : "release",
  offTarget: "button",
  within: "button",
  describe: (element) => element.textContent.trim(),
  target: (await button.textContent()).trim(),
});

/**
 * Scenario: touch down on the show password button, then release on it, or
 * first move off it and release at the page's left edge.
 * Expected: every controlled password stays masked while the finger is
 * down; release on the button shows them and names the hide action; release
 * after moving off leaves them masked.
 */
async function expectToggleReleaseDecides(page, variant, moveOff) {
  const { toggle } = forms[variant];
  const { before } = await expectTouchReleaseDecides(toggleButton(page), {
    ...(await touchOn(toggleButton(page), moveOff)),
    state: async () => {
      const { text, types } = await toggleState(page);
      return { text, types };
    },
    released: { text: toggle.hide, types: toggle.controls.map(() => "text") },
  });
  expect(before, "Button and fields before the touch").toEqual({
    text: toggle.show,
    types: toggle.controls.map(() => "password"),
  });
}

/**
 * Scenario: enter a complete address, touch down on Continue, then release
 * on it, or first move off it and release at the page's left edge.
 * Expected: nothing is submitted and no error shows while the finger is
 * down; release on Continue saves the address once; release after moving
 * off saves nothing and shows no error.
 */
async function expectContinueReleaseDecides(page, moveOff) {
  await fillFields(page, addressFields);
  const { before } = await expectTouchReleaseDecides(submitButton(page), {
    ...(await touchOn(submitButton(page), moveOff)),
    state: async () => ({
      submissions: await page.evaluate(() => window.submissions.length),
      shownErrors: await page
        .locator("#form-example .usa-error-message:visible")
        .count(),
    }),
    released: { submissions: 1, shownErrors: 0 },
  });
  expect(before, "Submissions and errors before the touch").toEqual({
    submissions: 0,
    shownErrors: 0,
  });
}

describe("reset password variant", () => {
  test("[FM-T01] A touch press keeps both passwords masked until release on the show password button", async () => {
    await withDevicePage("reset-password", (page) =>
      expectToggleReleaseDecides(page, "reset-password", false),
    );
  });

  test("[FM-T01] Moving off the show password button before release keeps both passwords masked", async () => {
    await withDevicePage("reset-password", (page) =>
      expectToggleReleaseDecides(page, "reset-password", true),
    );
  });
});

describe("sign in variant", () => {
  test("[FM-T01] A touch press keeps the password masked until release on the show password button", async () => {
    await withDevicePage("sign-in", (page) =>
      expectToggleReleaseDecides(page, "sign-in", false),
    );
  });

  test("[FM-T01] Moving off the show password button before release keeps the password masked", async () => {
    await withDevicePage("sign-in", (page) =>
      expectToggleReleaseDecides(page, "sign-in", true),
    );
  });
});

describe("consumer validation example", () => {
  test("[FM-T01] A touch press on Continue saves nothing until release on the button", async () => {
    await withDevicePage("validation", (page) =>
      expectContinueReleaseDecides(page, false),
    );
  });

  test("[FM-T01] Moving off Continue before release saves nothing and shows no error", async () => {
    await withDevicePage("validation", (page) =>
      expectContinueReleaseDecides(page, true),
    );
  });
});
