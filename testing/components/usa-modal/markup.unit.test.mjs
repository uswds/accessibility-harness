import { describe, test } from "vitest";
import {
  integrations,
  rawMarkupFor,
  startFixtureServer,
} from "#components/usa-modal/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

describe("default variant", () => {
  test("[MD-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[MD-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });

  /**
   * Scenario: validate the page of every consumer example: two openers, a
   * removed opener, background state, a focused heading, long and sticky
   * content, a delete request and a contact form.
   * Expected: each page is valid before the browser repairs anything.
   */
  test("[MD-M01] Every consumer example page has valid structure and unique IDs", async () => {
    for (const integration of integrations)
      await expectValidResponse(server.url, integration);
  });
});

describe("large variant", () => {
  test("[MD-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("large"));
  });

  test("[MD-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "large");
  });
});

describe("forced-action variant", () => {
  test("[MD-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("forced-action"));
  });

  test("[MD-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "forced-action");
  });
});

describe("nested-form variant", () => {
  test("[MD-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("nested-form"));
  });

  test("[MD-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "nested-form");
  });
});
