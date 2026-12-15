import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-process-list/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

describe("default variant", () => {
  test("[PL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[PL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("custom-sizing variant", () => {
  test("[PL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("custom-sizing"));
  });

  test("[PL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "custom-sizing");
  });
});

describe("no-text variant", () => {
  test("[PL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("no-text"));
  });

  test("[PL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "no-text");
  });
});
