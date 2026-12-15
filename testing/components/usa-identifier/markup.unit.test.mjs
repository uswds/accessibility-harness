import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-identifier/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

// Each shipped story is checked twice: the original Twig string before any DOM
// parser can repair it, then the HTTP response the browser tests load.
describe("default variant", () => {
  test("[ID-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[ID-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("default-spanish variant", () => {
  test("[ID-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default-spanish"));
  });

  test("[ID-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default-spanish");
  });
});

describe("multiple-logos variant", () => {
  test("[ID-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("multiple-logos"));
  });

  test("[ID-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "multiple-logos");
  });
});

describe("multiple-logos-spanish variant", () => {
  test("[ID-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("multiple-logos-spanish"));
  });

  test("[ID-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "multiple-logos-spanish");
  });
});

describe("no-logos variant", () => {
  test("[ID-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("no-logos"));
  });

  test("[ID-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "no-logos");
  });
});

describe("no-logos-spanish variant", () => {
  test("[ID-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("no-logos-spanish"));
  });

  test("[ID-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "no-logos-spanish");
  });
});

describe("taxpayer-disclaimer variant", () => {
  test("[ID-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("taxpayer-disclaimer"));
  });

  test("[ID-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "taxpayer-disclaimer");
  });
});

describe("taxpayer-disclaimer-spanish variant", () => {
  test("[ID-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("taxpayer-disclaimer-spanish"));
  });

  test("[ID-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "taxpayer-disclaimer-spanish");
  });
});

describe("sticky-header integration", () => {
  test("[ID-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "sticky-header");
  });
});
