import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
  rawPartialMarkup,
} from "#components/usa-typography/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

describe("default variant", () => {
  /**
   * At the top level of the fragment the style element has no parent, so
   * this check cannot see where it lands.
   * Expected: the Twig output, before any parser repairs it, has no duplicate
   * attribute or ID, no misnested or implicitly closed element and no element
   * outside its permitted parent.
   */
  test("[TY-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"), "default");
  });

  /**
   * Scenario: the served page, where the example sits in a div in the page
   * body.
   * Expected: every element is permitted where it is, including the style
   * element the template ends with.
   */
  test(
    "[TY-M01] The rendered response has valid structure and unique IDs",
    { tags: ["TY-STYLE-ELEMENT-IN-BODY"] },
    async () => {
      await expectValidResponse(server.url, "default");
    },
  );
});

describe("headings variant", () => {
  test("[TY-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("headings"), "headings");
  });

  /**
   * Scenario: the served page, where the example sits in a div in the page
   * body.
   * Expected: every element is permitted where it is, including the style
   * element the template ends with.
   */
  test(
    "[TY-M01] The rendered response has valid structure and unique IDs",
    { tags: ["TY-STYLE-ELEMENT-IN-BODY"] },
    async () => {
      await expectValidResponse(server.url, "headings");
    },
  );
});

describe("line-length variant", () => {
  test("[TY-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("line-length"), "line-length");
  });

  test("[TY-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "line-length");
  });
});

describe("line length partial", () => {
  /**
   * Expected: the type setting package's line length partial, which no
   * template includes and the fixture keeps identical to the line length
   * template, is valid before DOM parsing.
   */
  test("[TY-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawPartialMarkup(), "line length partial");
  });
});

describe("spacing variant", () => {
  test("[TY-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("spacing"), "spacing");
  });

  test("[TY-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "spacing");
  });
});

describe("fonts variant", () => {
  /**
   * Scenario: the fonts template rendered with its story's two typefaces,
   * before any parser repairs it.
   * Expected: no duplicate attribute or ID, no misnested or implicitly closed
   * element and no element outside its permitted parent or content.
   */
  test(
    "[TY-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing",
    { tags: ["TY-FONT-HEADING-TT-ELEMENT"] },
    async () => {
      await expectValidMarkup(await rawMarkupFor("fonts"), "fonts");
    },
  );

  /**
   * Scenario: the served page, where the example sits in a div in the page
   * body.
   * Expected: every element is permitted where it is, including the style
   * element the template ends with and the font family class in each
   * heading.
   */
  test(
    "[TY-M01] The rendered response has valid structure and unique IDs",
    { tags: ["TY-STYLE-ELEMENT-IN-BODY", "TY-FONT-HEADING-TT-ELEMENT"] },
    async () => {
      await expectValidResponse(server.url, "fonts");
    },
  );
});

describe("consumer display example", () => {
  test("[TY-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "display");
  });
});

describe("consumer dark background example", () => {
  test("[TY-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "dark-background");
  });
});
