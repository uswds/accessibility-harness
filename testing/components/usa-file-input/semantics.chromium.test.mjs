import { describe } from "vitest";
import { axProperties, axText } from "#support/accessibility-tree.mjs";
import { test, expect } from "#components/usa-file-input/browser.mjs";
import {
  multiple,
  photo,
  report,
  selectFiles,
  settledStatus,
  single,
} from "#components/usa-file-input/files.mjs";

const srStatus = (field) => `.usa-file-input:has(#${field.id}) > .usa-sr-only`;

/**
 * Screen readers hear the status through the accessibility tree, not the DOM:
 * the region is exposed, polite and carries the status for `files`.
 */
async function expectStatusExposed(page, field, files) {
  expect(
    await axProperties(page, srStatus(field)),
    `${field.id} status region in the accessibility tree`,
  ).toMatchObject({ ignored: false, live: "polite" });
  expect(
    await axText(page, srStatus(field)),
    `${field.id} status text in the accessibility tree`,
  ).toBe(settledStatus(field, files));
}

/**
 * Before a selection the tree carries the empty status, and once `files` are
 * chosen and the status settles it carries their names instead.
 */
async function expectSelectionExposed(page, field, files) {
  await expectStatusExposed(page, field, []);
  await selectFiles(page, field, files);
  await expectStatusExposed(page, field, files);
}

describe("default variant", () => {
  test("[FI-S08] The accessibility tree exposes the status as polite with the chosen file's name", async ({
    page,
    openFileInput,
  }) => {
    await openFileInput();
    await expectSelectionExposed(page, single, [report]);
  });
});

describe("multiple variant", () => {
  test("[FI-S08] The accessibility tree exposes the status as polite with the chosen files' count and names", async ({
    page,
    openFileInput,
  }) => {
    await openFileInput("multiple");
    await expectSelectionExposed(page, multiple, [report, photo]);
  });
});
