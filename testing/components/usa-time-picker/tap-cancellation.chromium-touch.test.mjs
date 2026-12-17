import { describe, expect, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-time-picker/fixture.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

const state = (page) =>
  page.evaluate(() => {
    const input = document.querySelector("[role=combobox]");
    return {
      value: document.querySelector("select").value,
      text: input.value,
      expanded: input.getAttribute("aria-expanded"),
    };
  });
const toggleOf = (page) =>
  page.getByRole("button", { name: "Toggle the dropdown list" });
const timeOf = (page, name) => page.getByRole("option", { name, exact: true });

/**
 * Prepares `target` (dropdown, option or clear) and returns its locator: the
 * option needs the list open, and the clear button a chosen time.
 */
async function prepare(page, target) {
  if (target === "dropdown") return toggleOf(page);
  await toggleOf(page).tap();
  if (target === "option") return timeOf(page, "1:30pm");
  await timeOf(page, "2:00pm").tap();
  return page.getByRole("button", { name: "Clear the select contents" });
}

/**
 * Touches `target` and ends the touch with `ending`; a release must reach
 * the state `released` returns from the state before the press.
 */
const touchTarget = (variant, target, ending, released) =>
  withDevicePage(variant, async (page) =>
    expectTouchReleaseDecides(await prepare(page, target), {
      ending,
      offTarget: ".usa-combo-box",
      state,
      released,
    }),
  );

async function expectReleaseActivates(variant) {
  const dropdown = await touchTarget(
    variant,
    "dropdown",
    "release",
    (before) => ({ ...before, expanded: "true" }),
  );
  expect(dropdown.before.expanded).toBe("false");
  await touchTarget(variant, "option", "release", {
    value: "13:30",
    text: "1:30pm",
    expanded: "false",
  });
  await touchTarget(variant, "clear", "release", (before) => ({
    value: "",
    text: "",
    expanded: before.expanded,
  }));
}

async function expectNothingActivates(variant, ending) {
  for (const target of ["dropdown", "option", "clear"])
    await touchTarget(variant, target, ending);
}

describe("default variant", () => {
  test("[TP-T03] Releasing on the toggle, a time or the clear button activates it only on release", async () => {
    await expectReleaseActivates("default");
  });

  test("[TP-T03] Moving outside before release activates none of the toggle, a time or the clear button", async () => {
    await expectNothingActivates("default", "away");
  });

  test("[TP-T03] A cancelled touch activates none of the toggle, a time or the clear button", async () => {
    await expectNothingActivates("default", "cancel");
  });
});

describe("default value variant", () => {
  test("[TP-T03] Releasing on the toggle, a time or the clear button activates it only on release", async () => {
    await expectReleaseActivates("default-value");
  });

  test("[TP-T03] Moving outside before release activates none of the toggle, a time or the clear button", async () => {
    await expectNothingActivates("default-value", "away");
  });

  test("[TP-T03] A cancelled touch activates none of the toggle, a time or the clear button", async () => {
    await expectNothingActivates("default-value", "cancel");
  });
});
