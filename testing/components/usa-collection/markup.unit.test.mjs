import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-collection/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

// Each shipped story is checked twice: the original Twig string before any DOM
// parser can repair it, then the HTTP response the browser tests load.
describe("default variant", () => {
  test("[CL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[CL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("fancy-date variant", () => {
  test("[CL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("fancy-date"));
  });

  test("[CL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "fancy-date");
  });
});

describe("media variant", () => {
  test("[CL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("media"));
  });

  test("[CL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "media");
  });
});

describe("only-headers variant", () => {
  test("[CL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("only-headers"));
  });

  test("[CL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "only-headers");
  });
});
