import { describe } from "vitest";
import { test, expect } from "#components/usa-date-picker/browser.mjs";
import { expectFocusMatches, tabTo } from "#support/focus.mjs";
import {
  expectNoContextChange,
  observeWindowRequests,
} from "#support/context.mjs";
import {
  focusedChoice,
  focusedDate,
  input,
  openByKeyboard,
  openCalendar,
  selectionButton,
} from "#components/usa-date-picker/calendar.mjs";

const submissionCount = (page) =>
  page.evaluate(() => window.submissions.length);

/**
 * Runs `interact` on the default date picker in the consumer form example,
 * then expects the URL, windows and document focus unchanged, the form
 * unsubmitted and the field holding `value`.
 */
async function expectNoFormContextChange(
  page,
  openDatePicker,
  interact,
  value,
) {
  await observeWindowRequests(page);
  await openDatePicker("default", { form: 1 });
  await expectNoContextChange(page, interact);
  expect(await submissionCount(page), "Form submissions").toBe(0);
  expect(await page.locator(input).inputValue(), "Field value").toBe(value);
}

describe("default variant in the consumer form example", () => {
  test("[DP-K07] Focusing the field keeps the calendar closed and preserves page context", async ({
    page,
    openDatePicker,
  }) => {
    await expectNoFormContextChange(
      page,
      openDatePicker,
      async () => {
        await tabTo(page, input);
        expect(
          await page.locator(openCalendar).count(),
          "Open calendar count",
        ).toBe(0);
      },
      "",
    );
  });

  test("[DP-K07] Typing a date preserves page context", async ({
    page,
    openDatePicker,
  }) => {
    await expectNoFormContextChange(
      page,
      openDatePicker,
      async () => {
        await tabTo(page, input);
        await page.keyboard.type("06/16/2026");
        await page.keyboard.press("Tab");
      },
      "06/16/2026",
    );
  });

  test("[DP-K07] Moving through months and views preserves page context", async ({
    page,
    openDatePicker,
  }) => {
    await expectNoFormContextChange(
      page,
      openDatePicker,
      async () => {
        await openByKeyboard(page, "month");
        await page.keyboard.press("ArrowRight");
        await page.keyboard.press("Enter");
        await expectFocusMatches(page, focusedDate);
        await page.keyboard.press("PageDown");
        await tabTo(page, selectionButton("year"), { key: "Shift+Tab" });
        await page.keyboard.press("Enter");
        await expectFocusMatches(page, focusedChoice("year"));
        await page.keyboard.press("Escape");
        await expectFocusMatches(page, input);
      },
      "",
    );
  });

  test("[DP-K07] Choosing a date preserves page context", async ({
    page,
    openDatePicker,
  }) => {
    await expectNoFormContextChange(
      page,
      openDatePicker,
      async () => {
        await openByKeyboard(page);
        await page.keyboard.press("ArrowRight");
        await page.keyboard.press("Enter");
        await expectFocusMatches(page, input);
      },
      "06/16/2026",
    );
  });
});
