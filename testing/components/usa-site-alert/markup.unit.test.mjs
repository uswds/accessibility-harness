import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-site-alert/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

describe("default variant", () => {
  test("[SA-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[SA-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("info variant", () => {
  test("[SA-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("info"));
  });

  test("[SA-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "info");
  });
});

describe("emergency variant", () => {
  test("[SA-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("emergency"));
  });

  test("[SA-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "emergency");
  });
});

describe("emergency-list variant", () => {
  test("[SA-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("emergency-list"));
  });

  test("[SA-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "emergency-list");
  });
});

describe("emergency-no-header variant", () => {
  test("[SA-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("emergency-no-header"));
  });

  test("[SA-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "emergency-no-header");
  });
});

describe("emergency-no-icon variant", () => {
  test("[SA-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("emergency-no-icon"));
  });

  test("[SA-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "emergency-no-icon");
  });
});

describe("emergency-slim variant", () => {
  test("[SA-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("emergency-slim"));
  });

  test("[SA-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "emergency-slim");
  });
});
