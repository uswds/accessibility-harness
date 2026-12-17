import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-header/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

// Validate original Twig output and the HTTP response as separately scoped checks.

const server = useFixtureServer(startFixtureServer);

// Each shipped story is checked twice: the original Twig string before any DOM
// parser can repair it, then the HTTP response the browser tests load.
describe("default variant", () => {
  test("[HD-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[HD-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("megamenu variant", () => {
  test("[HD-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("megamenu"));
  });

  test("[HD-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "megamenu");
  });
});

describe("extended variant", () => {
  test("[HD-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("extended"));
  });

  test("[HD-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "extended");
  });
});

describe("extended megamenu variant", () => {
  test("[HD-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("extended-megamenu"));
  });

  test("[HD-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "extended-megamenu");
  });
});
