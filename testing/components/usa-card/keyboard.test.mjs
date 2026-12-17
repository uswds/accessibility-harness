import { describe } from "vitest";
import { test, expect } from "#components/usa-card/browser.mjs";
import { recordsOf } from "#support/activation.mjs";
import {
  expectNoContextChange,
  observeWindowRequests,
} from "#support/context.mjs";
import {
  expectKeyLeavesToSentinel,
  expectShiftTabThroughControls,
} from "#support/focus.mjs";
import {
  focusedCardIndex,
  layouts,
  walkCards,
} from "#components/usa-card/cards.mjs";

const clicks = recordsOf("cardClicks");

/**
 * Scenario: Tab from the sentinel before the cards through every card, then
 * once more.
 * Expected: each press reaches the link in the next card, the only stop in
 * each card, and the last press leaves for the sentinel after the cards.
 */
async function expectTabOrder(page, variant) {
  await walkCards(page, variant);
  await expectKeyLeavesToSentinel(page, "Tab", {
    name: "card",
    noun: "card link",
  });
}

/**
 * Scenario: Shift+Tab from the sentinel after the cards through every card,
 * then once more.
 * Expected: each press reaches the link in the previous card, and the last
 * press leaves for the sentinel before the cards.
 */
async function expectReverseTabOrder(page, variant) {
  const layout = layouts[variant];
  await expectShiftTabThroughControls(page, {
    name: "card",
    count: layout.length,
    focused: focusedCardIndex,
    expected: (index) => index,
    describe: (index) =>
      `the link in card ${index + 1}, "${layout[index].title}"`,
    noun: "card link",
  });
}

/**
 * Scenario: Tab to each card link in turn and press Enter.
 * Expected: each Enter activates the focused link once, and focus stays on
 * it.
 */
async function expectEnterActivates(page, variant) {
  await walkCards(page, variant, async (index) => {
    await page.keyboard.press("Enter");
    expect(
      await clicks(page),
      `Enter must activate the link in card ${index + 1} once`,
    ).toEqual(Array.from({ length: index + 1 }, (_, link) => link));
    expect(
      await focusedCardIndex(page),
      `Focus must stay on the link in card ${index + 1}`,
    ).toBe(index);
  });
}

/**
 * Scenario: Tab through every card link, observing the page context.
 * Expected: focus alone opens no window and changes neither the URL nor the
 * document.
 */
async function expectFocusKeepsContext(page, variant) {
  await expectNoContextChange(page, () => walkCards(page, variant));
}

describe("default variant", () => {
  test("[CD-K01] Tab reaches the link in every card in order and then leaves", async ({
    page,
    openCard,
  }) => {
    await openCard("default");
    await expectTabOrder(page, "default");
  });

  test("[CD-K02] Shift+Tab reaches the link in every card in reverse order and then leaves", async ({
    page,
    openCard,
  }) => {
    await openCard("default");
    await expectReverseTabOrder(page, "default");
  });

  test("[CD-K03] Enter activates each focused card link once", async ({
    page,
    openCard,
  }) => {
    await openCard("default");
    await expectEnterActivates(page, "default");
  });

  test("[CD-K04] Focusing each card link leaves the page context unchanged", async ({
    page,
    openCard,
  }) => {
    await observeWindowRequests(page);
    await openCard("default");
    await expectFocusKeepsContext(page, "default");
  });
});

describe("flag variant", () => {
  test("[CD-K01] Tab reaches the link in every card in order and then leaves", async ({
    page,
    openCard,
  }) => {
    await openCard("flag");
    await expectTabOrder(page, "flag");
  });

  test("[CD-K02] Shift+Tab reaches the link in every card in reverse order and then leaves", async ({
    page,
    openCard,
  }) => {
    await openCard("flag");
    await expectReverseTabOrder(page, "flag");
  });

  test("[CD-K03] Enter activates each focused card link once", async ({
    page,
    openCard,
  }) => {
    await openCard("flag");
    await expectEnterActivates(page, "flag");
  });

  test("[CD-K04] Focusing each card link leaves the page context unchanged", async ({
    page,
    openCard,
  }) => {
    await observeWindowRequests(page);
    await openCard("flag");
    await expectFocusKeepsContext(page, "flag");
  });
});

describe("media variant", () => {
  test("[CD-K01] Tab reaches the link in every card in order and then leaves", async ({
    page,
    openCard,
  }) => {
    await openCard("media");
    await expectTabOrder(page, "media");
  });

  test("[CD-K02] Shift+Tab reaches the link in every card in reverse order and then leaves", async ({
    page,
    openCard,
  }) => {
    await openCard("media");
    await expectReverseTabOrder(page, "media");
  });

  test("[CD-K03] Enter activates each focused card link once", async ({
    page,
    openCard,
  }) => {
    await openCard("media");
    await expectEnterActivates(page, "media");
  });

  test("[CD-K04] Focusing each card link leaves the page context unchanged", async ({
    page,
    openCard,
  }) => {
    await observeWindowRequests(page);
    await openCard("media");
    await expectFocusKeepsContext(page, "media");
  });
});

describe("test variant", () => {
  test("[CD-K01] Tab reaches the link in every card in order and then leaves", async ({
    page,
    openCard,
  }) => {
    await openCard("test");
    await expectTabOrder(page, "test");
  });

  test("[CD-K02] Shift+Tab reaches the link in every card in reverse order and then leaves", async ({
    page,
    openCard,
  }) => {
    await openCard("test");
    await expectReverseTabOrder(page, "test");
  });

  test("[CD-K03] Enter activates each focused card link once", async ({
    page,
    openCard,
  }) => {
    await openCard("test");
    await expectEnterActivates(page, "test");
  });

  test("[CD-K04] Focusing each card link leaves the page context unchanged", async ({
    page,
    openCard,
  }) => {
    await observeWindowRequests(page);
    await openCard("test");
    await expectFocusKeepsContext(page, "test");
  });
});
