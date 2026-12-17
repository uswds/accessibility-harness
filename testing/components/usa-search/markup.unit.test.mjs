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

describe("default variant", () => {
  test("[SR-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[SR-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("big variant", () => {
  test("[SR-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("big"));
  });

  test("[SR-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "big");
  });
});

describe("small variant", () => {
  test("[SR-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("small"));
  });

  test("[SR-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "small");
  });
});

describe("lang-es variant", () => {
  test("[SR-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("lang-es"));
  });

  test("[SR-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "lang-es");
  });
});

describe("big-lang-es variant", () => {
  test("[SR-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("big-lang-es"));
  });

  test("[SR-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "big-lang-es");
  });
});

describe("small-lang-es variant", () => {
  test("[SR-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("small-lang-es"));
  });

  test("[SR-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "small-lang-es");
  });
});
