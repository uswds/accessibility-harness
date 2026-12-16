import { describe, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-file-input/fixture.mjs";
import {
  fieldLocator,
  fileState,
  preparePage,
  single,
} from "#components/usa-file-input/files.mjs";

/**
 * Playwright's touchscreen API exposes tap only. Chromium CDP supplies
 * separate trusted touch phases here. This is device emulation, not physical
 * hardware.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer, preparePage });

/**
 * Scenario: trusted touch down on the input, then release inside, or first
 * move to the page edge and release there.
 * Expected: the down event opens nothing; the release on the input opens the
 * file chooser once; release after sliding off opens no file chooser and
 * selects nothing.
 */
async function expectReleaseDecides(ending) {
  await withDevicePage("default", async (page) => {
    await page.locator(".usa-file-input[data-enhanced]").waitFor();
    const choosers = [];
    page.on("filechooser", (chooser) => choosers.push(chooser));
    await expectTouchReleaseDecides(fieldLocator(page, single), {
      ending,
      offTarget: `#${single.id}`,
      describe: "id",
      target: single.id,
      state: async () => ({
        choosers: choosers.length,
        field: await fileState(page, single),
      }),
      released: (before) => ({ ...before, choosers: 1 }),
    });
  });
}

describe("default variant", () => {
  test("[FI-T01] Touch down opens nothing and release inside opens the file chooser once", async () => {
    await expectReleaseDecides("release");
  });

  test("[FI-T01] A touch press on the input that slides off opens nothing", async () => {
    await expectReleaseDecides("away");
  });
});
