import { describe } from "vitest";
import { test, expect } from "#components/usa-file-input/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import { expectTextAndInputFit } from "#components/usa-file-input/fit.mjs";
import {
  chooseFiles,
  fileState,
  invalidTypeMessage,
  multiple,
  photo,
  report,
  selectFiles,
  specific,
} from "#components/usa-file-input/files.mjs";

/** Rejects `photo` in the specific input and waits for the type error. */
async function rejectPhoto(page) {
  await chooseFiles(page, specific, [photo]);
  await expect
    .poll(async () => (await fileState(page, specific)).error)
    .toBe(invalidTypeMessage);
}

describe("default variant", () => {
  test("[FI-R01] Text and the drop target fit at 320px before a selection", async ({
    page,
    openFileInput,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openFileInput();
    await expectTextAndInputFit(page, 3);
  });

  test("[FI-R02] Text spacing keeps text fully visible before a selection", async ({
    page,
    openFileInput,
  }) => {
    await openFileInput();
    await page.addStyleTag({ content: textSpacingCss() });
    await expectTextAndInputFit(page, 3);
  });
});

describe("multiple variant", () => {
  test("[FI-R01] Text and the drop target fit at 320px after a selection", async ({
    page,
    openFileInput,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openFileInput("multiple");
    await selectFiles(page, multiple, [report, photo]);
    await expectTextAndInputFit(page, 5);
  });

  test("[FI-R02] Text spacing keeps text fully visible after a selection", async ({
    page,
    openFileInput,
  }) => {
    await openFileInput("multiple");
    await page.addStyleTag({ content: textSpacingCss() });
    await selectFiles(page, multiple, [report, photo]);
    await expectTextAndInputFit(page, 5);
  });
});

describe("specific variant", () => {
  test("[FI-R01] Text and the drop target fit at 320px after a rejection", async ({
    page,
    openFileInput,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openFileInput("specific");
    await rejectPhoto(page);
    await expectTextAndInputFit(page, 4, { typeErrors: 1 });
  });

  test("[FI-R02] Text spacing keeps text fully visible after a rejection", async ({
    page,
    openFileInput,
  }) => {
    await openFileInput("specific");
    await page.addStyleTag({ content: textSpacingCss() });
    await rejectPhoto(page);
    await expectTextAndInputFit(page, 4, { typeErrors: 1 });
  });
});

describe("error variant", () => {
  test("[FI-R01] Text and the drop target fit at 320px with an error message", async ({
    page,
    openFileInput,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openFileInput("error");
    await expectTextAndInputFit(page, 5);
  });

  test("[FI-R02] Text spacing keeps text fully visible with an error message", async ({
    page,
    openFileInput,
  }) => {
    await openFileInput("error");
    await page.addStyleTag({ content: textSpacingCss() });
    await expectTextAndInputFit(page, 5);
  });
});
