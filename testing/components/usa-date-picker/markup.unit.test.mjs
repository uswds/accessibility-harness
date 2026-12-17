import { describe, test } from "vitest";
import {
  rawMarkupFor,
  startFixtureServer,
} from "#components/usa-date-picker/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

const expectValidTemplate = async (name) =>
  expectValidMarkup(await rawMarkupFor(name), name);

for (const variant of [
  "default",
  "default-date",
  "range-date",
  "restricted-date",
  "disabled",
  "aria-disabled",
]) {
  describe(`${variant} variant`, () => {
    test("[DP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
      await expectValidTemplate(variant);
    });

    test("[DP-M01] The rendered response has valid structure and unique IDs", async () => {
      await expectValidResponse(server.url, variant);
    });
  });
}

for (const variant of [
  "leap-boundary",
  "year-boundary",
  "month-end",
  "leap-day",
  "year-window-bounds",
  "disabled-preset",
  "aria-disabled-preset",
]) {
  describe(`${variant} configuration`, () => {
    test("[DP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
      await expectValidTemplate(variant);
    });

    test("[DP-M01] The rendered response has valid structure and unique IDs", async () => {
      await expectValidResponse(server.url, variant);
    });
  });
}

describe("default variant in the consumer form example", () => {
  test("[DP-M01] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default", { query: { form: 1 } });
  });
});
