import { describe } from "vitest";
import { test, expect } from "#components/usa-icon/browser.mjs";
import { galleryIcons } from "#components/usa-icon/fixture.mjs";
import { exampleIcons } from "#components/usa-icon/paint.mjs";

/** The standalone example's icons, each named for what it stands for. */
const imageNames = ["Phone", "Email", "Address", "Approved"];

/**
 * Scenario: inspect every icon in an example whose icons are decorative, each
 * beside text or inside a control whose label already says what it shows.
 * Expected: there are `count` icons, none takes keyboard focus and none is
 * exposed as an image, so a screen reader reads only that text or label.
 */
async function expectIconsHidden(page, count) {
  const icons = exampleIcons(page);
  expect(await icons.count(), "Icons").toBe(count);
  const focusable = await icons.evaluateAll((elements) =>
    elements.flatMap((element, index) =>
      element.tabIndex >= 0 ? [`Icon ${index + 1}`] : [],
    ),
  );
  expect(focusable, "Focusable icons").toEqual([]);
  expect(
    await page.locator("#icon-example").getByRole("img").count(),
    "Icons exposed to screen readers",
  ).toBe(0);
}

/**
 * Scenario: inspect the standalone example, whose icons carry meaning the
 * text beside them does not repeat.
 * Expected: each icon is exposed as an image named for what it stands for,
 * and no other image is exposed.
 */
async function expectImagesNamed(page) {
  const example = page.locator("#icon-example");
  for (const name of imageNames)
    expect(
      await example.getByRole("img", { name, exact: true }).count(),
      `Images named ${name}`,
    ).toBe(1);
  expect(await example.getByRole("img").count(), "Images").toBe(
    imageNames.length,
  );
}

/**
 * Scenario: inspect the controls example, a button and a link that each show
 * only an icon.
 * Expected: the button is named by its `aria-label` and the link by its
 * visually hidden text, so each has a name of its own though it shows only
 * an icon.
 */
async function expectControlsNamed(page) {
  const example = page.locator("#icon-example");
  expect(
    await example
      .getByRole("button", { name: "Close this window", exact: true })
      .count(),
    "Buttons named Close this window",
  ).toBe(1);
  expect(
    await example
      .getByRole("link", { name: "Account settings", exact: true })
      .count(),
    "Links named Account settings",
  ).toBe(1);
}

/**
 * Scenario: inspect the gallery's filter field.
 * Expected: it is the one text box named by its visible label, Type to
 * filter icons.
 */
async function expectFilterLabeled(page) {
  expect(
    await page
      .locator("#icon-example")
      .getByRole("textbox", { name: "Type to filter icons", exact: true })
      .count(),
    "Text boxes named Type to filter icons",
  ).toBe(1);
}

/** A gallery tile in the accessibility tree: its region and its button. */
const tilePattern = /^- region "(.+) icon\.":\n {2}- button "(.+)"$/gm;

/**
 * Scenario: read the gallery's accessibility tree.
 * Expected: every icon in the story, in order, has a region named "<name>
 * icon." holding one button named Copy icon to clipboard, so the button's
 * purpose is given by its name and the region around it.
 */
async function expectTilesNamed(page) {
  const snapshot = await page.locator("#icon-example").ariaSnapshot();
  expect(
    [...snapshot.matchAll(tilePattern)].map(([, region, button]) => [
      region,
      button,
    ]),
    "Tile regions and their buttons",
  ).toEqual(
    (await galleryIcons()).map(({ name }) => [name, "Copy icon to clipboard"]),
  );
}

/**
 * Scenario: inspect the sizes story's table.
 * Expected: it is a table named by its caption, Fixed sizes, with the
 * column headers Modifier, Icon, Units and Pixels and a row header naming
 * each size modifier from 3 to 9.
 */
async function expectSizesTable(page) {
  const table = page.getByRole("table", { name: "Fixed sizes", exact: true });
  expect(await table.count(), "Tables named Fixed sizes").toBe(1);
  expect(
    await table.getByRole("columnheader").allInnerTexts(),
    "Column headers",
  ).toEqual(["Modifier", "Icon", "Units", "Pixels"]);
  expect(
    await table.getByRole("rowheader").allInnerTexts(),
    "Row headers",
  ).toEqual([3, 4, 5, 6, 7, 8, 9].map((size) => `.usa-icon--size-${size}`));
}

describe("default variant", () => {
  test("[IC-S01] Each decorative icon is hidden from screen readers and not focusable", async ({
    page,
    openIcon,
  }) => {
    await openIcon("default");
    await expectIconsHidden(page, 243);
  });

  test("[IC-S04] The filter field is named by its visible label", async ({
    page,
    openIcon,
  }) => {
    await openIcon("default");
    await expectFilterLabeled(page);
  });

  test("[IC-S05] Each copy button sits in a region named for its icon", async ({
    page,
    openIcon,
  }) => {
    await openIcon("default");
    await expectTilesNamed(page);
  });
});

describe("sizes variant", () => {
  test("[IC-S01] Each decorative icon is hidden from screen readers and not focusable", async ({
    page,
    openIcon,
  }) => {
    await openIcon("sizes");
    await expectIconsHidden(page, 9);
  });

  test("[IC-S06] The sizes table has a caption, column headers and row headers", async ({
    page,
    openIcon,
  }) => {
    await openIcon("sizes");
    await expectSizesTable(page);
  });
});

describe("consumer standalone example", () => {
  test("[IC-S02] Each icon that carries meaning exposes the image role and its text name", async ({
    page,
    openIcon,
  }) => {
    await openIcon("standalone");
    await expectImagesNamed(page);
  });
});

describe("consumer controls example", () => {
  test("[IC-S01] Each decorative icon is hidden from screen readers and not focusable", async ({
    page,
    openIcon,
  }) => {
    await openIcon("controls");
    await expectIconsHidden(page, 2);
  });

  test("[IC-S03] Each icon-only control is named by its own text label", async ({
    page,
    openIcon,
  }) => {
    await openIcon("controls");
    await expectControlsNamed(page);
  });
});
