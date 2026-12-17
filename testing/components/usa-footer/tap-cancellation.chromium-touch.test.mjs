import { describe, expect, test } from "vitest";
import { recordsOf } from "#support/activation.mjs";
import { nextFrames } from "#support/isolation.mjs";
import {
  cdpTouch,
  centerOf,
  expectTouchReleaseDecides,
  recordTouches,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-footer/fixture.mjs";
import {
  expectSectionState,
  resizeFooter,
  sectionButtons,
  signupButton,
  signupField,
} from "#components/usa-footer/footer.mjs";
import { submissions, validEmail } from "#components/usa-footer/signup.mjs";

// Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
// trusted touch phases. Pixel 7 emulation, 412px wide, shows the mobile
// footer; it is not physical-device evidence.
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/** Opens the variant on Pixel 7, sizes the footer to it and runs `run`. */
async function withFooterPage(variant, run) {
  await withDevicePage(variant, async (page) => {
    await resizeFooter(page, page.viewportSize());
    await run(page);
  });
}

const firstPrimaryLink = (page) =>
  page.locator(".usa-footer__primary-link").first();
const firstSectionButton = (page) => sectionButtons(page).first();
const clicks = recordsOf("footerClicks");

// Touch phases are described by the class of the footer control touched.
const footerControl = {
  within: ".usa-footer :is(a, button)",
  describe: "class",
};

/** The first section button's aria-expanded and whether its list is shown. */
const sectionState = async (page) => {
  const button = firstSectionButton(page);
  const list = page.locator(`#${await button.getAttribute("aria-controls")}`);
  return {
    expanded: await button.getAttribute("aria-expanded"),
    shown: await list.isVisible(),
  };
};

/**
 * Presses the center of `element`, moves onto the agency name and releases
 * there, expecting every phase trusted on `element`. The footer's navigation
 * links and section buttons span the viewport below 480px, so a touch leaves
 * one by moving down onto the agency name, which holds no control. The page
 * starts at the top, so moving down scrolls nothing.
 */
async function moveOntoAgencyName(page, element) {
  const point = await centerOf(element);
  const outside = await centerOf(page.locator(".usa-footer__logo-heading"), {
    scroll: false,
  });
  const touches = await recordTouches(page, {
    types: ["touchstart", "touchmove", "touchend"],
    ...footerControl,
  });
  const touch = await cdpTouch(page);
  const target = await element.getAttribute("class");
  await touch("touchStart", point);
  await expect.poll(() => touches.count()).toBe(1);
  await touch("touchMove", outside);
  await expect.poll(() => touches.count()).toBe(2);
  await touch("touchEnd");
  await expect.poll(() => touches.count()).toBe(3);
  expect(await touches.events(), "Touch phases").toMatchObject([
    { type: "touchstart", trusted: true, count: 1, target, ...point },
    { type: "touchmove", trusted: true, count: 1, target, ...outside },
    { type: "touchend", trusted: true, count: 0, target },
  ]);
  await nextFrames(page);
}

/**
 * Scenario: trusted Chromium touch down on the big footer's first section
 * button, then release inside.
 * Expected: the section stays closed while the finger is down and opens on
 * release.
 */
async function expectSectionOpensOnRelease(page) {
  const button = firstSectionButton(page);
  await expectSectionState(page, button, false);
  await expectTouchReleaseDecides(button, {
    ...footerControl,
    target: await button.getAttribute("class"),
    state: sectionState,
    released: { expanded: "true", shown: true },
  });
  await expectSectionState(page, button, true);
}

/**
 * Scenario: on the consumer sign-up example with an address typed, a trusted
 * Chromium touch on the Sign up button, released on it or moved left to the
 * viewport's edge, off the form, first. The page scrolls down to the button
 * and cannot scroll sideways.
 * Expected: the press submits nothing; release on the button submits the
 * form once; release after moving off submits nothing.
 */
async function expectSignupReleaseDecides(ending) {
  await withFooterPage("signup", async (page) => {
    await page.locator(signupField).fill(validEmail);
    const button = page.locator(signupButton);
    await expectTouchReleaseDecides(button, {
      ending,
      offTarget: ".usa-sign-up",
      ...footerControl,
      target: await button.getAttribute("class"),
      state: submissions,
      released: 1,
    });
  });
}

describe("default variant", () => {
  test("[FT-T01] Touch down does nothing and release inside activates a navigation link once", async () => {
    await withFooterPage("default", (page) =>
      expectTouchReleaseDecides(firstPrimaryLink(page), {
        ...footerControl,
        target: "usa-footer__primary-link",
        state: clicks,
        released: [1],
      }),
    );
  });

  test("[FT-T01] Moving off a navigation link before release cancels it", async () => {
    await withFooterPage("default", async (page) => {
      await moveOntoAgencyName(page, firstPrimaryLink(page));
      expect(await clicks(page), "Moving off must cancel the link").toEqual([]);
    });
  });
});

describe("big variant", () => {
  test("[FT-T01] Touching a section button opens its section only on release", async () => {
    await withFooterPage("big", expectSectionOpensOnRelease);
  });

  test("[FT-T01] Moving off a section button before release cancels it", async () => {
    await withFooterPage("big", async (page) => {
      await moveOntoAgencyName(page, firstSectionButton(page));
      await expectSectionState(page, firstSectionButton(page), false);
      await expectSectionOpensOnRelease(page);
    });
  });
});

describe("consumer sign-up example", () => {
  test("[FT-T01] Touching the Sign up button submits the form only on release", async () => {
    await expectSignupReleaseDecides("release");
  });

  test("[FT-T01] Moving off the Sign up button before release cancels the submission", async () => {
    await expectSignupReleaseDecides("away");
  });
});
