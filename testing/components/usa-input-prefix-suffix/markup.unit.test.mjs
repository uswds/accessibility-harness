import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-input-prefix-suffix/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

describe("prefix variant", () => {
  test("[PS-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("prefix"));
  });

  test("[PS-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "prefix");
  });
});

describe("disabled prefix variant", () => {
  test("[PS-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("prefix-disabled"));
  });

  test("[PS-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "prefix-disabled");
  });
});

describe("aria-disabled prefix variant", () => {
  test("[PS-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("prefix-aria-disabled"));
  });

  test("[PS-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "prefix-aria-disabled");
  });
});

describe("suffix variant", () => {
  test("[PS-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("suffix"));
  });

  test("[PS-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "suffix");
  });
});

describe("disabled suffix variant", () => {
  test("[PS-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("suffix-disabled"));
  });

  test("[PS-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "suffix-disabled");
  });
});

describe("aria-disabled suffix variant", () => {
  test("[PS-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("suffix-aria-disabled"));
  });

  test("[PS-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "suffix-aria-disabled");
  });
});

describe("consumer checkout example", () => {
  test("[PS-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "checkout");
  });
});

describe("consumer sticky header example", () => {
  test("[PS-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "prefix", {
      query: { layout: "sticky" },
    });
  });
});

describe("consumer card example", () => {
  test("[PS-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "suffix", {
      query: { layout: "card" },
    });
  });
});
