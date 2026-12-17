import { describe } from "vitest";
import { test, expect } from "#components/usa-link/browser.mjs";
import {
  expectFocusRingContrastOnFocused,
  expectTextContrast,
} from "#support/color.mjs";
import {
  layouts,
  links,
  viewports,
  walkLinks,
} from "#components/usa-link/links.mjs";
import {
  expectExternalIconsPainted,
  expectFocusPaintedOnEveryLink,
  expectUnderlinedInEachState,
} from "#components/usa-link/assertions.mjs";

/**
 * Scenario: at 1280px and at 320px, where no shipped link wraps, Tab through
 * every link, sampling the pixels just inside and just outside each focus
 * ring.
 * Expected: the ring contrasts at least 3:1 with both, on the light
 * background and on the dark one.
 */
async function expectFocusRingContrastOnEveryLink(page, variant) {
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await walkLinks(page, variant, () =>
      expectFocusRingContrastOnFocused(page),
    );
  }
}

/**
 * Scenario: every link idle, then each hovered and pressed with the mouse in
 * turn, the press released off the link.
 * Expected: its text is at least 4.5:1 against its background in each
 * state.
 */
async function expectLinkTextContrast(page, variant) {
  const all = await page.locator(links).all();
  expect(all.length, "Links").toBe(layouts[variant].length);
  for (const link of all) await expectTextContrast(link);
  for (const link of all) {
    await link.hover();
    await expectTextContrast(link, { state: "hovered" });
    await page.mouse.down();
    await expectTextContrast(link, { state: "pressed" });
    await page.mouse.move(0, 0);
    await page.mouse.up();
  }
}

describe("default variant", () => {
  test("[LK-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openLink,
  }) => {
    await openLink("default");
    await expectFocusPaintedOnEveryLink(page, "default");
  });

  test("[LK-V02] Focus rings have at least 3:1 contrast with their surroundings", async ({
    page,
    openLink,
  }) => {
    await openLink("default");
    await expectFocusRingContrastOnEveryLink(page, "default");
  });

  test("[LK-V03] Link text has at least 4.5:1 contrast idle, hovered and pressed", async ({
    page,
    openLink,
  }) => {
    await openLink("default");
    await expectLinkTextContrast(page, "default");
  });

  test("[LK-V04] Every link is underlined idle, hovered, pressed and focused", async ({
    page,
    openLink,
  }) => {
    await openLink("default");
    await expectUnderlinedInEachState(page, "default");
  });

  test("[LK-V05] The external link icon has at least 3:1 contrast at 1280px and 320px", async ({
    page,
    openLink,
  }) => {
    await openLink("default");
    await expectExternalIconsPainted(page, "default");
  });
});

describe("consumer long-labels example", () => {
  test("[LK-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openLink,
  }) => {
    await openLink("long-labels");
    await expectFocusPaintedOnEveryLink(page, "long-labels");
  });

  test("[LK-V05] The external link icon has at least 3:1 contrast at 1280px and 320px", async ({
    page,
    openLink,
  }) => {
    await openLink("long-labels");
    await expectExternalIconsPainted(page, "long-labels");
  });
});
