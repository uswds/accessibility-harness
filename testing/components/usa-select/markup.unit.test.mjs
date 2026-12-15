import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-select/fixture.mjs";
import { createMarkupChecks } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

/**
 * Validate original Twig output and the HTTP response as separately scoped
 * checks. attribute-allowed-values also catches a size or multiple value the
 * select does not accept. It takes the multiple story's size="0", which the
 * html-validate metadata allows and browsers treat as no size at all.
 */
const { expectValidMarkup, expectValidResponse } = createMarkupChecks({
  "attribute-allowed-values": "error",
});

const server = useFixtureServer(startFixtureServer);

describe("default variant", () => {
  test("[SL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[SL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("disabled variant", () => {
  test("[SL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("disabled"));
  });

  test("[SL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "disabled");
  });
});

describe("aria-disabled variant", () => {
  test("[SL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("aria-disabled"));
  });

  test("[SL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "aria-disabled");
  });
});

describe("multiple variant", () => {
  test("[SL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("multiple"));
  });

  test("[SL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "multiple");
  });
});

describe("consumer review example", () => {
  test("[SL-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "review");
  });
});

describe("consumer sticky header example", () => {
  test("[SL-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default", {
      query: { layout: "sticky" },
    });
  });
});

describe("consumer card example", () => {
  test("[SL-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default", {
      query: { layout: "card" },
    });
  });
});
