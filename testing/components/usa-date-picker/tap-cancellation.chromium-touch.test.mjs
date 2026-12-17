import { describe, expect, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-date-picker/fixture.mjs";
import {
  contextOptions,
  preparePage,
} from "#components/usa-date-picker/clock.mjs";
import {
  input,
  internal,
  openCalendar,
  selectionButton,
  toggle,
} from "#components/usa-date-picker/calendar.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({
  startFixtureServer,
  contextOptions,
  preparePage,
});

const targets = {
  toggle,
  "next month": `${openCalendar} .usa-date-picker__calendar__next-month`,
  date: `${openCalendar} .usa-date-picker__calendar__date--current-month[data-day="16"]`,
};

const state = (page) =>
  page.evaluate(
    (selectors) => ({
      shown: document.querySelector(selectors.shown).value,
      submitted: document.querySelector(selectors.submitted).value,
      open: document.querySelector(selectors.open) !== null,
      month:
        document.querySelector(selectors.month)?.textContent.trim() ?? null,
    }),
    {
      shown: input,
      submitted: internal,
      open: openCalendar,
      month: `${openCalendar} ${selectionButton("month")}`,
    },
  );

/**
 * Opens the calendar unless `target` is the toggle and returns the target's
 * locator.
 */
async function prepare(page, target) {
  await page.waitForSelector(input);
  if (target !== "toggle") await page.locator(toggle).tap();
  return page.locator(targets[target]);
}

/**
 * Touches `target` and ends the touch with `ending`; a release must reach
 * the state `released` returns from the state before the press.
 */
const touchTarget = (variant, target, ending, released) =>
  withDevicePage(variant, async (page) =>
    expectTouchReleaseDecides(await prepare(page, target), {
      ending,
      offTarget: ".usa-date-picker",
      state,
      released,
    }),
  );

/**
 * Releasing on the toggle opens the calendar on the fixed date's month, on
 * the next month button shows `next`, and on June 16 or March 16 commits it.
 */
async function expectReleaseActivates(variant, { month, next, date }) {
  const opened = await touchTarget(variant, "toggle", "release", (before) => ({
    ...before,
    open: true,
    month,
  }));
  expect(opened.before.open, "Calendar open before the toggle").toBe(false);
  await touchTarget(variant, "next month", "release", (before) => ({
    ...before,
    month: next,
  }));
  await touchTarget(variant, "date", "release", {
    ...date,
    open: false,
    month: null,
  });
}

async function expectNothingActivates(variant, ending) {
  for (const target of Object.keys(targets))
    await touchTarget(variant, target, ending);
}

describe("default variant", () => {
  test("[DP-T03] Releasing on the toggle, the next month button or a date activates it only on release", async () => {
    await expectReleaseActivates("default", {
      month: "June",
      next: "July",
      date: { shown: "06/16/2026", submitted: "2026-06-16" },
    });
  });

  test("[DP-T03] Moving outside before release activates none of the toggle, the next month button or a date", async () => {
    await expectNothingActivates("default", "away");
  });

  test("[DP-T03] A cancelled touch activates none of the toggle, the next month button or a date", async () => {
    await expectNothingActivates("default", "cancel");
  });
});

describe("default-date variant", () => {
  test("[DP-T03] Releasing on the toggle, the next month button or a date activates it only on release", async () => {
    await expectReleaseActivates("default-date", {
      month: "March",
      next: "April",
      date: { shown: "03/16/1995", submitted: "1995-03-16" },
    });
  });

  test("[DP-T03] Moving outside before release activates none of the toggle, the next month button or a date", async () => {
    await expectNothingActivates("default-date", "away");
  });

  test("[DP-T03] A cancelled touch activates none of the toggle, the next month button or a date", async () => {
    await expectNothingActivates("default-date", "cancel");
  });
});
