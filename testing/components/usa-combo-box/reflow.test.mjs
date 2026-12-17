import { describe } from "vitest";
import { test, expect } from "#components/usa-combo-box/browser.mjs";
import { isFocused } from "#support/focus.mjs";
import {
  expectFocusNotObscured,
  narrowViewport,
  textSpacingCss,
} from "#support/layout.mjs";
import {
  enterOptions,
  expectComboContentFits,
  expectCommitted,
  expectPopup,
  focusClear,
  focusInput,
  input,
  option,
  scrollOptions,
} from "#components/usa-combo-box/assertions.mjs";

/**
 * Opens the list, scrolls it and commits the focused option, checking that
 * content fits and the scrolled option stays visible.
 */
async function expectScrolledChoiceFits(page) {
  await focusInput(page);
  await enterOptions(page);
  await expectComboContentFits(page);
  const focused = await scrollOptions(page);
  await expectComboContentFits(page);
  await expectFocusNotObscured(page, focused);
  await page.keyboard.press("Enter");
  expect(await input(page).inputValue()).not.toBe("");
}

describe("default variant with long content at 320px", () => {
  test("[CX-R01] The label and options fit and keyboard choice of a scrolled option works", async ({
    page,
    openComboBox,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openComboBox("default", { long: 1 });
    await expectComboContentFits(page);
    await expectScrolledChoiceFits(page);
  });
});

describe("consumer hint example with long content at 320px", () => {
  test("[CX-R02] Text spacing keeps the label, hint and options readable while choosing and clearing", async ({
    page,
    openComboBox,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openComboBox("hint", { long: 1 });
    await page.addStyleTag({ content: textSpacingCss() });
    await expectComboContentFits(page);
    await expectScrolledChoiceFits(page);
    await expectComboContentFits(page);
    await focusClear(page);
    await page.keyboard.press("Enter");
    expect(await input(page).inputValue()).toBe("");
    await expectComboContentFits(page);
  });
});

describe("consumer validation example with long content at 320px", () => {
  test("[CX-R02-error] Text spacing keeps the error readable through its correction", async ({
    page,
    openComboBox,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openComboBox("validation", { long: 1 });
    await page.addStyleTag({ content: textSpacingCss() });
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    const error = page.locator("#combo-error");
    expect(await error.isVisible()).toBe(true);
    expect(await error.innerText()).toBe(
      "Select a fruit from the list before continuing.",
    );
    expect(await input(page).getAttribute("aria-invalid")).toBe("true");
    expect(await isFocused(input(page))).toBe(true);
    await expectComboContentFits(page);
    await page.keyboard.type("yuzu");
    await expectPopup(page, true);
    await expectComboContentFits(page);
    await page.keyboard.press("ArrowDown");
    expect(await isFocused(option(page, "Yuzu"))).toBe(true);
    await page.keyboard.press("Enter");
    await expectCommitted(page, "yuzu", "Yuzu");
    expect(await error.isVisible()).toBe(false);
    expect(await input(page).getAttribute("aria-invalid")).toBeNull();
    await expectComboContentFits(page);
  });
});
