import { describe } from "vitest";
import { test, expect } from "#components/usa-collection/browser.mjs";
import { expectLabelsInNames, pressAndRelease } from "#support/pointer.mjs";
import { expectTargetSizeMinimum } from "#support/target-size.mjs";
import { viewports } from "#components/usa-collection/assertions.mjs";
import {
  activations,
  layouts,
  links,
  splitTitleLines,
  titleLines,
} from "#components/usa-collection/collection.mjs";

/**
 * Scenario: at 1280px and at 320px, measure each line of every title link,
 * wrapped ones included.
 * Expected: each line is an uncovered 24px square, or its 24px spacing
 * circle meets no line of another title link.
 */
async function expectLinksLargeEnough(page, variant) {
  expect(await page.locator(links).count(), "Title links").toBe(
    layouts[variant].length,
  );
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await splitTitleLines(page);
    for (const index of layouts[variant].keys())
      await expectTargetSizeMinimum(titleLines(page, index), {
        others: page.locator(
          `[data-title-line]:not([data-title-line="${index}"])`,
        ),
      });
  }
}

/**
 * Scenario: press the mouse on the first line of each title link, move to
 * the page corner and release; then press and release on that line.
 * Expected: nothing is activated on the press or the cancelled release; a
 * release on the link activates it once.
 */
async function expectPressCancels(page, variant) {
  await splitTitleLines(page);
  const activated = [];
  for (const [index, { title }] of layouts[variant].entries()) {
    const line = titleLines(page, index).first();
    const pending = async () =>
      expect(
        await activations(page),
        `Pressing "${title}" must not activate it`,
      ).toEqual(activated);
    await pressAndRelease(page, line, true, pending);
    expect(
      await activations(page),
      `Releasing off "${title}" must not activate it`,
    ).toEqual(activated);
    await pressAndRelease(page, line, false, pending);
    activated.push(index);
    expect(
      await activations(page),
      `Releasing on "${title}" must activate it once`,
    ).toEqual(activated);
  }
}

/**
 * Scenario: compare each title link's accessible name with its visible
 * text.
 * Expected: every name contains the text shown, so speech input can say
 * what it sees.
 */
async function expectNamesContainLabels(page) {
  await expectLabelsInNames(page, { fields: [], buttons: page.locator(links) });
}

describe("default variant", () => {
  test("[CL-P01] Title links are at least 24px or spaced apart at 1280px and 320px", async ({
    page,
    openCollection,
  }) => {
    await openCollection("default");
    await expectLinksLargeEnough(page, "default");
  });

  test("[CL-P02] A title link activates only when the mouse is released on it", async ({
    page,
    openCollection,
  }) => {
    await openCollection("default");
    await expectPressCancels(page, "default");
  });

  test("[CL-P03] Accessible names contain the visible titles", async ({
    page,
    openCollection,
  }) => {
    await openCollection("default");
    await expectNamesContainLabels(page);
  });
});

describe("fancy-date variant", () => {
  test("[CL-P01] Title links are at least 24px or spaced apart at 1280px and 320px", async ({
    page,
    openCollection,
  }) => {
    await openCollection("fancy-date");
    await expectLinksLargeEnough(page, "fancy-date");
  });
});

describe("media variant", () => {
  test("[CL-P01] Title links are at least 24px or spaced apart at 1280px and 320px", async ({
    page,
    openCollection,
  }) => {
    await openCollection("media");
    await expectLinksLargeEnough(page, "media");
  });

  test("[CL-P03] Accessible names contain the visible titles", async ({
    page,
    openCollection,
  }) => {
    await openCollection("media");
    await expectNamesContainLabels(page);
  });
});

describe("only-headers variant", () => {
  test("[CL-P01] Title links are at least 24px or spaced apart at 1280px and 320px", async ({
    page,
    openCollection,
  }) => {
    await openCollection("only-headers");
    await expectLinksLargeEnough(page, "only-headers");
  });

  test("[CL-P02] A title link activates only when the mouse is released on it", async ({
    page,
    openCollection,
  }) => {
    await openCollection("only-headers");
    await expectPressCancels(page, "only-headers");
  });
});
