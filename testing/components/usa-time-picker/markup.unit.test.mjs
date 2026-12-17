import { describe, test } from "vitest";
import {
  rawMarkupFor,
  startFixtureServer,
} from "#components/usa-time-picker/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

const expectValidTemplate = async (name) =>
  expectValidMarkup(await rawMarkupFor(name), name);

for (const variant of ["default", "disabled", "aria-disabled"]) {
  describe(`${variant} variant`, () => {
    test("[TP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
      await expectValidTemplate(variant);
    });

    test("[TP-M01] The rendered response has valid structure and unique IDs", async () => {
      await expectValidResponse(server.url, variant);
    });
  });
}

describe("default value variant", () => {
  test("[TP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("default-value");
  });

  test("[TP-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default-value");
  });
});

describe("limits configuration", () => {
  test("[TP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("limits");
  });

  test("[TP-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "limits");
  });
});

describe("consumer validation example", () => {
  test("[TP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("validation");
  });

  test("[TP-M01] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "validation");
  });
});

describe("consumer booking example", () => {
  test("[TP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("booking");
  });

  test("[TP-M01] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "booking");
  });
});
