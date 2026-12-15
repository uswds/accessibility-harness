import { describe, test } from "vitest";
import {
  rawMarkupFor,
  startFixtureServer,
} from "#components/usa-button-group/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

describe("default variant", () => {
  test("[BG-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[BG-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("segmented variant", () => {
  test("[BG-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("segmented"));
  });

  test("[BG-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "segmented");
  });
});

describe("text-wrapping variant", () => {
  test("[BG-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("text-wrapping"));
  });

  test("[BG-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "text-wrapping");
  });
});

describe("nested variant", () => {
  test("[BG-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("nested"));
  });

  test("[BG-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "nested");
  });
});

describe("disabled configuration", () => {
  test("[BG-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("disabled"));
  });

  test("[BG-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "disabled");
  });
});

describe("aria-disabled configuration", () => {
  test("[BG-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("aria-disabled"));
  });

  test("[BG-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "aria-disabled");
  });
});

describe("segmented-disabled configuration", () => {
  test("[BG-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("segmented-disabled"));
  });

  test("[BG-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "segmented-disabled");
  });
});

describe("segmented-aria-disabled configuration", () => {
  test("[BG-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("segmented-aria-disabled"));
  });

  test("[BG-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "segmented-aria-disabled");
  });
});
