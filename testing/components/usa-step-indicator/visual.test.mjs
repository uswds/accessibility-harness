import { describe } from "vitest";
import { test, expect } from "#components/usa-step-indicator/browser.mjs";
import {
  expectDisabledLightnessDifference,
  expectEachTextContrast,
  expectTextContrast,
  rgb,
  solidColors,
} from "#support/color.mjs";
import { expectForcedColorsApplied } from "#support/forced-colors.mjs";
import {
  currentPosition,
  examples,
  headingParts,
  inBothLayouts,
  isWide,
  labels,
  segments,
} from "#components/usa-step-indicator/steps.mjs";
import {
  expectCompletedPaintedApart,
  expectEachBarPainted,
  expectEachCirclePainted,
} from "#components/usa-step-indicator/paint.mjs";

/** Selects the segments with each status by their modifier classes. */
const withStatus = {
  complete: `${segments}.usa-step-indicator__segment--complete`,
  incomplete: `${segments}:not(.usa-step-indicator__segment--complete, .usa-step-indicator__segment--current)`,
};

/**
 * Expected: every step label, completed, current and not completed,
 * contrasts at least 4.5:1 with the page.
 */
async function expectLabelContrast(page, variant) {
  await expectEachTextContrast(page.locator(labels), {
    minimumCount: examples[variant].steps.length,
  });
}

/**
 * Expected: the heading's step label, the current step number on its filled
 * circle and the step total each contrast at least 4.5:1 with what is behind
 * them.
 */
async function expectHeadingContrast(page) {
  await expectEachTextContrast(page.locator(headingParts), {
    minimumCount: 3,
  });
}

/**
 * Expected: each counter's number contrasts at least 4.5:1 with its circle's
 * fill: white on the filled completed and current circles, dark gray on the
 * white circle of a step not completed.
 */
async function expectCounterNumberContrast(page, variant) {
  const items = await page.locator(segments).all();
  expect(items.length, "Counters").toBe(examples[variant].steps.length);
  for (const [index, item] of items.entries()) {
    const { foreground, fill } = await solidColors(item, "::before");
    await expectTextContrast(item, {
      colors: { foreground, background: fill },
      state: `step ${index + 1} counter number`,
    });
  }
}

/**
 * Expected: the current step is told apart without color. The heading shows
 * its number and the step total as text in every layout, and where labels
 * show, the current label is at least 300 font-weight units heavier than
 * every other label.
 */
async function expectCurrentShownWithoutColor(page, variant) {
  const { steps, labeled } = examples[variant];
  const position = currentPosition(variant);
  const number = page.locator(".usa-step-indicator__current-step");
  const total = page.locator(".usa-step-indicator__total-steps");
  expect(
    (await number.isVisible()) && (await total.isVisible()),
    "The heading's step numbers must be shown",
  ).toBe(true);
  expect(await number.innerText(), "The heading's current step number").toBe(
    String(position),
  );
  expect(await total.innerText(), "The heading's step total").toBe(
    `of ${steps.length}`,
  );
  if (!labeled || !(await isWide(page))) return;
  const weights = await page
    .locator(labels)
    .evaluateAll((elements) =>
      elements.map((element) =>
        Number.parseFloat(getComputedStyle(element).fontWeight),
      ),
    );
  const current = weights[position - 1];
  const heaviestOther = Math.max(
    ...weights.filter((_, index) => index !== position - 1),
  );
  expect(
    current - heaviestOther,
    `The current label's weight ${current} must exceed the other labels' ${heaviestOther} by at least 300`,
  ).toBeGreaterThanOrEqual(300);
}

/** The background color of the first segment with `status`, on `pseudo`. */
const statusColor = async (page, status, pseudo) =>
  rgb(
    await page
      .locator(withStatus[status])
      .first()
      .evaluate(
        (item, pseudoElement) =>
          getComputedStyle(item, pseudoElement).backgroundColor,
        pseudo,
      ),
  );

/**
 * Expected: a completed step's bar differs in lightness from a not
 * completed step's bar by at least 3:1, so the two read apart without hue,
 * and where counters show, so do their circle fills.
 */
async function expectCompleteApartFromPending(page, variant) {
  expectDisabledLightnessDifference(
    { bar: await statusColor(page, "complete", "::after") },
    { bar: await statusColor(page, "incomplete", "::after") },
    { description: "Completed and not completed bars" },
  );
  if (!examples[variant].counters || !(await isWide(page))) return;
  expectDisabledLightnessDifference(
    { fill: await statusColor(page, "complete", "::before") },
    { fill: await statusColor(page, "incomplete", "::before") },
    { description: "Completed and not completed counter circles" },
  );
}

describe("default variant", () => {
  test("[SI-V01] Step labels have at least 4.5:1 contrast with the page", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("default");
    await expectLabelContrast(page, "default");
  });

  test("[SI-V02] The heading text and step numbers have at least 4.5:1 contrast at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("default");
    await inBothLayouts(page, () => expectHeadingContrast(page));
  });

  test("[SI-V04] Every segment bar has at least 3:1 contrast with the page at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("default");
    await inBothLayouts(page, () => expectEachBarPainted(page, "default"));
  });

  test("[SI-V06] The current step is shown by text and weight as well as color", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("default");
    await inBothLayouts(page, () =>
      expectCurrentShownWithoutColor(page, "default"),
    );
  });

  test("[SI-V07] Completed and not completed steps differ in lightness at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("default");
    await inBothLayouts(page, () =>
      expectCompleteApartFromPending(page, "default"),
    );
  });

  /**
   * _usa-step-indicator.scss draws each bar as an ::after background color with
   * no forced-colors rule, and forced colors replace it with the page color.
   * Scenario: emulate forced colors, open the default story and compare each
   * segment with and without its bar at 1280px and 320px.
   * Expected: every shown bar still paints at least 20 pixels contrasting at
   * least 3:1 with what is behind it.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-step-indicator/src/styles/_usa-step-indicator.scss
   */
  test(
    "[SI-V08] Forced colors keep every segment bar visible at 1280px and 320px",
    { tags: ["SI-SEGMENTS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openStepIndicator }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openStepIndicator("default");
      await expectForcedColorsApplied(page);
      await inBothLayouts(page, () => expectEachBarPainted(page, "default"));
    },
  );

  /**
   * _usa-step-indicator.scss tells completed steps from steps not completed
   * by bar and circle colors alone, with no forced-colors rule, and forced
   * colors paint both in the page color.
   * Scenario: emulate forced colors, open the default story, and at 1280px and
   * 320px read the heading's step numbers and the label weights, then compare
   * the first completed segment with and without its completed status.
   * Expected: the heading shows the current step number and the step total,
   * the current label stays at least 300 font-weight units heavier where
   * labels show, and the completed status paints at least 20 pixels
   * contrasting at least 3:1 with what shows without it.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-step-indicator/src/styles/_usa-step-indicator.scss
   */
  test(
    "[SI-V10] Forced colors keep the current, completed and not completed steps apart at 1280px and 320px",
    { tags: ["SI-SEGMENTS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openStepIndicator }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openStepIndicator("default");
      await expectForcedColorsApplied(page);
      await inBothLayouts(page, async () => {
        await expectCurrentShownWithoutColor(page, "default");
        await expectCompletedPaintedApart(page);
      });
    },
  );
});

describe("center-counters-sm variant", () => {
  test("[SI-V01] Step labels have at least 4.5:1 contrast with the page", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-counters-sm");
    await expectLabelContrast(page, "center-counters-sm");
  });

  test("[SI-V02] The heading text and step numbers have at least 4.5:1 contrast at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-counters-sm");
    await inBothLayouts(page, () => expectHeadingContrast(page));
  });

  test("[SI-V03] Counter numbers have at least 4.5:1 contrast with their circles", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-counters-sm");
    await expectCounterNumberContrast(page, "center-counters-sm");
  });

  test("[SI-V04] Every segment bar has at least 3:1 contrast with the page at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-counters-sm");
    await inBothLayouts(page, () =>
      expectEachBarPainted(page, "center-counters-sm"),
    );
  });

  test("[SI-V05] Every counter circle has at least 3:1 contrast with what is behind it", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-counters-sm");
    await expectEachCirclePainted(page, "center-counters-sm");
  });

  test("[SI-V06] The current step is shown by text and weight as well as color", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-counters-sm");
    await inBothLayouts(page, () =>
      expectCurrentShownWithoutColor(page, "center-counters-sm"),
    );
  });

  test("[SI-V07] Completed and not completed steps differ in lightness at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-counters-sm");
    await inBothLayouts(page, () =>
      expectCompleteApartFromPending(page, "center-counters-sm"),
    );
  });

  /**
   * _usa-step-indicator.scss draws each bar as an ::after background color with
   * no forced-colors rule, and forced colors replace it with the page color.
   * Scenario: emulate forced colors, open the center-counters-sm story and
   * compare each segment with and without its bar at 1280px and 320px.
   * Expected: every shown bar still paints at least 20 pixels contrasting at
   * least 3:1 with what is behind it.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-step-indicator/src/styles/_usa-step-indicator.scss
   */
  test(
    "[SI-V08] Forced colors keep every segment bar visible at 1280px and 320px",
    { tags: ["SI-SEGMENTS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openStepIndicator }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openStepIndicator("center-counters-sm");
      await expectForcedColorsApplied(page);
      await inBothLayouts(page, () =>
        expectEachBarPainted(page, "center-counters-sm"),
      );
    },
  );

  /**
   * _usa-step-indicator.scss draws each counter circle as an ::before
   * background color and box shadow with no forced-colors rule, and forced
   * colors remove both.
   * Scenario: emulate forced colors, open the center-counters-sm story at
   * 1280px and compare each counter with and without its circle fill and rings.
   * Expected: every counter circle still paints at least 20 pixels
   * contrasting at least 3:1 with what is behind it.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-step-indicator/src/styles/_usa-step-indicator.scss
   */
  test(
    "[SI-V09] Forced colors keep every counter circle visible",
    { tags: ["SI-SEGMENTS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openStepIndicator }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openStepIndicator("center-counters-sm");
      await expectForcedColorsApplied(page);
      await expectEachCirclePainted(page, "center-counters-sm");
    },
  );

  /**
   * _usa-step-indicator.scss tells completed steps from steps not completed
   * by bar and circle colors alone, with no forced-colors rule, and forced
   * colors paint both in the page color.
   * Scenario: emulate forced colors, open the center-counters-sm story, and at
   * 1280px and 320px read the heading's step numbers and the label weights,
   * then compare the first completed segment with and without its completed
   * status.
   * Expected: the heading shows the current step number and the step total,
   * the current label stays at least 300 font-weight units heavier where
   * labels show, and the completed status paints at least 20 pixels
   * contrasting at least 3:1 with what shows without it.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-step-indicator/src/styles/_usa-step-indicator.scss
   */
  test(
    "[SI-V10] Forced colors keep the current, completed and not completed steps apart at 1280px and 320px",
    { tags: ["SI-SEGMENTS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openStepIndicator }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openStepIndicator("center-counters-sm");
      await expectForcedColorsApplied(page);
      await inBothLayouts(page, async () => {
        await expectCurrentShownWithoutColor(page, "center-counters-sm");
        await expectCompletedPaintedApart(page);
      });
    },
  );
});

describe("center-counters variant", () => {
  test("[SI-V01] Step labels have at least 4.5:1 contrast with the page", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-counters");
    await expectLabelContrast(page, "center-counters");
  });

  test("[SI-V02] The heading text and step numbers have at least 4.5:1 contrast at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-counters");
    await inBothLayouts(page, () => expectHeadingContrast(page));
  });

  test("[SI-V03] Counter numbers have at least 4.5:1 contrast with their circles", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-counters");
    await expectCounterNumberContrast(page, "center-counters");
  });

  test("[SI-V04] Every segment bar has at least 3:1 contrast with the page at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-counters");
    await inBothLayouts(page, () =>
      expectEachBarPainted(page, "center-counters"),
    );
  });

  test("[SI-V05] Every counter circle has at least 3:1 contrast with what is behind it", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-counters");
    await expectEachCirclePainted(page, "center-counters");
  });

  test("[SI-V06] The current step is shown by text and weight as well as color", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-counters");
    await inBothLayouts(page, () =>
      expectCurrentShownWithoutColor(page, "center-counters"),
    );
  });

  test("[SI-V07] Completed and not completed steps differ in lightness at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-counters");
    await inBothLayouts(page, () =>
      expectCompleteApartFromPending(page, "center-counters"),
    );
  });

  /**
   * _usa-step-indicator.scss draws each bar as an ::after background color with
   * no forced-colors rule, and forced colors replace it with the page color.
   * Scenario: emulate forced colors, open the center-counters story and compare
   * each segment with and without its bar at 1280px and 320px.
   * Expected: every shown bar still paints at least 20 pixels contrasting at
   * least 3:1 with what is behind it.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-step-indicator/src/styles/_usa-step-indicator.scss
   */
  test(
    "[SI-V08] Forced colors keep every segment bar visible at 1280px and 320px",
    { tags: ["SI-SEGMENTS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openStepIndicator }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openStepIndicator("center-counters");
      await expectForcedColorsApplied(page);
      await inBothLayouts(page, () =>
        expectEachBarPainted(page, "center-counters"),
      );
    },
  );

  /**
   * _usa-step-indicator.scss draws each counter circle as an ::before
   * background color and box shadow with no forced-colors rule, and forced
   * colors remove both.
   * Scenario: emulate forced colors, open the center-counters story at 1280px
   * and compare each counter with and without its circle fill and rings.
   * Expected: every counter circle still paints at least 20 pixels
   * contrasting at least 3:1 with what is behind it.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-step-indicator/src/styles/_usa-step-indicator.scss
   */
  test(
    "[SI-V09] Forced colors keep every counter circle visible",
    { tags: ["SI-SEGMENTS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openStepIndicator }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openStepIndicator("center-counters");
      await expectForcedColorsApplied(page);
      await expectEachCirclePainted(page, "center-counters");
    },
  );

  /**
   * _usa-step-indicator.scss tells completed steps from steps not completed
   * by bar and circle colors alone, with no forced-colors rule, and forced
   * colors paint both in the page color.
   * Scenario: emulate forced colors, open the center-counters story, and at
   * 1280px and 320px read the heading's step numbers and the label weights,
   * then compare the first completed segment with and without its completed
   * status.
   * Expected: the heading shows the current step number and the step total,
   * the current label stays at least 300 font-weight units heavier where
   * labels show, and the completed status paints at least 20 pixels
   * contrasting at least 3:1 with what shows without it.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-step-indicator/src/styles/_usa-step-indicator.scss
   */
  test(
    "[SI-V10] Forced colors keep the current, completed and not completed steps apart at 1280px and 320px",
    { tags: ["SI-SEGMENTS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openStepIndicator }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openStepIndicator("center-counters");
      await expectForcedColorsApplied(page);
      await inBothLayouts(page, async () => {
        await expectCurrentShownWithoutColor(page, "center-counters");
        await expectCompletedPaintedApart(page);
      });
    },
  );
});

describe("center-no-labels variant", () => {
  test("[SI-V02] The heading text and step numbers have at least 4.5:1 contrast at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-no-labels");
    await inBothLayouts(page, () => expectHeadingContrast(page));
  });

  test("[SI-V04] Every segment bar has at least 3:1 contrast with the page at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-no-labels");
    await inBothLayouts(page, () =>
      expectEachBarPainted(page, "center-no-labels"),
    );
  });

  test("[SI-V06] The current step is shown by text and weight as well as color", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-no-labels");
    await inBothLayouts(page, () =>
      expectCurrentShownWithoutColor(page, "center-no-labels"),
    );
  });

  test("[SI-V07] Completed and not completed steps differ in lightness at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-no-labels");
    await inBothLayouts(page, () =>
      expectCompleteApartFromPending(page, "center-no-labels"),
    );
  });

  /**
   * _usa-step-indicator.scss draws each bar as an ::after background color with
   * no forced-colors rule, and forced colors replace it with the page color.
   * Scenario: emulate forced colors, open the center-no-labels story and
   * compare each segment with and without its bar at 1280px and 320px.
   * Expected: every shown bar still paints at least 20 pixels contrasting at
   * least 3:1 with what is behind it.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-step-indicator/src/styles/_usa-step-indicator.scss
   */
  test(
    "[SI-V08] Forced colors keep every segment bar visible at 1280px and 320px",
    { tags: ["SI-SEGMENTS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openStepIndicator }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openStepIndicator("center-no-labels");
      await expectForcedColorsApplied(page);
      await inBothLayouts(page, () =>
        expectEachBarPainted(page, "center-no-labels"),
      );
    },
  );

  /**
   * _usa-step-indicator.scss tells completed steps from steps not completed
   * by bar and circle colors alone, with no forced-colors rule, and forced
   * colors paint both in the page color.
   * Scenario: emulate forced colors, open the center-no-labels story, and at
   * 1280px and 320px read the heading's step numbers and the label weights,
   * then compare the first completed segment with and without its completed
   * status.
   * Expected: the heading shows the current step number and the step total,
   * the current label stays at least 300 font-weight units heavier where
   * labels show, and the completed status paints at least 20 pixels
   * contrasting at least 3:1 with what shows without it.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-step-indicator/src/styles/_usa-step-indicator.scss
   */
  test(
    "[SI-V10] Forced colors keep the current, completed and not completed steps apart at 1280px and 320px",
    { tags: ["SI-SEGMENTS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openStepIndicator }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openStepIndicator("center-no-labels");
      await expectForcedColorsApplied(page);
      await inBothLayouts(page, async () => {
        await expectCurrentShownWithoutColor(page, "center-no-labels");
        await expectCompletedPaintedApart(page);
      });
    },
  );
});

describe("center variant", () => {
  test("[SI-V01] Step labels have at least 4.5:1 contrast with the page", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center");
    await expectLabelContrast(page, "center");
  });

  test("[SI-V02] The heading text and step numbers have at least 4.5:1 contrast at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center");
    await inBothLayouts(page, () => expectHeadingContrast(page));
  });

  test("[SI-V04] Every segment bar has at least 3:1 contrast with the page at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center");
    await inBothLayouts(page, () => expectEachBarPainted(page, "center"));
  });

  test("[SI-V06] The current step is shown by text and weight as well as color", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center");
    await inBothLayouts(page, () =>
      expectCurrentShownWithoutColor(page, "center"),
    );
  });

  test("[SI-V07] Completed and not completed steps differ in lightness at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center");
    await inBothLayouts(page, () =>
      expectCompleteApartFromPending(page, "center"),
    );
  });

  /**
   * _usa-step-indicator.scss draws each bar as an ::after background color with
   * no forced-colors rule, and forced colors replace it with the page color.
   * Scenario: emulate forced colors, open the center story and compare each
   * segment with and without its bar at 1280px and 320px.
   * Expected: every shown bar still paints at least 20 pixels contrasting at
   * least 3:1 with what is behind it.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-step-indicator/src/styles/_usa-step-indicator.scss
   */
  test(
    "[SI-V08] Forced colors keep every segment bar visible at 1280px and 320px",
    { tags: ["SI-SEGMENTS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openStepIndicator }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openStepIndicator("center");
      await expectForcedColorsApplied(page);
      await inBothLayouts(page, () => expectEachBarPainted(page, "center"));
    },
  );

  /**
   * _usa-step-indicator.scss tells completed steps from steps not completed
   * by bar and circle colors alone, with no forced-colors rule, and forced
   * colors paint both in the page color.
   * Scenario: emulate forced colors, open the center story, and at 1280px and
   * 320px read the heading's step numbers and the label weights, then compare
   * the first completed segment with and without its completed status.
   * Expected: the heading shows the current step number and the step total,
   * the current label stays at least 300 font-weight units heavier where
   * labels show, and the completed status paints at least 20 pixels
   * contrasting at least 3:1 with what shows without it.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-step-indicator/src/styles/_usa-step-indicator.scss
   */
  test(
    "[SI-V10] Forced colors keep the current, completed and not completed steps apart at 1280px and 320px",
    { tags: ["SI-SEGMENTS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openStepIndicator }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openStepIndicator("center");
      await expectForcedColorsApplied(page);
      await inBothLayouts(page, async () => {
        await expectCurrentShownWithoutColor(page, "center");
        await expectCompletedPaintedApart(page);
      });
    },
  );
});

describe("counters-sm variant", () => {
  test("[SI-V01] Step labels have at least 4.5:1 contrast with the page", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("counters-sm");
    await expectLabelContrast(page, "counters-sm");
  });

  test("[SI-V02] The heading text and step numbers have at least 4.5:1 contrast at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("counters-sm");
    await inBothLayouts(page, () => expectHeadingContrast(page));
  });

  test("[SI-V03] Counter numbers have at least 4.5:1 contrast with their circles", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("counters-sm");
    await expectCounterNumberContrast(page, "counters-sm");
  });

  test("[SI-V04] Every segment bar has at least 3:1 contrast with the page at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("counters-sm");
    await inBothLayouts(page, () => expectEachBarPainted(page, "counters-sm"));
  });

  test("[SI-V05] Every counter circle has at least 3:1 contrast with what is behind it", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("counters-sm");
    await expectEachCirclePainted(page, "counters-sm");
  });

  test("[SI-V06] The current step is shown by text and weight as well as color", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("counters-sm");
    await inBothLayouts(page, () =>
      expectCurrentShownWithoutColor(page, "counters-sm"),
    );
  });

  test("[SI-V07] Completed and not completed steps differ in lightness at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("counters-sm");
    await inBothLayouts(page, () =>
      expectCompleteApartFromPending(page, "counters-sm"),
    );
  });

  /**
   * _usa-step-indicator.scss draws each bar as an ::after background color with
   * no forced-colors rule, and forced colors replace it with the page color.
   * Scenario: emulate forced colors, open the counters-sm story and compare
   * each segment with and without its bar at 1280px and 320px.
   * Expected: every shown bar still paints at least 20 pixels contrasting at
   * least 3:1 with what is behind it.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-step-indicator/src/styles/_usa-step-indicator.scss
   */
  test(
    "[SI-V08] Forced colors keep every segment bar visible at 1280px and 320px",
    { tags: ["SI-SEGMENTS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openStepIndicator }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openStepIndicator("counters-sm");
      await expectForcedColorsApplied(page);
      await inBothLayouts(page, () =>
        expectEachBarPainted(page, "counters-sm"),
      );
    },
  );

  /**
   * _usa-step-indicator.scss draws each counter circle as an ::before
   * background color and box shadow with no forced-colors rule, and forced
   * colors remove both.
   * Scenario: emulate forced colors, open the counters-sm story at 1280px and
   * compare each counter with and without its circle fill and rings.
   * Expected: every counter circle still paints at least 20 pixels
   * contrasting at least 3:1 with what is behind it.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-step-indicator/src/styles/_usa-step-indicator.scss
   */
  test(
    "[SI-V09] Forced colors keep every counter circle visible",
    { tags: ["SI-SEGMENTS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openStepIndicator }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openStepIndicator("counters-sm");
      await expectForcedColorsApplied(page);
      await expectEachCirclePainted(page, "counters-sm");
    },
  );

  /**
   * _usa-step-indicator.scss tells completed steps from steps not completed
   * by bar and circle colors alone, with no forced-colors rule, and forced
   * colors paint both in the page color.
   * Scenario: emulate forced colors, open the counters-sm story, and at 1280px
   * and 320px read the heading's step numbers and the label weights, then
   * compare the first completed segment with and without its completed status.
   * Expected: the heading shows the current step number and the step total,
   * the current label stays at least 300 font-weight units heavier where
   * labels show, and the completed status paints at least 20 pixels
   * contrasting at least 3:1 with what shows without it.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-step-indicator/src/styles/_usa-step-indicator.scss
   */
  test(
    "[SI-V10] Forced colors keep the current, completed and not completed steps apart at 1280px and 320px",
    { tags: ["SI-SEGMENTS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openStepIndicator }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openStepIndicator("counters-sm");
      await expectForcedColorsApplied(page);
      await inBothLayouts(page, async () => {
        await expectCurrentShownWithoutColor(page, "counters-sm");
        await expectCompletedPaintedApart(page);
      });
    },
  );
});

describe("counters variant", () => {
  test("[SI-V01] Step labels have at least 4.5:1 contrast with the page", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("counters");
    await expectLabelContrast(page, "counters");
  });

  test("[SI-V02] The heading text and step numbers have at least 4.5:1 contrast at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("counters");
    await inBothLayouts(page, () => expectHeadingContrast(page));
  });

  test("[SI-V03] Counter numbers have at least 4.5:1 contrast with their circles", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("counters");
    await expectCounterNumberContrast(page, "counters");
  });

  test("[SI-V04] Every segment bar has at least 3:1 contrast with the page at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("counters");
    await inBothLayouts(page, () => expectEachBarPainted(page, "counters"));
  });

  test("[SI-V05] Every counter circle has at least 3:1 contrast with what is behind it", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("counters");
    await expectEachCirclePainted(page, "counters");
  });

  test("[SI-V06] The current step is shown by text and weight as well as color", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("counters");
    await inBothLayouts(page, () =>
      expectCurrentShownWithoutColor(page, "counters"),
    );
  });

  test("[SI-V07] Completed and not completed steps differ in lightness at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("counters");
    await inBothLayouts(page, () =>
      expectCompleteApartFromPending(page, "counters"),
    );
  });

  /**
   * _usa-step-indicator.scss draws each bar as an ::after background color with
   * no forced-colors rule, and forced colors replace it with the page color.
   * Scenario: emulate forced colors, open the counters story and compare each
   * segment with and without its bar at 1280px and 320px.
   * Expected: every shown bar still paints at least 20 pixels contrasting at
   * least 3:1 with what is behind it.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-step-indicator/src/styles/_usa-step-indicator.scss
   */
  test(
    "[SI-V08] Forced colors keep every segment bar visible at 1280px and 320px",
    { tags: ["SI-SEGMENTS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openStepIndicator }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openStepIndicator("counters");
      await expectForcedColorsApplied(page);
      await inBothLayouts(page, () => expectEachBarPainted(page, "counters"));
    },
  );

  /**
   * _usa-step-indicator.scss draws each counter circle as an ::before
   * background color and box shadow with no forced-colors rule, and forced
   * colors remove both.
   * Scenario: emulate forced colors, open the counters story at 1280px and
   * compare each counter with and without its circle fill and rings.
   * Expected: every counter circle still paints at least 20 pixels
   * contrasting at least 3:1 with what is behind it.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-step-indicator/src/styles/_usa-step-indicator.scss
   */
  test(
    "[SI-V09] Forced colors keep every counter circle visible",
    { tags: ["SI-SEGMENTS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openStepIndicator }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openStepIndicator("counters");
      await expectForcedColorsApplied(page);
      await expectEachCirclePainted(page, "counters");
    },
  );

  /**
   * _usa-step-indicator.scss tells completed steps from steps not completed
   * by bar and circle colors alone, with no forced-colors rule, and forced
   * colors paint both in the page color.
   * Scenario: emulate forced colors, open the counters story, and at 1280px and
   * 320px read the heading's step numbers and the label weights, then compare
   * the first completed segment with and without its completed status.
   * Expected: the heading shows the current step number and the step total,
   * the current label stays at least 300 font-weight units heavier where
   * labels show, and the completed status paints at least 20 pixels
   * contrasting at least 3:1 with what shows without it.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-step-indicator/src/styles/_usa-step-indicator.scss
   */
  test(
    "[SI-V10] Forced colors keep the current, completed and not completed steps apart at 1280px and 320px",
    { tags: ["SI-SEGMENTS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openStepIndicator }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openStepIndicator("counters");
      await expectForcedColorsApplied(page);
      await inBothLayouts(page, async () => {
        await expectCurrentShownWithoutColor(page, "counters");
        await expectCompletedPaintedApart(page);
      });
    },
  );
});

describe("no-labels variant", () => {
  test("[SI-V02] The heading text and step numbers have at least 4.5:1 contrast at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("no-labels");
    await inBothLayouts(page, () => expectHeadingContrast(page));
  });

  test("[SI-V04] Every segment bar has at least 3:1 contrast with the page at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("no-labels");
    await inBothLayouts(page, () => expectEachBarPainted(page, "no-labels"));
  });

  test("[SI-V06] The current step is shown by text and weight as well as color", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("no-labels");
    await inBothLayouts(page, () =>
      expectCurrentShownWithoutColor(page, "no-labels"),
    );
  });

  test("[SI-V07] Completed and not completed steps differ in lightness at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("no-labels");
    await inBothLayouts(page, () =>
      expectCompleteApartFromPending(page, "no-labels"),
    );
  });

  /**
   * _usa-step-indicator.scss draws each bar as an ::after background color with
   * no forced-colors rule, and forced colors replace it with the page color.
   * Scenario: emulate forced colors, open the no-labels story and compare each
   * segment with and without its bar at 1280px and 320px.
   * Expected: every shown bar still paints at least 20 pixels contrasting at
   * least 3:1 with what is behind it.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-step-indicator/src/styles/_usa-step-indicator.scss
   */
  test(
    "[SI-V08] Forced colors keep every segment bar visible at 1280px and 320px",
    { tags: ["SI-SEGMENTS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openStepIndicator }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openStepIndicator("no-labels");
      await expectForcedColorsApplied(page);
      await inBothLayouts(page, () => expectEachBarPainted(page, "no-labels"));
    },
  );

  /**
   * _usa-step-indicator.scss tells completed steps from steps not completed
   * by bar and circle colors alone, with no forced-colors rule, and forced
   * colors paint both in the page color.
   * Scenario: emulate forced colors, open the no-labels story, and at 1280px
   * and 320px read the heading's step numbers and the label weights, then
   * compare the first completed segment with and without its completed status.
   * Expected: the heading shows the current step number and the step total,
   * the current label stays at least 300 font-weight units heavier where
   * labels show, and the completed status paints at least 20 pixels
   * contrasting at least 3:1 with what shows without it.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-step-indicator/src/styles/_usa-step-indicator.scss
   */
  test(
    "[SI-V10] Forced colors keep the current, completed and not completed steps apart at 1280px and 320px",
    { tags: ["SI-SEGMENTS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openStepIndicator }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openStepIndicator("no-labels");
      await expectForcedColorsApplied(page);
      await inBothLayouts(page, async () => {
        await expectCurrentShownWithoutColor(page, "no-labels");
        await expectCompletedPaintedApart(page);
      });
    },
  );
});

describe("short variant", () => {
  test("[SI-V01] Step labels have at least 4.5:1 contrast with the page", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("short");
    await expectLabelContrast(page, "short");
  });

  test("[SI-V02] The heading text and step numbers have at least 4.5:1 contrast at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("short");
    await inBothLayouts(page, () => expectHeadingContrast(page));
  });

  test("[SI-V04] Every segment bar has at least 3:1 contrast with the page at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("short");
    await inBothLayouts(page, () => expectEachBarPainted(page, "short"));
  });

  test("[SI-V06] The current step is shown by text and weight as well as color", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("short");
    await inBothLayouts(page, () =>
      expectCurrentShownWithoutColor(page, "short"),
    );
  });

  test("[SI-V07] Completed and not completed steps differ in lightness at 1280px and 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("short");
    await inBothLayouts(page, () =>
      expectCompleteApartFromPending(page, "short"),
    );
  });

  /**
   * _usa-step-indicator.scss draws each bar as an ::after background color with
   * no forced-colors rule, and forced colors replace it with the page color.
   * Scenario: emulate forced colors, open the short story and compare each
   * segment with and without its bar at 1280px and 320px.
   * Expected: every shown bar still paints at least 20 pixels contrasting at
   * least 3:1 with what is behind it.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-step-indicator/src/styles/_usa-step-indicator.scss
   */
  test(
    "[SI-V08] Forced colors keep every segment bar visible at 1280px and 320px",
    { tags: ["SI-SEGMENTS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openStepIndicator }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openStepIndicator("short");
      await expectForcedColorsApplied(page);
      await inBothLayouts(page, () => expectEachBarPainted(page, "short"));
    },
  );

  /**
   * _usa-step-indicator.scss tells completed steps from steps not completed
   * by bar and circle colors alone, with no forced-colors rule, and forced
   * colors paint both in the page color.
   * Scenario: emulate forced colors, open the short story, and at 1280px and
   * 320px read the heading's step numbers and the label weights, then compare
   * the first completed segment with and without its completed status.
   * Expected: the heading shows the current step number and the step total,
   * the current label stays at least 300 font-weight units heavier where
   * labels show, and the completed status paints at least 20 pixels
   * contrasting at least 3:1 with what shows without it.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/usa-step-indicator/src/styles/_usa-step-indicator.scss
   */
  test(
    "[SI-V10] Forced colors keep the current, completed and not completed steps apart at 1280px and 320px",
    { tags: ["SI-SEGMENTS-FORCED-COLORS", "WEBKIT-FORCED-COLORS"] },
    async ({ page, openStepIndicator }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openStepIndicator("short");
      await expectForcedColorsApplied(page);
      await inBothLayouts(page, async () => {
        await expectCurrentShownWithoutColor(page, "short");
        await expectCompletedPaintedApart(page);
      });
    },
  );
});
