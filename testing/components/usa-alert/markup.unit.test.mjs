import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-alert/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

// Each story is checked twice: the original Twig string before any DOM parser
// can repair it, then the HTTP response the browser tests load.
for (const variant of [
  "default",
  "emergency",
  "error",
  "info",
  "no-header",
  "no-icon",
  "slim",
  "success",
  "warning",
  "test",
]) {
  describe(`${variant} variant`, () => {
    test("[AL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
      await expectValidMarkup(await rawMarkupFor(variant));
    });

    test("[AL-M01] The rendered response has valid structure and unique IDs", async () => {
      await expectValidResponse(server.url, variant);
    });
  });
}

describe("consumer form example", () => {
  test("[AL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "form");
  });
});
