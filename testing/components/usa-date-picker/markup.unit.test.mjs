import { describe, test } from "vitest";
import {
  rawMarkupFor,
  startFixtureServer,
} from "#components/usa-date-picker/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

const expectValidTemplate = async (name) =>
  expectValidMarkup(await rawMarkupFor(name), name);

describe("default variant", () => {
  test("[DP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("default");
  });

  test("[DP-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("default-date variant", () => {
  test("[DP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("default-date");
  });

  test("[DP-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default-date");
  });
});

describe("range-date variant", () => {
  test("[DP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("range-date");
  });

  test("[DP-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "range-date");
  });
});

describe("restricted-date variant", () => {
  test("[DP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("restricted-date");
  });

  test("[DP-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "restricted-date");
  });
});

describe("disabled variant", () => {
  test("[DP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("disabled");
  });

  test("[DP-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "disabled");
  });
});

describe("aria-disabled variant", () => {
  test("[DP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("aria-disabled");
  });

  test("[DP-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "aria-disabled");
  });
});

describe("leap-boundary configuration", () => {
  test("[DP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("leap-boundary");
  });

  test("[DP-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "leap-boundary");
  });
});

describe("year-boundary configuration", () => {
  test("[DP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("year-boundary");
  });

  test("[DP-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "year-boundary");
  });
});

describe("month-end configuration", () => {
  test("[DP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("month-end");
  });

  test("[DP-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "month-end");
  });
});

describe("leap-day configuration", () => {
  test("[DP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("leap-day");
  });

  test("[DP-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "leap-day");
  });
});

describe("year-window-bounds configuration", () => {
  test("[DP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("year-window-bounds");
  });

  test("[DP-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "year-window-bounds");
  });
});

describe("disabled-preset configuration", () => {
  test("[DP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("disabled-preset");
  });

  test("[DP-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "disabled-preset");
  });
});

describe("aria-disabled-preset configuration", () => {
  test("[DP-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidTemplate("aria-disabled-preset");
  });

  test("[DP-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "aria-disabled-preset");
  });
});

describe("default variant in the consumer form example", () => {
  test("[DP-M01] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default", { query: { form: 1 } });
  });
});
