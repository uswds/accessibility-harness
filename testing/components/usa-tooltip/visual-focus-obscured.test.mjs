import { describe } from "vitest";
import { test } from "#components/usa-tooltip/browser.mjs";
import { expectClearOfStickyHeader, stickyViewport } from "#support/layout.mjs";
import { focusEachTrigger } from "#components/usa-tooltip/assertions.mjs";
import { triggerAt } from "#components/usa-tooltip/tooltips.mjs";

/**
 * Scenario: on a 390 by 650px page with a sticky header, Tab from the control
 * before the demo onto each trigger.
 * Expected: each focused trigger scrolls fully into view below the header,
 * and a hit test at its center lands on the trigger, not on the header or on
 * its own shown tooltip.
 */
async function expectEachFocusedTriggerUncovered(page, variant) {
  await focusEachTrigger(page, variant, (index) =>
    expectClearOfStickyHeader(triggerAt(page, index)),
  );
}

describe("default variant", () => {
  test("[TT-V05] Each focused trigger stays visible below the sticky header and its tooltip", async ({
    page,
    openTooltip,
  }) => {
    await page.setViewportSize(stickyViewport);
    await openTooltip("default", { layout: "sticky" });
    await expectEachFocusedTriggerUncovered(page, "default");
  });
});

describe("utility variant", () => {
  test("[TT-V05] Each focused trigger stays visible below the sticky header and its tooltip", async ({
    page,
    openTooltip,
  }) => {
    await page.setViewportSize(stickyViewport);
    await openTooltip("utility", { layout: "sticky" });
    await expectEachFocusedTriggerUncovered(page, "utility");
  });
});

describe("test pattern", () => {
  test("[TT-V05] Each focused trigger stays visible below the sticky header and its tooltip", async ({
    page,
    openTooltip,
  }) => {
    await page.setViewportSize(stickyViewport);
    await openTooltip("test", { layout: "sticky" });
    await expectEachFocusedTriggerUncovered(page, "test");
  });
});

describe("no-wrapper test pattern", () => {
  test("[TT-V05] Each focused trigger stays visible below the sticky header and its tooltip", async ({
    page,
    openTooltip,
  }) => {
    await page.setViewportSize(stickyViewport);
    await openTooltip("no-wrapper", { layout: "sticky" });
    await expectEachFocusedTriggerUncovered(page, "no-wrapper");
  });
});

describe("non-button test pattern", () => {
  test("[TT-V05] Each focused trigger stays visible below the sticky header and its tooltip", async ({
    page,
    openTooltip,
  }) => {
    await page.setViewportSize(stickyViewport);
    await openTooltip("non-button", { layout: "sticky" });
    await expectEachFocusedTriggerUncovered(page, "non-button");
  });
});
