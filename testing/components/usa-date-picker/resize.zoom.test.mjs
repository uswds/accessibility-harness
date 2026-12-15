import { describe, expect, test } from "vitest";
import { startFixtureServer } from "#components/usa-date-picker/fixture.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { activeMatches, tabTo } from "#support/focus.mjs";
import { forRow } from "#support/rows.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import {
  expectCalendarViewFits,
  expectFieldContentFits,
} from "#components/usa-date-picker/fit.mjs";
import {
  expectActualZoom,
  openZoomedDatePicker,
} from "#components/usa-date-picker/zoom.mjs";
import {
  calendar,
  focusedChoice,
  focusedDate,
  formatted,
  input,
  internal,
  openCalendar,
  toggle,
} from "#components/usa-date-picker/calendar.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * The date each variant or configuration opens on, and the date ArrowLeft
 * then reaches.
 */
const dates = {
  default: ["2026-06-15", "2026-06-14"],
  "default-date": ["1995-03-06", "1995-03-05"],
  "range-date": ["2026-06-15", "2026-06-14"],
  "restricted-date": ["1995-03-15", "1995-03-14"],
  "leap-boundary": ["2024-02-28", "2024-02-27"],
  "year-boundary": ["2026-12-31", "2026-12-30"],
  "month-end": ["2026-01-31", "2026-01-30"],
  "leap-day": ["2024-02-29", "2024-02-28"],
  "year-window-bounds": ["2026-06-15", "2026-06-14"],
};

/**
 * Opens every view by keyboard, checking each fits, selects `selected` with
 * ArrowLeft and Enter, then types `initial` back into the field.
 */
async function exerciseAtZoom(page, initial, selected) {
  await expectFieldContentFits(page);
  await page.keyboard.press("Tab");
  expect(
    await activeMatches(page, "#before-date-picker"),
    "Focus on the sentinel after Tab 1",
  ).toBe(true);
  await page.keyboard.press("Tab");
  expect(
    await activeMatches(page, input),
    "Focus on the field after Tab 2",
  ).toBe(true);
  await page.keyboard.press("Tab");
  expect(
    await activeMatches(page, toggle),
    "Focus on the toggle after Tab 3",
  ).toBe(true);
  await page.keyboard.press("Space");
  expect(
    await page.locator(openCalendar).count(),
    "Open calendar count after Space",
  ).toBe(1);
  await expectCalendarViewFits(page, "date");
  for (const view of ["month", "year"]) {
    await tabTo(page, `.usa-date-picker__calendar__${view}-selection`, {
      key: "Shift+Tab",
    });
    await page.keyboard.press("Space");
    expect(
      await activeMatches(page, focusedChoice(view)),
      `Focus on the focused ${view} after opening the ${view} view`,
    ).toBe(true);
    await expectCalendarViewFits(page, view);
    await page.keyboard.press("Enter");
    await expectCalendarViewFits(page, "date");
  }
  expect(
    await activeMatches(page, focusedDate),
    "Focus on the focused date after the views",
  ).toBe(true);
  await page.keyboard.press("ArrowLeft");
  expect(
    await page.locator(focusedDate).getAttribute("data-value"),
    "Focused date after ArrowLeft",
  ).toBe(selected);
  await page.keyboard.press("Enter");
  expect(
    await page.locator(`${calendar}[hidden]`).count(),
    "Closed calendar count after Enter",
  ).toBe(1);
  expect(await page.locator(input).inputValue(), "Field value").toBe(
    formatted(selected),
  );
  expect(await page.locator(internal).inputValue(), "Submitted value").toBe(
    selected,
  );
  await expectFieldContentFits(page);
  // The text field is the alternative to the two-dimensional grid.
  expect(
    await activeMatches(page, input),
    "Focus on the field after Enter",
  ).toBe(true);
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.type(formatted(initial));
  await page.keyboard.press("Tab");
  expect(await page.locator(input).inputValue(), "Typed field value").toBe(
    formatted(initial),
  );
  expect(
    await page.locator(internal).inputValue(),
    "Typed submitted value",
  ).toBe(initial);
  await expectFieldContentFits(page);
}

/** Each factor gets a fresh browser profile zoomed to that factor. */
async function expectUsableAtZoom(variant, factors) {
  const [initial, selected] = dates[variant];
  const { url } = server;
  for (const factor of factors)
    await forRow(`${factor * 100}%`, async () => {
      const zoomed = await openZoomedDatePicker(url, {
        variant,
        factor,
      });
      try {
        const current = await expectActualZoom(zoomed, factor);
        if (factor === 4)
          expect(current.width, "Zoomed viewport width").toBe(320);
        await exerciseAtZoom(zoomed.page, initial, selected);
        await expectActualZoom(zoomed, factor);
      } finally {
        await zoomed.close();
      }
    });
}

describe("default variant opened on June 15, 2026", () => {
  test("[DP-Z01] The field and calendar views fit and keyboard entry works from 125% to 200% zoom", async () => {
    await expectUsableAtZoom("default", resizeFactors);
  });

  test("[DP-Z02] The field and calendar views fit and keyboard entry works at 400% zoom", async () => {
    await expectUsableAtZoom("default", [4]);
  });
});

describe("default-date variant opened on March 6, 1995", () => {
  test("[DP-Z01] The field and calendar views fit and keyboard entry works from 125% to 200% zoom", async () => {
    await expectUsableAtZoom("default-date", resizeFactors);
  });

  test("[DP-Z02] The field and calendar views fit and keyboard entry works at 400% zoom", async () => {
    await expectUsableAtZoom("default-date", [4]);
  });
});

describe("range-date variant with a range date of January 7, 2022", () => {
  test("[DP-Z01] The field and calendar views fit and keyboard entry works from 125% to 200% zoom", async () => {
    await expectUsableAtZoom("range-date", resizeFactors);
  });

  test("[DP-Z02] The field and calendar views fit and keyboard entry works at 400% zoom", async () => {
    await expectUsableAtZoom("range-date", [4]);
  });
});

describe("restricted-date variant limited to March 6 through 15, 1995", () => {
  test("[DP-Z01] The field and calendar views fit and keyboard entry works from 125% to 200% zoom", async () => {
    await expectUsableAtZoom("restricted-date", resizeFactors);
  });

  test("[DP-Z02] The field and calendar views fit and keyboard entry works at 400% zoom", async () => {
    await expectUsableAtZoom("restricted-date", [4]);
  });
});

describe("leap-boundary configuration opened on February 28, 2024", () => {
  test("[DP-Z01] The field and calendar views fit and keyboard entry works from 125% to 200% zoom", async () => {
    await expectUsableAtZoom("leap-boundary", resizeFactors);
  });

  test("[DP-Z02] The field and calendar views fit and keyboard entry works at 400% zoom", async () => {
    await expectUsableAtZoom("leap-boundary", [4]);
  });
});

describe("year-boundary configuration opened on December 31, 2026", () => {
  test("[DP-Z01] The field and calendar views fit and keyboard entry works from 125% to 200% zoom", async () => {
    await expectUsableAtZoom("year-boundary", resizeFactors);
  });

  test("[DP-Z02] The field and calendar views fit and keyboard entry works at 400% zoom", async () => {
    await expectUsableAtZoom("year-boundary", [4]);
  });
});

describe("month-end configuration opened on January 31, 2026", () => {
  test("[DP-Z01] The field and calendar views fit and keyboard entry works from 125% to 200% zoom", async () => {
    await expectUsableAtZoom("month-end", resizeFactors);
  });

  test("[DP-Z02] The field and calendar views fit and keyboard entry works at 400% zoom", async () => {
    await expectUsableAtZoom("month-end", [4]);
  });
});

describe("leap-day configuration opened on February 29, 2024", () => {
  test("[DP-Z01] The field and calendar views fit and keyboard entry works from 125% to 200% zoom", async () => {
    await expectUsableAtZoom("leap-day", resizeFactors);
  });

  test("[DP-Z02] The field and calendar views fit and keyboard entry works at 400% zoom", async () => {
    await expectUsableAtZoom("leap-day", [4]);
  });
});

describe("year-window-bounds configuration limited to 2010 through 2038", () => {
  test("[DP-Z01] The field and calendar views fit and keyboard entry works from 125% to 200% zoom", async () => {
    await expectUsableAtZoom("year-window-bounds", resizeFactors);
  });

  test("[DP-Z02] The field and calendar views fit and keyboard entry works at 400% zoom", async () => {
    await expectUsableAtZoom("year-window-bounds", [4]);
  });
});
