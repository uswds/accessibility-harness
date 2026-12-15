import { describe } from "vitest";
import { test, expect } from "#components/usa-footer/browser.mjs";
import { signupMessages } from "#components/usa-footer/fixture.mjs";
import { signupField } from "#components/usa-footer/footer.mjs";
import {
  expectSignupError,
  expectSignupErrorCleared,
  malformedEmail,
  showSignupError,
  statusMessage,
  submitSignup,
  validEmail,
} from "#components/usa-footer/signup.mjs";

describe("consumer sign-up example", () => {
  test("[FT-E01] Submitting an empty address names the error in text and returns focus to the field", async ({
    page,
    openFooter,
  }) => {
    await openFooter("signup");
    await submitSignup(page, "");
    await expectSignupError(page, signupMessages.empty);
  });

  test("[FT-E02] Submitting a malformed address suggests the expected format", async ({
    page,
    openFooter,
  }) => {
    await openFooter("signup");
    await submitSignup(page, malformedEmail);
    await expectSignupError(page, signupMessages.malformed);
    expect(
      await page.locator(signupField).inputValue(),
      "Sign-up field value after the error",
    ).toBe(malformedEmail);
  });

  test("[FT-E03] Correcting the address clears the obsolete error", async ({
    page,
    openFooter,
  }) => {
    await openFooter("signup");
    await showSignupError(page);
    await submitSignup(page, validEmail);
    await expectSignupErrorCleared(page);
    await expect
      .poll(() => page.locator(statusMessage).innerText(), {
        message: "Sign-up status text",
      })
      .toBe(signupMessages.thanks(validEmail));
  });
});
