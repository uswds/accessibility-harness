import { describe, expect, test } from "vitest";
import { startFixtureServer } from "#components/usa-step-indicator/fixture.mjs";
import { forRow } from "#support/rows.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import { expectIndicatorFits } from "#components/usa-step-indicator/fit.mjs";
import {
  expectActualZoom,
  expectZoomUnchanged,
  openZoomedStepIndicator,
} from "#components/usa-step-indicator/zoom.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * Opens `variant` in a fresh browser profile at `factor` tab zoom and closes
 * it after `run`.
 */
async function withZoomedStepIndicator(variant, factor, run) {
  const zoomed = await openZoomedStepIndicator(server.url, {
    variant,
    factor,
  });
  try {
    await run(zoomed);
  } finally {
    await zoomed.close();
  }
}

/**
 * At each browser zoom factor, in its own profile, the segments and the
 * heading's parts fit inside the viewport, painted, unclipped and clear of
 * each other. Where the step labels show (a viewport of 640px and up, which
 * every factor to 200% keeps), each label stays inside its segment, and
 * where counters show, each counter's circle stays within its segment's
 * sides, clear of the next counter and its label, and holds its number's
 * line. At 400% the viewport is 320px wide and the labels and counters are
 * hidden.
 */
async function expectFitsAtZoom(variant, factors) {
  for (const factor of factors)
    await forRow(`${factor * 100}%`, () =>
      withZoomedStepIndicator(variant, factor, async (zoomed) => {
        const current = await expectActualZoom(zoomed, factor);
        if (factor === 4)
          expect(current.width, "Zoomed viewport width").toBe(320);
        await expectIndicatorFits(zoomed.page, variant);
        await expectZoomUnchanged(zoomed, factor);
      }),
    );
}

describe("default variant", () => {
  test("[SI-Z01] The segments, labels and heading fit from 125% to 200% zoom", async () => {
    await expectFitsAtZoom("default", resizeFactors);
  });

  test("[SI-Z02] The segments and heading fit at 400% zoom", async () => {
    await expectFitsAtZoom("default", [4]);
  });
});

describe("center-counters-sm variant", () => {
  test("[SI-Z01] The segments, counters, labels and heading fit from 125% to 200% zoom", async () => {
    await expectFitsAtZoom("center-counters-sm", resizeFactors);
  });

  test("[SI-Z02] The segments and heading fit at 400% zoom", async () => {
    await expectFitsAtZoom("center-counters-sm", [4]);
  });
});

describe("center-counters variant", () => {
  test("[SI-Z01] The segments, counters, labels and heading fit from 125% to 200% zoom", async () => {
    await expectFitsAtZoom("center-counters", resizeFactors);
  });

  test("[SI-Z02] The segments and heading fit at 400% zoom", async () => {
    await expectFitsAtZoom("center-counters", [4]);
  });
});

describe("center-no-labels variant", () => {
  test("[SI-Z01] The segments and heading fit from 125% to 200% zoom", async () => {
    await expectFitsAtZoom("center-no-labels", resizeFactors);
  });

  test("[SI-Z02] The segments and heading fit at 400% zoom", async () => {
    await expectFitsAtZoom("center-no-labels", [4]);
  });
});

describe("center variant", () => {
  test("[SI-Z01] The segments, labels and heading fit from 125% to 200% zoom", async () => {
    await expectFitsAtZoom("center", resizeFactors);
  });

  test("[SI-Z02] The segments and heading fit at 400% zoom", async () => {
    await expectFitsAtZoom("center", [4]);
  });
});

describe("counters-sm variant", () => {
  test("[SI-Z01] The segments, counters, labels and heading fit from 125% to 200% zoom", async () => {
    await expectFitsAtZoom("counters-sm", resizeFactors);
  });

  test("[SI-Z02] The segments and heading fit at 400% zoom", async () => {
    await expectFitsAtZoom("counters-sm", [4]);
  });
});

describe("counters variant", () => {
  test("[SI-Z01] The segments, counters, labels and heading fit from 125% to 200% zoom", async () => {
    await expectFitsAtZoom("counters", resizeFactors);
  });

  test("[SI-Z02] The segments and heading fit at 400% zoom", async () => {
    await expectFitsAtZoom("counters", [4]);
  });
});

describe("no-labels variant", () => {
  test("[SI-Z01] The segments and heading fit from 125% to 200% zoom", async () => {
    await expectFitsAtZoom("no-labels", resizeFactors);
  });

  test("[SI-Z02] The segments and heading fit at 400% zoom", async () => {
    await expectFitsAtZoom("no-labels", [4]);
  });
});

describe("short variant", () => {
  test("[SI-Z01] The segments, labels and heading fit from 125% to 200% zoom", async () => {
    await expectFitsAtZoom("short", resizeFactors);
  });

  test("[SI-Z02] The segments and heading fit at 400% zoom", async () => {
    await expectFitsAtZoom("short", [4]);
  });
});
