import { describe, expect, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-date-range-picker/fixture.mjs";
import {
  contextOptions,
  preparePage,
} from "#components/usa-date-picker/clock.mjs";
import {
  openCalendar,
  selectionButton,
} from "#components/usa-date-picker/calendar.mjs";
import { end, start } from "#components/usa-date-range-picker/range.mjs";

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
  "end toggle": end.toggle,
  "next month": `${end.openCalendar} .usa-date-picker__calendar__next-month`,
  "end date": `${end.openCalendar} .usa-date-picker__calendar__date--current-month[data-day="16"]`,
};

const state = (page) =>
  page.evaluate(
    (selectors) => ({
      start: document.querySelector(selectors.start).value,
      shown: document.querySelector(selectors.shown).value,
      submitted: document.querySelector(selectors.submitted).value,
      open: document.querySelector(selectors.open) !== null,
      month:
        document.querySelector(selectors.month)?.textContent.trim() ?? null,
    }),
    {
      start: start.internal,
      shown: end.input,
      submitted: end.internal,
      open: openCalendar,
      month: `${end.openCalendar} ${selectionButton("month")}`,
    },
  );

/**
 * Opens the end calendar unless `target` is its toggle and returns the
 * target's locator.
 */
async function prepare(page, target) {
  await page.waitForSelector(end.input);
  if (target !== "end toggle") await page.locator(end.toggle).tap();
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
      offTarget: end.root,
      state,
      released,
    }),
  );

/**
 * Releasing on the end toggle opens the end calendar on `month`, on its next
 * month button shows `next`, and on the 16th commits `date` as the end date
 * while the start date stays.
 */
async function expectReleaseActivates(variant, { month, next, date }) {
  const opened = await touchTarget(
    variant,
    "end toggle",
    "release",
    (before) => ({ ...before, open: true, month }),
  );
  expect(opened.before.open, "Calendar open before the toggle").toBe(false);
  await touchTarget(variant, "next month", "release", (before) => ({
    ...before,
    month: next,
  }));
  await touchTarget(variant, "end date", "release", (before) => ({
    ...before,
    ...date,
    open: false,
    month: null,
  }));
}

async function expectNothingActivates(variant, ending) {
  for (const target of Object.keys(targets))
    await touchTarget(variant, target, ending);
}

describe("default variant", () => {
  test("[DR-T03] Releasing on the end toggle, next month button or an end date activates it only on release", async () => {
    await expectReleaseActivates("default", {
      month: "June",
      next: "July",
      date: { shown: "06/16/2026", submitted: "2026-06-16" },
    });
  });

  test("[DR-T03] Moving outside before release activates none of the end toggle, next month button or dates", async () => {
    await expectNothingActivates("default", "away");
  });

  test("[DR-T03] A cancelled touch activates none of the end toggle, next month button or dates", async () => {
    await expectNothingActivates("default", "cancel");
  });
});

describe("default-date variant", () => {
  test("[DR-T03] Releasing on the end toggle, next month button or an end date activates it only on release", async () => {
    await expectReleaseActivates("default-date", {
      month: "March",
      next: "April",
      date: { shown: "03/16/1995", submitted: "1995-03-16" },
    });
  });

  test("[DR-T03] Moving outside before release activates none of the end toggle, next month button or dates", async () => {
    await expectNothingActivates("default-date", "away");
  });

  test("[DR-T03] A cancelled touch activates none of the end toggle, next month button or dates", async () => {
    await expectNothingActivates("default-date", "cancel");
  });
});
