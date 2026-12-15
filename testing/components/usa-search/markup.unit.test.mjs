import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-search/fixture.mjs";
import { createMarkupChecks } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

/**
 * Validate original Twig output and the HTTP response as separately scoped
 * checks. no-missing-references also catches a label whose for attribute
 * names no field.
 */
const { expectValidMarkup, expectValidResponse } = createMarkupChecks({
  "no-missing-references": "error",
});

const server = useFixtureServer(startFixtureServer);

for (const variant of [
  "default",
  "big",
  "small",
  "lang-es",
  "big-lang-es",
  "small-lang-es",
]) {
  describe(`${variant} variant`, () => {
    test("[SR-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
      await expectValidMarkup(await rawMarkupFor(variant));
    });

    test("[SR-M01] The rendered response has valid structure and unique IDs", async () => {
      await expectValidResponse(server.url, variant);
    });
  });
}
