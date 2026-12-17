import { describe } from "vitest";
import { test } from "#components/usa-banner/browser.mjs";
import { narrowViewport } from "#support/layout.mjs";
import {
  expectForcedColorsKeepClosedBanner,
  expectForcedColorsKeepClosedFocus,
  expectForcedColorsKeepOpenBanner,
} from "#components/usa-banner/paint.mjs";

/**
 * Scenario: emulate forced colors on each story, read the closed banner, Tab
 * to its button, then open the guidance.
 * Expected: text stays at least 4.5:1, the action text keeps its underline,
 * every icon keeps 3:1 against what is behind it and focus paints a ring.
 */
describe("forced colors", { tags: ["WEBKIT-FORCED-COLORS"] }, () => {
  describe("default variant", () => {
    test("[BN-V06] Forced colors keep the closed banner's text and chevron visible", async ({
      page,
      openBanner,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openBanner("default");
      await expectForcedColorsKeepClosedBanner(page);
    });

    test("[BN-V06-mobile] Forced colors keep the closed mobile banner's text and chevron visible", async ({
      page,
      openBanner,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await page.setViewportSize(narrowViewport);
      await openBanner("default");
      await expectForcedColorsKeepClosedBanner(page);
    });

    test("[BN-V07] Forced colors keep the open banner's guidance and icons visible", async ({
      page,
      openBanner,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openBanner("default");
      await expectForcedColorsKeepOpenBanner(page);
    });

    /**
     * Scenario: emulate forced colors on a 320px wide screen and open the
     * default story's guidance with the keyboard.
     * Expected: the open button's close icon, its only visible content once
     * the header action hides, keeps 3:1 against the page.
     */
    test(
      "[BN-V07-mobile] Forced colors keep the open mobile banner's guidance and icons visible",
      { tags: ["BN-CLOSE-ICON-FORCED-COLORS"] },
      async ({ page, openBanner }) => {
        await page.emulateMedia({ forcedColors: "active" });
        await page.setViewportSize(narrowViewport);
        await openBanner("default");
        await expectForcedColorsKeepOpenBanner(page);
      },
    );

    test("[BN-V08] Forced colors keep a focus ring on the closed banner's button", async ({
      page,
      openBanner,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openBanner("default");
      await expectForcedColorsKeepClosedFocus(page);
    });

    test("[BN-V08-mobile] Forced colors keep a focus ring on the closed mobile banner's button", async ({
      page,
      openBanner,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await page.setViewportSize(narrowViewport);
      await openBanner("default");
      await expectForcedColorsKeepClosedFocus(page);
    });
  });

  describe("default-spanish variant", () => {
    test("[BN-V06] Forced colors keep the closed banner's text and chevron visible", async ({
      page,
      openBanner,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openBanner("default-spanish");
      await expectForcedColorsKeepClosedBanner(page);
    });

    test("[BN-V07] Forced colors keep the open banner's guidance and icons visible", async ({
      page,
      openBanner,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openBanner("default-spanish");
      await expectForcedColorsKeepOpenBanner(page);
    });

    test("[BN-V08] Forced colors keep a focus ring on the closed banner's button", async ({
      page,
      openBanner,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openBanner("default-spanish");
      await expectForcedColorsKeepClosedFocus(page);
    });
  });

  describe("mil variant", () => {
    test("[BN-V06] Forced colors keep the closed banner's text and chevron visible", async ({
      page,
      openBanner,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openBanner("mil");
      await expectForcedColorsKeepClosedBanner(page);
    });

    test("[BN-V07] Forced colors keep the open banner's guidance and icons visible", async ({
      page,
      openBanner,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openBanner("mil");
      await expectForcedColorsKeepOpenBanner(page);
    });

    test("[BN-V08] Forced colors keep a focus ring on the closed banner's button", async ({
      page,
      openBanner,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openBanner("mil");
      await expectForcedColorsKeepClosedFocus(page);
    });
  });

  describe("mil-spanish variant", () => {
    test("[BN-V06] Forced colors keep the closed banner's text and chevron visible", async ({
      page,
      openBanner,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openBanner("mil-spanish");
      await expectForcedColorsKeepClosedBanner(page);
    });

    test("[BN-V07] Forced colors keep the open banner's guidance and icons visible", async ({
      page,
      openBanner,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openBanner("mil-spanish");
      await expectForcedColorsKeepOpenBanner(page);
    });

    test("[BN-V08] Forced colors keep a focus ring on the closed banner's button", async ({
      page,
      openBanner,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openBanner("mil-spanish");
      await expectForcedColorsKeepClosedFocus(page);
    });
  });

  describe("consumer web component example", () => {
    /**
     * Scenario: emulate forced colors on the web component at desktop width
     * and read the closed banner.
     * Expected: the button's chevron, beside its action text, keeps 3:1
     * against the page, as the text does.
     */
    test(
      "[BN-V06] Forced colors keep the closed banner's text and chevron visible",
      { tags: ["BN-WEB-COMPONENT-CHEVRON-FORCED-COLORS"] },
      async ({ page, openBanner }) => {
        await page.emulateMedia({ forcedColors: "active" });
        await openBanner("web-component");
        await expectForcedColorsKeepClosedBanner(page);
      },
    );

    test("[BN-V06-mobile] Forced colors keep the closed mobile banner's text and chevron visible", async ({
      page,
      openBanner,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await page.setViewportSize(narrowViewport);
      await openBanner("web-component");
      await expectForcedColorsKeepClosedBanner(page);
    });

    test("[BN-V07] Forced colors keep the open banner's guidance and icons visible", async ({
      page,
      openBanner,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openBanner("web-component");
      await expectForcedColorsKeepOpenBanner(page);
    });

    /**
     * Scenario: emulate forced colors on a 320px wide screen and open the
     * web component's guidance with the keyboard.
     * Expected: the open button's close icon, its only visible content once
     * the header action hides, keeps 3:1 against the page.
     */
    test(
      "[BN-V07-mobile] Forced colors keep the open mobile banner's guidance and icons visible",
      { tags: ["BN-CLOSE-ICON-FORCED-COLORS"] },
      async ({ page, openBanner }) => {
        await page.emulateMedia({ forcedColors: "active" });
        await page.setViewportSize(narrowViewport);
        await openBanner("web-component");
        await expectForcedColorsKeepOpenBanner(page);
      },
    );

    test("[BN-V08] Forced colors keep a focus ring on the closed banner's button", async ({
      page,
      openBanner,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openBanner("web-component");
      await expectForcedColorsKeepClosedFocus(page);
    });

    test("[BN-V08-mobile] Forced colors keep a focus ring on the closed mobile banner's button", async ({
      page,
      openBanner,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await page.setViewportSize(narrowViewport);
      await openBanner("web-component");
      await expectForcedColorsKeepClosedFocus(page);
    });
  });
});
