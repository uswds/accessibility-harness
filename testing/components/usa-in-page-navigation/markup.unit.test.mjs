import { describe, test } from "vitest";
import {
  rawMarkupFor,
  startFixtureServer,
} from "#components/usa-in-page-navigation/fixture.mjs";
import {
  createMarkupChecks,
  expectValidMarkup,
  expectValidResponse,
} from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

// The custom header selector story opens its instructions with a paragraph
// that a list ends implicitly. HTML allows that end, and no-implicit-close is
// the project's stricter convention, so that story alone is checked without
// it and keeps every other rule.
const withImplicitParagraphEnd = createMarkupChecks({
  "no-implicit-close": "off",
});

// Each shipped story is checked twice: the original Twig string before any DOM
// parser can repair it, then the HTTP response the browser tests load.
describe("default variant", () => {
  test("[IP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[IP-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("custom content selector variant", () => {
  test("[IP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("custom-content-selector"));
  });

  test("[IP-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "custom-content-selector");
  });
});

describe("custom header selector variant", () => {
  test("[IP-M01-template] Original Twig markup has valid structure and unique IDs apart from a paragraph end", async () => {
    await withImplicitParagraphEnd.expectValidMarkup(
      await rawMarkupFor("custom-header-selector"),
    );
  });

  test("[IP-M01] The rendered response has valid structure and unique IDs apart from a paragraph end", async () => {
    await withImplicitParagraphEnd.expectValidResponse(
      server.url,
      "custom-header-selector",
    );
  });
});

describe("hidden headers variant", () => {
  test("[IP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("hidden-headers"));
  });

  test("[IP-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "hidden-headers");
  });
});

describe("minimum headers variant", () => {
  test("[IP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("minimum-headers"));
  });

  test("[IP-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "minimum-headers");
  });
});

describe("nested headers variant", () => {
  test("[IP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("nested-headers"));
  });

  test("[IP-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "nested-headers");
  });
});

describe("below minimum configuration", () => {
  test("[IP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("below-minimum"));
  });

  test("[IP-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "below-minimum");
  });
});
