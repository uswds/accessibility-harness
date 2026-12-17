import { describe, expect, test } from "vitest";
import { nextFrames } from "#support/isolation.mjs";
import {
  cdpTouch,
  centerOf,
  pointOutside,
  recordTouches,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-input-prefix-suffix/fixture.mjs";
import {
  card,
  input,
  weight,
} from "#components/usa-input-prefix-suffix/fields.mjs";

/**
 * Playwright's touchscreen API exposes tap only. Chromium CDP supplies
 * separate trusted touch phases here. This is device emulation, not physical
 * hardware.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/**
 * A trusted touch press on the middle of `field`, past its affix, that slides
 * off to the page's left edge before release types nothing into the field.
 */
async function expectTouchPressAndSlideOffTypesNothing(page, field) {
  const element = input(page, field);
  const point = await centerOf(element);
  const touches = await recordTouches(page, {
    types: ["touchstart", "touchmove", "touchend"],
    describe: "id",
  });
  const touch = await cdpTouch(page);
  const outside = await pointOutside(page, point, ".usa-input-group");
  await touch("touchStart", point);
  await touch("touchMove", outside);
  await touch("touchEnd");
  await expect
    .poll(async () => (await touches.events()).map(({ type }) => type))
    .toEqual(["touchstart", "touchmove", "touchend"]);
  expect(await touches.events(), "Touch phases").toMatchObject([
    { type: "touchstart", trusted: true, count: 1, target: field.id },
    {
      type: "touchmove",
      trusted: true,
      count: 1,
      target: field.id,
      ...outside,
    },
    { type: "touchend", trusted: true, count: 0, target: field.id },
  ]);
  await nextFrames(page);
  expect(
    await element.inputValue(),
    "Field value after the touch slides off",
  ).toBe("");
}

describe("prefix variant", () => {
  test("[PS-T01] A touch press on the field that slides off types nothing", async () => {
    await withDevicePage("prefix", (page) =>
      expectTouchPressAndSlideOffTypesNothing(page, card),
    );
  });
});

describe("suffix variant", () => {
  test("[PS-T01] A touch press on the field that slides off types nothing", async () => {
    await withDevicePage("suffix", (page) =>
      expectTouchPressAndSlideOffTypesNothing(page, weight),
    );
  });
});
