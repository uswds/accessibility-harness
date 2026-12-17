import { describe, test } from "vitest";
import {
  rawMarkupFor,
  startFixtureServer,
} from "#components/usa-date-range-picker/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

const expectValidTemplate = async (name) =>
  expectValidMarkup(await rawMarkupFor(name), name);

for (const variant of [
  "default",
  "default-date",
  "restricted-date",
  "disabled",
  "aria-disabled",
]) {
  describe(`${variant} variant`, () => {
    test("[DR-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
      await expectValidTemplate(variant);
    });

    test("[DR-M01] The rendered response has valid structure and unique IDs", async () => {
      await expectValidResponse(server.url, variant);
    });
  });
}

describe("default variant in the consumer form example", () => {
  test("[DR-M01] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default", { query: { form: 1 } });
  });
});
