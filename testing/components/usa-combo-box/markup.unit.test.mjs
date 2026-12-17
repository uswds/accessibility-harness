import { describe, test } from "vitest";
import {
  rawMarkupFor,
  startFixtureServer,
} from "#components/usa-combo-box/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

const expectValidTemplate = async (name) =>
  expectValidMarkup(await rawMarkupFor(name), name);

for (const variant of ["default", "disabled", "aria-disabled", "multiple"]) {
  describe(`${variant} variant`, () => {
    test("[CX-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
      await expectValidTemplate(variant);
    });

    test("[CX-M01] The rendered response has valid structure and unique IDs", async () => {
      await expectValidResponse(server.url, variant);
    });
  });
}

for (const variant of [
  "preset",
  "placeholder",
  "required",
  "no-filtering",
  "diacritics",
]) {
  describe(`${variant} configuration`, () => {
    test("[CX-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
      await expectValidTemplate(variant);
    });

    test("[CX-M01] The rendered response has valid structure and unique IDs", async () => {
      await expectValidResponse(server.url, variant);
    });
  });
}

describe("disabled preset configuration", () => {
  test("[CX-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("disabled-preset");
  });

  test("[CX-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "disabled-preset");
  });
});

describe("aria-disabled preset configuration", () => {
  test("[CX-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("aria-disabled-preset");
  });

  test("[CX-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "aria-disabled-preset");
  });
});

describe("custom filter configuration", () => {
  test("[CX-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("custom-filter");
  });

  test("[CX-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "custom-filter");
  });
});

describe("consumer hint example", () => {
  test("[CX-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("hint");
  });

  test("[CX-M01] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "hint");
  });
});

describe("consumer validation example", () => {
  test("[CX-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("validation");
  });

  test("[CX-M01] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "validation");
  });
});

describe("consumer transaction example", () => {
  test("[CX-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("transaction");
  });

  test("[CX-M01] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "transaction");
  });
});
