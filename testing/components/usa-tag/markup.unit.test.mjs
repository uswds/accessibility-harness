import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-tag/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

describe("default variant", () => {
  test("[TG-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[TG-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });

  /**
   * Scenario: the story's title with more words, passed through the
   * template's title parameter.
   * Expected: the served page validates with the long text in the tag.
   */
  test("[TG-M01] The rendered response with a long tag has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default", {
      query: { long: "1" },
      label: "default long",
    });
  });
});

describe("big variant", () => {
  test("[TG-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("big"));
  });

  test("[TG-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "big");
  });

  test("[TG-M01] The rendered response with a long tag has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "big", {
      query: { long: "1" },
      label: "big long",
    });
  });
});
