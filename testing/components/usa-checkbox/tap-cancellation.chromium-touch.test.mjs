import { describe, expect, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-checkbox/fixture.mjs";

/**
 * Playwright's touchscreen API exposes tap only. Chromium CDP supplies separate
 * trusted touch phases here. This is device emulation, not physical hardware.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

// Only Sojourner Truth starts checked.
const initial = {
  "frederick-douglass": false,
  "sojourner-truth": true,
  "booker-t-washington": false,
};
const checkedByValue = (page) =>
  page.evaluate(
    (values) =>
      Object.fromEntries(
        values.map((value) => [
          value,
          document.querySelector(`input[value="${value}"]`).checked,
        ]),
      ),
    Object.keys(initial),
  );

/**
 * Touches the Frederick Douglass label and ends the touch with `ending`.
 * Every touch phase reaches the label, and only a release on it checks the
 * box, leaving the others as they were.
 */
async function touchLabel(variant, ending) {
  await withDevicePage(variant, async (page) => {
    const id = await page
      .locator('input[value="frederick-douglass"]')
      .getAttribute("id");
    const { before } = await expectTouchReleaseDecides(
      page.locator(`label[for="${id}"]`),
      {
        ending,
        offTarget: "label",
        within: "label",
        describe: "for",
        target: id,
        state: checkedByValue,
        released: { ...initial, "frederick-douglass": true },
      },
    );
    expect(before, "Checked boxes before the touch").toEqual(initial);
  });
}

for (const shownVariant of ["default", "tile"]) {
  describe(`${shownVariant} variant`, () => {
    test("[CB-T01] Press leaves the checkbox unchecked and release inside toggles it", async () => {
      await touchLabel(shownVariant, "release");
    });

    test("[CB-T02] Moving off the label before release cancels activation", async () => {
      await touchLabel(shownVariant, "away");
    });
  });
}
