import { describe, expect, test } from "vitest";
import { startFixtureServer } from "#components/usa-text-input/fixture.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import { zoomedCapture } from "#support/pixels.mjs";
import { expectTextAndFieldsFit } from "#components/usa-text-input/fit.mjs";
import {
  errorInput,
  errorTextarea,
  fillFields,
  input,
  textarea,
} from "#components/usa-text-input/fields.mjs";
import { atEachZoom } from "#components/usa-text-input/zoom.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * At each browser zoom factor, in its own profile, text is typed in both
 * fields. The labels, any error messages and the typed text stay readable
 * and uncut, and both fields fit. At 400% the viewport is 320px wide.
 */
const expectFitsAtZoom = (variant, fields, factors) =>
  atEachZoom(server.url, { variant, factors }, async (zoomed, factor) => {
    if (factor === 4)
      expect(zoomed.current.width, "Zoomed viewport width").toBe(320);
    await fillFields(zoomed.page);
    await expectTextAndFieldsFit(zoomed.page, fields, {
      typed: true,
      screenshot: zoomedCapture,
    });
  });

describe("default variant", () => {
  test("[TI-Z01] Labels, typed text and fields fit from 125% to 200% zoom", async () => {
    await expectFitsAtZoom("default", [input, textarea], resizeFactors);
  });

  test("[TI-Z02] Labels, typed text and fields fit at 400% zoom", async () => {
    await expectFitsAtZoom("default", [input, textarea], [4]);
  });
});

describe("error variant", () => {
  test("[TI-Z01] Labels, error messages, typed text and fields fit from 125% to 200% zoom", async () => {
    await expectFitsAtZoom("error", [errorInput, errorTextarea], resizeFactors);
  });

  test("[TI-Z02] Labels, error messages, typed text and fields fit at 400% zoom", async () => {
    await expectFitsAtZoom("error", [errorInput, errorTextarea], [4]);
  });
});
