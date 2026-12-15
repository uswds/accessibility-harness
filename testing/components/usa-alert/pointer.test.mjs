import { describe } from "vitest";
import { test, expect } from "#components/usa-alert/browser.mjs";
import { expectLabelsInNames, pressAndRelease } from "#support/pointer.mjs";
import { expectInlineTargets } from "#support/target-size.mjs";
import { viewports } from "#components/usa-alert/assertions.mjs";
import {
  alertLinks,
  alerts,
  clicks,
  exampleLinks,
  storyLink,
} from "#components/usa-alert/alerts.mjs";

/**
 * Scenario: at 1280px and at 320px, measure every link of the example for
 * the inline exception: its display, the other words of its paragraph, the
 * height of each line it spans and what the pointer hits at each line's
 * center.
 * Expected: each link sits inline among other words, no line of it is
 * taller than the text around it, and the pointer reaches it on every
 * line. Returns the number of lines each link spans at 320px.
 */
async function expectLinksInline(page, variant) {
  let measurements = [];
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    measurements = await expectInlineTargets(page.locator(exampleLinks), {
      minimumCount: alerts[variant].links.length,
    });
  }
  return measurements.map(({ lines }) => lines.length);
}

/**
 * Scenario: press the mouse on the alert's link, move to the page corner and
 * release; then press and release on the link.
 * Expected: nothing is activated on the press or the cancelled release; a
 * release on the link activates it once.
 */
async function expectPressCancels(page) {
  const link = page.locator(alertLinks);
  const pending = async () =>
    expect(
      await clicks(page),
      `Pressing "${storyLink}" must not activate it`,
    ).toEqual([]);
  await pressAndRelease(page, link, true, pending);
  expect(
    await clicks(page),
    `Releasing off "${storyLink}" must not activate it`,
  ).toEqual([]);
  await pressAndRelease(page, link, false, pending);
  expect(
    await clicks(page),
    `Releasing on "${storyLink}" must activate it once`,
  ).toEqual([storyLink]);
}

/**
 * Scenario: compare each link's accessible name with its visible text.
 * Expected: every name contains the text shown, so speech input can say
 * what it sees.
 */
async function expectNamesContainLabels(page) {
  await expectLabelsInNames(page, {
    fields: [],
    buttons: page.locator(exampleLinks),
  });
}

describe("default variant", () => {
  test("[AL-P01] Links sit inline in their text and take the pointer on every line at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("default");
    await expectLinksInline(page, "default");
  });
});

describe("emergency variant", () => {
  test("[AL-P01] Links sit inline in their text and take the pointer on every line at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("emergency");
    await expectLinksInline(page, "emergency");
  });
});

describe("error variant", () => {
  test("[AL-P01] Links sit inline in their text and take the pointer on every line at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("error");
    await expectLinksInline(page, "error");
  });

  test("[AL-P02] The alert's link activates only when the mouse is released on it", async ({
    page,
    openAlert,
  }) => {
    await openAlert("error");
    await expectPressCancels(page);
  });

  test("[AL-P03] Accessible names contain the visible labels", async ({
    page,
    openAlert,
  }) => {
    await openAlert("error");
    await expectNamesContainLabels(page);
  });
});

describe("info variant", () => {
  test("[AL-P01] Links sit inline in their text and take the pointer on every line at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("info");
    await expectLinksInline(page, "info");
  });
});

describe("no-header variant", () => {
  test("[AL-P01] Links sit inline in their text and take the pointer on every line at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("no-header");
    await expectLinksInline(page, "no-header");
  });
});

describe("no-icon variant", () => {
  test("[AL-P01] Links sit inline in their text and take the pointer on every line at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("no-icon");
    await expectLinksInline(page, "no-icon");
  });
});

describe("slim variant", () => {
  test("[AL-P01] Links sit inline in their text and take the pointer on every line at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("slim");
    await expectLinksInline(page, "slim");
  });
});

describe("success variant", () => {
  test("[AL-P01] Links sit inline in their text and take the pointer on every line at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("success");
    await expectLinksInline(page, "success");
  });
});

describe("warning variant", () => {
  test("[AL-P01] Links sit inline in their text and take the pointer on every line at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("warning");
    await expectLinksInline(page, "warning");
  });
});

describe("test variant", () => {
  test("[AL-P01] Links sit inline in their text and take the pointer on every line at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("test");
    await expectLinksInline(page, "test");
  });

  test("[AL-P02] The alert's link activates only when the mouse is released on it", async ({
    page,
    openAlert,
  }) => {
    await openAlert("test");
    await expectPressCancels(page);
  });

  test("[AL-P03] Accessible names contain the visible labels", async ({
    page,
    openAlert,
  }) => {
    await openAlert("test");
    await expectNamesContainLabels(page);
  });
});
