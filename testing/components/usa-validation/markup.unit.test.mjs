import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-validation/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

describe("default variant", () => {
  test("[VL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[VL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("textarea variant", () => {
  test("[VL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("textarea"));
  });

  test("[VL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "textarea");
  });
});

describe("consumer review example", () => {
  test("[VL-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "review");
  });
});

describe("consumer hint example", () => {
  test("[VL-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "hint");
  });
});

describe("consumer sticky header example", () => {
  test("[VL-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default", {
      query: { layout: "sticky" },
    });
  });
});
