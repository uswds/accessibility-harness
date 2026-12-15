import { describe } from "vitest";
import { test } from "#components/usa-icon/browser.mjs";
import { expectForcedColorsApplied } from "#support/forced-colors.mjs";
import {
  expectBorderContrast,
  expectEachTextContrast,
  expectFocusRingContrastOnFocused,
  expectFocusRingPainted,
  expectTextContrast,
} from "#support/color.mjs";
import { tabTo } from "#support/focus.mjs";
import {
  expectIconPainted,
  expectIconsPainted,
  sampledTiles,
} from "#components/usa-icon/paint.mjs";
import { copyButtons, filterField } from "#components/usa-icon/gallery.mjs";

/** The controls example's button and link, each holding one icon. */
const iconControls = (page) => page.locator("#icon-example :is(button, a)");

/**
 * The gallery's text: the filter label, the icon count and hint, and each
 * tile's icon name.
 */
const galleryText = (page) =>
  page.locator(
    "#icon-example :is(label, p[aria-live], .icon-example button span)",
  );

/**
 * The sizes story's text: both paragraphs, the table caption, the column
 * headers and the code in each row.
 */
const sizesText = (page) =>
  page.locator("#icon-example :is(p, caption, thead th, code)");

// The default gallery holds 243 icons. Its focus checks screenshot the filter
// and each sampled copy button, and its text check measures every tile's icon
// name, 245 elements and more. On the CI runner these have taken six times as
// long as locally, in Firefox 10 to 18 seconds and once past the 20 second
// default. The ceiling is at least 20 times the slowest local run, under 3
// seconds in macOS Firefox.
const galleryTimeout = 60000;

/**
 * Scenario: rest the pointer on each of `targets` at `indexes` in turn, each
 * holding the icon at the same index.
 * Expected: the icon paints with at least 3:1 contrast against the hovered
 * background, in the color its hovered text takes.
 */
async function expectHoveredIconsPainted(page, targets, indexes) {
  for (const index of indexes) {
    await targets.nth(index).hover();
    await expectIconPainted(page, index, { textColor: true });
  }
}

/**
 * Scenario: Tab from the sentinel before the gallery to the filter field,
 * then to the first, middle and last copy button, each scrolled to the
 * middle of the viewport once focused.
 * Expected: `check` passes on each focused control.
 */
async function forEachFocusedControl(page, check) {
  const buttons = copyButtons(page);
  const targets = [
    filterField(page),
    ...sampledTiles.map((index) => buttons.nth(index)),
  ];
  await page.locator("#before-icon").focus();
  for (const target of targets) {
    await tabTo(page, target, { limit: 250 });
    await target.evaluate((element) =>
      element.scrollIntoView({ block: "center" }),
    );
    await check(target);
  }
}

/**
 * Scenario: Tab to each sampled control.
 * Expected: its focus ring is painted on all four sides.
 */
const expectFocusRingsPainted = (page) =>
  forEachFocusedControl(page, (target) => expectFocusRingPainted(page, target));

/**
 * Scenario: Tab to each sampled control.
 * Expected: its focus ring contrasts at least 3:1 with the surface inside
 * and outside it.
 */
const expectFocusRingsContrast = (page) =>
  forEachFocusedControl(page, () => expectFocusRingContrastOnFocused(page));

/**
 * Scenario: Tab to the first copy button and press Enter, so the pointer
 * never rests on a tile.
 * Expected: the copied message has at least 4.5:1 contrast with its tile.
 */
async function expectCopiedMessageContrast(page) {
  await tabTo(page, copyButtons(page).first(), { from: "#before-icon" });
  await page.keyboard.press("Enter");
  await expectTextContrast(page.locator("#icon-copy-notice"));
}

/**
 * Scenario: rest the pointer on each sampled copy button, then click it.
 * Expected: the hovered tile's icon name, then its copied message, each has
 * at least 4.5:1 contrast with the hovered background.
 */
async function expectHoveredTextContrast(page) {
  for (const index of sampledTiles) {
    const button = copyButtons(page).nth(index);
    await button.hover();
    await expectTextContrast(button.locator("span"), { state: "hovered" });
    await button.click();
    await expectTextContrast(page.locator("#icon-copy-notice"), {
      state: "hovered",
    });
  }
}

describe("default variant", () => {
  test("[IC-V01] Each icon has at least 3:1 contrast with its background", async ({
    page,
    openIcon,
  }) => {
    await openIcon("default");
    await expectIconsPainted(page, { count: 243 });
  });

  /**
   * Scenario: rest the pointer on the first, middle and last copy button.
   * Expected: each tile's icon paints at least 3:1 against the hovered tile,
   * in its hovered text color.
   */
  test("[IC-V01-hover] Each icon has at least 3:1 contrast when hovered", async ({
    page,
    openIcon,
  }) => {
    await openIcon("default");
    await expectHoveredIconsPainted(page, copyButtons(page), sampledTiles);
  });

  test(
    "[IC-V03] Keyboard focus paints a ring on the filter and each sampled copy button",
    { timeout: galleryTimeout },
    async ({ page, openIcon }) => {
      await openIcon("default");
      await expectFocusRingsPainted(page);
    },
  );

  test(
    "[IC-V04] The focus ring has at least 3:1 contrast on the filter and each sampled copy button",
    { timeout: galleryTimeout },
    async ({ page, openIcon }) => {
      await openIcon("default");
      await expectFocusRingsContrast(page);
    },
  );

  /**
   * Scenario: measure the filter label, the icon count and hint and every
   * tile's icon name, then show the first tile's copied message from the
   * keyboard.
   * Expected: each has at least 4.5:1 contrast with its background.
   */
  test(
    "[IC-V05] Text has at least 4.5:1 contrast",
    { timeout: galleryTimeout },
    async ({ page, openIcon }) => {
      await openIcon("default");
      await expectEachTextContrast(galleryText(page), { minimumCount: 245 });
      await expectCopiedMessageContrast(page);
    },
  );

  test("[IC-V05-hover] Text has at least 4.5:1 contrast when hovered", async ({
    page,
    openIcon,
  }) => {
    await openIcon("default");
    await expectHoveredTextContrast(page);
  });

  test("[IC-V06] The filter field border has at least 3:1 contrast", async ({
    page,
    openIcon,
  }) => {
    await openIcon("default");
    await expectBorderContrast(filterField(page));
  });
});

describe("sizes variant", () => {
  test("[IC-V01] Each icon has at least 3:1 contrast with its background", async ({
    page,
    openIcon,
  }) => {
    await openIcon("sizes");
    await expectIconsPainted(page, { count: 9 });
  });

  /**
   * Scenario: measure both paragraphs, the table caption, each column header
   * and the code in every table cell.
   * Expected: each has at least 4.5:1 contrast with its background.
   */
  test("[IC-V05] Text has at least 4.5:1 contrast", async ({
    page,
    openIcon,
  }) => {
    await openIcon("sizes");
    await expectEachTextContrast(sizesText(page), { minimumCount: 28 });
  });
});

describe("consumer standalone example", () => {
  test("[IC-V01] Each icon has at least 3:1 contrast with its background", async ({
    page,
    openIcon,
  }) => {
    await openIcon("standalone");
    await expectIconsPainted(page, { count: 4 });
  });
});

describe("consumer controls example", () => {
  test("[IC-V01] Each icon has at least 3:1 contrast with its background", async ({
    page,
    openIcon,
  }) => {
    await openIcon("controls");
    await expectIconsPainted(page, { count: 2 });
  });

  test("[IC-V01-hover] Each icon has at least 3:1 contrast when hovered", async ({
    page,
    openIcon,
  }) => {
    await openIcon("controls");
    await expectHoveredIconsPainted(page, iconControls(page), [0, 1]);
  });
});

/**
 * Scenario: emulate forced colors, check that the browser substitutes system
 * colors, then measure every icon.
 * Expected: each icon paints its symbol in its own forced text color, with
 * at least 3:1 contrast against the background around it.
 */
describe(
  "default variant in forced colors",
  { tags: ["WEBKIT-FORCED-COLORS"] },
  () => {
    test("[IC-V02] Forced colors keep each icon painted in its text color", async ({
      page,
      openIcon,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openIcon("default");
      await expectForcedColorsApplied(page);
      await expectIconsPainted(page, { count: 243, textColor: true });
    });
  },
);

/**
 * Scenario: emulate forced colors, check that the browser substitutes system
 * colors, then measure every icon.
 * Expected: each icon paints its symbol in its own forced text color, with
 * at least 3:1 contrast against the background around it.
 */
describe(
  "sizes variant in forced colors",
  { tags: ["WEBKIT-FORCED-COLORS"] },
  () => {
    test("[IC-V02] Forced colors keep each icon painted in its text color", async ({
      page,
      openIcon,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openIcon("sizes");
      await expectForcedColorsApplied(page);
      await expectIconsPainted(page, { count: 9, textColor: true });
    });
  },
);

/**
 * Scenario: emulate forced colors, check that the browser substitutes system
 * colors, then measure every icon.
 * Expected: each icon paints its symbol in its own forced text color, with
 * at least 3:1 contrast against the background around it.
 */
describe(
  "consumer standalone example in forced colors",
  { tags: ["WEBKIT-FORCED-COLORS"] },
  () => {
    test("[IC-V02] Forced colors keep each icon painted in its text color", async ({
      page,
      openIcon,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openIcon("standalone");
      await expectForcedColorsApplied(page);
      await expectIconsPainted(page, { count: 4, textColor: true });
    });
  },
);

/**
 * Scenario: emulate forced colors, check that the browser substitutes system
 * colors, then measure every icon.
 * Expected: each icon paints its symbol in its own forced text color, with
 * at least 3:1 contrast against the background around it.
 */
describe(
  "consumer controls example in forced colors",
  { tags: ["WEBKIT-FORCED-COLORS"] },
  () => {
    test("[IC-V02] Forced colors keep each icon painted in its text color", async ({
      page,
      openIcon,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openIcon("controls");
      await expectForcedColorsApplied(page);
      await expectIconsPainted(page, { count: 2, textColor: true });
    });
  },
);
