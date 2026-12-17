import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-pagination/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

// Each shipped story is checked twice: the original Twig string before any DOM
// parser can repair it, then the HTTP response the browser tests load.

describe("default variant", () => {
  test("[PG-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[PG-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("unbounded variant", () => {
  test("[PG-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("unbounded"));
  });

  test("[PG-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "unbounded");
  });
});

describe("buttons variant", () => {
  test("[PG-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("buttons"));
  });

  test("[PG-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "buttons");
  });
});

describe("spanish variant", () => {
  test("[PG-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("spanish"));
  });

  test("[PG-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "spanish");
  });
});

describe("spanish-unbounded variant", () => {
  test("[PG-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("spanish-unbounded"));
  });

  test("[PG-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "spanish-unbounded");
  });
});

describe("test variant", () => {
  test("[PG-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("test"));
  });

  test("[PG-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "test");
  });
});

describe("test-elements variant", () => {
  test("[PG-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("test-elements"));
  });

  test("[PG-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "test-elements");
  });
});

describe("consumer status example", () => {
  test("[PG-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "status");
  });
});

describe("consumer spanish wrapper example", () => {
  test("[PG-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "spanish-wrapper");
  });
});
