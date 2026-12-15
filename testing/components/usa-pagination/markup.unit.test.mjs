import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-pagination/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

// Each shipped story is checked twice: the original Twig string before any DOM
// parser can repair it, then the HTTP response the browser tests load.

for (const variant of [
  "default",
  "unbounded",
  "buttons",
  "spanish",
  "spanish-unbounded",
  "test",
  "test-elements",
]) {
  describe(`${variant} variant`, () => {
    test("[PG-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
      await expectValidMarkup(await rawMarkupFor(variant));
    });

    test("[PG-M01] The rendered response has valid structure and unique IDs", async () => {
      await expectValidResponse(server.url, variant);
    });
  });
}

describe("consumer status example", () => {
  test("[PG-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "status");
  });
});

describe("consumer spanish wrapper example", () => {
  test("[PG-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "spanish-wrapper");
  });
});
