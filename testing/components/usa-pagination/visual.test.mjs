import { describe } from "vitest";
import { test, expect } from "#components/usa-pagination/browser.mjs";
import {
  expectEachTextContrast,
  expectFocusRingContrastOnFocused,
  expectPaintContrast,
  expectTextContrast,
  paintAddedByClass,
} from "#support/color.mjs";
import { expectForcedColorsApplied } from "#support/forced-colors.mjs";
import { narrowViewport } from "#support/layout.mjs";
import {
  controlAt,
  controls,
  currentPages,
  layouts,
  shortLists,
  walkControls,
} from "#components/usa-pagination/pagination.mjs";
import {
  expectFocusPaintedOnEveryControl,
  expectForcedColorsKeepCurrentDistinct,
} from "#components/usa-pagination/paint.mjs";

const hideArrowIcons =
  ".usa-pagination .usa-icon { visibility: hidden !important; }";

/**
 * Scenario: Tab through every control, sampling the pixels just inside and
 * just outside each focus ring.
 * Expected: the ring contrasts at least 3:1 with both.
 */
const expectFocusRingContrastOnEveryControl = (page, variant) =>
  walkControls(page, variant, () => expectFocusRingContrastOnFocused(page));

/**
 * Scenario: every arrow, page and overflow item idle, then each control
 * hovered in turn, then each control reached by Tab with the pointer away.
 * Expected: all text, the current page's included, is at least 4.5:1
 * against its background in all three states.
 */
async function expectTextContrastInEachState(page, variant) {
  const count = layouts[variant].flatMap(({ items }) => items).length;
  await page.mouse.move(0, 0);
  await expectEachTextContrast(
    page.locator(`${controls}, .usa-pagination__overflow`),
    { minimumCount: count },
  );
  for (const control of await page.locator(controls).all()) {
    await control.hover();
    await expectTextContrast(control, { state: "hovered" });
  }
  await page.mouse.move(0, 0);
  await walkControls(page, variant, (control) =>
    expectTextContrast(controlAt(page, control), { state: "focused" }),
  );
}

/**
 * Scenario: with the pointer away from the paginations, remove and restore
 * the current page's usa-current class, comparing the pixels of its item.
 * Expected: the current state paints at least half the item's area in
 * pixels that contrast at least 3:1 with the page without it, which is how
 * every other page looks, so the current page never depends on text color
 * alone.
 */
async function expectCurrentNotColorOnly(page) {
  await page.mouse.move(0, 0);
  const current = page.locator(currentPages);
  expect(await current.count(), "Current pages").toBe(1);
  const item = await current.locator("xpath=..").boundingBox();
  const paint = await paintAddedByClass(page, current, "usa-current");
  expect(
    paint.contrasting,
    `Pixels the current state paints at 3:1 in its ${item.width}x${item.height} item`,
  ).toBeGreaterThanOrEqual((item.width * item.height) / 2);
}

/**
 * Scenario: hide each arrow's icon and compare the pixels.
 * Expected: each icon paints at least 20 pixels, the strongest of which
 * contrasts at least 3:1 with the background.
 */
async function expectArrowIconContrast(page) {
  for (const [selector, description] of [
    [".usa-pagination__previous-page", "Previous arrow icon"],
    [".usa-pagination__next-page", "Next arrow icon"],
  ])
    await expectPaintContrast(
      page,
      page.locator(selector).first(),
      hideArrowIcons,
      description,
      { glyph: true },
    );
}

/**
 * Scenario: with forced colors active, Tab through every control comparing
 * screenshots before and after each Tab.
 * Expected: forced colors apply, and every control paints its focus ring
 * color on all four sides.
 */
async function expectForcedColorsFocusPainted(page, variant) {
  await expectForcedColorsApplied(page);
  await expectFocusPaintedOnEveryControl(page, variant);
}

describe("default variant", () => {
  test("[PG-V01] Keyboard focus paints a ring on every control at 1280px", async ({
    page,
    openPagination,
  }) => {
    await openPagination("default");
    await expectFocusPaintedOnEveryControl(page, "default");
  });

  /**
   * Scenario: at 320px, Tab through every page comparing screenshots before
   * and after each Tab.
   * Expected: every page paints its focus ring color on all four sides
   * inside the viewport.
   */
  test(
    "[PG-V01-narrow] Keyboard focus paints a ring on every page at 320px",
    { tags: ["PG-PAGE-LIST-CLIPPED"] },
    async ({ page, openPagination }) => {
      await page.setViewportSize(narrowViewport);
      await openPagination("default");
      await expectFocusPaintedOnEveryControl(page, "default");
    },
  );

  test("[PG-V02] Focus rings have at least 3:1 contrast with their surroundings", async ({
    page,
    openPagination,
  }) => {
    await openPagination("default");
    await expectFocusRingContrastOnEveryControl(page, "default");
  });

  test("[PG-V03] Pagination text has at least 4.5:1 contrast idle, hovered and focused", async ({
    page,
    openPagination,
  }) => {
    await openPagination("default");
    await expectTextContrastInEachState(page, "default");
  });

  test("[PG-V04] The current page does not rely on color alone", async ({
    page,
    openPagination,
  }) => {
    await openPagination("default");
    await expectCurrentNotColorOnly(page);
  });

  test("[PG-V05] Arrow icons have at least 3:1 contrast with the background", async ({
    page,
    openPagination,
  }) => {
    await openPagination("default");
    await expectArrowIconContrast(page);
  });

  /**
   * Scenario: emulate forced colors at 1280px, move the pointer away, then
   * remove and restore the current page's usa-current class on the default
   * story, comparing the pixels of its item.
   * Expected: forced colors apply, and the current state still paints at
   * least 100 pixels that contrast at least 3:1 with the page without it.
   */
  test(
    "[PG-V06] Forced colors keep the current page distinct",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openPagination }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openPagination("default");
      await expectForcedColorsKeepCurrentDistinct(page);
    },
  );

  /**
   * Scenario: emulate forced colors at 1280px and Tab through every arrow
   * and page of the default story, comparing screenshots before and after
   * each Tab.
   * Expected: forced colors apply, and every control paints its focus ring
   * color on all four sides.
   */
  test(
    "[PG-V06] Forced colors keep a focus ring on every control",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openPagination }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openPagination("default");
      await expectForcedColorsFocusPainted(page, "default");
    },
  );
});

describe("unbounded variant", () => {
  test("[PG-V01] Keyboard focus paints a ring on every control at 1280px", async ({
    page,
    openPagination,
  }) => {
    await openPagination("unbounded");
    await expectFocusPaintedOnEveryControl(page, "unbounded");
  });
});

describe("buttons variant", () => {
  test("[PG-V01] Keyboard focus paints a ring on every control at 1280px", async ({
    page,
    openPagination,
  }) => {
    await openPagination("buttons");
    await expectFocusPaintedOnEveryControl(page, "buttons");
  });

  /**
   * Scenario: at 320px, Tab through every page button comparing screenshots
   * before and after each Tab.
   * Expected: every page button paints its focus ring color on all four
   * sides inside the viewport.
   */
  test(
    "[PG-V01-narrow] Keyboard focus paints a ring on every page at 320px",
    { tags: ["PG-PAGE-LIST-CLIPPED"] },
    async ({ page, openPagination }) => {
      await page.setViewportSize(narrowViewport);
      await openPagination("buttons");
      await expectFocusPaintedOnEveryControl(page, "buttons");
    },
  );

  test("[PG-V02] Focus rings have at least 3:1 contrast with their surroundings", async ({
    page,
    openPagination,
  }) => {
    await openPagination("buttons");
    await expectFocusRingContrastOnEveryControl(page, "buttons");
  });

  test("[PG-V03] Pagination text has at least 4.5:1 contrast idle, hovered and focused", async ({
    page,
    openPagination,
  }) => {
    await openPagination("buttons");
    await expectTextContrastInEachState(page, "buttons");
  });

  test("[PG-V04] The current page does not rely on color alone", async ({
    page,
    openPagination,
  }) => {
    await openPagination("buttons");
    await expectCurrentNotColorOnly(page);
  });

  test("[PG-V05] Arrow icons have at least 3:1 contrast with the background", async ({
    page,
    openPagination,
  }) => {
    await openPagination("buttons");
    await expectArrowIconContrast(page);
  });

  /**
   * Scenario: emulate forced colors at 1280px, move the pointer away, then
   * remove and restore the current page's usa-current class on the buttons
   * story, comparing the pixels of its item.
   * Expected: forced colors apply, and the current state still paints at
   * least 100 pixels that contrast at least 3:1 with the page without it.
   */
  test(
    "[PG-V06] Forced colors keep the current page distinct",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openPagination }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openPagination("buttons");
      await expectForcedColorsKeepCurrentDistinct(page);
    },
  );

  /**
   * Scenario: emulate forced colors at 1280px and Tab through every arrow
   * and page of the buttons story, comparing screenshots before and after
   * each Tab.
   * Expected: forced colors apply, and every control paints its focus ring
   * color on all four sides.
   */
  test(
    "[PG-V06] Forced colors keep a focus ring on every control",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openPagination }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openPagination("buttons");
      await expectForcedColorsFocusPainted(page, "buttons");
    },
  );
});

describe("test variant", () => {
  test("[PG-V01-narrow] Keyboard focus paints a ring on the single-page and four-page lists at 320px", async ({
    page,
    openPagination,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openPagination("test");
    await expectFocusPaintedOnEveryControl(page, "test", {
      navCount: shortLists.count,
    });
  });
});

describe("test-elements variant", () => {
  test("[PG-V01] Keyboard focus paints a ring on every control at 1280px", async ({
    page,
    openPagination,
  }) => {
    await openPagination("test-elements");
    await expectFocusPaintedOnEveryControl(page, "test-elements");
  });

  test("[PG-V02] Focus rings have at least 3:1 contrast with their surroundings", async ({
    page,
    openPagination,
  }) => {
    await openPagination("test-elements");
    await expectFocusRingContrastOnEveryControl(page, "test-elements");
  });
});
