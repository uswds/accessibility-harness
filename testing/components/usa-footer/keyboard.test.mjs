import { describe } from "vitest";
import { test, expect } from "#components/usa-footer/browser.mjs";
import { recordsOf } from "#support/activation.mjs";
import {
  expectNoContextChange,
  observeWindowRequests,
} from "#support/context.mjs";
import {
  activeMatches,
  expectKeyLeavesToSentinel,
  expectShiftTabThroughControls,
  focusedDescription,
  isFocused,
  tabTo,
} from "#support/focus.mjs";
import { narrowViewport } from "#support/layout.mjs";
import {
  expectSectionState,
  focusedControlIndex,
  resizeFooter,
  sectionButtons,
  signupField,
  tabStops,
  walkFooter,
} from "#components/usa-footer/footer.mjs";
import { validEmail } from "#components/usa-footer/signup.mjs";

const linkKinds = ["primary", "secondary", "social", "contact"];
const clicks = recordsOf("footerClicks");
// Main content a full viewport tall puts the footer below the fold, so
// reaching Return to top scrolls the page down and following it must bring
// the main content back into view.
const tallMain = "main { min-height: 100vh; }";
const mainTopInView = (page) =>
  page.locator("main").evaluate((main) => {
    const { top } = main.getBoundingClientRect();
    return top >= 0 && top < window.innerHeight;
  });

/**
 * Scenario: Tab from the sentinel before the footer through every control,
 * then once more. With `collapsed`, on the big footer below 480px, Enter
 * opens each section button as Tab reaches it.
 * Expected: each press reaches the next control in document order, an opened
 * section's links right after its button, and the last press leaves for the
 * sentinel after the footer.
 */
async function expectTabOrder(page, variant, options) {
  await walkFooter(page, variant, undefined, options);
  await expectKeyLeavesToSentinel(page, "Tab", {
    name: "footer",
    noun: "control",
  });
}

/**
 * Scenario: Shift+Tab from the sentinel after the footer through every
 * control, then once more.
 * Expected: each press reaches the previous control in document order, and
 * the last press leaves for the sentinel before the footer.
 */
async function expectReverseTabOrder(page, variant) {
  const stops = tabStops(variant);
  await expectShiftTabThroughControls(page, {
    name: "footer",
    count: stops.length,
    focused: focusedControlIndex,
    expected: (index) => index,
    describe: (index) => `${stops[index].kind} "${stops[index].label}"`,
    noun: "control",
  });
}

/**
 * Scenario: Tab to each link after Return to top in turn and press Enter.
 * Expected: each Enter activates the focused link once, and focus stays on
 * it.
 */
async function expectEnterActivates(page, variant) {
  const activated = [];
  await walkFooter(page, variant, async (index, { kind }) => {
    if (!linkKinds.includes(kind)) return;
    // Return to top is link 1 in every story, so the links after it are
    // numbered from 2.
    activated.push(activated.length + 1);
    const link = activated.length + 1;
    await page.keyboard.press("Enter");
    expect(await clicks(page), `Enter must activate link ${link} once`).toEqual(
      activated,
    );
    expect(
      await focusedControlIndex(page),
      `Focus must stay on link ${link}`,
    ).toBe(index);
  });
}

/**
 * Scenario: with the main content a full viewport tall, so the footer starts
 * below the fold, Tab to Return to top, which scrolls the page down to it,
 * and press Enter, then press Tab.
 * Expected: the link is activated once, focus moves to the main content,
 * whose top is back in view, and Tab continues from there to the page's
 * first control.
 */
async function expectReturnToTop(page) {
  await page.addStyleTag({ content: tallMain });
  await page.locator("#before-footer").focus();
  await page.keyboard.press("Tab");
  expect(await focusedControlIndex(page), "Tab must reach Return to top").toBe(
    0,
  );
  expect(
    await mainTopInView(page),
    "The top of the main content must be out of view at Return to top",
  ).toBe(false);
  await page.keyboard.press("Enter");
  expect(await clicks(page), "Enter must activate Return to top once").toEqual([
    0,
  ]);
  expect(
    await activeMatches(page, "#main-content"),
    `Return to top must move focus to the main content, not ${await focusedDescription(page)}`,
  ).toBe(true);
  expect(
    await mainTopInView(page),
    "The top of the main content must be in view",
  ).toBe(true);
  await page.keyboard.press("Tab");
  expect(
    await activeMatches(page, "#before-footer"),
    `Tab from the main content must reach its first control, not ${await focusedDescription(page)}`,
  ).toBe(true);
}

/**
 * Scenario: on the big footer at 320px, Tab to each section button and press
 * Enter, Tab to the first link it shows, Shift+Tab back and press Space.
 * Expected: Enter opens the section and Space closes it, the button's
 * aria-expanded matches its list each time, focus stays on the button, and
 * Tab from an open button reaches the section's first link.
 * Source: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
 */
async function expectKeysToggleSections(page) {
  await resizeFooter(page, narrowViewport);
  const buttons = await sectionButtons(page).all();
  for (const [index, button] of buttons.entries()) {
    const name = `Section button ${index + 1}`;
    await tabTo(page, button, { from: "#before-footer" });
    await page.keyboard.press("Enter");
    await expectSectionState(page, button, true);
    expect(await isFocused(button), `${name} must keep focus`).toBe(true);
    const list = page.locator(`#${await button.getAttribute("aria-controls")}`);
    await page.keyboard.press("Tab");
    expect(
      await isFocused(list.locator("a").first()),
      `Tab from open ${name.toLowerCase()} must reach its first link, not ${await focusedDescription(page)}`,
    ).toBe(true);
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Space");
    await expectSectionState(page, button, false);
    expect(await isFocused(button), `${name} must keep focus`).toBe(true);
  }
}

/**
 * Scenario: on the big footer at 320px, Tab to each section button in turn
 * and press Enter.
 * Expected: the section opens, the one opened before closes, and every
 * button's aria-expanded matches whether its list shows.
 */
async function expectSectionStatesFollow(page) {
  await resizeFooter(page, narrowViewport);
  const buttons = await sectionButtons(page).all();
  for (const button of buttons) {
    await tabTo(page, button, { from: "#before-footer", limit: 20 });
    await page.keyboard.press("Enter");
    for (const other of buttons)
      await expectSectionState(page, other, other === button);
  }
}

/**
 * Scenario: Tab through every control, observing the page context.
 * Expected: focus alone opens no window and changes neither the URL nor the
 * document.
 */
async function expectFocusKeepsContext(page, variant) {
  await expectNoContextChange(page, () => walkFooter(page, variant));
}

/**
 * Scenario: Shift+Tab from the sentinel after the footer to the sign-up
 * field and type an address, observing the page context.
 * Expected: the form is not submitted, no window opens, the URL is
 * unchanged, and focus stays in the field, which holds the address.
 */
async function expectTypingKeepsContext(page) {
  const field = page.locator(signupField);
  await tabTo(page, field, { from: "#after-footer", key: "Shift+Tab" });
  await expectNoContextChange(page, () => page.keyboard.type(validEmail));
  expect(await isFocused(field), "The sign-up field must keep focus").toBe(
    true,
  );
  expect(await field.inputValue(), "Sign-up field value").toBe(validEmail);
}

describe("default variant", () => {
  test("[FT-K01] Tab reaches every control in order and then leaves", async ({
    page,
    openFooter,
  }) => {
    await openFooter("default");
    await expectTabOrder(page, "default");
  });

  test("[FT-K02] Shift+Tab reaches every control in reverse order and then leaves", async ({
    page,
    openFooter,
  }) => {
    await openFooter("default");
    await expectReverseTabOrder(page, "default");
  });

  test("[FT-K03] Enter activates each focused link once", async ({
    page,
    openFooter,
  }) => {
    await openFooter("default");
    await expectEnterActivates(page, "default");
  });

  test("[FT-K08] Return to top moves focus to the main content, where Tab continues", async ({
    page,
    openFooter,
  }) => {
    await openFooter("default");
    await expectReturnToTop(page);
  });

  test("[FT-K06] Focusing each control leaves the page context unchanged", async ({
    page,
    openFooter,
  }) => {
    await observeWindowRequests(page);
    await openFooter("default");
    await expectFocusKeepsContext(page, "default");
  });
});

describe("big variant", () => {
  test("[FT-K01] Tab reaches every control in order and then leaves", async ({
    page,
    openFooter,
  }) => {
    await openFooter("big");
    await expectTabOrder(page, "big");
  });

  test("[FT-K01-mobile] Tab reaches each section button and then the links it opens at 320px", async ({
    page,
    openFooter,
  }) => {
    await openFooter("big");
    await resizeFooter(page, narrowViewport);
    await expectTabOrder(page, "big", { collapsed: true });
  });

  test("[FT-K02] Shift+Tab reaches every control in reverse order and then leaves", async ({
    page,
    openFooter,
  }) => {
    await openFooter("big");
    await expectReverseTabOrder(page, "big");
  });

  test("[FT-K03] Enter activates each focused link once", async ({
    page,
    openFooter,
  }) => {
    await openFooter("big");
    await expectEnterActivates(page, "big");
  });

  test("[FT-K08] Return to top moves focus to the main content, where Tab continues", async ({
    page,
    openFooter,
  }) => {
    await openFooter("big");
    await expectReturnToTop(page);
  });

  test("[FT-K04] Enter opens and Space closes each section with focus kept on its button", async ({
    page,
    openFooter,
  }) => {
    await openFooter("big");
    await expectKeysToggleSections(page);
  });

  test("[FT-K05] Each section button's state matches its list as sections open in turn", async ({
    page,
    openFooter,
  }) => {
    await openFooter("big");
    await expectSectionStatesFollow(page);
  });

  test("[FT-K06] Focusing each control leaves the page context unchanged", async ({
    page,
    openFooter,
  }) => {
    await observeWindowRequests(page);
    await openFooter("big");
    await expectFocusKeepsContext(page, "big");
  });

  test("[FT-K07] Typing in the sign-up field neither submits the form nor moves focus", async ({
    page,
    openFooter,
  }) => {
    await observeWindowRequests(page);
    await openFooter("big");
    await expectTypingKeepsContext(page);
  });
});

describe("slim variant", () => {
  test("[FT-K01] Tab reaches every control in order and then leaves", async ({
    page,
    openFooter,
  }) => {
    await openFooter("slim");
    await expectTabOrder(page, "slim");
  });

  test("[FT-K02] Shift+Tab reaches every control in reverse order and then leaves", async ({
    page,
    openFooter,
  }) => {
    await openFooter("slim");
    await expectReverseTabOrder(page, "slim");
  });

  test("[FT-K03] Enter activates each focused link once", async ({
    page,
    openFooter,
  }) => {
    await openFooter("slim");
    await expectEnterActivates(page, "slim");
  });

  test("[FT-K08] Return to top moves focus to the main content, where Tab continues", async ({
    page,
    openFooter,
  }) => {
    await openFooter("slim");
    await expectReturnToTop(page);
  });

  test("[FT-K06] Focusing each control leaves the page context unchanged", async ({
    page,
    openFooter,
  }) => {
    await observeWindowRequests(page);
    await openFooter("slim");
    await expectFocusKeepsContext(page, "slim");
  });
});
