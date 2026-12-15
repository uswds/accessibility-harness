import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-side-navigation/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

// Each shipped story is checked twice: the original Twig string before any DOM
// parser can repair it, then the HTTP response the browser tests load.
describe("default variant", () => {
  test("[SN-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[SN-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("one-level variant", () => {
  test("[SN-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("one-level"));
  });

  test("[SN-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "one-level");
  });
});

describe("two-levels variant", () => {
  test("[SN-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("two-levels"));
  });

  test("[SN-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "two-levels");
  });
});

describe("three-levels variant", () => {
  test("[SN-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("three-levels"));
  });

  test("[SN-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "three-levels");
  });
});

describe("grid-container integration", () => {
  test("[SN-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "grid-container");
  });
});
