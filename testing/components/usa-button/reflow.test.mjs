import { describe } from "vitest";
import { test } from "#components/usa-button/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import {
  allButtons,
  expectButtonsFit,
} from "#components/usa-button/assertions.mjs";

const longLabel = "Submit your application for a replacement card and continue";

/**
 * Scenario: at 320px, give every button a long label.
 * Expected: labels wrap inside their buttons with no clipping, overlap or
 * horizontal scrolling. The long label is a test-only content seed.
 */
async function expectLongLabelsFit(page) {
  await allButtons(page).evaluateAll((elements, text) => {
    for (const element of elements) element.firstChild.textContent = text;
  }, longLabel);
  await expectButtonsFit(page);
}

/**
 * Scenario: apply the text spacing overrides.
 * Expected: every label stays inside its button with no clipping or overlap.
 */
async function expectTextSpacingFits(page) {
  await page.addStyleTag({ content: textSpacingCss() });
  await expectButtonsFit(page);
}

describe("default variant", () => {
  test("[BT-R01] Long labels fit at 320px", async ({ page, openButton }) => {
    await page.setViewportSize(narrowViewport);
    await openButton("default");
    await expectLongLabelsFit(page);
  });

  test("[BT-R02] Text spacing keeps labels readable", async ({
    page,
    openButton,
  }) => {
    await openButton("default");
    await expectTextSpacingFits(page);
  });
});

describe("secondary variant", () => {
  test("[BT-R01] Long labels fit at 320px", async ({ page, openButton }) => {
    await page.setViewportSize(narrowViewport);
    await openButton("secondary");
    await expectLongLabelsFit(page);
  });

  test("[BT-R02] Text spacing keeps labels readable", async ({
    page,
    openButton,
  }) => {
    await openButton("secondary");
    await expectTextSpacingFits(page);
  });
});

describe("accent-cool variant", () => {
  test("[BT-R01] Long labels fit at 320px", async ({ page, openButton }) => {
    await page.setViewportSize(narrowViewport);
    await openButton("accent-cool");
    await expectLongLabelsFit(page);
  });

  test("[BT-R02] Text spacing keeps labels readable", async ({
    page,
    openButton,
  }) => {
    await openButton("accent-cool");
    await expectTextSpacingFits(page);
  });
});

describe("accent-warm variant", () => {
  test("[BT-R01] Long labels fit at 320px", async ({ page, openButton }) => {
    await page.setViewportSize(narrowViewport);
    await openButton("accent-warm");
    await expectLongLabelsFit(page);
  });

  test("[BT-R02] Text spacing keeps labels readable", async ({
    page,
    openButton,
  }) => {
    await openButton("accent-warm");
    await expectTextSpacingFits(page);
  });
});

describe("base variant", () => {
  test("[BT-R01] Long labels fit at 320px", async ({ page, openButton }) => {
    await page.setViewportSize(narrowViewport);
    await openButton("base");
    await expectLongLabelsFit(page);
  });

  test("[BT-R02] Text spacing keeps labels readable", async ({
    page,
    openButton,
  }) => {
    await openButton("base");
    await expectTextSpacingFits(page);
  });
});

describe("outline variant", () => {
  test("[BT-R01] Long labels fit at 320px", async ({ page, openButton }) => {
    await page.setViewportSize(narrowViewport);
    await openButton("outline");
    await expectLongLabelsFit(page);
  });

  test("[BT-R02] Text spacing keeps labels readable", async ({
    page,
    openButton,
  }) => {
    await openButton("outline");
    await expectTextSpacingFits(page);
  });
});

describe("outline-inverse variant", () => {
  test("[BT-R01] Long labels fit at 320px", async ({ page, openButton }) => {
    await page.setViewportSize(narrowViewport);
    await openButton("outline-inverse");
    await expectLongLabelsFit(page);
  });

  test("[BT-R02] Text spacing keeps labels readable", async ({
    page,
    openButton,
  }) => {
    await openButton("outline-inverse");
    await expectTextSpacingFits(page);
  });
});

describe("big variant", () => {
  test("[BT-R01] Long labels fit at 320px", async ({ page, openButton }) => {
    await page.setViewportSize(narrowViewport);
    await openButton("big");
    await expectLongLabelsFit(page);
  });

  test("[BT-R02] Text spacing keeps labels readable", async ({
    page,
    openButton,
  }) => {
    await openButton("big");
    await expectTextSpacingFits(page);
  });
});

describe("unstyled variant", () => {
  test("[BT-R01] Long labels fit at 320px", async ({ page, openButton }) => {
    await page.setViewportSize(narrowViewport);
    await openButton("unstyled");
    await expectLongLabelsFit(page);
  });

  test("[BT-R02] Text spacing keeps labels readable", async ({
    page,
    openButton,
  }) => {
    await openButton("unstyled");
    await expectTextSpacingFits(page);
  });
});

describe("icon variant", () => {
  test("[BT-R01] Long labels fit at 320px", async ({ page, openButton }) => {
    await page.setViewportSize(narrowViewport);
    await openButton("icon");
    await expectLongLabelsFit(page);
  });

  test("[BT-R02] Text spacing keeps labels readable", async ({
    page,
    openButton,
  }) => {
    await openButton("icon");
    await expectTextSpacingFits(page);
  });
});

describe("links variant", () => {
  test("[BT-R01] Long labels fit at 320px", async ({ page, openButton }) => {
    await page.setViewportSize(narrowViewport);
    await openButton("links");
    await expectLongLabelsFit(page);
  });

  test("[BT-R02] Text spacing keeps labels readable", async ({
    page,
    openButton,
  }) => {
    await openButton("links");
    await expectTextSpacingFits(page);
  });
});

describe("consumer links outline-inverse example", () => {
  test("[BT-R01] Long labels fit at 320px", async ({ page, openButton }) => {
    await page.setViewportSize(narrowViewport);
    await openButton("links-outline-inverse");
    await expectLongLabelsFit(page);
  });

  test("[BT-R02] Text spacing keeps labels readable", async ({
    page,
    openButton,
  }) => {
    await openButton("links-outline-inverse");
    await expectTextSpacingFits(page);
  });
});
