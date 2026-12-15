import { describe } from "vitest";
import { test, expect } from "#components/usa-footer/browser.mjs";
import { expectEachTextContrast, expectTextContrast } from "#support/color.mjs";
import { expectForcedColorsApplied } from "#support/forced-colors.mjs";
import { desktopContext } from "#support/isolation.mjs";
import { narrowViewport } from "#support/layout.mjs";
import {
  resizeFooter,
  signupField,
  textBlocks,
} from "#components/usa-footer/footer.mjs";
import {
  expectFocusPaintedOnEveryControl,
  expectFocusRingContrastOn,
} from "#components/usa-footer/assertions.mjs";
import {
  expectChevronsShowState,
  expectFieldBorderContrast,
  expectSocialIconsContrast,
} from "#components/usa-footer/paint.mjs";

const textLinks = ".usa-footer a:not(.usa-social-link)";

/**
 * Scenario: with an address typed into any sign-up field, at 1280px and at
 * 320px, measure every shown text block, then hover each text link at 1280px.
 * Expected: text has at least 4.5:1 contrast with its background, or 3:1 for
 * large headings, idle and hovered.
 */
async function expectFooterTextContrast(page) {
  if (await page.locator(signupField).count())
    await page.locator(signupField).fill("name@example.com");
  const text = page.locator(`${textBlocks}, ${signupField}`);
  for (const viewport of [narrowViewport, desktopContext.viewport]) {
    await resizeFooter(page, viewport);
    await expectEachTextContrast(text, {
      largeText: true,
      state: `${viewport.width}px`,
      minimumCount: 8,
    });
  }
  for (const link of await page.locator(textLinks).all()) {
    await link.hover();
    await expectTextContrast(link, { state: "hovered" });
  }
  await page.mouse.move(0, 0);
}

/**
 * Scenario: read the text decoration of every text link.
 * Expected: each is underlined, so links do not rely on color to stand out
 * from the headings and text around them.
 */
async function expectTextLinksUnderlined(page) {
  const links = await page.locator(textLinks).all();
  expect(links.length, "Text links").toBeGreaterThanOrEqual(7);
  for (const [index, link] of links.entries())
    expect(
      await link.evaluate(
        (element) => getComputedStyle(element).textDecorationLine,
      ),
      `Text decoration of footer text link ${index + 1}`,
    ).toContain("underline");
}

/**
 * Scenario: with forced colors emulated, Tab through every control at the
 * test's viewport, and with `collapsed` through the 320px big footer, opening
 * each section, comparing screenshots before and after each Tab. `kinds`
 * limits the check to the controls of those kinds.
 * Expected: forced colors apply and each checked control paints its focus
 * ring on all four sides.
 */
async function expectForcedColorsFocusPainted(page, variant, options) {
  await expectForcedColorsApplied(page);
  await expectFocusPaintedOnEveryControl(page, variant, options);
}

/**
 * Scenario: with forced colors emulated, remove each social icon comparing
 * the pixels, read the sign-up field's border, and at 320px remove each
 * section chevron closed and open.
 * Expected: forced colors apply, each icon and the border contrast at least
 * 3:1 with what they sit on, and each chevron with its button, pointing
 * right closed and down open.
 */
async function expectForcedColorsGraphicsVisible(page) {
  await expectForcedColorsApplied(page);
  await expectSocialIconsContrast(page);
  await expectFieldBorderContrast(page);
  await resizeFooter(page, narrowViewport);
  await expectChevronsShowState(page);
}

describe("default variant", () => {
  test("[FT-V01] Keyboard focus paints a ring on every control", async ({
    page,
    openFooter,
  }) => {
    await openFooter("default");
    await expectFocusPaintedOnEveryControl(page, "default");
  });

  /**
   * Scenario: at 320px, Tab through the footer comparing screenshots before
   * and after each Tab onto a navigation link.
   * Expected: each navigation link paints its focus ring color on all four
   * sides.
   */
  test(
    "[FT-V01-mobile] Keyboard focus paints a ring on each navigation link at 320px",
    { tags: ["FT-PRIMARY-LINK-FOCUS-CLIPPED"] },
    async ({ page, openFooter }) => {
      await page.setViewportSize(narrowViewport);
      await openFooter("default");
      await expectFocusPaintedOnEveryControl(page, "default", {
        kinds: ["primary"],
      });
    },
  );

  test("[FT-V01-mobile] Keyboard focus paints a ring on the return, social and contact links at 320px", async ({
    page,
    openFooter,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openFooter("default");
    await expectFocusPaintedOnEveryControl(page, "default", {
      kinds: ["return", "social", "contact"],
    });
  });

  test("[FT-V02] The return link's focus ring has at least 3:1 contrast", async ({
    page,
    openFooter,
  }) => {
    await openFooter("default");
    await expectFocusRingContrastOn(page, "default", ["return"]);
  });

  /**
   * Scenario: Tab through the footer, sampling the pixels just inside and
   * just outside the focus ring of each navigation and contact link.
   * Expected: each ring contrasts at least 3:1 with both.
   */
  test(
    "[FT-V02] Navigation and contact link focus rings have at least 3:1 contrast",
    { tags: ["FT-FOCUS-CONTRAST"] },
    async ({ page, openFooter }) => {
      await openFooter("default");
      await expectFocusRingContrastOn(page, "default", ["primary", "contact"]);
    },
  );

  /**
   * Scenario: Tab through the footer, sampling the pixels just inside and
   * just outside the focus ring of each social link.
   * Expected: each ring contrasts at least 3:1 with both.
   */
  test(
    "[FT-V02] Social link focus rings have at least 3:1 contrast",
    { tags: ["FT-SOCIAL-LINK-FOCUS-CONTRAST"] },
    async ({ page, openFooter }) => {
      await openFooter("default");
      await expectFocusRingContrastOn(page, "default", ["social"]);
    },
  );

  test("[FT-V03] Text has at least 4.5:1 contrast at 1280px and 320px", async ({
    page,
    openFooter,
  }) => {
    await openFooter("default");
    await expectFooterTextContrast(page);
  });

  test("[FT-V04] Text links are underlined", async ({ page, openFooter }) => {
    await openFooter("default");
    await expectTextLinksUnderlined(page);
  });

  test("[FT-V06] Social icons have at least 3:1 contrast", async ({
    page,
    openFooter,
  }) => {
    await openFooter("default");
    await expectSocialIconsContrast(page);
  });

  /**
   * Scenario: with forced colors emulated, Tab through every control at
   * 1280px comparing screenshots before and after each Tab.
   * Expected: forced colors apply and each control paints its focus ring on
   * all four sides.
   */
  test(
    "[FT-V07] Forced colors keep a focus ring on every control",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openFooter }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openFooter("default");
      await expectForcedColorsFocusPainted(page, "default");
    },
  );

  /**
   * Scenario: with forced colors emulated at 320px, Tab through the footer
   * comparing screenshots before and after each Tab onto a navigation link.
   * Expected: forced colors apply and each navigation link paints its focus
   * ring on all four sides.
   */
  test(
    "[FT-V07] Forced colors keep a focus ring on each navigation link at 320px",
    { tags: ["FT-PRIMARY-LINK-FOCUS-CLIPPED", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openFooter }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await page.setViewportSize(narrowViewport);
      await openFooter("default");
      await expectForcedColorsFocusPainted(page, "default", {
        kinds: ["primary"],
      });
    },
  );

  /**
   * Scenario: with forced colors emulated at 320px, Tab through the footer
   * comparing screenshots before and after each Tab onto the return, social
   * and contact links.
   * Expected: forced colors apply and each of those links paints its focus
   * ring on all four sides.
   */
  test(
    "[FT-V07] Forced colors keep a focus ring on the return, social and contact links at 320px",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openFooter }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await page.setViewportSize(narrowViewport);
      await openFooter("default");
      await expectForcedColorsFocusPainted(page, "default", {
        kinds: ["return", "social", "contact"],
      });
    },
  );

  /**
   * Scenario: with forced colors emulated, remove each social icon comparing
   * the pixels.
   * Expected: forced colors apply and each icon contrasts at least 3:1 with
   * the link it sits on.
   */
  test(
    "[FT-V08] Forced colors keep social icons visible",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openFooter }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openFooter("default");
      await expectForcedColorsApplied(page);
      await expectSocialIconsContrast(page);
    },
  );

  /**
   * Scenario: with forced colors emulated, Tab through the footer sampling
   * the pixels just inside and just outside each social link's focus ring.
   * Expected: forced colors apply and each ring contrasts at least 3:1 with
   * both.
   */
  test(
    "[FT-V09] Forced colors keep social link focus rings at 3:1 contrast",
    { tags: ["FT-SOCIAL-LINK-FOCUS-CONTRAST", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openFooter }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openFooter("default");
      await expectForcedColorsApplied(page);
      await expectFocusRingContrastOn(page, "default", ["social"]);
    },
  );
});

describe("big variant", () => {
  test("[FT-V01] Keyboard focus paints a ring on every control", async ({
    page,
    openFooter,
  }) => {
    await openFooter("big");
    await expectFocusPaintedOnEveryControl(page, "big");
  });

  test("[FT-V01-mobile] Keyboard focus paints a ring on every control at 320px", async ({
    page,
    openFooter,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openFooter("big");
    await expectFocusPaintedOnEveryControl(page, "big", { collapsed: true });
  });

  test("[FT-V02] The return link's focus ring has at least 3:1 contrast", async ({
    page,
    openFooter,
  }) => {
    await openFooter("big");
    await expectFocusRingContrastOn(page, "big", ["return"]);
  });

  /**
   * Scenario: Tab through the footer, sampling the pixels just inside and
   * just outside the focus ring of each navigation and contact link.
   * Expected: each ring contrasts at least 3:1 with both.
   */
  test(
    "[FT-V02] Navigation and contact link focus rings have at least 3:1 contrast",
    { tags: ["FT-FOCUS-CONTRAST"] },
    async ({ page, openFooter }) => {
      await openFooter("big");
      await expectFocusRingContrastOn(page, "big", ["secondary", "contact"]);
    },
  );

  /**
   * Scenario: Tab onto the sign-up field and button, sampling the pixels
   * just inside and just outside each focus ring.
   * Expected: each ring contrasts at least 3:1 with both.
   */
  test(
    "[FT-V02] Sign-up field and button focus rings have at least 3:1 contrast",
    { tags: ["FT-FOCUS-CONTRAST"] },
    async ({ page, openFooter }) => {
      await openFooter("big");
      await expectFocusRingContrastOn(page, "big", ["field", "submit"]);
    },
  );

  /**
   * Scenario: Tab through the footer, sampling the pixels just inside and
   * just outside the focus ring of each social link.
   * Expected: each ring contrasts at least 3:1 with both.
   */
  test(
    "[FT-V02] Social link focus rings have at least 3:1 contrast",
    { tags: ["FT-SOCIAL-LINK-FOCUS-CONTRAST"] },
    async ({ page, openFooter }) => {
      await openFooter("big");
      await expectFocusRingContrastOn(page, "big", ["social"]);
    },
  );

  /**
   * Scenario: at 320px, Tab onto each section button, sampling the pixels
   * just inside and just outside its focus ring.
   * Expected: each ring contrasts at least 3:1 with both.
   */
  test(
    "[FT-V02-mobile] Section button focus rings have at least 3:1 contrast at 320px",
    { tags: ["FT-FOCUS-CONTRAST"] },
    async ({ page, openFooter }) => {
      await page.setViewportSize(narrowViewport);
      await openFooter("big");
      await expectFocusRingContrastOn(page, "big", ["topic"], {
        collapsed: true,
      });
    },
  );

  test("[FT-V03] Text has at least 4.5:1 contrast at 1280px and 320px", async ({
    page,
    openFooter,
  }) => {
    await openFooter("big");
    await expectFooterTextContrast(page);
  });

  test("[FT-V04] Text links are underlined", async ({ page, openFooter }) => {
    await openFooter("big");
    await expectTextLinksUnderlined(page);
  });

  test("[FT-V05] Section chevrons have at least 3:1 contrast and turn when opened", async ({
    page,
    openFooter,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openFooter("big");
    await expectChevronsShowState(page);
  });

  test("[FT-V06] Social icons and the sign-up field border have at least 3:1 contrast", async ({
    page,
    openFooter,
  }) => {
    await openFooter("big");
    await expectSocialIconsContrast(page);
    await expectFieldBorderContrast(page);
  });

  /**
   * Scenario: with forced colors emulated, Tab through every control at
   * 1280px comparing screenshots before and after each Tab.
   * Expected: forced colors apply and each control paints its focus ring on
   * all four sides.
   */
  test(
    "[FT-V07] Forced colors keep a focus ring on every control",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openFooter }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openFooter("big");
      await expectForcedColorsFocusPainted(page, "big");
    },
  );

  /**
   * Scenario: with forced colors emulated at 320px, Tab through every
   * control, opening each section, comparing screenshots before and after
   * each Tab.
   * Expected: forced colors apply and each control, section buttons
   * included, paints its focus ring on all four sides.
   */
  test(
    "[FT-V07] Forced colors keep a focus ring on every control at 320px",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openFooter }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await page.setViewportSize(narrowViewport);
      await openFooter("big");
      await expectForcedColorsFocusPainted(page, "big", { collapsed: true });
    },
  );

  /**
   * Scenario: with forced colors emulated, remove each social icon, read the
   * sign-up field's border, and at 320px remove each section chevron closed
   * and open.
   * Expected: forced colors apply, each graphic contrasts at least 3:1 with
   * what it sits on and each chevron points right closed and down open.
   */
  test(
    "[FT-V08] Forced colors keep social icons, section chevrons and the field border visible",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openFooter }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openFooter("big");
      await expectForcedColorsGraphicsVisible(page);
    },
  );

  /**
   * Scenario: with forced colors emulated, Tab through the footer sampling
   * the pixels just inside and just outside each social link's focus ring.
   * Expected: forced colors apply and each ring contrasts at least 3:1 with
   * both.
   */
  test(
    "[FT-V09] Forced colors keep social link focus rings at 3:1 contrast",
    { tags: ["FT-SOCIAL-LINK-FOCUS-CONTRAST", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openFooter }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openFooter("big");
      await expectForcedColorsApplied(page);
      await expectFocusRingContrastOn(page, "big", ["social"]);
    },
  );
});

describe("slim variant", () => {
  test("[FT-V01] Keyboard focus paints a ring on every control", async ({
    page,
    openFooter,
  }) => {
    await openFooter("slim");
    await expectFocusPaintedOnEveryControl(page, "slim");
  });

  /**
   * Scenario: at 320px, Tab through the footer comparing screenshots before
   * and after each Tab onto a navigation link.
   * Expected: each navigation link paints its focus ring color on all four
   * sides.
   */
  test(
    "[FT-V01-mobile] Keyboard focus paints a ring on each navigation link at 320px",
    { tags: ["FT-PRIMARY-LINK-FOCUS-CLIPPED"] },
    async ({ page, openFooter }) => {
      await page.setViewportSize(narrowViewport);
      await openFooter("slim");
      await expectFocusPaintedOnEveryControl(page, "slim", {
        kinds: ["primary"],
      });
    },
  );

  test("[FT-V01-mobile] Keyboard focus paints a ring on the return and contact links at 320px", async ({
    page,
    openFooter,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openFooter("slim");
    await expectFocusPaintedOnEveryControl(page, "slim", {
      kinds: ["return", "contact"],
    });
  });

  test("[FT-V02] The return link's focus ring has at least 3:1 contrast", async ({
    page,
    openFooter,
  }) => {
    await openFooter("slim");
    await expectFocusRingContrastOn(page, "slim", ["return"]);
  });

  /**
   * Scenario: Tab through the footer, sampling the pixels just inside and
   * just outside the focus ring of each navigation and contact link.
   * Expected: each ring contrasts at least 3:1 with both.
   */
  test(
    "[FT-V02] Navigation and contact link focus rings have at least 3:1 contrast",
    { tags: ["FT-FOCUS-CONTRAST"] },
    async ({ page, openFooter }) => {
      await openFooter("slim");
      await expectFocusRingContrastOn(page, "slim", ["primary", "contact"]);
    },
  );

  test("[FT-V03] Text has at least 4.5:1 contrast at 1280px and 320px", async ({
    page,
    openFooter,
  }) => {
    await openFooter("slim");
    await expectFooterTextContrast(page);
  });

  test("[FT-V04] Text links are underlined", async ({ page, openFooter }) => {
    await openFooter("slim");
    await expectTextLinksUnderlined(page);
  });

  /**
   * Scenario: with forced colors emulated, Tab through every control at
   * 1280px comparing screenshots before and after each Tab.
   * Expected: forced colors apply and each control paints its focus ring on
   * all four sides.
   */
  test(
    "[FT-V07] Forced colors keep a focus ring on every control",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openFooter }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openFooter("slim");
      await expectForcedColorsFocusPainted(page, "slim");
    },
  );

  /**
   * Scenario: with forced colors emulated at 320px, Tab through the footer
   * comparing screenshots before and after each Tab onto a navigation link.
   * Expected: forced colors apply and each navigation link paints its focus
   * ring on all four sides.
   */
  test(
    "[FT-V07] Forced colors keep a focus ring on each navigation link at 320px",
    { tags: ["FT-PRIMARY-LINK-FOCUS-CLIPPED", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openFooter }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await page.setViewportSize(narrowViewport);
      await openFooter("slim");
      await expectForcedColorsFocusPainted(page, "slim", {
        kinds: ["primary"],
      });
    },
  );

  /**
   * Scenario: with forced colors emulated at 320px, Tab through the footer
   * comparing screenshots before and after each Tab onto the return and
   * contact links.
   * Expected: forced colors apply and each of those links paints its focus
   * ring on all four sides.
   */
  test(
    "[FT-V07] Forced colors keep a focus ring on the return and contact links at 320px",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openFooter }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await page.setViewportSize(narrowViewport);
      await openFooter("slim");
      await expectForcedColorsFocusPainted(page, "slim", {
        kinds: ["return", "contact"],
      });
    },
  );
});
