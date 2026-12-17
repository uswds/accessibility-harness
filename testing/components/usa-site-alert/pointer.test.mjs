import { describe } from "vitest";
import { test, expect } from "#components/usa-site-alert/browser.mjs";
import { recordsOf } from "#support/activation.mjs";
import { narrowViewport } from "#support/layout.mjs";
import { expectLabelsInNames, pressAndRelease } from "#support/pointer.mjs";
import {
  expectTargetSizeMinimum,
  inlineTargetProblems,
  measureInlineTargets,
  measureTargets,
  targetSizeProblems,
} from "#support/target-size.mjs";
import { alerts, links } from "#components/usa-site-alert/site-alert.mjs";

const clicks = recordsOf("siteAlertClicks");

/**
 * Scenario: at 1280px, measure every link.
 * Expected: each is an uncovered 24px square, or its 24px spacing circle
 * meets no other link.
 */
async function expectLinksLargeEnough(page, variant) {
  await page.setViewportSize({ width: 1280, height: 900 });
  await expectTargetSizeMinimum(page.locator(links), {
    minimumCount: alerts[variant].links.length,
  });
}

/**
 * Scenario: at 320px, measure every link as a pointer target and as a link
 * in running text: its display, the other words of its block, the height of
 * each line it spans and what the pointer hits at each line's center.
 * Expected: a link laid out inline among other words, no line of it taller
 * than the text around it, has its size set by the text it is part of, and
 * the pointer reaches it at the center of every line; any other link is a
 * 24px square or spaced apart.
 */
async function expectLinksLargeEnoughOrInline(page, variant) {
  await page.setViewportSize(narrowViewport);
  const measurements = await measureTargets(page.locator(links));
  expect(measurements.length, "Links measured").toBe(
    alerts[variant].links.length,
  );
  const inline = await measureInlineTargets(page.locator(links));
  const problems = measurements.flatMap((measurement, index) => {
    const sentence = inlineTargetProblems(inline[index], { reach: false });
    if (!sentence.length)
      return inlineTargetProblems(inline[index]).map(
        (problem) => `${measurement.name} ${problem}`,
      );
    const size = targetSizeProblems(measurement);
    return size.length
      ? [
          `${measurement.name} ${size.join(" and ")}, and ${sentence.join(" and ")}`,
        ]
      : [];
  });
  expect(problems, `Problems: ${problems.join("; ")}`).toEqual([]);
}

/**
 * Scenario: press the mouse on each link, move to the page corner and
 * release; then press and release on the link.
 * Expected: nothing is activated on the press or the cancelled release; a
 * release on the link activates it once.
 */
async function expectPressCancels(page, variant) {
  const all = page.locator(links);
  const activated = [];
  for (const [index, label] of alerts[variant].links.entries()) {
    const pending = async () =>
      expect(
        await clicks(page),
        `Pressing "${label}" must not activate it`,
      ).toEqual(activated);
    await pressAndRelease(page, all.nth(index), true, pending);
    expect(
      await clicks(page),
      `Releasing off "${label}" must not activate it`,
    ).toEqual(activated);
    await pressAndRelease(page, all.nth(index), false, pending);
    activated.push(index);
    expect(
      await clicks(page),
      `Releasing on "${label}" must activate it once`,
    ).toEqual(activated);
  }
}

/**
 * Scenario: compare each link's accessible name with its visible text.
 * Expected: every name contains the text shown, so speech input can say
 * what it sees.
 */
async function expectNamesContainLabels(page) {
  await expectLabelsInNames(page, { fields: [], buttons: page.locator(links) });
}

describe("default variant", () => {
  test("[SA-P01] Links are at least 24px or spaced apart at 1280px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("default");
    await expectLinksLargeEnough(page, "default");
  });

  test("[SA-P02] Links are at least 24px, spaced apart or inline in a sentence at 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("default");
    await expectLinksLargeEnoughOrInline(page, "default");
  });

  test("[SA-P03] A link activates only when the mouse is released on it", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("default");
    await expectPressCancels(page, "default");
  });

  test("[SA-P04] Accessible names contain the visible labels", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("default");
    await expectNamesContainLabels(page);
  });
});

describe("info variant", () => {
  test("[SA-P01] Links are at least 24px or spaced apart at 1280px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("info");
    await expectLinksLargeEnough(page, "info");
  });

  test("[SA-P02] Links are at least 24px, spaced apart or inline in a sentence at 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("info");
    await expectLinksLargeEnoughOrInline(page, "info");
  });

  test("[SA-P04] Accessible names contain the visible labels", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("info");
    await expectNamesContainLabels(page);
  });
});

describe("emergency variant", () => {
  test("[SA-P01] Links are at least 24px or spaced apart at 1280px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency");
    await expectLinksLargeEnough(page, "emergency");
  });

  test("[SA-P02] Links are at least 24px, spaced apart or inline in a sentence at 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency");
    await expectLinksLargeEnoughOrInline(page, "emergency");
  });

  test("[SA-P04] Accessible names contain the visible labels", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency");
    await expectNamesContainLabels(page);
  });
});

describe("emergency-list variant", () => {
  test("[SA-P01] Links are at least 24px or spaced apart at 1280px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-list");
    await expectLinksLargeEnough(page, "emergency-list");
  });

  test("[SA-P02] Links are at least 24px, spaced apart or inline in a sentence at 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-list");
    await expectLinksLargeEnoughOrInline(page, "emergency-list");
  });

  test("[SA-P03] A link activates only when the mouse is released on it", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-list");
    await expectPressCancels(page, "emergency-list");
  });

  test("[SA-P04] Accessible names contain the visible labels", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-list");
    await expectNamesContainLabels(page);
  });
});

describe("emergency-no-header variant", () => {
  test("[SA-P01] Links are at least 24px or spaced apart at 1280px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-no-header");
    await expectLinksLargeEnough(page, "emergency-no-header");
  });

  test("[SA-P02] Links are at least 24px, spaced apart or inline in a sentence at 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-no-header");
    await expectLinksLargeEnoughOrInline(page, "emergency-no-header");
  });

  test("[SA-P04] Accessible names contain the visible labels", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-no-header");
    await expectNamesContainLabels(page);
  });
});

describe("emergency-no-icon variant", () => {
  test("[SA-P01] Links are at least 24px or spaced apart at 1280px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-no-icon");
    await expectLinksLargeEnough(page, "emergency-no-icon");
  });

  test("[SA-P02] Links are at least 24px, spaced apart or inline in a sentence at 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-no-icon");
    await expectLinksLargeEnoughOrInline(page, "emergency-no-icon");
  });

  test("[SA-P04] Accessible names contain the visible labels", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-no-icon");
    await expectNamesContainLabels(page);
  });
});

describe("emergency-slim variant", () => {
  test("[SA-P01] Links are at least 24px or spaced apart at 1280px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-slim");
    await expectLinksLargeEnough(page, "emergency-slim");
  });

  test("[SA-P02] Links are at least 24px, spaced apart or inline in a sentence at 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-slim");
    await expectLinksLargeEnoughOrInline(page, "emergency-slim");
  });

  test("[SA-P04] Accessible names contain the visible labels", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-slim");
    await expectNamesContainLabels(page);
  });
});
