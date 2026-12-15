import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-text-input/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

describe("default variant", () => {
  test("[TI-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[TI-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("disabled variant", () => {
  test("[TI-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("disabled"));
  });

  test("[TI-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "disabled");
  });
});

describe("aria-disabled variant", () => {
  test("[TI-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("aria-disabled"));
  });

  test("[TI-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "aria-disabled");
  });
});

describe("error variant", () => {
  test("[TI-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("error"));
  });

  test("[TI-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "error");
  });
});

describe("showcase variant", () => {
  test("[TI-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("showcase"));
  });

  test("[TI-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "showcase");
  });
});

describe("success configuration", () => {
  test("[TI-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("success"));
  });

  test("[TI-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "success");
  });
});

describe("width-2xs configuration", () => {
  test("[TI-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("width-2xs"));
  });

  test("[TI-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "width-2xs");
  });
});

describe("consumer review example", () => {
  test("[TI-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "review");
  });
});

describe("consumer sticky header example", () => {
  test("[TI-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default", {
      query: { layout: "sticky" },
    });
  });
});

describe("consumer card example", () => {
  test("[TI-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default", {
      query: { layout: "card" },
    });
  });
});
