import { describe } from "vitest";
import { test, expect } from "#components/usa-pagination/browser.mjs";
import { desktopContext } from "#support/isolation.mjs";
import { narrowViewport } from "#support/layout.mjs";
import { expectLabelsInNames, pressAndRelease } from "#support/pointer.mjs";
import { expectTargetSizeMinimum } from "#support/target-size.mjs";
import {
  clicks,
  controlAt,
  controls,
  shownItems,
} from "#components/usa-pagination/pagination.mjs";

/**
 * Scenario: at 1280px and at 320px, measure every arrow and page the layout
 * shows.
 * Expected: each is an uncovered 24px square, or its 24px spacing circle
 * meets no other control.
 */
async function expectControlsLargeEnough(page, variant) {
  for (const viewport of [desktopContext.viewport, narrowViewport]) {
    await page.setViewportSize(viewport);
    await expectTargetSizeMinimum(page.locator(controls), {
      minimumCount: (await shownItems(page, variant, { controlsOnly: true }))
        .length,
    });
  }
}

/**
 * Scenario: press the mouse on each arrow and page, move to the page corner
 * and release; then press and release on the control.
 * Expected: nothing is activated on the press or the cancelled release; a
 * release on the control activates it once.
 */
async function expectPressCancels(page, variant) {
  const activated = [];
  for (const control of await shownItems(page, variant, {
    controlsOnly: true,
  })) {
    const { label } = control;
    const target = controlAt(page, control);
    const pending = async () =>
      expect(
        await clicks(page),
        `Pressing "${label}" must not activate it`,
      ).toEqual(activated);
    await pressAndRelease(page, target, true, pending);
    expect(
      await clicks(page),
      `Releasing off "${label}" must not activate it`,
    ).toEqual(activated);
    await pressAndRelease(page, target, false, pending);
    activated.push(label);
    expect(
      await clicks(page),
      `Releasing on "${label}" must activate it once`,
    ).toEqual(activated);
  }
}

/**
 * Scenario: at 1280px, where the arrows show their words, compare each
 * control's accessible name with its visible text.
 * Expected: every name contains the text shown, the arrow's word or the
 * page number, so speech input can say what it sees.
 */
async function expectNamesContainLabels(page) {
  await expectLabelsInNames(page, {
    fields: [],
    buttons: page.locator(controls),
  });
}

for (const shownVariant of ["default", "buttons", "test-elements"]) {
  describe(`${shownVariant} variant`, () => {
    test("[PG-P01] Arrows and pages are at least 24px or spaced apart at 1280px and 320px", async ({
      page,
      openPagination,
    }) => {
      await openPagination(shownVariant);
      await expectControlsLargeEnough(page, shownVariant);
    });

    test("[PG-P02] A control activates only when the mouse is released on it", async ({
      page,
      openPagination,
    }) => {
      await openPagination(shownVariant);
      await expectPressCancels(page, shownVariant);
    });

    test("[PG-P03] Accessible names contain the visible labels", async ({
      page,
      openPagination,
    }) => {
      await openPagination(shownVariant);
      await expectNamesContainLabels(page);
    });
  });
}

for (const shownVariant of [
  "unbounded",
  "spanish",
  "spanish-unbounded",
  "test",
]) {
  describe(`${shownVariant} variant`, () => {
    test("[PG-P01] Arrows and pages are at least 24px or spaced apart at 1280px and 320px", async ({
      page,
      openPagination,
    }) => {
      await openPagination(shownVariant);
      await expectControlsLargeEnough(page, shownVariant);
    });

    test("[PG-P03] Accessible names contain the visible labels", async ({
      page,
      openPagination,
    }) => {
      await openPagination(shownVariant);
      await expectNamesContainLabels(page);
    });
  });
}
