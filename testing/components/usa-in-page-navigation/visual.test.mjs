import { describe } from "vitest";
import { test, expect } from "#components/usa-in-page-navigation/browser.mjs";
import {
  expectEachTextContrast,
  expectPaintContrast,
  expectTextContrast,
  expectVisitedTextContrast,
  paintRemovedBy,
} from "#support/color.mjs";
import { expectForcedColorsApplied } from "#support/forced-colors.mjs";
import { settleScroll } from "#support/isolation.mjs";
import {
  currentLink,
  expectCurrentLink,
  linkLabels,
  navLinks,
  sectionFor,
  titleHeading,
} from "#components/usa-in-page-navigation/navigation.mjs";
import {
  expectForcedColorsCurrentVisible,
  expectNavigationFocusPainted,
  expectNavigationRingContrast,
} from "#components/usa-in-page-navigation/paint.mjs";

const hideCurrentBar =
  ".usa-in-page-nav__link.usa-current::after { display: none !important; }";

const hideBarOnItem = (index) =>
  `.usa-in-page-nav__item:nth-child(${index + 1}) > .usa-in-page-nav__link::after { display: none !important; }`;

/**
 * Scenario: the title, each link idle and hovered, and the current link.
 * Expected: all text is at least 4.5:1 against its background.
 */
async function expectTextContrastInEachState(page, variant) {
  await expectTextContrast(titleHeading(page));
  await expectEachTextContrast(navLinks(page), {
    minimumCount: linkLabels[variant].length,
  });
  for (const link of await navLinks(page).all()) {
    await link.hover();
    await expectTextContrast(link, { state: "hovered" });
  }
  await page.mouse.move(0, 0);
  await expect.poll(() => currentLink(page).count()).toBe(1);
  await expectTextContrast(currentLink(page), { state: "current" });
}

/**
 * Scenario: once the script marks a current link, point every link at the
 * test page itself, show it visited and read its painted text idle, then
 * hovered.
 * Expected: each paints the color its :visited rules declare, at least 4.5:1
 * against its background, the current link included.
 */
async function expectVisitedLinkContrast(page, variant) {
  // The script's observer finds the current link by its href, so it must
  // have marked one before the links point at the page itself, and it must
  // not have cleared the mark while they did.
  await expect.poll(() => currentLink(page).count()).toBe(1);
  await expectVisitedTextContrast(page, navLinks(page), {
    minimumCount: linkLabels[variant].length,
  });
  expect(
    await currentLink(page).count(),
    "Current links after the visited links were measured",
  ).toBe(1);
}

// Each link other than the current one, with the CSS that hides only that
// link's bar, so a neighbor's bar in the screenshot margin does not count.
async function otherLinks(page) {
  const links = [];
  for (const [index, link] of (await navLinks(page).all()).entries())
    if (!(await link.evaluate((element) => element.matches(".usa-current"))))
      links.push({ link, hideBar: hideBarOnItem(index) });
  expect(links.length, "Links besides the current one").toBeGreaterThan(0);
  return links;
}

// Scrolls the page until link `index`'s section is at the top, as a reader
// scrolling by hand would, so no jump adds the section to the history that
// :visited reads for the rest of the file.
async function scrollToSection(page, index) {
  await (
    await sectionFor(navLinks(page).nth(index))
  ).evaluate((heading) =>
    heading.scrollIntoView({ block: "start", behavior: "instant" }),
  );
  await settleScroll(page);
}

/**
 * Scenario: compare the current link with the others, after load and after
 * scrolling moves the current state to the fourth link.
 * Expected: the current link carries a bar the others lack, so its state
 * does not depend on text color alone.
 */
async function expectCurrentNotColorOnly(page) {
  for (const index of [0, 3]) {
    if (index) await scrollToSection(page, index);
    await expectCurrentLink(page, linkLabels.default[index]);
    await page.mouse.move(0, 0);
    const bar = await paintRemovedBy(page, currentLink(page), hideCurrentBar);
    expect(bar.count, "The current link's bar must be painted").toBeGreaterThan(
      20,
    );
    for (const { link, hideBar } of await otherLinks(page))
      expect(
        (await paintRemovedBy(page, link, hideBar)).count,
        `"${await link.innerText()}" must not show the current bar`,
      ).toBe(0);
  }
}

/**
 * Scenario: remove the current link's bar and compare the pixels.
 * Expected: the bar contrasts at least 3:1 with what it sits on.
 */
async function expectCurrentBarContrast(page) {
  await expectCurrentLink(page, linkLabels.default[0]);
  await expectPaintContrast(
    page,
    currentLink(page),
    hideCurrentBar,
    "Current bar",
  );
}

describe("default variant", () => {
  test("[IP-V01] Keyboard focus paints a ring on the title and each link", async ({
    page,
    openInPageNavigation,
  }) => {
    await openInPageNavigation();
    await expectNavigationFocusPainted(page, "default");
  });

  test("[IP-V02] Focus rings have at least 3:1 contrast with their surroundings", async ({
    page,
    openInPageNavigation,
  }) => {
    await openInPageNavigation();
    await expectNavigationRingContrast(page, "default");
  });

  test("[IP-V03] Navigation text has at least 4.5:1 contrast in every state", async ({
    page,
    openInPageNavigation,
  }) => {
    await openInPageNavigation();
    await expectTextContrastInEachState(page, "default");
  });

  test("[IP-V03-visited] Visited link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openInPageNavigation,
  }) => {
    await openInPageNavigation();
    await expectVisitedLinkContrast(page, "default");
  });

  test("[IP-V04] The current link does not rely on color alone", async ({
    page,
    openInPageNavigation,
  }) => {
    await openInPageNavigation();
    await expectCurrentNotColorOnly(page);
  });

  test("[IP-V05] The current bar has at least 3:1 contrast with its background", async ({
    page,
    openInPageNavigation,
  }) => {
    await openInPageNavigation();
    await expectCurrentBarContrast(page);
  });

  /**
   * Scenario: with forced colors emulated, Tab through the title and every
   * link, comparing screenshots before and after each Tab.
   * Expected: each paints its focus ring color on all four sides.
   */
  test(
    "[IP-V06] Forced colors keep focus rings on the title and each link",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openInPageNavigation }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openInPageNavigation();
      await expectForcedColorsApplied(page);
      await expectNavigationFocusPainted(page, "default");
    },
  );

  /**
   * Scenario: with forced colors emulated, compare the current link's item
   * with and without its current state.
   * Expected: the current state paints something that contrasts at least
   * 3:1 with the system colors, so the current link stays apart from the
   * others.
   */
  test(
    "[IP-V07] Forced colors keep the current link apart from the others",
    { tags: ["IP-CURRENT-BAR-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openInPageNavigation }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openInPageNavigation();
      await expectForcedColorsCurrentVisible(page);
    },
  );
});

describe("custom header selector variant", () => {
  test("[IP-V01] Keyboard focus paints a ring on the title and each link", async ({
    page,
    openInPageNavigation,
  }) => {
    await openInPageNavigation("custom-header-selector");
    await expectNavigationFocusPainted(page, "custom-header-selector");
  });

  test("[IP-V03] Navigation text has at least 4.5:1 contrast in every state", async ({
    page,
    openInPageNavigation,
  }) => {
    await openInPageNavigation("custom-header-selector");
    await expectTextContrastInEachState(page, "custom-header-selector");
  });

  test("[IP-V03-visited] Visited link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openInPageNavigation,
  }) => {
    await openInPageNavigation("custom-header-selector");
    await expectVisitedLinkContrast(page, "custom-header-selector");
  });
});
