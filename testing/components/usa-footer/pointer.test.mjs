import { describe } from "vitest";
import { test, expect } from "#components/usa-footer/browser.mjs";
import { recordsOf } from "#support/activation.mjs";
import { desktopContext } from "#support/isolation.mjs";
import { narrowViewport } from "#support/layout.mjs";
import { expectLabelsInNames, pressAndRelease } from "#support/pointer.mjs";
import { expectTargetSizeMinimum } from "#support/target-size.mjs";
import {
  contactLinks,
  contactViewport,
  controls,
  resizeFooter,
  sectionButtons,
  signupButton,
  signupField,
  tabStops,
} from "#components/usa-footer/footer.mjs";
import { submissions, validEmail } from "#components/usa-footer/signup.mjs";

const links = ".usa-footer a";
const clicks = recordsOf("footerClicks");
// Every control but the phone and email links, which wrap at 480px.
const controlsBesideContact = `${controls}:not([href^="tel:"], [href^="mailto:"])`;

/**
 * Scenario: at each viewport in `viewports`, measure each shown control that
 * `targets` matches, every link, button and field by default, against every
 * other control, and at 320px open each big footer section and measure
 * again.
 * Expected: each is an uncovered 24px square, or its 24px spacing circle
 * meets no other control.
 */
async function expectTargetsLargeEnough(
  page,
  viewports,
  { targets = controls, minimumCount = 7 } = {},
) {
  const options = { others: page.locator(controls), minimumCount };
  for (const viewport of viewports) {
    await resizeFooter(page, viewport);
    const measured = page.locator(targets);
    await expectTargetSizeMinimum(measured, options);
    for (const button of await sectionButtons(page).all()) {
      await button.click();
      await expectTargetSizeMinimum(measured, options);
    }
  }
}

/**
 * Scenario: press the mouse on each link, move to the page corner and
 * release; then press and release on the link.
 * Expected: nothing is activated on the press or the cancelled release; a
 * release on the link activates it once.
 */
async function expectLinkPressCancels(page, variant) {
  const labels = tabStops(variant)
    .filter(({ kind }) => !["topic", "field", "submit"].includes(kind))
    .map(({ label }) => label);
  const activated = [];
  for (const [index, label] of labels.entries()) {
    const link = page.locator(links).nth(index);
    const name = `link ${index + 1}, "${label}",`;
    const pending = async () =>
      expect(
        await clicks(page),
        `Pressing ${name} must not activate it`,
      ).toEqual(activated);
    await link.scrollIntoViewIfNeeded();
    await pressAndRelease(page, link, true, pending);
    expect(
      await clicks(page),
      `Releasing off ${name} must not activate it`,
    ).toEqual(activated);
    await link.scrollIntoViewIfNeeded();
    await pressAndRelease(page, link, false, pending);
    activated.push(index);
    expect(
      await clicks(page),
      `Releasing on ${name} must activate it once`,
    ).toEqual(activated);
  }
}

/**
 * Scenario: at 320px, press the mouse on each big footer section button,
 * move to the page corner and release; then press and release on the
 * button.
 * Expected: the section stays closed on the press and the cancelled release,
 * and opens on a release on its button.
 */
async function expectSectionPressCancels(page) {
  await resizeFooter(page, narrowViewport);
  for (const [index, button] of (await sectionButtons(page).all()).entries()) {
    const name = `section button ${index + 1}`;
    const expanded = () => button.getAttribute("aria-expanded");
    const pending = async () =>
      expect(await expanded(), `Pressing ${name} must not open it`).toBe(
        "false",
      );
    await pressAndRelease(page, button, true, pending);
    expect(await expanded(), `Releasing off ${name} must not open it`).toBe(
      "false",
    );
    await pressAndRelease(page, button, false, pending);
    expect(await expanded(), `Releasing on ${name} must open it`).toBe("true");
  }
}

/**
 * Scenario: on the consumer sign-up example with an address typed, press the
 * mouse on the Sign up button, move to the page corner and release; then
 * press and release on the button.
 * Expected: the form is not submitted on the press or the cancelled release;
 * a release on the button submits it once.
 */
async function expectSignupPressCancels(page) {
  await page.locator(signupField).fill(validEmail);
  const button = page.locator(signupButton);
  const pending = async () =>
    expect(
      await submissions(page),
      "Pressing the Sign up button must not submit the form",
    ).toBe(0);
  await button.scrollIntoViewIfNeeded();
  await pressAndRelease(page, button, true, pending);
  expect(
    await submissions(page),
    "Releasing off the Sign up button must not submit the form",
  ).toBe(0);
  await button.scrollIntoViewIfNeeded();
  await pressAndRelease(page, button, false, pending);
  expect(
    await submissions(page),
    "Releasing on the Sign up button must submit the form once",
  ).toBe(1);
}

/**
 * Scenario: compare the accessible names of the links and buttons with their
 * visible text at 1280px, and at 320px, where the big footer adds section
 * buttons; find the sign-up field by its visible label.
 * Expected: every name contains the text shown, so speech input can say
 * what it sees.
 */
async function expectNamesContainLabels(page, { fields = [] } = {}) {
  const named = page.locator(".usa-footer :is(a, button)");
  await expectLabelsInNames(page, { fields, buttons: named });
  await resizeFooter(page, narrowViewport);
  await expectLabelsInNames(page, { fields, buttons: named });
}

describe("default variant", () => {
  test("[FT-P01] A link activates only when the mouse is released on it", async ({
    page,
    openFooter,
  }) => {
    await openFooter("default");
    await expectLinkPressCancels(page, "default");
  });

  test("[FT-P02] Links are at least 24px or spaced apart at 1280px and 320px", async ({
    page,
    openFooter,
  }) => {
    await openFooter("default");
    await expectTargetsLargeEnough(page, [
      desktopContext.viewport,
      narrowViewport,
    ]);
  });

  /**
   * Scenario: at 480px, where the contact column is too narrow for the phone
   * and email links side by side, measure each of them against every link.
   * Expected: each is an uncovered 24px square, or its 24px spacing circle
   * meets no other link.
   */
  test(
    "[FT-P02] Phone and email links are at least 24px or spaced apart at 480px",
    { tags: ["FT-CONTACT-TARGET-SIZE"] },
    async ({ page, openFooter }) => {
      await openFooter("default");
      await expectTargetsLargeEnough(page, [contactViewport], {
        targets: contactLinks,
        minimumCount: 2,
      });
    },
  );

  test("[FT-P02] Controls other than the phone and email links are at least 24px or spaced apart at 480px", async ({
    page,
    openFooter,
  }) => {
    await openFooter("default");
    await expectTargetsLargeEnough(page, [contactViewport], {
      targets: controlsBesideContact,
    });
  });

  test("[FT-P03] Accessible names contain the visible labels", async ({
    page,
    openFooter,
  }) => {
    await openFooter("default");
    await expectNamesContainLabels(page);
  });
});

describe("big variant", () => {
  test("[FT-P01] A link activates only when the mouse is released on it", async ({
    page,
    openFooter,
  }) => {
    await openFooter("big");
    await expectLinkPressCancels(page, "big");
  });

  test("[FT-P01-mobile] A section opens only when the mouse is released on its button", async ({
    page,
    openFooter,
  }) => {
    await openFooter("big");
    await expectSectionPressCancels(page);
  });

  test("[FT-P02] Links, buttons and the field are at least 24px or spaced apart at 1280px and 320px", async ({
    page,
    openFooter,
  }) => {
    await openFooter("big");
    await expectTargetsLargeEnough(page, [
      desktopContext.viewport,
      narrowViewport,
    ]);
  });

  /**
   * Scenario: at 480px, where the contact column is too narrow for the phone
   * and email links side by side, measure each of them against every link,
   * button and field.
   * Expected: each is an uncovered 24px square, or its 24px spacing circle
   * meets no other control.
   */
  test(
    "[FT-P02] Phone and email links are at least 24px or spaced apart at 480px",
    { tags: ["FT-CONTACT-TARGET-SIZE"] },
    async ({ page, openFooter }) => {
      await openFooter("big");
      await expectTargetsLargeEnough(page, [contactViewport], {
        targets: contactLinks,
        minimumCount: 2,
      });
    },
  );

  test("[FT-P02] Controls other than the phone and email links are at least 24px or spaced apart at 480px", async ({
    page,
    openFooter,
  }) => {
    await openFooter("big");
    await expectTargetsLargeEnough(page, [contactViewport], {
      targets: controlsBesideContact,
    });
  });

  test("[FT-P03] Accessible names contain the visible labels", async ({
    page,
    openFooter,
  }) => {
    await openFooter("big");
    await expectNamesContainLabels(page, { fields: ["Your email address"] });
  });
});

describe("slim variant", () => {
  test("[FT-P01] A link activates only when the mouse is released on it", async ({
    page,
    openFooter,
  }) => {
    await openFooter("slim");
    await expectLinkPressCancels(page, "slim");
  });

  test("[FT-P02] Links are at least 24px or spaced apart at 1280px and 320px", async ({
    page,
    openFooter,
  }) => {
    await openFooter("slim");
    await expectTargetsLargeEnough(page, [
      desktopContext.viewport,
      narrowViewport,
    ]);
  });

  test("[FT-P02] Links are at least 24px or spaced apart at 480px", async ({
    page,
    openFooter,
  }) => {
    await openFooter("slim");
    await expectTargetsLargeEnough(page, [contactViewport]);
  });

  test("[FT-P03] Accessible names contain the visible labels", async ({
    page,
    openFooter,
  }) => {
    await openFooter("slim");
    await expectNamesContainLabels(page);
  });
});

describe("consumer sign-up example", () => {
  test("[FT-P01] The Sign up button submits only when the mouse is released on it", async ({
    page,
    openFooter,
  }) => {
    await openFooter("signup");
    await expectSignupPressCancels(page);
  });
});
