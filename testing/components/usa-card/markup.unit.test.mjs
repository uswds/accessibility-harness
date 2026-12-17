import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-card/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

describe("default variant", () => {
  test("[CD-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[CD-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("flag variant", () => {
  test("[CD-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("flag"));
  });

  test("[CD-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "flag");
  });
});

describe("media variant", () => {
  test("[CD-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("media"));
  });

  test("[CD-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "media");
  });
});

/**
 * Scenario: validate the test pattern's raw markup and its rendered page.
 * Expected: the first card's paragraphs and the second card's list stand in
 * the card body, not inside the paragraph the template wraps around the
 * content, so both validate.
 */
describe("test variant", { tags: ["CD-BODY-PARAGRAPH-NESTING"] }, () => {
  test("[CD-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("test"));
  });

  test("[CD-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "test");
  });
});
