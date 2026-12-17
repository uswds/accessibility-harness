import { describe, expect, test } from "vitest";
import { nextFrames } from "#support/isolation.mjs";
import {
  cdpTouch,
  centerOf,
  expectTouchReleaseDecides,
  recordTouches,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-banner/fixture.mjs";
import {
  copy,
  example,
  expectGuidanceOpen,
  guidanceFor,
  toggle,
} from "#components/usa-banner/assertions.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation, 412px wide, shows the banner's
 * full-width mobile button; it is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/**
 * Opens `variant` on an emulated Pixel 7 and hands `run` the page, the
 * closed button and the button's text.
 */
async function withClosedBanner(variant, run) {
  await withDevicePage(variant, async (page) => {
    const button = toggle(page);
    await expectGuidanceOpen(button, false);
    await run(page, button, copy[variant].action);
  });
}

/** The button's aria-expanded value and whether its guidance is shown. */
const guidanceState = async (page) => ({
  expanded: await toggle(page).getAttribute("aria-expanded"),
  visible: await guidanceFor(toggle(page)).isVisible(),
});

/**
 * Scenario: trusted Chromium touch down on the closed button, then release
 * on it.
 * Expected: the press leaves the guidance closed; the release opens it.
 */
async function expectReleaseOpens(button, action) {
  await expectTouchReleaseDecides(button, {
    within: "button",
    describe: "text",
    target: action,
    state: guidanceState,
    released: { expanded: "true", visible: true },
  });
  await expectGuidanceOpen(button, true);
}

/**
 * The page point 24px below the banner, level with `point`: where a touch
 * moves to leave the button. The full-width button spans the viewport, so
 * the shared point at the viewport's left edge still lands on it. The
 * banner is found through a web component's shadow root, and the point must
 * hit the page outside the element that holds the banner.
 */
async function pointBelowBanner(page, point) {
  const banner = await example(page).locator(".usa-banner").boundingBox();
  const below = { x: point.x, y: Math.round(banner.y + banner.height + 24) };
  const offBanner = await page.evaluate(({ x, y }) => {
    const hit = document.elementFromPoint(x, y);
    return hit !== null && !hit.closest("#banner-example");
  }, below);
  expect(offBanner, "The point below must be off the banner").toBe(true);
  return below;
}

/**
 * Scenario: trusted Chromium touch down on the closed button, move below the
 * banner, then release; then press and release on the button.
 * Expected: the cancelled touch leaves the guidance closed; the full press
 * and release opens it, so the button was operable all along.
 */
async function expectMoveOffCancels(page, button, action) {
  const point = await centerOf(button);
  const outside = await pointBelowBanner(page, point);
  const touches = await recordTouches(page, {
    types: ["touchstart", "touchmove", "touchend"],
    within: "button",
    describe: "text",
  });
  const touch = await cdpTouch(page);
  await touch("touchStart", point);
  await touch("touchMove", outside);
  await touch("touchEnd");
  await expect.poll(() => touches.count()).toBe(3);
  expect(await touches.events()).toMatchObject([
    { type: "touchstart", trusted: true, count: 1, target: action },
    { type: "touchmove", trusted: true, count: 1, ...outside },
    { type: "touchend", trusted: true, count: 0 },
  ]);
  await nextFrames(page);
  await expectGuidanceOpen(button, false);
  await expectReleaseOpens(button, action);
}

for (const shownVariant of [
  "default",
  "default-spanish",
  "mil",
  "mil-spanish",
]) {
  describe(`${shownVariant} variant`, () => {
    test("[BN-T02] A touch press opens nothing until release on the button", async () => {
      await withClosedBanner(shownVariant, (page, button, action) =>
        expectReleaseOpens(button, action),
      );
    });

    test("[BN-T02] Moving off the button before release cancels it", async () => {
      await withClosedBanner(shownVariant, expectMoveOffCancels);
    });
  });
}

describe("consumer web component example", () => {
  test("[BN-T02] A touch press opens nothing until release on the button", async () => {
    await withClosedBanner("web-component", (page, button, action) =>
      expectReleaseOpens(button, action),
    );
  });

  test("[BN-T02] Moving off the button before release cancels it", async () => {
    await withClosedBanner("web-component", expectMoveOffCancels);
  });
});
