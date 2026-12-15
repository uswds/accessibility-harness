import { describe } from "vitest";
import { test, expect } from "#components/usa-range-slider/browser.mjs";
import { expectTargetSizeMinimum } from "#support/target-size.mjs";
import {
  eightyPercent,
  middleOf,
  trackAndThumb,
  trackPoint,
} from "#components/usa-range-slider/paint.mjs";
import {
  initialValue,
  recordChanges,
  recordedChanges,
  settledState,
  sliderLocator,
  sliderState,
} from "#components/usa-range-slider/slider.mjs";

/** The slider holds an uncovered 24 by 24 px square the pointer reaches. */
async function expectSliderTargetMeetsMinimumSize(page) {
  const targets = await expectTargetSizeMinimum(sliderLocator(page), {
    spacing: false,
  });
  expect(targets).toHaveLength(1);
}

/**
 * Pressing the mouse, sliding the thumb away and back to its starting point,
 * then releasing, commits nothing. With `pressOn: "thumb"` the press grabs the
 * thumb and drags it to 80% of the track; with `pressOn: "track"` the press
 * lands at 80% of the track and the thumb jumps there. While the button is
 * down the thumb has moved, the slider fires no change event and USWDS keeps
 * the value text and readout, and after release the value, value text and
 * readout are the initial ones.
 */
async function expectDragBackCommitsNothing(page, { pressOn = "thumb" } = {}) {
  const { thumb } = await trackAndThumb(page);
  const start = middleOf(thumb);
  const far = await trackPoint(page, eightyPercent);
  const press = pressOn === "track" ? far : start;
  await recordChanges(page);
  await page.mouse.move(press.x, press.y);
  await page.mouse.down();
  await page.mouse.move(far.x, far.y, { steps: 5 });
  expect(await sliderState(page)).toEqual({
    ...settledState(initialValue),
    value: "80",
  });
  expect(await recordedChanges(page)).toEqual([]);
  await page.mouse.move(start.x, start.y, { steps: 5 });
  await page.mouse.up();
  expect(await sliderState(page)).toEqual(settledState(initialValue));
  expect(await recordedChanges(page)).toEqual([]);
}

/** One click on the track at 80% sets the value to 80. */
async function clickTrackAtEighty(page) {
  const point = await trackPoint(page, eightyPercent);
  await recordChanges(page);
  await page.mouse.click(point.x, point.y);
}

describe("default variant", () => {
  test("[RS-P01] The slider is at least 24px and uncovered", async ({
    page,
    openRangeSlider,
  }) => {
    await openRangeSlider();
    await expectSliderTargetMeetsMinimumSize(page);
  });

  /**
   * A native slider follows the pointer while the button is down; moving
   * back to the press point before release is how a person aborts a drag.
   * Source: https://html.spec.whatwg.org/multipage/input.html#range-state-(type=range)
   */
  test("[RS-P02] Dragging the thumb away and back before release commits nothing", async ({
    page,
    openRangeSlider,
  }) => {
    await openRangeSlider();
    await expectDragBackCommitsNothing(page);
  });

  /**
   * A press on the track moves the thumb to the pointer at once. Sliding back
   * to the starting value before release is how a person undoes that press.
   */
  test("[RS-P02] A press on the track that slides back to the starting value before release commits nothing", async ({
    page,
    openRangeSlider,
  }) => {
    await openRangeSlider();
    await expectDragBackCommitsNothing(page, { pressOn: "track" });
  });

  test("[RS-P03] One click on the track sets the value without dragging", async ({
    page,
    openRangeSlider,
  }) => {
    await openRangeSlider();
    await clickTrackAtEighty(page);
    expect(await sliderState(page)).toEqual(settledState(80));
    expect(await recordedChanges(page)).toEqual(["80"]);
  });
});

describe("disabled variant", () => {
  test("[RS-P04] Clicking the disabled slider's track leaves its value unchanged", async ({
    page,
    openRangeSlider,
  }) => {
    await openRangeSlider("disabled");
    await clickTrackAtEighty(page);
    expect(await sliderState(page)).toEqual(settledState(initialValue));
    expect(await recordedChanges(page)).toEqual([]);
  });
});

describe("aria-disabled variant", () => {
  /**
   * Scenario: click the aria-disabled slider's track at 80%.
   * Expected: the value, value text and readout keep the initial 20 and no
   * change event fires.
   */
  test(
    "[RS-P05] Clicking the track of a slider exposed as disabled leaves its value unchanged",
    { tags: ["RS-ARIA-DISABLED"] },
    async ({ page, openRangeSlider }) => {
      await openRangeSlider("aria-disabled");
      await clickTrackAtEighty(page);
      expect(await sliderState(page)).toEqual(settledState(initialValue));
      expect(await recordedChanges(page)).toEqual([]);
    },
  );
});
