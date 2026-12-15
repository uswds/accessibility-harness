import { describe } from "vitest";
import { test, expect } from "#components/usa-button/browser.mjs";
import {
  expectDisabledLightnessDifference,
  insideEdgeColor,
  solidColors,
} from "#support/color.mjs";
import { narrowViewport } from "#support/layout.mjs";
import { trimmedText } from "#support/text.mjs";
import {
  buttonNamed,
  disabledButtons,
  expectFocusRingContrastOnEachButton,
  expectFocusRingOnEachFocusableButton,
  expectOutlineStrokeInEachState,
  expectTextContrastInEachState,
  expectUnstyledUnderlinedInEachState,
} from "#components/usa-button/assertions.mjs";

const isUnstyled = (button) =>
  button.evaluate((element) =>
    element.classList.contains("usa-button--unstyled"),
  );

/**
 * Scenario: compare each disabled and aria-disabled button with the enabled
 * Default button of the same variant.
 * Expected: the label or the button body differs by at least 3:1 in
 * lightness, so the unavailable state does not rest on hue alone.
 */
async function expectDisabledButtonsDifferInLightness(page) {
  const enabled = buttonNamed(page, "Default");
  // An unstyled button has no body, so only its label can differ.
  const enabledColors = {
    text: (await solidColors(enabled)).foreground,
    ...((await isUnstyled(enabled))
      ? {}
      : { body: await insideEdgeColor(page, enabled) }),
  };
  const disabled = await disabledButtons(page).all();
  expect(disabled.length).toBeGreaterThan(0);
  for (const button of disabled)
    expectDisabledLightnessDifference(
      enabledColors,
      {
        text: (await solidColors(button)).foreground,
        ...(enabledColors.body
          ? { body: await insideEdgeColor(page, button) }
          : {}),
      },
      { description: `${await trimmedText(button)} and Default` },
    );
}

describe("default variant", () => {
  /**
   * Scenario: Tab from the control before the demo onto each focusable
   * button.
   * Expected: the button gains a painted focus ring in its ring color. The
   * Focus demo shows its ring before focus, so only focus is checked there.
   */
  test("[BT-V01] Keyboard focus paints a visible ring on each focusable button", async ({
    page,
    openButton,
  }) => {
    await openButton("default");
    await expectFocusRingOnEachFocusableButton(page);
  });

  /**
   * Scenario: at 320px, where the buttons stack, Tab onto each focusable
   * button.
   * Expected: every edge of each ring is painted, including where it crosses
   * the button below.
   */
  test(
    "[BT-V01] Keyboard focus paints a complete ring on each stacked button at 320px",
    { tags: ["BT-WRAP-FOCUS-OBSCURED"] },
    async ({ page, openButton }) => {
      await page.setViewportSize(narrowViewport);
      await openButton("default");
      await expectFocusRingOnEachFocusableButton(page, { complete: true });
    },
  );

  test("[BT-V02] Enabled labels have at least 4.5:1 contrast in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("default");
    await expectTextContrastInEachState(page);
  });

  test("[BT-V04] Focus rings have at least 3:1 contrast with adjacent colors", async ({
    page,
    openButton,
  }) => {
    await openButton("default");
    await expectFocusRingContrastOnEachButton(page);
  });

  /**
   * Scenario: sample each unstyled button idle, hovered, pressed and
   * keyboard-focused.
   * Expected: an underline spans the label, so the control is identifiable
   * without relying on its color.
   */
  test("[BT-V05] Unstyled buttons stay underlined in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("default");
    await expectUnstyledUnderlinedInEachState(page);
  });

  test("[BT-V06] Disabled buttons differ from enabled ones in lightness", async ({
    page,
    openButton,
  }) => {
    await openButton("default");
    await expectDisabledButtonsDifferInLightness(page);
  });
});

describe("secondary variant", () => {
  test("[BT-V01] Keyboard focus paints a visible ring on each focusable button", async ({
    page,
    openButton,
  }) => {
    await openButton("secondary");
    await expectFocusRingOnEachFocusableButton(page);
  });

  test("[BT-V02] Enabled labels have at least 4.5:1 contrast in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("secondary");
    await expectTextContrastInEachState(page);
  });

  test("[BT-V04] Focus rings have at least 3:1 contrast with adjacent colors", async ({
    page,
    openButton,
  }) => {
    await openButton("secondary");
    await expectFocusRingContrastOnEachButton(page);
  });

  test("[BT-V05] Unstyled buttons stay underlined in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("secondary");
    await expectUnstyledUnderlinedInEachState(page);
  });

  test("[BT-V06] Disabled buttons differ from enabled ones in lightness", async ({
    page,
    openButton,
  }) => {
    await openButton("secondary");
    await expectDisabledButtonsDifferInLightness(page);
  });
});

describe("accent-cool variant", () => {
  test("[BT-V01] Keyboard focus paints a visible ring on each focusable button", async ({
    page,
    openButton,
  }) => {
    await openButton("accent-cool");
    await expectFocusRingOnEachFocusableButton(page);
  });

  test("[BT-V02] Enabled labels have at least 4.5:1 contrast in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("accent-cool");
    await expectTextContrastInEachState(page);
  });

  test("[BT-V04] Focus rings have at least 3:1 contrast with adjacent colors", async ({
    page,
    openButton,
  }) => {
    await openButton("accent-cool");
    await expectFocusRingContrastOnEachButton(page);
  });

  test("[BT-V05] Unstyled buttons stay underlined in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("accent-cool");
    await expectUnstyledUnderlinedInEachState(page);
  });

  /**
   * Scenario: compare each disabled and aria-disabled button in the accent-cool
   * story with its enabled Default button.
   * Expected: the label or the button body differs by at least 3:1 in
   * lightness, so the unavailable state does not rest on hue alone.
   */
  test(
    "[BT-V06] Disabled buttons differ from enabled ones in lightness",
    { tags: ["BT-DISABLED-COLOR-ONLY"] },
    async ({ page, openButton }) => {
      await openButton("accent-cool");
      await expectDisabledButtonsDifferInLightness(page);
    },
  );
});

describe("accent-warm variant", () => {
  test("[BT-V01] Keyboard focus paints a visible ring on each focusable button", async ({
    page,
    openButton,
  }) => {
    await openButton("accent-warm");
    await expectFocusRingOnEachFocusableButton(page);
  });

  test("[BT-V02] Enabled labels have at least 4.5:1 contrast in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("accent-warm");
    await expectTextContrastInEachState(page);
  });

  test("[BT-V04] Focus rings have at least 3:1 contrast with adjacent colors", async ({
    page,
    openButton,
  }) => {
    await openButton("accent-warm");
    await expectFocusRingContrastOnEachButton(page);
  });

  test("[BT-V05] Unstyled buttons stay underlined in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("accent-warm");
    await expectUnstyledUnderlinedInEachState(page);
  });

  /**
   * Scenario: compare each disabled and aria-disabled button in the accent-warm
   * story with its enabled Default button.
   * Expected: the label or the button body differs by at least 3:1 in
   * lightness, so the unavailable state does not rest on hue alone.
   */
  test(
    "[BT-V06] Disabled buttons differ from enabled ones in lightness",
    { tags: ["BT-DISABLED-COLOR-ONLY"] },
    async ({ page, openButton }) => {
      await openButton("accent-warm");
      await expectDisabledButtonsDifferInLightness(page);
    },
  );
});

describe("base variant", () => {
  test("[BT-V01] Keyboard focus paints a visible ring on each focusable button", async ({
    page,
    openButton,
  }) => {
    await openButton("base");
    await expectFocusRingOnEachFocusableButton(page);
  });

  test("[BT-V02] Enabled labels have at least 4.5:1 contrast in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("base");
    await expectTextContrastInEachState(page);
  });

  test("[BT-V04] Focus rings have at least 3:1 contrast with adjacent colors", async ({
    page,
    openButton,
  }) => {
    await openButton("base");
    await expectFocusRingContrastOnEachButton(page);
  });

  test("[BT-V05] Unstyled buttons stay underlined in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("base");
    await expectUnstyledUnderlinedInEachState(page);
  });

  test("[BT-V06] Disabled buttons differ from enabled ones in lightness", async ({
    page,
    openButton,
  }) => {
    await openButton("base");
    await expectDisabledButtonsDifferInLightness(page);
  });
});

describe("outline variant", () => {
  test("[BT-V01] Keyboard focus paints a visible ring on each focusable button", async ({
    page,
    openButton,
  }) => {
    await openButton("outline");
    await expectFocusRingOnEachFocusableButton(page);
  });

  test("[BT-V02] Enabled labels have at least 4.5:1 contrast in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("outline");
    await expectTextContrastInEachState(page);
  });

  test("[BT-V03] Outline strokes have at least 3:1 contrast in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("outline");
    await expectOutlineStrokeInEachState(page);
  });

  test("[BT-V04] Focus rings have at least 3:1 contrast with adjacent colors", async ({
    page,
    openButton,
  }) => {
    await openButton("outline");
    await expectFocusRingContrastOnEachButton(page);
  });

  test("[BT-V05] Unstyled buttons stay underlined in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("outline");
    await expectUnstyledUnderlinedInEachState(page);
  });

  test("[BT-V06] Disabled buttons differ from enabled ones in lightness", async ({
    page,
    openButton,
  }) => {
    await openButton("outline");
    await expectDisabledButtonsDifferInLightness(page);
  });
});

describe("outline-inverse variant", () => {
  test("[BT-V01] Keyboard focus paints a visible ring on each focusable button", async ({
    page,
    openButton,
  }) => {
    await openButton("outline-inverse");
    await expectFocusRingOnEachFocusableButton(page);
  });

  test("[BT-V02] Enabled labels have at least 4.5:1 contrast in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("outline-inverse");
    await expectTextContrastInEachState(page);
  });

  test("[BT-V03] Outline strokes have at least 3:1 contrast in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("outline-inverse");
    await expectOutlineStrokeInEachState(page);
  });

  test("[BT-V04] Focus rings have at least 3:1 contrast with adjacent colors", async ({
    page,
    openButton,
  }) => {
    await openButton("outline-inverse");
    await expectFocusRingContrastOnEachButton(page);
  });

  test("[BT-V05] Unstyled buttons stay underlined in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("outline-inverse");
    await expectUnstyledUnderlinedInEachState(page);
  });

  /**
   * Scenario: compare each disabled and aria-disabled button in the outline
   * inverse story with its enabled Default button.
   * Expected: the label or the button body differs by at least 3:1 in
   * lightness, so the unavailable state does not rest on hue alone.
   */
  test(
    "[BT-V06] Disabled buttons differ from enabled ones in lightness",
    { tags: ["BT-DISABLED-COLOR-ONLY"] },
    async ({ page, openButton }) => {
      await openButton("outline-inverse");
      await expectDisabledButtonsDifferInLightness(page);
    },
  );
});

describe("big variant", () => {
  test("[BT-V01] Keyboard focus paints a visible ring on each focusable button", async ({
    page,
    openButton,
  }) => {
    await openButton("big");
    await expectFocusRingOnEachFocusableButton(page);
  });

  test("[BT-V02] Enabled labels have at least 4.5:1 contrast in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("big");
    await expectTextContrastInEachState(page);
  });

  test("[BT-V04] Focus rings have at least 3:1 contrast with adjacent colors", async ({
    page,
    openButton,
  }) => {
    await openButton("big");
    await expectFocusRingContrastOnEachButton(page);
  });

  test("[BT-V05] Unstyled buttons stay underlined in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("big");
    await expectUnstyledUnderlinedInEachState(page);
  });

  test("[BT-V06] Disabled buttons differ from enabled ones in lightness", async ({
    page,
    openButton,
  }) => {
    await openButton("big");
    await expectDisabledButtonsDifferInLightness(page);
  });
});

describe("unstyled variant", () => {
  test("[BT-V01] Keyboard focus paints a visible ring on each focusable button", async ({
    page,
    openButton,
  }) => {
    await openButton("unstyled");
    await expectFocusRingOnEachFocusableButton(page);
  });

  test("[BT-V02] Enabled labels have at least 4.5:1 contrast in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("unstyled");
    await expectTextContrastInEachState(page);
  });

  test("[BT-V04] Focus rings have at least 3:1 contrast with adjacent colors", async ({
    page,
    openButton,
  }) => {
    await openButton("unstyled");
    await expectFocusRingContrastOnEachButton(page);
  });

  test("[BT-V05] Unstyled buttons stay underlined in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("unstyled");
    await expectUnstyledUnderlinedInEachState(page);
  });

  /**
   * Scenario: compare each disabled and aria-disabled button in the unstyled
   * story with its enabled Default button.
   * Expected: the label or the button body differs by at least 3:1 in
   * lightness, so the unavailable state does not rest on hue alone.
   */
  test(
    "[BT-V06] Disabled buttons differ from enabled ones in lightness",
    { tags: ["BT-DISABLED-COLOR-ONLY"] },
    async ({ page, openButton }) => {
      await openButton("unstyled");
      await expectDisabledButtonsDifferInLightness(page);
    },
  );
});

describe("icon variant", () => {
  test("[BT-V01] Keyboard focus paints a visible ring on each focusable button", async ({
    page,
    openButton,
  }) => {
    await openButton("icon");
    await expectFocusRingOnEachFocusableButton(page);
  });

  test("[BT-V02] Enabled labels have at least 4.5:1 contrast in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("icon");
    await expectTextContrastInEachState(page);
  });

  test("[BT-V04] Focus rings have at least 3:1 contrast with adjacent colors", async ({
    page,
    openButton,
  }) => {
    await openButton("icon");
    await expectFocusRingContrastOnEachButton(page);
  });

  test("[BT-V05] Unstyled buttons stay underlined in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("icon");
    await expectUnstyledUnderlinedInEachState(page);
  });

  test("[BT-V06] Disabled buttons differ from enabled ones in lightness", async ({
    page,
    openButton,
  }) => {
    await openButton("icon");
    await expectDisabledButtonsDifferInLightness(page);
  });
});

describe("links variant", () => {
  test("[BT-V01] Keyboard focus paints a visible ring on each focusable button", async ({
    page,
    openButton,
  }) => {
    await openButton("links");
    await expectFocusRingOnEachFocusableButton(page);
  });

  test("[BT-V02] Enabled labels have at least 4.5:1 contrast in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("links");
    await expectTextContrastInEachState(page);
  });

  test("[BT-V04] Focus rings have at least 3:1 contrast with adjacent colors", async ({
    page,
    openButton,
  }) => {
    await openButton("links");
    await expectFocusRingContrastOnEachButton(page);
  });

  test("[BT-V05] Unstyled buttons stay underlined in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("links");
    await expectUnstyledUnderlinedInEachState(page);
  });

  test("[BT-V06] Disabled buttons differ from enabled ones in lightness", async ({
    page,
    openButton,
  }) => {
    await openButton("links");
    await expectDisabledButtonsDifferInLightness(page);
  });
});

describe("consumer links outline-inverse example", () => {
  test("[BT-V01] Keyboard focus paints a visible ring on each focusable button", async ({
    page,
    openButton,
  }) => {
    await openButton("links-outline-inverse");
    await expectFocusRingOnEachFocusableButton(page);
  });

  test("[BT-V02] Enabled labels have at least 4.5:1 contrast in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("links-outline-inverse");
    await expectTextContrastInEachState(page);
  });

  test("[BT-V03] Outline strokes have at least 3:1 contrast in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("links-outline-inverse");
    await expectOutlineStrokeInEachState(page);
  });

  test("[BT-V04] Focus rings have at least 3:1 contrast with adjacent colors", async ({
    page,
    openButton,
  }) => {
    await openButton("links-outline-inverse");
    await expectFocusRingContrastOnEachButton(page);
  });

  test("[BT-V05] Unstyled buttons stay underlined in each state", async ({
    page,
    openButton,
  }) => {
    await openButton("links-outline-inverse");
    await expectUnstyledUnderlinedInEachState(page);
  });

  /**
   * Scenario: compare each disabled and aria-disabled link button in the
   * outline inverse links story with its enabled Default link button.
   * Expected: the label or the button body differs by at least 3:1 in
   * lightness, so the unavailable state does not rest on hue alone.
   */
  test(
    "[BT-V06] Disabled buttons differ from enabled ones in lightness",
    { tags: ["BT-DISABLED-COLOR-ONLY"] },
    async ({ page, openButton }) => {
      await openButton("links-outline-inverse");
      await expectDisabledButtonsDifferInLightness(page);
    },
  );
});
