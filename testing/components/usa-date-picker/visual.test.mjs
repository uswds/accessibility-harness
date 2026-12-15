import { describe } from "vitest";
import { test, expect } from "#components/usa-date-picker/browser.mjs";
import {
  composite,
  contrast,
  expectBorderContrast,
  expectChoiceOutlined,
  expectChoiceStandsOut,
  expectCssIconPainted,
  expectEachTextContrast,
  expectFocusRingContrastAfter,
  expectFocusRingPainted,
  expectTextContrast,
  lightnessDifferenceMinimum,
  rgb,
  solidColors,
} from "#support/color.mjs";
import { expectFocusMatches, isFocused, tabTo } from "#support/focus.mjs";
import { desktopContext } from "#support/isolation.mjs";
import { expectForcedColorsApplied } from "#support/forced-colors.mjs";
import { expectInViewAndUncovered } from "#support/layout.mjs";
import {
  focusedChoice,
  focusedDate,
  input,
  openByKeyboard,
  openCalendar,
  selectionButton,
  toggle,
} from "#components/usa-date-picker/calendar.mjs";

const navigation = [
  ".usa-date-picker__calendar__previous-year",
  ".usa-date-picker__calendar__previous-month",
  ".usa-date-picker__calendar__next-month",
  ".usa-date-picker__calendar__next-year",
].map((selector) => `${openCalendar} ${selector}`);
const yearNavigation = [
  ".usa-date-picker__calendar__previous-year-chunk",
  ".usa-date-picker__calendar__next-year-chunk",
].map((selector) => `${openCalendar} ${selector}`);
const dateButton = (day) =>
  `${openCalendar} .usa-date-picker__calendar__date--current-month[data-day="${day}"]`;
const choice = (view, modifier = "") =>
  `${openCalendar} .usa-date-picker__calendar__${view}${modifier}`;

async function forceColors(page) {
  await page.emulateMedia({ forcedColors: "active" });
  await expectForcedColorsApplied(page);
}

/** Shift+Tab reaches each of `selectors` in turn and each shows a ring. */
async function expectRingsByShiftTab(page, selectors) {
  for (const selector of selectors) {
    await tabTo(page, selector, { key: "Shift+Tab" });
    await expectFocusRingPainted(page, page.locator(selector));
  }
}

/**
 * Tab reaches the field and toggle, Enter opens the calendar on the focused
 * date and Shift+Tab reaches the navigation and selection buttons, and each
 * control shows a focus ring.
 */
async function expectDateViewRings(page) {
  await tabTo(page, input);
  await expectFocusRingPainted(page, page.locator(input));
  await page.keyboard.press("Tab");
  await expectFocusRingPainted(page, page.locator(toggle));
  await page.keyboard.press("Enter");
  await expectFocusMatches(page, focusedDate);
  await expectFocusRingPainted(page, page.locator(focusedDate));
  await expectRingsByShiftTab(page, [
    navigation[3],
    navigation[2],
    selectionButton("year"),
    selectionButton("month"),
    navigation[1],
    navigation[0],
  ]);
}

/**
 * The month view's focused month, then the year view's focused year and both
 * year navigation buttons, show a focus ring.
 */
async function expectChoiceRings(page) {
  await openByKeyboard(page, "month");
  await expectFocusRingPainted(page, page.locator(focusedChoice("month")));
  await page.keyboard.press("ArrowRight");
  await expectFocusRingPainted(page, page.locator(focusedChoice("month")));
  await page.keyboard.press("Enter");
  await tabTo(page, selectionButton("year"), { key: "Shift+Tab" });
  await page.keyboard.press("Enter");
  await expectFocusMatches(page, focusedChoice("year"));
  await expectFocusRingPainted(page, page.locator(focusedChoice("year")));
  await expectRingsByShiftTab(page, [yearNavigation[1], yearNavigation[0]]);
}

/** The painted text color of a disabled date after its opacity. */
async function disabledTextColor(locator, background) {
  const { color, opacity } = await locator.evaluate((element) => {
    const style = getComputedStyle(element);
    return { color: style.color, opacity: Number(style.opacity) };
  });
  const channels = rgb(color);
  return composite(
    [...channels.slice(0, 3), channels[3] * opacity],
    background,
  );
}

/** `first` and `second` differ in lightness by at least 3:1. */
function expectLightnessDifference(first, second, description) {
  expect(
    contrast(first, second),
    `${description} lightness difference`,
  ).toBeGreaterThanOrEqual(lightnessDifferenceMinimum);
}

/**
 * The selected date, month and year each stand out from an ordinary choice by
 * a fill that differs in lightness or by an outline. ArrowRight first moves
 * focus off the selected choice, whose focus ring would otherwise pass as an
 * outline, and ArrowLeft returns it before the month view's Enter.
 */
async function expectSelectedChoicesStandOut(page) {
  await openByKeyboard(page);
  for (const view of ["date", "month", "year"]) {
    if (view !== "date") {
      await tabTo(page, selectionButton(view), { key: "Shift+Tab" });
      await page.keyboard.press("Enter");
      await expectFocusMatches(page, focusedChoice(view));
    }
    const selected = page.locator(choice(view, "--selected"));
    expect(await selected.count(), `Selected ${view} count`).toBe(1);
    await page.keyboard.press("ArrowRight");
    expect(
      await isFocused(selected),
      `Selected ${view} focus after ArrowRight`,
    ).toBe(false);
    const ordinary = page
      .locator(
        `${choice(view)}:not(.usa-date-picker__calendar__${view}--selected, [disabled])`,
      )
      .first();
    await expectChoiceStandsOut(
      page,
      selected,
      (await solidColors(ordinary)).background,
      `Selected ${view} and ordinary ${view} fill`,
    );
    await page.keyboard.press("ArrowLeft");
    expect(
      await isFocused(selected),
      `Selected ${view} focus after ArrowLeft`,
    ).toBe(true);
    if (view === "month") {
      await page.keyboard.press("Enter");
      await expectFocusMatches(page, focusedDate);
    }
  }
}

/** Viewport short enough that the open calendar runs past its bottom. */
const shortViewport = { ...desktopContext.viewport, height: 400 };
/** Tab presses that visit every calendar control and wrap past the first. */
const calendarTabStops = 9;

/**
 * Tab into the field and to the toggle, open the calendar with Enter, Tab
 * through every calendar control and close it with Escape, and each focused
 * control stays in view and uncovered.
 */
async function expectEachFocusStopInView(page) {
  await tabTo(page, input);
  await expectInViewAndUncovered(page.locator(":focus"));
  await page.keyboard.press("Tab");
  await expectInViewAndUncovered(page.locator(":focus"));
  await page.keyboard.press("Enter");
  await expectFocusMatches(page, focusedDate);
  await expectInViewAndUncovered(page.locator(":focus"));
  for (let stop = 0; stop < calendarTabStops; stop += 1) {
    await page.keyboard.press("Tab");
    await expectInViewAndUncovered(page.locator(":focus"));
  }
  await page.keyboard.press("Escape");
  await expectFocusMatches(page, input);
  await expectInViewAndUncovered(page.locator(":focus"));
}

describe("default variant", () => {
  test("[DP-V01] The field, toggle and date view controls show keyboard focus", async ({
    page,
    openDatePicker,
  }) => {
    await openDatePicker("default");
    await expectDateViewRings(page);
  });

  test("[DP-V01] The month and year choices and year navigation show keyboard focus", async ({
    page,
    openDatePicker,
  }) => {
    await openDatePicker("default");
    await expectChoiceRings(page);
  });

  test("[DP-V02] Field and calendar text has at least 4.5:1 contrast in every view", async ({
    page,
    openDatePicker,
  }) => {
    await openDatePicker("default");
    await expectTextContrast(page.locator("#appointment-date-label"));
    await expectTextContrast(page.locator("#appointment-date-hint"));
    await openByKeyboard(page);
    for (const selector of [selectionButton("month"), selectionButton("year")])
      await expectTextContrast(page.locator(`${openCalendar} ${selector}`));
    await expectEachTextContrast(page.locator(`${openCalendar} th`), {
      minimumCount: 7,
    });
    await expectEachTextContrast(
      page.locator(choice("date", ":not([disabled])")),
      { minimumCount: 35 },
    );
    await tabTo(page, selectionButton("month"), { key: "Shift+Tab" });
    await page.keyboard.press("Enter");
    await expectEachTextContrast(page.locator(choice("month")), {
      minimumCount: 12,
    });
    await page.keyboard.press("Enter");
    await tabTo(page, selectionButton("year"), { key: "Shift+Tab" });
    await page.keyboard.press("Enter");
    await expectEachTextContrast(page.locator(choice("year")), {
      minimumCount: 12,
    });
    await page.keyboard.press("Escape");
    await expectFocusMatches(page, input);
    await page.keyboard.type("06/16/2026");
    await expectTextContrast(page.locator(input), { state: "entered value" });
  });

  test("[DP-V03] The field border, toggle icon and calendar navigation icons have at least 3:1 contrast", async ({
    page,
    openDatePicker,
  }) => {
    await openDatePicker("default");
    await expectBorderContrast(page.locator(input));
    await expectCssIconPainted(page, page.locator(toggle));
    await openByKeyboard(page);
    for (const selector of navigation)
      await expectCssIconPainted(page, page.locator(selector));
    await tabTo(page, selectionButton("year"), { key: "Shift+Tab" });
    await page.keyboard.press("Enter");
    await expectFocusMatches(page, focusedChoice("year"));
    for (const selector of yearNavigation)
      await expectCssIconPainted(page, page.locator(selector));
  });

  /**
   * Scenario: open the June 2026 calendar with the keyboard, press
   * ArrowRight to focus June 16, Shift+Tab to the next-year button, then
   * open the month view and press ArrowRight to focus July.
   * Expected: each focus ring has at least 3:1 contrast with every prevalent
   * color beside it, inside and outside the ring.
   */
  test(
    "[DP-V04] Calendar focus rings have at least 3:1 contrast with adjacent colors",
    { tags: ["DP-CALENDAR-FOCUS-CONTRAST"] },
    async ({ page, openDatePicker }) => {
      await openDatePicker("default");
      await openByKeyboard(page);
      await expectFocusRingContrastAfter(page, dateButton(16), () =>
        page.keyboard.press("ArrowRight"),
      );
      await expectFocusRingContrastAfter(page, navigation[3], () =>
        tabTo(page, navigation[3], { key: "Shift+Tab" }),
      );
      await tabTo(page, selectionButton("month"), { key: "Shift+Tab" });
      await page.keyboard.press("Enter");
      await expectFocusRingContrastAfter(
        page,
        `${choice("month")}[data-value="6"]`,
        () => page.keyboard.press("ArrowRight"),
      );
    },
  );

  /**
   * Scenario: open the calendar on June 2026 with the keyboard and compare
   * the text color of the first May and July dates with June 16.
   * Expected: each adjacent-month date differs from the current-month date
   * by at least 3:1 in lightness.
   */
  test(
    "[DP-V05] Dates from adjacent months differ from current-month dates in lightness",
    { tags: ["DP-ADJACENT-MONTH-CONTRAST"] },
    async ({ page, openDatePicker }) => {
      await openDatePicker("default");
      await openByKeyboard(page);
      const current = await solidColors(page.locator(dateButton(16)));
      for (const selector of [
        `${openCalendar} .usa-date-picker__calendar__date--previous-month`,
        `${openCalendar} .usa-date-picker__calendar__date--next-month`,
      ])
        expectLightnessDifference(
          (await solidColors(page.locator(selector).first())).foreground,
          current.foreground,
          "Adjacent-month and current-month date text",
        );
    },
  );

  /**
   * Scenario: emulate forced colors, then check the toggle icon, open the
   * calendar with the keyboard and check the four navigation icons.
   * Expected: each icon, painted through its mask in system colors, forms a
   * visible symbol with at least 3:1 contrast.
   */
  test(
    "[DP-V06] Forced colors keep the toggle and navigation icons painted",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openDatePicker }) => {
      await forceColors(page);
      await openDatePicker("default");
      await expectCssIconPainted(page, page.locator(toggle));
      await openByKeyboard(page);
      for (const selector of navigation)
        await expectCssIconPainted(page, page.locator(selector));
    },
  );

  /**
   * Scenario: emulate forced colors, Tab into the field, Tab to the toggle
   * and open the calendar with Enter, then open the month view and the year
   * view.
   * Expected: the field, the focused date, month and year and the month and
   * year selection buttons each show a painted focus ring.
   */
  test(
    "[DP-V08] Forced colors keep keyboard focus visible on the field and calendar choices",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openDatePicker }) => {
      await forceColors(page);
      await openDatePicker("default");
      await tabTo(page, input);
      await expectFocusRingPainted(page, page.locator(input));
      await page.keyboard.press("Tab");
      await page.keyboard.press("Enter");
      await expectFocusMatches(page, focusedDate);
      await expectFocusRingPainted(page, page.locator(focusedDate));
      for (const view of ["month", "year"]) {
        await tabTo(page, selectionButton(view), { key: "Shift+Tab" });
        await expectFocusRingPainted(page, page.locator(selectionButton(view)));
        await page.keyboard.press("Enter");
        await expectFocusRingPainted(page, page.locator(focusedChoice(view)));
        await page.keyboard.press("Enter");
        await expectFocusMatches(page, focusedDate);
      }
    },
  );

  /**
   * Scenario: emulate forced colors, Tab to the toggle, open the calendar
   * with Enter, then Shift+Tab to each of the four navigation buttons.
   * Expected: the toggle and each navigation button show a painted focus
   * ring.
   */
  test(
    "[DP-V08] Forced colors keep keyboard focus visible on the toggle and navigation buttons",
    { tags: ["DP-ICON-FOCUS-CLIPPED-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openDatePicker }) => {
      await forceColors(page);
      await openDatePicker("default");
      await tabTo(page, toggle);
      await expectFocusRingPainted(page, page.locator(toggle));
      await page.keyboard.press("Enter");
      await expectFocusMatches(page, focusedDate);
      await expectRingsByShiftTab(page, [...navigation].reverse());
    },
  );

  test("[DP-V07] Each focus stop in the field and open calendar stays in view and uncovered", async ({
    page,
    openDatePicker,
  }) => {
    await openDatePicker("default");
    await expectEachFocusStopInView(page);
  });

  test("[DP-V07] Each focus stop stays in view and uncovered in a short window", async ({
    page,
    openDatePicker,
  }) => {
    await page.setViewportSize(shortViewport);
    await openDatePicker("default");
    await expectEachFocusStopInView(page);
  });
});

describe("default-date variant", () => {
  test("[DP-V01] The selected date shows keyboard focus", async ({
    page,
    openDatePicker,
  }) => {
    await openDatePicker("default-date");
    await openByKeyboard(page);
    const selected = page.locator(choice("date", "--selected"));
    expect(await isFocused(selected), "The selected date must have focus").toBe(
      true,
    );
    await expectFocusRingPainted(page, selected);
  });

  test("[DP-V02] Selected date, month and year text has at least 4.5:1 contrast", async ({
    page,
    openDatePicker,
  }) => {
    await openDatePicker("default-date");
    await openByKeyboard(page);
    await expectTextContrast(page.locator(choice("date", "--selected")), {
      state: "selected",
    });
    for (const view of ["month", "year"]) {
      await tabTo(page, selectionButton(view), { key: "Shift+Tab" });
      await page.keyboard.press("Enter");
      await expectTextContrast(page.locator(choice(view, "--selected")), {
        state: "selected",
      });
      await page.keyboard.press("Enter");
      await expectFocusMatches(page, focusedDate);
    }
  });

  test("[DP-V05] Selected dates, months and years differ from other choices in lightness or outline", async ({
    page,
    openDatePicker,
  }) => {
    await openDatePicker("default-date");
    await expectSelectedChoicesStandOut(page);
  });

  /**
   * Scenario: emulate forced colors, open the March 1995 calendar with the
   * keyboard and screenshot the selected March 6.
   * Expected: a boundary with at least 3:1 contrast against the date's own
   * fill runs along all four sides, so the selection shows without color.
   */
  test(
    "[DP-V06] Forced colors keep the selected date outlined",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openDatePicker }) => {
      await forceColors(page);
      await openDatePicker("default-date");
      await openByKeyboard(page);
      await page.keyboard.press("ArrowRight");
      await expectChoiceOutlined(
        page,
        page.locator(choice("date", "--selected")),
      );
    },
  );
});

describe("restricted-date variant", () => {
  test("[DP-V05] Disabled dates differ from enabled dates in lightness", async ({
    page,
    openDatePicker,
  }) => {
    await openDatePicker("restricted-date");
    await openByKeyboard(page);
    const enabled = await solidColors(page.locator(dateButton(10)));
    const disabled = page.locator(
      `${openCalendar} .usa-date-picker__calendar__date[disabled]`,
    );
    expect(await disabled.count(), "Disabled date count").toBe(25);
    for (const date of await disabled.all())
      expectLightnessDifference(
        await disabledTextColor(date, enabled.background),
        enabled.foreground,
        "Disabled and enabled date text",
      );
  });
});
