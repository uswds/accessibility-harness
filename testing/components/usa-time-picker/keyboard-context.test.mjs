import { describe } from "vitest";
import { test, expect } from "#components/usa-time-picker/browser.mjs";
import { isFocused } from "#support/focus.mjs";
import {
  clear,
  expectCommitted,
} from "#components/usa-combo-box/assertions.mjs";
import {
  chooseTime,
  enterTimePicker,
} from "#components/usa-time-picker/assertions.mjs";
import {
  countFormSubmissions,
  expectNoContextChange,
  formSubmissions,
  observeWindowRequests,
} from "#support/context.mjs";

const bookingForm = { form: "#booking-form" };

/**
 * Runs `interact` on the booking form, then expects the URL, windows,
 * document focus and unsubmitted form to be unchanged.
 */
async function expectNoBookingContextChange(page, openTimePicker, interact) {
  await observeWindowRequests(page);
  await openTimePicker("booking");
  await countFormSubmissions(page, bookingForm);
  await expectNoContextChange(page, async () => {
    await enterTimePicker(page);
    await interact();
  });
  expect(await formSubmissions(page)).toBe(0);
  expect(await page.locator("#booking-review").isVisible()).toBe(false);
}

describe("consumer booking example", () => {
  test("[TP-K10] Focus preserves page context", async ({
    page,
    openTimePicker,
  }) => {
    await expectNoBookingContextChange(page, openTimePicker, async () => {});
  });

  test("[TP-K10] Typing a time preserves page context", async ({
    page,
    openTimePicker,
  }) => {
    await expectNoBookingContextChange(page, openTimePicker, () =>
      page.keyboard.type("2:30p"),
    );
  });

  test("[TP-K10] Choosing a time preserves page context", async ({
    page,
    openTimePicker,
  }) => {
    await expectNoBookingContextChange(page, openTimePicker, () =>
      chooseTime(page, "2:30p", "2:30pm"),
    );
  });

  test("[TP-K10] Clearing a time preserves page context", async ({
    page,
    openTimePicker,
  }) => {
    await expectNoBookingContextChange(page, openTimePicker, async () => {
      await chooseTime(page, "2:30p", "2:30pm");
      await page.keyboard.press("Tab");
      expect(await isFocused(clear(page))).toBe(true);
      await page.keyboard.press("Space");
      await expectCommitted(page, "", "");
    });
  });
});
