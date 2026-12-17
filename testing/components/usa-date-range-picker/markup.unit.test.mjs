import { describe, test } from "vitest";
import {
  rawMarkupFor,
  startFixtureServer,
} from "#components/usa-date-range-picker/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

const expectValidTemplate = async (name) =>
  expectValidMarkup(await rawMarkupFor(name), name);

describe("default variant", () => {
  test("[DR-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("default");
  });

  test("[DR-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("default-date variant", () => {
  test("[DR-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("default-date");
  });

  test("[DR-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default-date");
  });
});

describe("restricted-date variant", () => {
  test("[DR-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("restricted-date");
  });

  test("[DR-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "restricted-date");
  });
});

describe("disabled variant", () => {
  test("[DR-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("disabled");
  });

  test("[DR-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "disabled");
  });
});

describe("aria-disabled variant", () => {
  test("[DR-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("aria-disabled");
  });

  test("[DR-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "aria-disabled");
  });
});

describe("default variant in the consumer form example", () => {
  test("[DR-M01] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default", { query: { form: 1 } });
  });
});
