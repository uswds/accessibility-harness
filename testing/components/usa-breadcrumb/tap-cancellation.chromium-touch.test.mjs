import { describe, expect, test } from "vitest";
import { recordsOf } from "#support/activation.mjs";
import { nextFrames } from "#support/isolation.mjs";
import {
  cdpTouch,
  centerOf,
  pointOutside,
  recordTouches,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-breadcrumb/fixture.mjs";
import {
  links,
  parentLink,
  trails,
} from "#components/usa-breadcrumb/breadcrumb.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation, 412px wide, shows only the parent
 * link; it is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

const clicks = recordsOf("breadcrumbClicks");

/**
 * Scenario: touch down on the parent link, then release on it, or first move
 * to the page's edge, off every link, and release there.
 * Expected: the press alone activates nothing; release on the link activates
 * it once; release after moving off activates nothing.
 */
async function expectReleaseDecides(page, variant, moveOff) {
  const labels = trails[variant].links;
  const parent = labels.length - 1;
  const point = await centerOf(page.locator(parentLink));
  const touches = await recordTouches(page, {
    types: ["touchstart", "touchmove", "touchend"],
    within: links,
    describe: "text",
  });
  const touch = await cdpTouch(page);
  await touch("touchStart", point);
  await expect.poll(() => touches.count()).toBe(1);
  await nextFrames(page);
  expect(await clicks(page), "Links activated while touched").toEqual([]);
  const target = labels[parent];
  const phases = [
    { type: "touchstart", trusted: true, count: 1, target, ...point },
  ];
  if (moveOff) {
    const outside = await pointOutside(page, point, "a, button");
    await touch("touchMove", outside);
    phases.push({ type: "touchmove", trusted: true, count: 1, ...outside });
  }
  await touch("touchEnd");
  phases.push({ type: "touchend", trusted: true, count: 0, target });
  await expect.poll(() => touches.count()).toBe(phases.length);
  expect(await touches.events(), "Touch phases").toMatchObject(phases);
  await nextFrames(page);
  expect(
    await clicks(page),
    `Links activated after release ${moveOff ? "off" : "on"} the link`,
  ).toEqual(moveOff ? [] : [parent]);
}

describe("default variant", () => {
  test("[BC-T02] A touch press activates nothing until release on the parent link", async () => {
    await withDevicePage("default", (page) =>
      expectReleaseDecides(page, "default", false),
    );
  });

  test("[BC-T02] Moving off the parent link before release cancels it", async () => {
    await withDevicePage("default", (page) =>
      expectReleaseDecides(page, "default", true),
    );
  });
});

describe("truncate variant", () => {
  test("[BC-T02] A touch press activates nothing until release on the parent link", async () => {
    await withDevicePage("truncate", (page) =>
      expectReleaseDecides(page, "truncate", false),
    );
  });

  test("[BC-T02] Moving off the parent link before release cancels it", async () => {
    await withDevicePage("truncate", (page) =>
      expectReleaseDecides(page, "truncate", true),
    );
  });
});

describe("metadata integration", () => {
  test("[BC-T02] A touch press activates nothing until release on the parent link", async () => {
    await withDevicePage("metadata", (page) =>
      expectReleaseDecides(page, "metadata", false),
    );
  });

  test("[BC-T02] Moving off the parent link before release cancels it", async () => {
    await withDevicePage("metadata", (page) =>
      expectReleaseDecides(page, "metadata", true),
    );
  });
});
