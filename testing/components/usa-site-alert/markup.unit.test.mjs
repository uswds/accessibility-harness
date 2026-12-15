import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-site-alert/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

for (const variant of [
  "default",
  "info",
  "emergency",
  "emergency-list",
  "emergency-no-header",
  "emergency-no-icon",
  "emergency-slim",
]) {
  describe(`${variant} variant`, () => {
    test("[SA-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
      await expectValidMarkup(await rawMarkupFor(variant));
    });

    test("[SA-M01] The rendered response has valid structure and unique IDs", async () => {
      await expectValidResponse(server.url, variant);
    });
  });
}
