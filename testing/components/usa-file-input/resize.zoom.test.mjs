import { describe, expect, test } from "vitest";
import { startFixtureServer } from "#components/usa-file-input/fixture.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { expectFocus } from "#support/focus.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import { expectTextAndInputFit } from "#components/usa-file-input/fit.mjs";
import {
  expectActualZoom,
  expectZoomUnchanged,
  openZoomedFileInput,
} from "#components/usa-file-input/zoom.mjs";
import {
  chooseFiles,
  fileState,
  invalidTypeMessage,
  multiple,
  openChooserWith,
  photo,
  report,
  settledStatus,
  specific,
  statusDelay,
  tabToInput,
} from "#components/usa-file-input/files.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * Opens `variant` in a fresh browser profile at `factor` tab zoom, runs `run`
 * with zoom confirmed before and after, and closes the profile. A failure
 * names the factor.
 */
async function withZoomedFileInput(variant, factor, run) {
  const zoomed = await openZoomedFileInput(server.url, { variant, factor });
  try {
    await expectActualZoom(zoomed, factor);
    await run(zoomed.page);
    await expectZoomUnchanged(zoomed, factor);
  } catch (error) {
    error.message = `${factor * 100}%: ${error.message}`;
    throw error;
  } finally {
    await zoomed.close();
  }
}

/**
 * Label, hint, instructions and drop target fit, Tab and Space open the file
 * chooser, and after two files are chosen the label, hint, preview heading
 * and previews still fit.
 */
async function expectKeyboardChoiceKeepsTextFit(page) {
  const files = [report, photo];
  await expectTextAndInputFit(page, 4);
  await tabToInput(page, multiple);
  const chooser = await openChooserWith(page, "Space");
  await chooser.setFiles(files);
  await expect
    .poll(async () => (await fileState(page, multiple)).status, {
      timeout: statusDelay + 2000,
    })
    .toBe(settledStatus(multiple, files));
  await expectFocus(page, multiple.id);
  await expectTextAndInputFit(page, 5);
}

/** After a rejected file, the label, hint, instructions and type error fit. */
async function expectRejectionFits(page) {
  await chooseFiles(page, specific, [photo]);
  await expect
    .poll(async () => (await fileState(page, specific)).error)
    .toBe(invalidTypeMessage);
  await expectTextAndInputFit(page, 4, { typeErrors: 1 });
}

describe("multiple variant", () => {
  test("[FI-Z01] Text fits and the keyboard chooses files from 125% to 200% zoom", async () => {
    for (const factor of resizeFactors)
      await withZoomedFileInput(
        "multiple",
        factor,
        expectKeyboardChoiceKeepsTextFit,
      );
  });

  test("[FI-Z02] Text fits and the keyboard chooses files at 400% zoom", async () => {
    await withZoomedFileInput("multiple", 4, expectKeyboardChoiceKeepsTextFit);
  });
});

describe("specific variant", () => {
  test("[FI-Z01] Text and the type error fit at 200% zoom", async () => {
    await withZoomedFileInput("specific", 2, expectRejectionFits);
  });

  test("[FI-Z02] Text and the type error fit at 400% zoom", async () => {
    await withZoomedFileInput("specific", 4, expectRejectionFits);
  });
});
