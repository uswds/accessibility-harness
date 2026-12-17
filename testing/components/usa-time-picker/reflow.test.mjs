import { describe } from "vitest";
import { test, expect } from "#components/usa-time-picker/browser.mjs";
import { isFocused } from "#support/focus.mjs";
import {
  expectFocusNotObscured,
  narrowViewport,
  textSpacingCss,
} from "#support/layout.mjs";
import {
  enterOptions,
  expectCommitted,
  focusClear,
  input,
  scrollOptions,
} from "#components/usa-combo-box/assertions.mjs";
import {
  chooseTime,
  expectTimePickerContentFits,
  focusTimePicker,
} from "#components/usa-time-picker/assertions.mjs";

/**
 * Opens the list, scrolls it and commits the focused time, checking that
 * content fits and the scrolled time stays visible.
 */
async function expectScrolledChoiceFits(page) {
  await focusTimePicker(page);
  await enterOptions(page);
  await expectTimePickerContentFits(page);
  const focused = await scrollOptions(page);
  await expectTimePickerContentFits(page);
  await expectFocusNotObscured(page, focused);
  await page.keyboard.press("Enter");
  expect(await input(page).inputValue()).not.toBe("");
}

async function openLongAt320(page, openTimePicker, variant) {
  await page.setViewportSize(narrowViewport);
  await openTimePicker(variant, { long: 1 });
}

describe("default variant with long content at 320px", () => {
  test("[TP-R01] The label, hint and times fit and keyboard choice of a scrolled time works", async ({
    page,
    openTimePicker,
  }) => {
    await openLongAt320(page, openTimePicker, "default");
    await expectTimePickerContentFits(page);
    await expectScrolledChoiceFits(page);
  });

  test("[TP-R02] Text spacing keeps the label, hint and times readable while choosing and clearing", async ({
    page,
    openTimePicker,
  }) => {
    await openLongAt320(page, openTimePicker, "default");
    await page.addStyleTag({ content: textSpacingCss() });
    await expectTimePickerContentFits(page);
    await expectScrolledChoiceFits(page);
    await expectTimePickerContentFits(page);
    await focusClear(page);
    await page.keyboard.press("Enter");
    expect(await input(page).inputValue()).toBe("");
    await expectTimePickerContentFits(page);
  });
});

describe("consumer validation example with long content at 320px", () => {
  test("[TP-R02-error] Text spacing keeps the error readable through its correction", async ({
    page,
    openTimePicker,
  }) => {
    await openLongAt320(page, openTimePicker, "validation");
    await page.addStyleTag({ content: textSpacingCss() });
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    const error = page.locator("#appointment-time-error");
    expect(await error.isVisible()).toBe(true);
    expect(await error.innerText()).toBe(
      "Select an appointment time from the list before continuing.",
    );
    expect(await input(page).getAttribute("aria-invalid")).toBe("true");
    expect(await isFocused(input(page))).toBe(true);
    await expectTimePickerContentFits(page);
    // Hovering an option highlights it, so the pointer leaves the Continue
    // button before the list opens over it.
    await page.mouse.move(0, 0);
    await chooseTime(page, "11:30p", "11:30pm");
    await expectCommitted(page, "23:30", "11:30pm");
    expect(await error.isVisible()).toBe(false);
    expect(await input(page).getAttribute("aria-invalid")).toBeNull();
    await expectTimePickerContentFits(page);
  });
});
