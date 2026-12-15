import { describe } from "vitest";
import { test } from "#components/usa-alert/browser.mjs";
import { expectClearOfStickyHeader, stickyViewport } from "#support/layout.mjs";
import { walkLinks } from "#components/usa-alert/alerts.mjs";

/**
 * Scenario: on a 390 by 650px page with a sticky header, Tab from the control
 * before the example onto each link.
 * Expected: each focused link scrolls fully into view below the header. The
 * check hit-tests the middle of the link's box, so it runs on the alerts
 * whose link fits on one line at this width: those with a type icon.
 */
async function expectEachFocusedLinkBelowStickyHeader(page, variant) {
  await walkLinks(page, variant, () =>
    expectClearOfStickyHeader(page.locator(":focus")),
  );
}

describe("error variant", () => {
  test("[AL-V08] Each focused link stays visible below the sticky header", async ({
    page,
    openAlert,
  }) => {
    await page.setViewportSize(stickyViewport);
    await openAlert("error", { layout: "sticky" });
    await expectEachFocusedLinkBelowStickyHeader(page, "error");
  });
});

describe("slim variant", () => {
  test("[AL-V08] Each focused link stays visible below the sticky header", async ({
    page,
    openAlert,
  }) => {
    await page.setViewportSize(stickyViewport);
    await openAlert("slim", { layout: "sticky" });
    await expectEachFocusedLinkBelowStickyHeader(page, "slim");
  });
});
