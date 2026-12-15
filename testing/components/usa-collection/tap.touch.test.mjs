import { describe, expect, test } from "vitest";
import { recordTouches, useDeviceBrowser } from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-collection/fixture.mjs";
import { expectCollectionFits } from "#components/usa-collection/fit.mjs";
import {
  activations,
  layouts,
  links,
} from "#components/usa-collection/collection.mjs";

/**
 * Emulated Pixel 7 and iPhone 13 viewports and trusted browser tap input are
 * useful browser evidence, not a claim about physical-device behavior.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/**
 * Scenario: at the emulated device width, a trusted single-finger tap on
 * each title link in turn, wrapped titles included.
 * Expected: the collection fits the narrow viewport, and each tap lands on
 * the tapped title link and activates it exactly once.
 */
async function expectEachTapActivatesOnce(page, variant) {
  const layout = layouts[variant];
  await expectCollectionFits(page, variant);
  const touches = await recordTouches(page, {
    within: links,
    describe: "text",
  });
  for (const link of await page.locator(links).all()) await link.tap();
  expect(await touches.events()).toMatchObject(
    layout.map(({ title }) => ({
      type: "touchstart",
      count: 1,
      trusted: true,
      target: title,
    })),
  );
  expect(
    await activations(page),
    "Each tap must activate its title link once",
  ).toEqual(layout.map((_, index) => index));
}

for (const shownVariant of ["default", "fancy-date", "media", "only-headers"]) {
  describe(`${shownVariant} variant`, () => {
    test("[CL-T01] A single-finger tap activates each title link once", async () => {
      await withDevicePage(shownVariant, (page) =>
        expectEachTapActivatesOnce(page, shownVariant),
      );
    });
  });
}
