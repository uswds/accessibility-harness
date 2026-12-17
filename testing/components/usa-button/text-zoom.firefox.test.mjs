import { describe, expect, test } from "vitest";
import { useTextZoomBrowsers } from "#support/text-zoom.mjs";
import { startFixtureServer } from "#components/usa-button/fixture.mjs";
import { expectButtonsFit } from "#components/usa-button/assertions.mjs";

const { openUnzoomed, openZoomed } = useTextZoomBrowsers(startFixtureServer);

const measure = (page) =>
  page.evaluate(() => ({
    width: window.innerWidth,
    dpr: window.devicePixelRatio,
    buttons: [...document.querySelectorAll(".usa-button")].map((element) => ({
      name: element.textContent.trim(),
      fontSize: Number.parseFloat(getComputedStyle(element).fontSize),
    })),
  }));

/**
 * Scenario: the same variant in default Firefox and in Firefox with 200%
 * text zoom.
 * Expected: every button's computed text is twice its unzoomed size while
 * the viewport width and pixel ratio stay unchanged, and every label is
 * painted, unclipped and not overlapping without horizontal scrolling.
 */
async function expectLabelsFitAtDoubleTextSize(variant) {
  const unzoomed = await openUnzoomed(variant);
  const enlarged = await openZoomed(variant);
  try {
    const before = await measure(unzoomed.page);
    const after = await measure(enlarged.page);
    expect(after.width, "Viewport width").toBe(before.width);
    expect(after.dpr, "Device pixel ratio").toBe(before.dpr);
    expect(before.buttons.length, "Buttons").toBeGreaterThan(0);
    expect(after.buttons, "Zoomed buttons").toHaveLength(before.buttons.length);
    for (const [index, { name, fontSize }] of after.buttons.entries()) {
      expect(name, "Zoomed button name").toBe(before.buttons[index].name);
      const ratio = fontSize / before.buttons[index].fontSize;
      expect(ratio, `${name} text zoom ratio`).toBeGreaterThanOrEqual(1.99);
      expect(ratio, `${name} text zoom ratio`).toBeLessThanOrEqual(2.01);
    }
    await expectButtonsFit(enlarged.page);
  } finally {
    await Promise.all([unzoomed.close(), enlarged.close()]);
  }
}

describe("default variant", () => {
  test("[BT-Z03] Labels fit at 200% text-only zoom", async () => {
    await expectLabelsFitAtDoubleTextSize("default");
  });
});

describe("big variant", () => {
  test("[BT-Z03] Labels fit at 200% text-only zoom", async () => {
    await expectLabelsFitAtDoubleTextSize("big");
  });
});

describe("icon variant", () => {
  test("[BT-Z03] Labels fit at 200% text-only zoom", async () => {
    await expectLabelsFitAtDoubleTextSize("icon");
  });
});

describe("unstyled variant", () => {
  test("[BT-Z03] Labels fit at 200% text-only zoom", async () => {
    await expectLabelsFitAtDoubleTextSize("unstyled");
  });
});

describe("links variant", () => {
  test("[BT-Z03] Labels fit at 200% text-only zoom", async () => {
    await expectLabelsFitAtDoubleTextSize("links");
  });
});
