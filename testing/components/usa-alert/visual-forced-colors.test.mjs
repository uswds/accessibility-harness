import { describe } from "vitest";
import { test } from "#components/usa-alert/browser.mjs";
import {
  expectForcedColorsKeepIcon,
  expectForcedColorsKeepTextAndFocus,
} from "#components/usa-alert/assertions.mjs";

describe("emergency variant", () => {
  /**
   * Scenario: with forced colors emulated, read the emergency alert's text
   * colors, look for the link's underline and Tab through every link at 1280px
   * and 320px.
   * Expected: forced colors apply, the text keeps its contrast, the link keeps
   * its underline and every link paints a focus ring on all four sides, line
   * by line where a link wraps.
   */
  test(
    "[AL-V06] Forced colors keep the text readable, the link underlined and a focus ring on every link",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openAlert }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openAlert("emergency");
      await expectForcedColorsKeepTextAndFocus(page, "emergency");
    },
  );

  /**
   * The icon is a background color shown through a mask, and forced colors turn
   * that background color into the page background color.
   * Scenario: with forced colors emulated, screenshot the emergency alert's
   * body with and without its type icon.
   * Expected: forced colors apply and the icon is still painted at 3:1 or more
   * against the forced background.
   * Source: https://www.w3.org/TR/css-color-adjust-1/#forced-colors-properties
   */
  test(
    "[AL-V07] Forced colors keep the type icon visible",
    { tags: ["AL-ICON-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openAlert }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openAlert("emergency");
      await expectForcedColorsKeepIcon(page, "emergency");
    },
  );
});

describe("error variant", () => {
  /**
   * Scenario: with forced colors emulated, read the error alert's text colors,
   * look for the link's underline and Tab through every link at 1280px and
   * 320px.
   * Expected: forced colors apply, the text keeps its contrast, the link
   * keeps its underline and every link paints a focus ring on all four
   * sides, line by line where a link wraps.
   */
  test(
    "[AL-V06] Forced colors keep the text readable, the link underlined and a focus ring on every link",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openAlert }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openAlert("error");
      await expectForcedColorsKeepTextAndFocus(page, "error");
    },
  );

  /**
   * The icon is a background color shown through a mask, and forced colors turn
   * that background color into the page background color.
   * Scenario: with forced colors emulated, screenshot the error alert's body
   * with and without its type icon.
   * Expected: forced colors apply and the icon is still painted at 3:1 or more
   * against the forced background.
   * Source: https://www.w3.org/TR/css-color-adjust-1/#forced-colors-properties
   */
  test(
    "[AL-V07] Forced colors keep the type icon visible",
    { tags: ["AL-ICON-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openAlert }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openAlert("error");
      await expectForcedColorsKeepIcon(page, "error");
    },
  );
});

describe("info variant", () => {
  /**
   * The icon is a background color shown through a mask, and forced colors turn
   * that background color into the page background color.
   * Scenario: with forced colors emulated, screenshot the info alert's body
   * with and without its type icon.
   * Expected: forced colors apply and the icon is still painted at 3:1 or more
   * against the forced background.
   * Source: https://www.w3.org/TR/css-color-adjust-1/#forced-colors-properties
   */
  test(
    "[AL-V07] Forced colors keep the type icon visible",
    { tags: ["AL-ICON-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openAlert }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openAlert("info");
      await expectForcedColorsKeepIcon(page, "info");
    },
  );
});

describe("no-header variant", () => {
  /**
   * The icon is a background color shown through a mask, and forced colors turn
   * that background color into the page background color.
   * Scenario: with forced colors emulated, screenshot the no-header alert's
   * body with and without its type icon.
   * Expected: forced colors apply and the icon is still painted at 3:1 or more
   * against the forced background.
   * Source: https://www.w3.org/TR/css-color-adjust-1/#forced-colors-properties
   */
  test(
    "[AL-V07] Forced colors keep the type icon visible",
    { tags: ["AL-ICON-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openAlert }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openAlert("no-header");
      await expectForcedColorsKeepIcon(page, "no-header");
    },
  );
});

describe("slim variant", () => {
  /**
   * The icon is a background color shown through a mask, and forced colors turn
   * that background color into the page background color.
   * Scenario: with forced colors emulated, screenshot the slim alert's body
   * with and without its type icon.
   * Expected: forced colors apply and the icon is still painted at 3:1 or more
   * against the forced background.
   * Source: https://www.w3.org/TR/css-color-adjust-1/#forced-colors-properties
   */
  test(
    "[AL-V07] Forced colors keep the type icon visible",
    { tags: ["AL-ICON-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openAlert }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openAlert("slim");
      await expectForcedColorsKeepIcon(page, "slim");
    },
  );
});

describe("success variant", () => {
  /**
   * The icon is a background color shown through a mask, and forced colors turn
   * that background color into the page background color.
   * Scenario: with forced colors emulated, screenshot the success alert's body
   * with and without its type icon.
   * Expected: forced colors apply and the icon is still painted at 3:1 or more
   * against the forced background.
   * Source: https://www.w3.org/TR/css-color-adjust-1/#forced-colors-properties
   */
  test(
    "[AL-V07] Forced colors keep the type icon visible",
    { tags: ["AL-ICON-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openAlert }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openAlert("success");
      await expectForcedColorsKeepIcon(page, "success");
    },
  );
});

describe("warning variant", () => {
  /**
   * The icon is a background color shown through a mask, and forced colors turn
   * that background color into the page background color.
   * Scenario: with forced colors emulated, screenshot the warning alert's body
   * with and without its type icon.
   * Expected: forced colors apply and the icon is still painted at 3:1 or more
   * against the forced background.
   * Source: https://www.w3.org/TR/css-color-adjust-1/#forced-colors-properties
   */
  test(
    "[AL-V07] Forced colors keep the type icon visible",
    { tags: ["AL-ICON-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openAlert }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openAlert("warning");
      await expectForcedColorsKeepIcon(page, "warning");
    },
  );
});

describe("test variant", () => {
  /**
   * Scenario: with forced colors emulated, read the test alert's text colors,
   * look for the link's underline and Tab through every link at 1280px and
   * 320px.
   * Expected: forced colors apply, the text keeps its contrast, the link
   * keeps its underline and every link paints a focus ring on all four
   * sides, line by line where a link wraps.
   */
  test(
    "[AL-V06] Forced colors keep the text readable, the link underlined and a focus ring on every link",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openAlert }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openAlert("test");
      await expectForcedColorsKeepTextAndFocus(page, "test");
    },
  );
});
