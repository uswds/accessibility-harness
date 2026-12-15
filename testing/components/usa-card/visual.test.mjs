import { describe } from "vitest";
import { test, expect } from "#components/usa-card/browser.mjs";
import {
  expectEachTextContrast,
  expectFocusRingContrastOnFocused,
  expectTextContrast,
  expectVisitedTextContrast,
} from "#support/color.mjs";
import {
  expectFocusPaintedOnEveryCard,
  layouts,
  links,
  viewports,
  walkCards,
} from "#components/usa-card/cards.mjs";

/**
 * The test pattern's first and sixth cards, whose container_overrides fill
 * them with bg-base-lightest gray. The others keep the white card fill.
 */
const grayTestCards = [0, 5];
const isGrayTestCard = (index) => grayTestCards.includes(index);

/**
 * Scenario: at 1280px and at 320px, Tab through every card link, sampling
 * the pixels just inside and just outside the focus ring of each link that
 * `measured` accepts.
 * Expected: each ring contrasts at least 3:1 with both.
 */
async function expectFocusRingContrastOnEveryCard(
  page,
  variant,
  measured = () => true,
) {
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await walkCards(
      page,
      variant,
      async (index) => {
        if (measured(index)) await expectFocusRingContrastOnFocused(page);
      },
      { centered: true },
    );
  }
}

/**
 * Scenario: every card heading, every paragraph and list item in the card
 * bodies and every card link idle, then each link hovered in turn.
 * Expected: each shows text at least 4.5:1 against its background, or 3:1
 * for large text, in every state.
 */
async function expectCardTextContrast(page, variant) {
  const count = layouts[variant].length;
  await expectEachTextContrast(page.locator(".usa-card__heading"), {
    state: "idle",
    largeText: true,
    minimumCount: count,
  });
  await expectEachTextContrast(
    page.locator(".usa-card__body :is(p, li):not(:empty)"),
    { state: "idle", largeText: true, minimumCount: count },
  );
  const all = await page.locator(links).all();
  expect(all.length, "Card links").toBe(count);
  for (const link of all) await expectTextContrast(link, { state: "idle" });
  for (const link of all) {
    await link.hover();
    await expectTextContrast(link, { state: "hovered" });
  }
  await page.mouse.move(0, 0);
}

/**
 * Scenario: with every card link pointed at the test page itself and shown
 * visited, read each link's painted text idle, then hovered.
 * Expected: each paints the color its :visited rules declare, at least 4.5:1
 * against the link's fill.
 */
async function expectVisitedLinkContrast(page, variant) {
  await expectVisitedTextContrast(page, page.locator(links), {
    minimumCount: layouts[variant].length,
  });
}

describe("default variant", () => {
  test("[CD-V01] Keyboard focus paints a ring on every card link at 1280px and 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("default");
    await expectFocusPaintedOnEveryCard(page, "default");
  });

  test("[CD-V02] Focus rings have at least 3:1 contrast with their surroundings", async ({
    page,
    openCard,
  }) => {
    await openCard("default");
    await expectFocusRingContrastOnEveryCard(page, "default");
  });

  test("[CD-V03] Card text has at least 4.5:1 contrast and link text idle and hovered", async ({
    page,
    openCard,
  }) => {
    await openCard("default");
    await expectCardTextContrast(page, "default");
  });

  test("[CD-V03-visited] Visited card link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openCard,
  }) => {
    await openCard("default");
    await expectVisitedLinkContrast(page, "default");
  });
});

describe("flag variant", () => {
  test("[CD-V01] Keyboard focus paints a ring on every card link at 1280px and 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("flag");
    await expectFocusPaintedOnEveryCard(page, "flag");
  });

  test("[CD-V02] Focus rings have at least 3:1 contrast with their surroundings", async ({
    page,
    openCard,
  }) => {
    await openCard("flag");
    await expectFocusRingContrastOnEveryCard(page, "flag");
  });

  test("[CD-V03] Card text has at least 4.5:1 contrast and link text idle and hovered", async ({
    page,
    openCard,
  }) => {
    await openCard("flag");
    await expectCardTextContrast(page, "flag");
  });

  test("[CD-V03-visited] Visited card link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openCard,
  }) => {
    await openCard("flag");
    await expectVisitedLinkContrast(page, "flag");
  });
});

describe("media variant", () => {
  test("[CD-V01] Keyboard focus paints a ring on every card link at 1280px and 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("media");
    await expectFocusPaintedOnEveryCard(page, "media");
  });

  test("[CD-V02] Focus rings have at least 3:1 contrast with their surroundings", async ({
    page,
    openCard,
  }) => {
    await openCard("media");
    await expectFocusRingContrastOnEveryCard(page, "media");
  });

  test("[CD-V03] Card text has at least 4.5:1 contrast and link text idle and hovered", async ({
    page,
    openCard,
  }) => {
    await openCard("media");
    await expectCardTextContrast(page, "media");
  });

  test("[CD-V03-visited] Visited card link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openCard,
  }) => {
    await openCard("media");
    await expectVisitedLinkContrast(page, "media");
  });
});

describe("test variant", () => {
  test("[CD-V01] Keyboard focus paints a ring on every card link at 1280px and 320px", async ({
    page,
    openCard,
  }) => {
    await openCard("test");
    await expectFocusPaintedOnEveryCard(page, "test");
  });

  test("[CD-V02] Focus rings in the white cards have at least 3:1 contrast with their surroundings", async ({
    page,
    openCard,
  }) => {
    await openCard("test");
    await expectFocusRingContrastOnEveryCard(
      page,
      "test",
      (index) => !isGrayTestCard(index),
    );
  });

  /**
   * Scenario: at 1280px and at 320px, focus the link in each gray card and
   * sample the pixels just inside and just outside its focus ring.
   * Expected: the ring contrasts at least 3:1 with the gray card fill on
   * both sides, so the focused link stands out in a gray card as it does in
   * a white one.
   */
  test(
    "[CD-V02] Focus rings in the gray cards have at least 3:1 contrast with their surroundings",
    { tags: ["CD-GRAY-CARD-FOCUS-CONTRAST"] },
    async ({ page, openCard }) => {
      await openCard("test");
      await expectFocusRingContrastOnEveryCard(page, "test", isGrayTestCard);
    },
  );

  test("[CD-V03] Card text has at least 4.5:1 contrast and link text idle and hovered", async ({
    page,
    openCard,
  }) => {
    await openCard("test");
    await expectCardTextContrast(page, "test");
  });

  test("[CD-V03-visited] Visited card link text has at least 4.5:1 contrast idle and hovered", async ({
    page,
    openCard,
  }) => {
    await openCard("test");
    await expectVisitedLinkContrast(page, "test");
  });
});
