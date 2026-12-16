import { describe, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-select/fixture.mjs";
import {
  recordChanges,
  recordedChanges,
  selectId,
  selectLocator,
  selectState,
} from "#components/usa-select/select.mjs";

/**
 * Playwright's touchscreen API exposes tap only. Chromium CDP supplies
 * separate trusted touch phases here. This is device emulation, not physical
 * hardware.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/** The select's choice and the selected indexes at each change event. */
const choiceState = async (page) => ({
  choice: await selectState(page),
  changes: await recordedChanges(page),
});

/**
 * A trusted touch press on `target`, the select or one of its options, that
 * slides off to the viewport's left edge before release leaves the choice as
 * it was and fires no change event, both while the finger is down and after
 * release.
 */
async function expectTouchPressAndSlideOffChangesNothing(page, target) {
  await recordChanges(page);
  await expectTouchReleaseDecides(target, {
    ending: "away",
    offTarget: `#${selectId}`,
    within: "select",
    describe: "id",
    target: selectId,
    state: choiceState,
  });
}

describe("default variant", () => {
  test("[SL-T01] A touch press on the select that slides off changes nothing", async () => {
    await withDevicePage("default", async (page) =>
      expectTouchPressAndSlideOffChangesNothing(page, selectLocator(page)),
    );
  });
});

describe("multiple variant", () => {
  test("[SL-T01] A touch press on an option that slides off changes nothing", async () => {
    await withDevicePage("multiple", async (page) =>
      expectTouchPressAndSlideOffChangesNothing(
        page,
        selectLocator(page).locator("option").nth(2),
      ),
    );
  });
});
