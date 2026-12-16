import { describe, expect, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-radio/fixture.mjs";
import { radioIds } from "#components/usa-radio/example.mjs";

/**
 * Playwright's touchscreen API exposes tap only. Chromium CDP supplies separate
 * trusted touch phases here. This is device emulation, not physical hardware.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

const checkedIds = (page) =>
  page
    .locator('input[type="radio"]:checked')
    .evaluateAll((inputs) => inputs.map((input) => input.id));

/**
 * Touches the second radio's label, starting with only the first checked,
 * and ends the touch with `ending`: a release checks only the second radio.
 */
async function expectReleaseDecides(variant, ending) {
  await withDevicePage(variant, async (page) => {
    const [truthId, douglassId] = radioIds(variant);
    const { before } = await expectTouchReleaseDecides(
      page.locator(`label[for="${douglassId}"]`),
      {
        ending,
        offTarget: "label",
        within: "label",
        describe: "for",
        target: douglassId,
        state: checkedIds,
        released: [douglassId],
      },
    );
    expect(before, "Checked radios before the touch").toEqual([truthId]);
  });
}

for (const shownVariant of ["default", "tile"]) {
  describe(`${shownVariant} variant`, () => {
    test("[RB-T03] Press leaves the radio unselected and release inside selects it exclusively", async () => {
      await expectReleaseDecides(shownVariant, "release");
    });

    test("[RB-T03] Moving off the label before release cancels selection", async () => {
      await expectReleaseDecides(shownVariant, "away");
    });
  });
}
