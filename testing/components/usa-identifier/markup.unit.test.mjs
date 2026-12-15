import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-identifier/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

// Each shipped story is checked twice: the original Twig string before any DOM
// parser can repair it, then the HTTP response the browser tests load.
for (const variant of [
  "default",
  "default-spanish",
  "multiple-logos",
  "multiple-logos-spanish",
  "no-logos",
  "no-logos-spanish",
  "taxpayer-disclaimer",
  "taxpayer-disclaimer-spanish",
]) {
  describe(`${variant} variant`, () => {
    test("[ID-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
      await expectValidMarkup(await rawMarkupFor(variant));
    });

    test("[ID-M01] The rendered response has valid structure and unique IDs", async () => {
      await expectValidResponse(server.url, variant);
    });
  });
}

describe("sticky-header integration", () => {
  test("[ID-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "sticky-header");
  });
});
