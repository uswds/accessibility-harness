import { describe, expect, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-collection/fixture.mjs";
import {
  activations,
  layouts,
  links,
  splitTitleLines,
  titleLines,
} from "#components/usa-collection/collection.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/**
 * The touched titles on Pixel 7: the default story's third title wraps onto
 * several lines, and the only-headers story's second fits on one.
 */
const wrappedTitle = { variant: "default", index: 2, wrapped: true };
const oneLineTitle = { variant: "only-headers", index: 1, wrapped: false };

/**
 * Checks that title link `index` wraps onto several lines or, without
 * `wrapped`, shows one line, then touches the center of its first line,
 * which hits it. The first line is touched because a wrapped title's box can
 * have its center beside its shorter last line.
 * Scenario: trusted Chromium touch down on the title link, then release
 * inside, or first move to the page edge and release there.
 * Expected: nothing happens on the down event; release on the title link
 * activates it once; release after moving off activates nothing.
 */
async function expectReleaseDecides({ variant, index, wrapped }, ending) {
  await withDevicePage(variant, async (page) => {
    await splitTitleLines(page);
    const lines = await titleLines(page, index).count();
    if (wrapped)
      expect(lines, `Lines of title link ${index + 1}`).toBeGreaterThan(1);
    else expect(lines, `Lines of title link ${index + 1}`).toBe(1);
    await expectTouchReleaseDecides(titleLines(page, index).first(), {
      ending,
      offTarget: "a, button",
      within: links,
      describe: "text",
      target: layouts[variant][index].title,
      state: activations,
      released: [index],
    });
  });
}

describe("default variant", () => {
  test("[CL-T02] Touch down does nothing and release inside activates a wrapped title link once", async () => {
    await expectReleaseDecides(wrappedTitle, "release");
  });

  test("[CL-T02] Moving outside before release cancels a wrapped title link", async () => {
    await expectReleaseDecides(wrappedTitle, "away");
  });
});

describe("only-headers variant", () => {
  test("[CL-T02] Touch down does nothing and release inside activates a one-line title link once", async () => {
    await expectReleaseDecides(oneLineTitle, "release");
  });

  test("[CL-T02] Moving outside before release cancels a one-line title link", async () => {
    await expectReleaseDecides(oneLineTitle, "away");
  });
});
