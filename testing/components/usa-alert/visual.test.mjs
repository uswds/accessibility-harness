import { describe } from "vitest";
import { test } from "#components/usa-alert/browser.mjs";
import { expectFocusRingContrastThroughLinks } from "#support/color.mjs";
import { alerts, exampleLinks } from "#components/usa-alert/alerts.mjs";
import {
  expectAlertTextContrast,
  expectFocusPaintedOnEveryLink,
  expectHoveredLinkContrast,
  expectIconContrast,
  expectLinkUnderlined,
  viewports,
} from "#components/usa-alert/assertions.mjs";

/**
 * Scenario: at 1280px and at 320px, Tab through every link, sampling the
 * pixels just inside and just outside each focus ring, on each line of a
 * link wrapped over several lines.
 * Expected: the ring contrasts at least 3:1 with both.
 */
async function expectFocusRingContrastOnEveryLink(page, variant) {
  await expectFocusRingContrastThroughLinks(
    page,
    alerts[variant].links,
    viewports,
    {
      walk: { name: "alert", selector: exampleLinks },
      ring: async () => ({ eachLine: true }),
    },
  );
}

/**
 * Scenario: read the alert's text with the pointer away, then hover its
 * link.
 * Expected: the heading has at least 3:1 contrast, the text, list and link
 * at least 4.5:1, and the hovered link at least 4.5:1.
 */
async function expectTextContrastIdleAndHovered(page, variant) {
  await expectAlertTextContrast(page, variant);
  await expectHoveredLinkContrast(page);
}

describe("default variant", () => {
  test("[AL-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("default");
    await expectFocusPaintedOnEveryLink(page, "default");
  });

  /**
   * The ring measures 2.81:1.
   * Scenario: at 1280px and at 320px, Tab to the alert's link and sample the
   * pixels around the 4px #2491ff focus ring.
   * Expected: the ring contrasts at least 3:1 with the gray alert background
   * #f0f0f0 around the alert's link.
   */
  test(
    "[AL-V02] Focus rings have at least 3:1 contrast with their surroundings",
    { tags: ["AL-LINK-FOCUS-CONTRAST"] },
    async ({ page, openAlert }) => {
      await openAlert("default");
      await expectFocusRingContrastOnEveryLink(page, "default");
    },
  );

  test("[AL-V03] Text has at least 4.5:1 contrast, or 3:1 for the large heading, and links stay readable hovered", async ({
    page,
    openAlert,
  }) => {
    await openAlert("default");
    await expectTextContrastIdleAndHovered(page, "default");
  });

  test("[AL-V04] The alert's link is underlined idle and hovered", async ({
    page,
    openAlert,
  }) => {
    await openAlert("default");
    await expectLinkUnderlined(page);
  });
});

describe("emergency variant", () => {
  test("[AL-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("emergency");
    await expectFocusPaintedOnEveryLink(page, "emergency");
  });

  /**
   * The ring measures 2.13:1.
   * Scenario: at 1280px and at 320px, Tab to the alert's link and sample the
   * pixels around the 4px #2491ff focus ring.
   * Expected: the ring contrasts at least 3:1 with the dark orange emergency
   * background #9c3d10 around the alert's link.
   */
  test(
    "[AL-V02] Focus rings have at least 3:1 contrast with their surroundings",
    { tags: ["AL-LINK-FOCUS-CONTRAST"] },
    async ({ page, openAlert }) => {
      await openAlert("emergency");
      await expectFocusRingContrastOnEveryLink(page, "emergency");
    },
  );

  test("[AL-V03] Text has at least 4.5:1 contrast, or 3:1 for the large heading, and links stay readable hovered", async ({
    page,
    openAlert,
  }) => {
    await openAlert("emergency");
    await expectTextContrastIdleAndHovered(page, "emergency");
  });

  test("[AL-V04] The alert's link is underlined idle and hovered", async ({
    page,
    openAlert,
  }) => {
    await openAlert("emergency");
    await expectLinkUnderlined(page);
  });

  test("[AL-V05] The type icon has at least 3:1 contrast with the alert background", async ({
    page,
    openAlert,
  }) => {
    await openAlert("emergency");
    await expectIconContrast(page, "emergency");
  });
});

describe("error variant", () => {
  test("[AL-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("error");
    await expectFocusPaintedOnEveryLink(page, "error");
  });

  /**
   * The ring measures 2.57:1.
   * Scenario: at 1280px and at 320px, Tab to the alert's link and sample the
   * pixels around the 4px #2491ff focus ring.
   * Expected: the ring contrasts at least 3:1 with the pale red error
   * background #f4e3db around the alert's link.
   */
  test(
    "[AL-V02] Focus rings have at least 3:1 contrast with their surroundings",
    { tags: ["AL-LINK-FOCUS-CONTRAST"] },
    async ({ page, openAlert }) => {
      await openAlert("error");
      await expectFocusRingContrastOnEveryLink(page, "error");
    },
  );

  test("[AL-V03] Text has at least 4.5:1 contrast, or 3:1 for the large heading, and links stay readable hovered", async ({
    page,
    openAlert,
  }) => {
    await openAlert("error");
    await expectTextContrastIdleAndHovered(page, "error");
  });

  test("[AL-V04] The alert's link is underlined idle and hovered", async ({
    page,
    openAlert,
  }) => {
    await openAlert("error");
    await expectLinkUnderlined(page);
  });

  test("[AL-V05] The type icon has at least 3:1 contrast with the alert background", async ({
    page,
    openAlert,
  }) => {
    await openAlert("error");
    await expectIconContrast(page, "error");
  });
});

describe("info variant", () => {
  test("[AL-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("info");
    await expectFocusPaintedOnEveryLink(page, "info");
  });

  /**
   * The ring measures 2.88:1.
   * Scenario: at 1280px and at 320px, Tab to the alert's link and sample the
   * pixels around the 4px #2491ff focus ring.
   * Expected: the ring contrasts at least 3:1 with the pale cyan info
   * background #e7f6f8 around the alert's link.
   */
  test(
    "[AL-V02] Focus rings have at least 3:1 contrast with their surroundings",
    { tags: ["AL-LINK-FOCUS-CONTRAST"] },
    async ({ page, openAlert }) => {
      await openAlert("info");
      await expectFocusRingContrastOnEveryLink(page, "info");
    },
  );

  test("[AL-V03] Text has at least 4.5:1 contrast, or 3:1 for the large heading, and links stay readable hovered", async ({
    page,
    openAlert,
  }) => {
    await openAlert("info");
    await expectTextContrastIdleAndHovered(page, "info");
  });

  test("[AL-V04] The alert's link is underlined idle and hovered", async ({
    page,
    openAlert,
  }) => {
    await openAlert("info");
    await expectLinkUnderlined(page);
  });

  test("[AL-V05] The type icon has at least 3:1 contrast with the alert background", async ({
    page,
    openAlert,
  }) => {
    await openAlert("info");
    await expectIconContrast(page, "info");
  });
});

describe("no-header variant", () => {
  test("[AL-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("no-header");
    await expectFocusPaintedOnEveryLink(page, "no-header");
  });

  /**
   * The ring measures 2.88:1.
   * Scenario: at 1280px and at 320px, Tab to the alert's link and sample the
   * pixels around the 4px #2491ff focus ring.
   * Expected: the ring contrasts at least 3:1 with the pale cyan info
   * background #e7f6f8 around the alert's link.
   */
  test(
    "[AL-V02] Focus rings have at least 3:1 contrast with their surroundings",
    { tags: ["AL-LINK-FOCUS-CONTRAST"] },
    async ({ page, openAlert }) => {
      await openAlert("no-header");
      await expectFocusRingContrastOnEveryLink(page, "no-header");
    },
  );

  test("[AL-V03] Text has at least 4.5:1 contrast, or 3:1 for the large heading, and links stay readable hovered", async ({
    page,
    openAlert,
  }) => {
    await openAlert("no-header");
    await expectTextContrastIdleAndHovered(page, "no-header");
  });

  test("[AL-V05] The type icon has at least 3:1 contrast with the alert background", async ({
    page,
    openAlert,
  }) => {
    await openAlert("no-header");
    await expectIconContrast(page, "no-header");
  });
});

describe("no-icon variant", () => {
  test("[AL-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("no-icon");
    await expectFocusPaintedOnEveryLink(page, "no-icon");
  });

  /**
   * The ring measures 2.88:1.
   * Scenario: at 1280px and at 320px, Tab to the alert's link and sample the
   * pixels around the 4px #2491ff focus ring.
   * Expected: the ring contrasts at least 3:1 with the pale cyan info
   * background #e7f6f8 around the alert's link.
   */
  test(
    "[AL-V02] Focus rings have at least 3:1 contrast with their surroundings",
    { tags: ["AL-LINK-FOCUS-CONTRAST"] },
    async ({ page, openAlert }) => {
      await openAlert("no-icon");
      await expectFocusRingContrastOnEveryLink(page, "no-icon");
    },
  );

  test("[AL-V03] Text has at least 4.5:1 contrast, or 3:1 for the large heading, and links stay readable hovered", async ({
    page,
    openAlert,
  }) => {
    await openAlert("no-icon");
    await expectTextContrastIdleAndHovered(page, "no-icon");
  });
});

describe("slim variant", () => {
  test("[AL-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("slim");
    await expectFocusPaintedOnEveryLink(page, "slim");
  });

  /**
   * The ring measures 2.88:1.
   * Scenario: at 1280px and at 320px, Tab to the alert's link and sample the
   * pixels around the 4px #2491ff focus ring.
   * Expected: the ring contrasts at least 3:1 with the pale cyan info
   * background #e7f6f8 around the alert's link.
   */
  test(
    "[AL-V02] Focus rings have at least 3:1 contrast with their surroundings",
    { tags: ["AL-LINK-FOCUS-CONTRAST"] },
    async ({ page, openAlert }) => {
      await openAlert("slim");
      await expectFocusRingContrastOnEveryLink(page, "slim");
    },
  );

  test("[AL-V03] Text has at least 4.5:1 contrast, or 3:1 for the large heading, and links stay readable hovered", async ({
    page,
    openAlert,
  }) => {
    await openAlert("slim");
    await expectTextContrastIdleAndHovered(page, "slim");
  });

  test("[AL-V05] The type icon has at least 3:1 contrast with the alert background", async ({
    page,
    openAlert,
  }) => {
    await openAlert("slim");
    await expectIconContrast(page, "slim");
  });
});

describe("success variant", () => {
  test("[AL-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("success");
    await expectFocusPaintedOnEveryLink(page, "success");
  });

  /**
   * The ring measures 2.83:1.
   * Scenario: at 1280px and at 320px, Tab to the alert's link and sample the
   * pixels around the 4px #2491ff focus ring.
   * Expected: the ring contrasts at least 3:1 with the pale green success
   * background #ecf3ec around the alert's link.
   */
  test(
    "[AL-V02] Focus rings have at least 3:1 contrast with their surroundings",
    { tags: ["AL-LINK-FOCUS-CONTRAST"] },
    async ({ page, openAlert }) => {
      await openAlert("success");
      await expectFocusRingContrastOnEveryLink(page, "success");
    },
  );

  test("[AL-V03] Text has at least 4.5:1 contrast, or 3:1 for the large heading, and links stay readable hovered", async ({
    page,
    openAlert,
  }) => {
    await openAlert("success");
    await expectTextContrastIdleAndHovered(page, "success");
  });

  test("[AL-V04] The alert's link is underlined idle and hovered", async ({
    page,
    openAlert,
  }) => {
    await openAlert("success");
    await expectLinkUnderlined(page);
  });

  test("[AL-V05] The type icon has at least 3:1 contrast with the alert background", async ({
    page,
    openAlert,
  }) => {
    await openAlert("success");
    await expectIconContrast(page, "success");
  });
});

describe("warning variant", () => {
  test("[AL-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("warning");
    await expectFocusPaintedOnEveryLink(page, "warning");
  });

  /**
   * The ring measures 2.86:1.
   * Scenario: at 1280px and at 320px, Tab to the alert's link and sample the
   * pixels around the 4px #2491ff focus ring.
   * Expected: the ring contrasts at least 3:1 with the pale yellow warning
   * background #faf3d1 around the alert's link.
   */
  test(
    "[AL-V02] Focus rings have at least 3:1 contrast with their surroundings",
    { tags: ["AL-LINK-FOCUS-CONTRAST"] },
    async ({ page, openAlert }) => {
      await openAlert("warning");
      await expectFocusRingContrastOnEveryLink(page, "warning");
    },
  );

  test("[AL-V03] Text has at least 4.5:1 contrast, or 3:1 for the large heading, and links stay readable hovered", async ({
    page,
    openAlert,
  }) => {
    await openAlert("warning");
    await expectTextContrastIdleAndHovered(page, "warning");
  });

  test("[AL-V04] The alert's link is underlined idle and hovered", async ({
    page,
    openAlert,
  }) => {
    await openAlert("warning");
    await expectLinkUnderlined(page);
  });

  test("[AL-V05] The type icon has at least 3:1 contrast with the alert background", async ({
    page,
    openAlert,
  }) => {
    await openAlert("warning");
    await expectIconContrast(page, "warning");
  });
});

describe("test variant", () => {
  test("[AL-V01] Keyboard focus paints a ring on every link at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("test");
    await expectFocusPaintedOnEveryLink(page, "test");
  });

  /**
   * The ring measures 2.81:1.
   * Scenario: at 1280px and at 320px, Tab to the issue link on the white page
   * and then the alert's link and sample the pixels around the 4px #2491ff
   * focus ring.
   * Expected: the ring contrasts at least 3:1 with the gray alert background
   * #f0f0f0 around the alert's link.
   */
  test(
    "[AL-V02] Focus rings have at least 3:1 contrast with their surroundings",
    { tags: ["AL-LINK-FOCUS-CONTRAST"] },
    async ({ page, openAlert }) => {
      await openAlert("test");
      await expectFocusRingContrastOnEveryLink(page, "test");
    },
  );

  test("[AL-V03] Text has at least 4.5:1 contrast, or 3:1 for the large heading, and links stay readable hovered", async ({
    page,
    openAlert,
  }) => {
    await openAlert("test");
    await expectTextContrastIdleAndHovered(page, "test");
  });

  test("[AL-V04] The alert's link is underlined idle and hovered", async ({
    page,
    openAlert,
  }) => {
    await openAlert("test");
    await expectLinkUnderlined(page);
  });
});
