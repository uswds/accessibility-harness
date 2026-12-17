import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-icon-list/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

describe("default variant", () => {
  test("[IL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[IL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("custom-rich variant", () => {
  test("[IL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("custom-rich"));
  });

  test("[IL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "custom-rich");
  });
});

describe("custom-size variant", () => {
  test("[IL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("custom-size"));
  });

  test("[IL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "custom-size");
  });
});

describe("rich variant", () => {
  test("[IL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("rich"));
  });

  test("[IL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "rich");
  });
});

describe("simple variant", () => {
  test("[IL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("simple"));
  });

  test("[IL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "simple");
  });
});
