import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-icon/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * Scenario: validate the icon gallery's raw markup and its rendered page.
 * Expected: the filter field has one class attribute, so both validate.
 * Source: https://html.spec.whatwg.org/multipage/parsing.html#parse-error-duplicate-attribute
 */
describe(
  "default variant",
  { tags: ["IC-FILTER-FIELD-DUPLICATE-CLASS"] },
  () => {
    test("[IC-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
      await expectValidMarkup(await rawMarkupFor("default"));
    });

    test("[IC-M01] The rendered response has valid structure and unique IDs", async () => {
      await expectValidResponse(server.url, "default");
    });
  },
);

/**
 * Scenario: validate the icon sizes story's raw markup and its rendered page.
 * Expected: the table's column headers sit in a row inside the table head,
 * so both validate.
 * Source: https://html.spec.whatwg.org/multipage/tables.html#the-thead-element
 */
describe("sizes variant", { tags: ["IC-SIZES-HEADER-ROW-MISSING"] }, () => {
  test("[IC-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("sizes"));
  });

  test("[IC-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "sizes");
  });
});

describe("consumer standalone example", () => {
  test("[IC-M01-consumer] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "standalone");
  });
});

describe("consumer controls example", () => {
  test("[IC-M01-consumer] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "controls");
  });
});
