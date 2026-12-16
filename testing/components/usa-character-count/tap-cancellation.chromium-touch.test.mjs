import { describe, expect, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-character-count/fixture.mjs";
import {
  countState,
  input,
  textarea,
  waitForLiveRegions,
} from "#components/usa-character-count/count.mjs";

/**
 * Playwright's touchscreen API exposes tap only. Chromium CDP supplies
 * separate trusted touch phases here. This is device emulation, not physical
 * hardware.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/** The count of `field` and the id of the focused element, if any. */
const fieldState = async (page, field) => ({
  ...(await countState(page, field)),
  focused: await page.evaluate(() => document.activeElement?.id || null),
});

/**
 * A trusted touch press on a field that slides off before release types,
 * clears, focuses and submits nothing, and the count keeps its allowance.
 */
async function expectTouchPressAndSlideOffChangesNothing(field) {
  await withDevicePage("default", async (page) => {
    await waitForLiveRegions(page);
    const { after } = await expectTouchReleaseDecides(
      page.locator(`#${field.id}`),
      {
        ending: "away",
        offTarget: `#${field.id}`,
        describe: "id",
        target: field.id,
        state: (current) => fieldState(current, field),
      },
    );
    expect(after, "State after the touch slides off").toMatchObject({
      value: 0,
      focused: null,
    });
  });
}

describe("default variant", () => {
  test("[CC-T01] A touch press on the input that slides off changes nothing", async () => {
    await expectTouchPressAndSlideOffChangesNothing(input);
  });

  test("[CC-T01] A touch press on the textarea that slides off changes nothing", async () => {
    await expectTouchPressAndSlideOffChangesNothing(textarea);
  });
});
