import { describe } from "vitest";
import { test, expect } from "#components/usa-link/browser.mjs";
import { pressAndRelease } from "#support/pointer.mjs";
import { expectTargetSizeMinimum } from "#support/target-size.mjs";
import {
  layouts,
  linkClicks,
  links,
  routeExternalLinks,
  viewports,
} from "#components/usa-link/links.mjs";

/**
 * Scenario: at 1280px and at 320px, measure every link.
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
 * Scenario: at 1280px and at 320px, measure each link's line boxes and the
 * text of its sentence around it.
 * Expected: each link is inline with no vertical padding, shares a line with
 * words of its sentence, and no line box of the link is taller than that
 * sentence text, so its height is set by the line height of the text around
 * it: the inline exception of Target Size (Minimum), which covers links that
 * wrap and so cannot pass a box measurement.
 */
async function expectLinksInlineInSentences(page, variant) {
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    const measured = await page.locator(links).evaluateAll((elements) =>
      elements.map((link) => {
        const style = getComputedStyle(link);
        const lines = [...link.getClientRects()];
        const text = [];
        const walker = document.createTreeWalker(
          link.closest("p"),
          window.NodeFilter.SHOW_TEXT,
        );
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          if (link.contains(node) || !node.textContent.trim()) continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          text.push(...range.getClientRects());
        }
        return {
          display: style.display,
          padding: [style.paddingTop, style.paddingBottom],
          sharesLine: lines.some((line) =>
            text.some((rect) => {
              const middle = rect.top + rect.height / 2;
              return middle > line.top && middle < line.bottom;
            }),
          ),
          linkHeight: Math.max(...lines.map(({ height }) => height)),
          textHeight: Math.max(0, ...text.map(({ height }) => height)),
        };
      }),
    );
    expect(measured, "Links").toHaveLength(layouts[variant].length);
    for (const [index, link] of measured.entries()) {
      const name = `Link ${index + 1} at ${viewport.width}px`;
      expect(link.display, `${name} display`).toBe("inline");
      expect(link.padding, `${name} vertical padding`).toEqual(["0px", "0px"]);
      expect(
        link.sharesLine,
        `${name} must share a line with words of its sentence`,
      ).toBe(true);
      expect(
        link.linkHeight,
        `${name} line box height against its sentence text's ${link.textHeight}px`,
      ).toBeLessThanOrEqual(link.textHeight + 1);
    }
  }
}

/**
 * Scenario: with the external site answered offline, press the mouse on
 * each link, move to the page corner and release; then press and release on
 * the link.
 * Expected: nothing is activated on the press or the cancelled release; a
 * release on the link activates it once.
 */
async function expectPressCancels(page, variant) {
  await routeExternalLinks(page);
  const all = page.locator(links);
  const activated = [];
  for (const [index, { label }] of layouts[variant].entries()) {
    const pending = async () =>
      expect(
        await linkClicks(page),
        `Pressing "${label}" must not activate it`,
      ).toEqual(activated);
    await pressAndRelease(page, all.nth(index), true, pending);
    expect(
      await linkClicks(page),
      `Releasing off "${label}" must not activate it`,
    ).toEqual(activated);
    await pressAndRelease(page, all.nth(index), false, pending);
    activated.push(index);
    expect(
      await linkClicks(page),
      `Releasing on "${label}" must activate it once`,
    ).toEqual(activated);
  }
}

/**
 * Scenario: read each link's accessible name from the accessibility tree and
 * compare it with the link's visible text.
 * Expected: every name contains the text shown, so speech input can say what
 * it sees. The computed name includes the hidden external label and leaves
 * out text hidden from assistive technology, which a comparison with the
 * link's own text would miss.
 */
async function expectNamesContainLabels(page, variant) {
  const all = page.locator(links);
  expect(await all.count(), "Links").toBe(layouts[variant].length);
  for (const index of layouts[variant].keys()) {
    const link = all.nth(index);
    const visible = (await link.innerText()).replace(/\s+/g, " ").trim();
    const [, name = ""] =
      (await link.ariaSnapshot()).match(/^- link(?: "(.*)")?/) ?? [];
    expect(
      name,
      `Link ${index + 1} name must contain its visible text "${visible}"`,
    ).toContain(visible);
  }
}

describe("default variant", () => {
  test("[LK-P01] Links are at least 24px or spaced apart at 1280px and 320px", async ({
    page,
    openLink,
  }) => {
    await openLink("default");
    await expectLinksLargeEnough(page, "default");
  });

  test("[LK-P02] Each link sits inline in its sentence at the height of its text at 1280px and 320px", async ({
    page,
    openLink,
  }) => {
    await openLink("default");
    await expectLinksInlineInSentences(page, "default");
  });

  test("[LK-P03] A link activates only when the mouse is released on it", async ({
    page,
    openLink,
  }) => {
    await openLink("default");
    await expectPressCancels(page, "default");
  });

  test("[LK-P04] Accessible names contain the visible labels", async ({
    page,
    openLink,
  }) => {
    await openLink("default");
    await expectNamesContainLabels(page, "default");
  });
});

describe("consumer long-labels example", () => {
  test("[LK-P02] Each link sits inline in its sentence at the height of its text at 1280px and 320px", async ({
    page,
    openLink,
  }) => {
    await openLink("long-labels");
    await expectLinksInlineInSentences(page, "long-labels");
  });

  test("[LK-P04] Accessible names contain the visible labels", async ({
    page,
    openLink,
  }) => {
    await openLink("long-labels");
    await expectNamesContainLabels(page, "long-labels");
  });
});
