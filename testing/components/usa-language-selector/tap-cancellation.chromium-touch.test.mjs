import { describe, expect, test } from "vitest";
import { controlledBy } from "#support/disclosure.mjs";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-language-selector/fixture.mjs";
import {
  countLinkClicks,
  expectListOpen,
  linkNames,
  linksFor,
  toggle,
} from "#components/usa-language-selector/assertions.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation, 412px wide, shows the in-header
 * example's mobile copy; it is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/**
 * Opens `variant` on an emulated Pixel 7 and hands `run` the page and the
 * closed button.
 */
async function withClosedButton(variant, run) {
  await withDevicePage(variant, async (page) => {
    const button = toggle(page);
    await expectListOpen(button, false);
    await run(page, button);
  });
}

// Touch phases are described by the text of the button or link touched.
const onControl = {
  offTarget: ".usa-language-container",
  within: "button, a",
  describe: (element) => element.textContent.trim().replace(/\s+/g, " "),
};

/** The button's aria-expanded value and whether its list is shown. */
const listState = async (page) => ({
  expanded: await toggle(page).getAttribute("aria-expanded"),
  visible: await (await controlledBy(toggle(page))).isVisible(),
});

/**
 * Scenario: trusted Chromium touch down on the closed button, then release
 * on it.
 * Expected: the press leaves the list closed; the release opens it.
 */
async function expectReleaseOpens(page, button) {
  await expectTouchReleaseDecides(button, {
    ...onControl,
    target: "Languages",
    state: listState,
    released: { expanded: "true", visible: true },
  });
  await expectListOpen(button, true);
}

/**
 * Scenario: trusted Chromium touch down on the closed button, move to the
 * page's left edge, off the selector, then release; then press and release
 * on the button.
 * Expected: the cancelled touch leaves the list closed; the full press and
 * release opens it, so the button was operable all along.
 */
async function expectButtonMoveOffCancels(page, button) {
  await expectTouchReleaseDecides(button, {
    ending: "away",
    ...onControl,
    target: "Languages",
    state: listState,
  });
  await expectListOpen(button, false);
  await expectReleaseOpens(page, button);
}

/**
 * Scenario: open the list by touch, touch down on the Español link, move to
 * the page's left edge and release.
 * Expected: the cancelled touch sends no click to any link.
 */
async function expectLinkMoveOffCancels(page, button) {
  await expectReleaseOpens(page, button);
  const links = await linksFor(button);
  await countLinkClicks(links);
  const chosen = linkNames.findIndex((name) => name.startsWith("Español"));
  const { before } = await expectTouchReleaseDecides(links.nth(chosen), {
    ending: "away",
    ...onControl,
    target: linkNames[chosen],
    state: () => page.evaluate(() => window.linkClicks),
  });
  expect(before, "Link clicks before the touch").toEqual(
    linkNames.map(() => 0),
  );
}

for (const shownVariant of ["three-or-more", "unstyled", "in-header"]) {
  describe(`${shownVariant} variant`, () => {
    test("[LN-T03] A touch press opens nothing until release on the button", async () => {
      await withClosedButton(shownVariant, expectReleaseOpens);
    });

    test("[LN-T03] Moving off the button before release cancels it", async () => {
      await withClosedButton(shownVariant, expectButtonMoveOffCancels);
    });

    test("[LN-T03] Moving off a link before release cancels it", async () => {
      await withClosedButton(shownVariant, expectLinkMoveOffCancels);
    });
  });
}
