import { describe } from "vitest";
import { test, expect } from "#components/usa-footer/browser.mjs";
import { isFocused, tabTo } from "#support/focus.mjs";
import { signupMessages } from "#components/usa-footer/fixture.mjs";
import { signupField } from "#components/usa-footer/footer.mjs";
import {
  expectStatusRegion,
  showSignupStatus,
  statusMessage,
  submitSignup,
  validEmail,
} from "#components/usa-footer/signup.mjs";

const statusText = (page) => page.locator(statusMessage).innerText();

describe("consumer sign-up example", () => {
  test("[FT-L01] Signing up puts the reply in the polite status without moving focus", async ({
    page,
    openFooter,
  }) => {
    await openFooter("signup");
    await expectStatusRegion(page);
    expect(await statusText(page), "Status text before sign-up").toBe("");
    await tabTo(page, signupField, { from: "#after-footer", key: "Shift+Tab" });
    await page.keyboard.type(validEmail);
    await page.keyboard.press("Enter");
    await expect
      .poll(() => statusText(page), { message: "Sign-up status text" })
      .toBe(signupMessages.thanks(validEmail));
    expect(
      await isFocused(page.locator(signupField)),
      "The sign-up field must keep focus",
    ).toBe(true);
    await expectStatusRegion(page);
  });

  test("[FT-L02] A later error clears the earlier reply from the status", async ({
    page,
    openFooter,
  }) => {
    await openFooter("signup");
    await showSignupStatus(page);
    await submitSignup(page, "");
    expect(await statusText(page), "Status text after the error").toBe("");
  });
});
