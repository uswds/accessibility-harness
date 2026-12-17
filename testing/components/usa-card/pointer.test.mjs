import { describe } from "vitest";
import { test, expect } from "#components/usa-card/browser.mjs";
import { recordsOf } from "#support/activation.mjs";
import { expectLabelsInNames, pressAndRelease } from "#support/pointer.mjs";
import { expectTargetSizeMinimum } from "#support/target-size.mjs";
import { layouts, links, viewports } from "#components/usa-card/cards.mjs";

const clicks = recordsOf("cardClicks");

/**
 * Scenario: at 1280px and at 320px, measure the link in every card.
 * Expected: each is an uncovered 24px square, or its 24px spacing circle
 * meets no other link.
 */
async function expectLinksLargeEnough(page, variant) {
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await expectTargetSizeMinimum(page.locator(links), {
      minimumCount: layouts[variant].length,
    });
  }
}

/**
 * Scenario: scroll each card link into view, press the mouse on it, move to
 * the viewport corner and release; then press and release on the link.
 * Expected: nothing is activated on the press or the cancelled release; a
 * release on the link activates it once.
 */
async function expectPressCancels(page, variant) {
  const all = page.locator(links);
  const activated = [];
  for (const [index, { title }] of layouts[variant].entries()) {
    const link = `the link in card ${index + 1}, "${title}"`;
    await all.nth(index).scrollIntoViewIfNeeded();
    const pending = async () =>
      expect(
        await clicks(page),
        `Pressing ${link} must not activate it`,
      ).toEqual(activated);
    await pressAndRelease(page, all.nth(index), true, pending);
    expect(
      await clicks(page),
      `Releasing off ${link} must not activate it`,
    ).toEqual(activated);
    await pressAndRelease(page, all.nth(index), false, pending);
    activated.push(index);
    expect(
      await clicks(page),
      `Releasing on ${link} must activate it once`,
    ).toEqual(activated);
  }
}

/**
 * Scenario: compare each card link's accessible name with its visible text.
 * Expected: every name contains the text shown, so speech input can say
 * what it sees.
 */
async function expectNamesContainLabels(page) {
  await expectLabelsInNames(page, { fields: [], buttons: page.locator(links) });
}

describe("default variant", () => {
  test("[CD-P01] Card links are at least 24px or spaced apart at 1280px and 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("default");
    await expectLinksLargeEnough(page, "default");
  });

  test("[CD-P02] A card link activates only when the mouse is released on it", async ({
    page,
    openCard,
  }) => {
    await openCard("default");
    await expectPressCancels(page, "default");
  });

  test("[CD-P03] Card link names contain the visible labels", async ({
    page,
    openCard,
  }) => {
    await openCard("default");
    await expectNamesContainLabels(page);
  });
});

describe("flag variant", () => {
  test("[CD-P01] Card links are at least 24px or spaced apart at 1280px and 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("flag");
    await expectLinksLargeEnough(page, "flag");
  });

  test("[CD-P02] A card link activates only when the mouse is released on it", async ({
    page,
    openCard,
  }) => {
    await openCard("flag");
    await expectPressCancels(page, "flag");
  });

  test("[CD-P03] Card link names contain the visible labels", async ({
    page,
    openCard,
  }) => {
    await openCard("flag");
    await expectNamesContainLabels(page);
  });
});

describe("media variant", () => {
  test("[CD-P01] Card links are at least 24px or spaced apart at 1280px and 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("media");
    await expectLinksLargeEnough(page, "media");
  });

  test("[CD-P02] A card link activates only when the mouse is released on it", async ({
    page,
    openCard,
  }) => {
    await openCard("media");
    await expectPressCancels(page, "media");
  });

  test("[CD-P03] Card link names contain the visible labels", async ({
    page,
    openCard,
  }) => {
    await openCard("media");
    await expectNamesContainLabels(page);
  });
});

describe("test variant", () => {
  test("[CD-P01] Card links are at least 24px or spaced apart at 1280px and 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("test");
    await expectLinksLargeEnough(page, "test");
  });

  test("[CD-P02] A card link activates only when the mouse is released on it", async ({
    page,
    openCard,
  }) => {
    await openCard("test");
    await expectPressCancels(page, "test");
  });

  test("[CD-P03] Card link names contain the visible labels", async ({
    page,
    openCard,
  }) => {
    await openCard("test");
    await expectNamesContainLabels(page);
  });
});
