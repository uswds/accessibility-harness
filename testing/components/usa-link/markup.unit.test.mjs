import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-link/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * The shipped story is checked twice: the original Twig string before any DOM
 * parser can repair it, then the HTTP response the browser tests load.
 */
describe("default variant", () => {
  test("[LK-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[LK-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("consumer visited example", () => {
  test("[LK-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "visited");
  });
});

describe("consumer long-labels example", () => {
  test("[LK-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "long-labels");
  });
});
