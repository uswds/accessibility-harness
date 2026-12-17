import { describe } from "vitest";
import { test, expect } from "#components/usa-form/browser.mjs";
import { activeMatches, tabTo } from "#support/focus.mjs";
import {
  addressFields,
  before,
  fillFields,
} from "#components/usa-form/form.mjs";

const continueButton = '#address-form [type="submit"]';

/**
 * The receipt is a rendered, unhidden status region that starts empty. A
 * complete address, submitted with Enter on Continue, puts the saved
 * address in it while focus stays on Continue.
 */
async function expectSavedStatus(page) {
  const status = page.getByRole("status");
  expect(await status.count(), "Status regions").toBe(1);
  expect(await status.innerText()).toBe("");
  expect(
    await status.evaluate((element) => {
      const style = getComputedStyle(element);
      return style.display !== "none" && style.visibility === "visible";
    }),
    "The status region must be rendered",
  ).toBe(true);
  expect(await status.getAttribute("aria-hidden")).not.toBe("true");
  expect(["polite", "assertive"]).toContain(
    (await status.getAttribute("aria-live")) || "polite",
  );
  await fillFields(page, addressFields);
  await tabTo(page, continueButton, { from: `#${before}` });
  await page.keyboard.press("Enter");
  await expect
    .poll(() => status.innerText())
    .toBe("Address saved: 1600 Pennsylvania Ave NW, Washington, DC.");
  expect(
    await activeMatches(page, continueButton),
    "Focus stays on Continue",
  ).toBe(true);
}

describe("consumer validation example", () => {
  test("[FM-L01] Saving the address updates the status message without moving focus", async ({
    page,
    openForm,
  }) => {
    await openForm("validation");
    await expectSavedStatus(page);
  });
});
