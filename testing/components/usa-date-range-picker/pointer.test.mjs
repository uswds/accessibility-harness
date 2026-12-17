import { describe } from "vitest";
import { test, expect } from "#components/usa-date-range-picker/browser.mjs";
import { desktopContext } from "#support/isolation.mjs";
import { narrowViewport } from "#support/layout.mjs";
import {
  expectTargetSizeMinimum,
  pointerControls,
} from "#support/target-size.mjs";
import { expectLabelsInNames, pressAndRelease } from "#support/pointer.mjs";
import { normalizeSpace } from "#support/text.mjs";
import {
  openCalendar,
  selectionButton,
} from "#components/usa-date-picker/calendar.mjs";
import {
  dateButton,
  end,
  start,
} from "#components/usa-date-range-picker/range.mjs";

const viewports = [desktopContext.viewport, narrowViewport];
const fieldsAndToggles = [start, end]
  .flatMap((picker) => [picker.input, picker.toggle])
  .join(", ");

/**
 * Each target holds an uncovered 24px square or meets the spacing exception
 * against every other control in the date range picker.
 */
async function expectTargets(page, selector, minimumCount) {
  await expectTargetSizeMinimum(page.locator(selector), {
    others: page.locator(".usa-date-range-picker").locator(pointerControls),
    minimumCount,
  });
}

/** Opens `variant` in `viewport` and opens the calendar of `picker` with a click. */
async function openCalendarAt(
  page,
  openDateRangePicker,
  variant,
  viewport,
  picker,
) {
  await page.setViewportSize(viewport);
  await openDateRangePicker(variant);
  await expectTargets(page, fieldsAndToggles, 4);
  await page.locator(picker.toggle).click();
  expect(
    await page.locator(picker.openCalendar).count(),
    `Open ${picker.side} calendar count`,
  ).toBe(1);
}

/**
 * The fields whose visible labels must name them, and the open calendar's
 * buttons whose names must contain their visible text.
 */
const labelledControls = (page) => ({
  fields: ["Event start date", "Event end date"],
  buttons: page.locator(`${openCalendar} button`),
});

const calendarCount = (page) => page.locator(openCalendar).count();

/**
 * Pressing the toggle of `picker` and dragging off before release leaves
 * every calendar closed, and a press released on the toggle opens its own.
 */
async function expectToggleActsOnRelease(page, picker) {
  const pending = async () =>
    expect(await calendarCount(page), "Open calendar count on press").toBe(0);
  await pressAndRelease(page, page.locator(picker.toggle), true, pending);
  expect(await calendarCount(page), "Open calendar count after drag").toBe(0);
  await pressAndRelease(page, page.locator(picker.toggle), false, pending);
  expect(
    await page.locator(picker.openCalendar).count(),
    `Open ${picker.side} calendar count on release`,
  ).toBe(1);
}

describe("default variant", () => {
  test("[DR-P01] Fields, toggles and start calendar buttons are at least 24px or spaced apart at 1280px and 320px", async ({
    page,
    openDateRangePicker,
  }) => {
    for (const viewport of viewports) {
      await openCalendarAt(
        page,
        openDateRangePicker,
        "default",
        viewport,
        start,
      );
      await expectTargets(page, `${openCalendar} button`, 41);
    }
  });

  test("[DR-P01] Month and year buttons of both calendars are at least 24px or spaced apart at 1280px and 320px", async ({
    page,
    openDateRangePicker,
  }) => {
    for (const viewport of viewports) {
      for (const picker of [start, end]) {
        await openCalendarAt(
          page,
          openDateRangePicker,
          "default",
          viewport,
          picker,
        );
        await page
          .locator(`${picker.openCalendar} ${selectionButton("month")}`)
          .click();
        await expectTargets(
          page,
          `${picker.openCalendar} .usa-date-picker__calendar__month`,
          12,
        );
        await page
          .locator(
            `${picker.openCalendar} .usa-date-picker__calendar__month--selected`,
          )
          .click();
        await page
          .locator(`${picker.openCalendar} ${selectionButton("year")}`)
          .click();
        await expectTargets(page, `${picker.openCalendar} button`, 14);
      }
    }
  });

  test("[DR-P02] Each toggle opens its own calendar only when the mouse is released on it", async ({
    page,
    openDateRangePicker,
  }) => {
    for (const picker of [start, end]) {
      await openDateRangePicker("default");
      await expectToggleActsOnRelease(page, picker);
    }
  });

  test("[DR-P02] The next month button changes the month only when the mouse is released on it", async ({
    page,
    openDateRangePicker,
  }) => {
    const monthLabel = `${start.openCalendar} ${selectionButton("month")}`;
    const nextMonth = page.locator(
      `${start.openCalendar} .usa-date-picker__calendar__next-month`,
    );
    const shownMonth = async () =>
      normalizeSpace(await page.locator(monthLabel).innerText());
    const pending = async () =>
      expect(await shownMonth(), "Shown month on press").toBe("June");
    await openDateRangePicker("default");
    await page.locator(start.toggle).click();
    await pressAndRelease(page, nextMonth, true, pending);
    expect(await calendarCount(page), "Open calendar count").toBe(1);
    expect(await shownMonth(), "Shown month after drag").toBe("June");
    await pressAndRelease(page, nextMonth, false, pending);
    expect(await shownMonth(), "Shown month on release").toBe("July");
  });

  test("[DR-P03] Visible labels are part of both field names and the calendar button names", async ({
    page,
    openDateRangePicker,
  }) => {
    await openDateRangePicker("default");
    await page.locator(start.toggle).click();
    await expectLabelsInNames(page, labelledControls(page));
  });
});

describe("default-date variant", () => {
  test("[DR-P01] End calendar dates and navigation are at least 24px or spaced apart at 1280px and 320px", async ({
    page,
    openDateRangePicker,
  }) => {
    for (const viewport of viewports) {
      await openCalendarAt(
        page,
        openDateRangePicker,
        "default-date",
        viewport,
        end,
      );
      await expectTargets(page, `${openCalendar} button`, 31);
    }
  });

  test("[DR-P02] An end date is chosen only when the mouse is released on it", async ({
    page,
    openDateRangePicker,
  }) => {
    const pending = async () => {
      expect(
        await page.locator(end.input).inputValue(),
        "End field value",
      ).toBe("03/15/1995");
      expect(await calendarCount(page), "Open calendar count").toBe(1);
    };
    await openDateRangePicker("default-date");
    await page.locator(end.toggle).click();
    const target = page.locator(dateButton(end, "1995-03-20"));
    await pressAndRelease(page, target, true, pending);
    await pending();
    await pressAndRelease(page, target, false, pending);
    expect(await page.locator(end.input).inputValue(), "End field value").toBe(
      "03/20/1995",
    );
    expect(
      await page.locator(end.internal).inputValue(),
      "Submitted end value",
    ).toBe("1995-03-20");
  });

  test("[DR-P03] Visible labels are part of the end calendar button names", async ({
    page,
    openDateRangePicker,
  }) => {
    await openDateRangePicker("default-date");
    await page.locator(end.toggle).click();
    await expectLabelsInNames(page, labelledControls(page));
  });
});
