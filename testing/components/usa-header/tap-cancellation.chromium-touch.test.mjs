import { describe, expect, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-header/fixture.mjs";
import {
  menuButton,
  navPanel,
  submenuButton,
  submenuFor,
} from "#components/usa-header/header.mjs";
import {
  expectExpandedMatchesSubmenu,
  expectMobileNavClosed,
} from "#components/usa-header/assertions.mjs";

// Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
// trusted touch phases. Pixel 7 emulation, 412px wide, shows the mobile
// header; it is not physical-device evidence.
// https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html
const withDevicePage = useDeviceBrowser({ startFixtureServer });

async function withTouchPage(variant, run) {
  await withDevicePage(variant, async (page) => {
    await expect.poll(() => menuButton(page).isVisible()).toBe(true);
    await expectMobileNavClosed(page);
    await run(page);
  });
}

const panelVisible = (page) => navPanel(page).isVisible();

// Touch phases are described by the class of the button touched.
const onButton = { within: "button", describe: "class" };

// The panel slides in over 0.3s; its buttons move until the animation ends.
const panelSettled = (page) =>
  navPanel(page).evaluate((panel) =>
    Promise.all(panel.getAnimations().map(({ finished }) => finished)),
  );

/**
 * Scenario: trusted Chromium touch down on the menu button, then release on
 * it.
 * Expected: the panel stays closed while the finger is down and opens on
 * release.
 */
const expectMenuOpensOnRelease = (page) =>
  expectTouchReleaseDecides(menuButton(page), {
    ...onButton,
    target: "usa-menu-btn",
    state: panelVisible,
    released: true,
  });

/**
 * Scenario: trusted Chromium touch down on the menu button, move to the page
 * content at the left edge, then release.
 * Expected: the cancelled touch leaves the panel closed; a following press
 * and release opens it, so the button was operable all along.
 */
async function expectMenuMoveOffCancels(page) {
  await expectTouchReleaseDecides(menuButton(page), {
    ending: "away",
    offTarget: "button",
    ...onButton,
    target: "usa-menu-btn",
    state: panelVisible,
  });
  await expectMobileNavClosed(page);
  await expectMenuOpensOnRelease(page);
}

/**
 * Scenario: open the panel, touch down on its first submenu button, move onto
 * the overlay beside the panel and release; then press and release on the
 * button.
 * Expected: the cancelled touch neither expands the submenu nor closes the
 * panel through the overlay; the full press and release expands it.
 */
async function expectSubmenuMoveOffCancels(page) {
  await expectMenuOpensOnRelease(page);
  await panelSettled(page);
  const button = submenuButton(page, 0);
  await expectExpandedMatchesSubmenu(page, button, false);
  const submenu = await submenuFor(page, button);
  const target = await button.getAttribute("class");
  const touchSubmenu = (ending, released) =>
    expectTouchReleaseDecides(button, {
      ending,
      offTarget: "button",
      ...onButton,
      target,
      state: async () => ({
        panel: await panelVisible(page),
        expanded: await button.getAttribute("aria-expanded"),
        submenu: await submenu.isVisible(),
      }),
      released,
    });
  await touchSubmenu("away");
  await touchSubmenu("release", {
    panel: true,
    expanded: "true",
    submenu: true,
  });
  await expectExpandedMatchesSubmenu(page, button, true);
}

for (const shownVariant of ["default", "megamenu", "extended"]) {
  describe(`${shownVariant} variant`, () => {
    test("[HD-T01] Touching the menu button opens the menu only on release", async () => {
      await withTouchPage(shownVariant, expectMenuOpensOnRelease);
    });

    test("[HD-T01] Moving off the menu button before release cancels it", async () => {
      await withTouchPage(shownVariant, expectMenuMoveOffCancels);
    });

    test("[HD-T01] Moving off a submenu button before release cancels it", async () => {
      await withTouchPage(shownVariant, expectSubmenuMoveOffCancels);
    });
  });
}

describe("extended megamenu variant", () => {
  test("[HD-T01] Touching the menu button opens the menu only on release", async () => {
    await withTouchPage("extended-megamenu", expectMenuOpensOnRelease);
  });

  test("[HD-T01] Moving off the menu button before release cancels it", async () => {
    await withTouchPage("extended-megamenu", expectMenuMoveOffCancels);
  });

  test("[HD-T01] Moving off a submenu button before release cancels it", async () => {
    await withTouchPage("extended-megamenu", expectSubmenuMoveOffCancels);
  });
});
