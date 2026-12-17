import { describe } from "vitest";
import { axProperties } from "#support/accessibility-tree.mjs";
import { test, expect } from "#components/usa-text-input/browser.mjs";
import { input, textarea } from "#components/usa-text-input/fields.mjs";

/**
 * In the engine's own accessibility tree both fields are textboxes, the
 * textarea is multi-line and the input single-line, so screen readers can
 * tell where Enter adds a line.
 */
async function expectEngineLines(page) {
  for (const [field, multiline] of [
    [input, false],
    [textarea, true],
  ]) {
    const properties = await axProperties(page, `#${field.id}`);
    expect(properties, `${field.id} in the accessibility tree`).toMatchObject({
      ignored: false,
      role: "textbox",
    });
    expect(
      properties.multiline,
      `${field.id} multi-line in the accessibility tree`,
    ).toBe(multiline);
  }
}

/** Both fields carry the engine's disabled property. */
async function expectEngineDisabled(page) {
  for (const field of [input, textarea])
    expect(
      (await axProperties(page, `#${field.id}`)).disabled,
      `${field.id} disabled in the accessibility tree`,
    ).toBe(true);
}

describe("default variant", () => {
  test("[TI-S06] The engine tree marks the textarea multi-line and the input single-line", async ({
    page,
    openTextInput,
  }) => {
    await openTextInput("default");
    await expectEngineLines(page);
  });
});

describe("disabled variant", () => {
  test("[TI-S07] The engine tree marks both fields disabled", async ({
    page,
    openTextInput,
  }) => {
    await openTextInput("disabled");
    await expectEngineDisabled(page);
  });
});

describe("aria-disabled variant", () => {
  test("[TI-S07] The engine tree marks both fields disabled", async ({
    page,
    openTextInput,
  }) => {
    await openTextInput("aria-disabled");
    await expectEngineDisabled(page);
  });
});
