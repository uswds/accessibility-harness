import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-prose/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

describe("default variant", () => {
  /**
   * Expected: the Twig output, before any parser repairs it, has no duplicate
   * attribute or ID, no misnested or implicitly closed element and no element
   * outside its permitted parent.
   */
  test("[PR-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  /**
   * Scenario: the served page, where the example sits inside a div in the
   * page body.
   * Expected: every element is permitted where it is, including the style
   * element the template ends with.
   */
  test(
    "[PR-M01] The rendered response has valid structure and unique IDs",
    { tags: ["PR-STYLE-ELEMENT-IN-BODY"] },
    async () => {
      await expectValidResponse(server.url, "default");
    },
  );
});
