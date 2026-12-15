import { describe } from "vitest";
import { test, expect } from "#components/usa-combo-box/browser.mjs";
import { isFocused } from "#support/focus.mjs";
import {
  chooseByKeyboard,
  clear,
  enterCombo,
  expectCommitted,
} from "#components/usa-combo-box/assertions.mjs";
import {
  countFormSubmissions,
  expectNoContextChange,
  formSubmissions,
  observeWindowRequests,
} from "#support/context.mjs";

/**
 * Runs `interact` on the purchase form, then expects the URL, windows,
 * document focus and unsubmitted form to be unchanged.
 */
async function expectNoPurchaseContextChange(page, openComboBox, interact) {
  await observeWindowRequests(page);
  await openComboBox("transaction");
  await countFormSubmissions(page, { form: "#purchase-form" });
  await expectNoContextChange(page, async () => {
    await enterCombo(page);
    await interact();
  });
  expect(await formSubmissions(page)).toBe(0);
  expect(await page.locator("#purchase-review").isVisible()).toBe(false);
}

describe("consumer transaction example", () => {
  test("[CX-K07] Focus preserves page context", async ({
    page,
    openComboBox,
  }) => {
    await expectNoPurchaseContextChange(page, openComboBox, async () => {});
  });

  test("[CX-K07] Typing preserves page context", async ({
    page,
    openComboBox,
  }) => {
    await expectNoPurchaseContextChange(page, openComboBox, () =>
      page.keyboard.type("blackb"),
    );
  });

  test("[CX-K07] Choosing an option preserves page context", async ({
    page,
    openComboBox,
  }) => {
    await expectNoPurchaseContextChange(page, openComboBox, () =>
      chooseByKeyboard(page, "blackb"),
    );
  });

  test("[CX-K07] Clearing a value preserves page context", async ({
    page,
    openComboBox,
  }) => {
    await expectNoPurchaseContextChange(page, openComboBox, async () => {
      await chooseByKeyboard(page, "blackb");
      await page.keyboard.press("Tab");
      expect(await isFocused(clear(page))).toBe(true);
      await page.keyboard.press("Space");
      await expectCommitted(page, "", "");
    });
  });
});
