import { describe, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-validation/fixture.mjs";
import {
  code,
  comment,
  fieldLocator,
  submissions,
  submitButton,
} from "#components/usa-validation/validation.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/**
 * Scenario: fill the field with the value that meets every requirement, touch
 * down on the submit button, then release on it, or first move to the page's
 * left edge, off the form, and release there.
 * Expected: the press alone submits nothing; release on the button submits
 * the value once; release after moving off submits nothing.
 */
async function expectReleaseDecides(page, field, moveOff) {
  await fieldLocator(page, field).fill(field.met);
  await expectTouchReleaseDecides(submitButton(page), {
    ending: moveOff ? "away" : "release",
    offTarget: ".usa-form",
    within: "input",
    describe: "type",
    target: "submit",
    state: submissions,
    released: [[[field.id, field.met]]],
  });
}

describe("default variant", () => {
  test("[VL-T02] A touch press submits nothing until release on the button", async () => {
    await withDevicePage("default", (page) =>
      expectReleaseDecides(page, code, false),
    );
  });

  test("[VL-T02] Moving off the button before release cancels the submission", async () => {
    await withDevicePage("default", (page) =>
      expectReleaseDecides(page, code, true),
    );
  });
});

describe("textarea variant", () => {
  test("[VL-T02] A touch press submits nothing until release on the button", async () => {
    await withDevicePage("textarea", (page) =>
      expectReleaseDecides(page, comment, false),
    );
  });

  test("[VL-T02] Moving off the button before release cancels the submission", async () => {
    await withDevicePage("textarea", (page) =>
      expectReleaseDecides(page, comment, true),
    );
  });
});
