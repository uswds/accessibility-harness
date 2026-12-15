import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-tooltip/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

describe("default variant", () => {
  test("[TT-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[TT-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("utility variant", () => {
  test("[TT-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("utility"));
  });

  test("[TT-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "utility");
  });
});

/**
 * Scenario: validate the footer and utility test pattern's raw markup and
 * its rendered page.
 * Expected: each scenario list stands outside a paragraph and the Show on
 * Right button has one title attribute, so both validate.
 */
describe(
  "test pattern",
  { tags: ["TT-SCENARIO-LIST-NESTING", "TT-RIGHT-BUTTON-DUPLICATE-TITLE"] },
  () => {
    test("[TT-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
      await expectValidMarkup(await rawMarkupFor("test"));
    });

    test("[TT-M01] The rendered response has valid structure and unique IDs", async () => {
      await expectValidResponse(server.url, "test");
    });
  },
);

/**
 * Scenario: validate the no-wrapper test pattern's raw markup and its
 * rendered page.
 * Expected: the Show on bottom link ends with its own end tag, so both
 * validate.
 */
describe(
  "no-wrapper test pattern",
  { tags: ["TT-NO-WRAPPER-LINK-UNCLOSED"] },
  () => {
    test("[TT-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
      await expectValidMarkup(await rawMarkupFor("no-wrapper"));
    });

    test("[TT-M01] The rendered response has valid structure and unique IDs", async () => {
      await expectValidResponse(server.url, "no-wrapper");
    });
  },
);

describe("non-button test pattern", () => {
  test("[TT-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("non-button"));
  });

  test("[TT-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "non-button");
  });
});
