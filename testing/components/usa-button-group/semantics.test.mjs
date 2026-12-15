import { describe } from "vitest";
import { test, expect } from "#components/usa-button-group/browser.mjs";
import { normalizeSpace } from "#support/text.mjs";
import {
  groupButtons,
  nameOf,
} from "#components/usa-button-group/assertions.mjs";

/**
 * The role and name Playwright's accessibility snapshot gives `locator`,
 * read from its first line.
 */
async function snapshotNode(locator) {
  const [first] = (await locator.ariaSnapshot()).split("\n");
  const match = first.match(/^- ([a-z]+)(?: "((?:[^"\\]|\\.)*)")?/);
  return match
    ? { role: match[1], name: (match[2] ?? "").replace(/\\(.)/g, "$1") }
    : { role: "", name: "" };
}

/**
 * Scenario: read the role of every group, of each of its children and of
 * what each child holds.
 * Expected: every group, nested ones included, is exposed as a list whose
 * children are all list items, each holding exactly one button, one link or
 * one nested group, so a screen reader announces how many controls a group
 * has.
 */
async function expectGroupsAreLists(page, { groups, items }) {
  const all = await page.locator(".usa-button-group").all();
  expect(all, "Groups").toHaveLength(groups);
  let counted = 0;
  for (const [index, group] of all.entries()) {
    const label = `Group ${index + 1}`;
    expect((await snapshotNode(group)).role, `${label} role`).toBe("list");
    const children = await group.locator(":scope > *").all();
    expect(children.length, `${label} items`).toBeGreaterThan(0);
    for (const [position, child] of children.entries()) {
      const item = `${label} item ${position + 1}`;
      expect((await snapshotNode(child)).role, `${item} role`).toBe("listitem");
      expect(
        await child.evaluate((element) =>
          [...element.children].map((inner) =>
            inner.matches(".usa-button-group") ? "group" : inner.className,
          ),
        ),
        `${item} must hold one control or one nested group`,
      ).toEqual([expect.stringMatching(/^group$|(?:^| )usa-button(?: |$)/)]);
      counted += 1;
    }
  }
  expect(counted, "List items").toBe(items);
}

/**
 * Scenario: read each control's element, type, role and accessible name.
 * Expected: every `<button>` is a native button of type "button" exposed with
 * the button role, every `<a>` has an href and is exposed as a link, and each
 * is named exactly by its visible text, wrapped labels included.
 */
async function expectControlsNamedByText(page, count) {
  const controls = await groupButtons(page).all();
  expect(controls, "Controls").toHaveLength(count);
  for (const control of controls) {
    const name = await nameOf(control);
    const { tag, type, href, text } = await control.evaluate((element) => ({
      tag: element.tagName,
      type: element.getAttribute("type"),
      href: element.getAttribute("href"),
      text: element.innerText,
    }));
    const label = normalizeSpace(text);
    expect(label, `${name} visible label`).not.toBe("");
    if (tag === "BUTTON") expect(type, `${name} type`).toBe("button");
    else {
      expect(tag, `${name} element`).toBe("A");
      expect(href, `${name} href`).not.toBeNull();
    }
    expect(await snapshotNode(control), `${name} role and name`).toEqual({
      role: tag === "BUTTON" ? "button" : "link",
      name: label,
    });
  }
}

/**
 * Scenario: read whether each control is exposed as disabled, and how.
 * Expected: every control with the disabled attribute or aria-disabled="true"
 * is exposed as disabled, and no other control is.
 */
async function expectDisabledStatesExposed(page, unavailable) {
  const controls = await groupButtons(page).all();
  let found = 0;
  for (const control of controls) {
    const name = await nameOf(control);
    const marked = await control.evaluate(
      (element) =>
        element.disabled || element.getAttribute("aria-disabled") === "true",
    );
    found += marked ? 1 : 0;
    const exposed = (await control.ariaSnapshot())
      .split("\n")[0]
      .includes("[disabled]");
    expect(
      exposed,
      `${name} must ${marked ? "" : "not "}be exposed as disabled`,
    ).toBe(marked);
  }
  expect(found, "Unavailable controls").toBe(unavailable);
}

/**
 * Whether a button exposes a selected state: pressed through aria-pressed,
 * or current through any aria-current value but "false".
 */
const exposesCurrent = (element) =>
  element.getAttribute("aria-pressed") === "true" ||
  !["false", null].includes(element.getAttribute("aria-current"));

/**
 * Scenario: in the first segmented group, where Map is filled and the other
 * segments are outlined, read each segment's pressed and current states.
 * Expected: Map is exposed as pressed or current and the outlined segments
 * are not, so the selection sighted users see from the fill is also exposed
 * to assistive technology.
 */
async function expectCurrentSegmentExposed(page) {
  const segments = await page
    .locator(".usa-button-group--segmented")
    .first()
    .locator(":scope > li > .usa-button")
    .all();
  expect(segments.length, "Segments in the first group").toBeGreaterThan(1);
  for (const segment of segments) {
    const name = await nameOf(segment);
    const filled = await segment.evaluate(
      (element) => !element.classList.contains("usa-button--outline"),
    );
    const snapshot = (await segment.ariaSnapshot()).split("\n")[0];
    const current =
      snapshot.includes("[pressed]") ||
      (await segment.evaluate(exposesCurrent));
    expect(
      current,
      `${name} must ${filled ? "" : "not "}be exposed as pressed or current`,
    ).toBe(filled);
  }
}

describe("default variant", () => {
  test("[BG-S01] Each group is a list with one control in each item", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("default");
    await expectGroupsAreLists(page, { groups: 1, items: 2 });
  });

  test("[BG-S02] Every control is a typed button or a link named by its visible text", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("default");
    await expectControlsNamedByText(page, 2);
  });

  test("[BG-S03] Only disabled and aria-disabled buttons are exposed as disabled", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("default");
    await expectDisabledStatesExposed(page, 0);
  });
});

describe("segmented variant", () => {
  test("[BG-S01] Each group is a list with one control in each item", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented");
    await expectGroupsAreLists(page, { groups: 9, items: 27 });
  });

  test("[BG-S02] Every control is a typed button or a link named by its visible text", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented");
    await expectControlsNamedByText(page, 27);
  });

  test("[BG-S03] Only disabled and aria-disabled buttons are exposed as disabled", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented");
    await expectDisabledStatesExposed(page, 0);
  });

  /**
   * Scenario: read the pressed and current states of the first group's
   * segments, where Map is filled and Hybrid and Satellite are outlined.
   * Expected: Map is exposed as pressed or current and the outlined segments
   * are not.
   */
  test(
    "[BG-S04] The filled segment is exposed as the current choice",
    { tags: ["BG-CURRENT-STATE-MISSING"] },
    async ({ page, openButtonGroup }) => {
      await openButtonGroup("segmented");
      await expectCurrentSegmentExposed(page);
    },
  );
});

describe("text-wrapping variant", () => {
  test("[BG-S01] Each group is a list with one control in each item", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("text-wrapping");
    await expectGroupsAreLists(page, { groups: 2, items: 5 });
  });

  test("[BG-S02] Every control is a typed button or a link named by its visible text", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("text-wrapping");
    await expectControlsNamedByText(page, 5);
  });
});

describe("nested variant", () => {
  test("[BG-S01] Each group is a list with one control in each item", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("nested");
    await expectGroupsAreLists(page, { groups: 4, items: 10 });
  });

  test("[BG-S02] Every control is a typed button or a link named by its visible text", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("nested");
    await expectControlsNamedByText(page, 8);
  });
});

describe("disabled configuration", () => {
  test("[BG-S03] Only disabled and aria-disabled buttons are exposed as disabled", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("disabled");
    await expectDisabledStatesExposed(page, 1);
  });
});

describe("aria-disabled configuration", () => {
  test("[BG-S03] Only disabled and aria-disabled buttons are exposed as disabled", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("aria-disabled");
    await expectDisabledStatesExposed(page, 1);
  });
});

describe("segmented-disabled configuration", () => {
  test("[BG-S03] Only disabled and aria-disabled buttons are exposed as disabled", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented-disabled");
    await expectDisabledStatesExposed(page, 27);
  });
});

describe("segmented-aria-disabled configuration", () => {
  test("[BG-S03] Only disabled and aria-disabled buttons are exposed as disabled", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("segmented-aria-disabled");
    await expectDisabledStatesExposed(page, 27);
  });
});
