import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-step-indicator/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

describe("default variant", () => {
  test("[SI-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[SI-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("center-counters-sm variant", () => {
  test("[SI-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("center-counters-sm"));
  });

  test("[SI-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "center-counters-sm");
  });
});

describe("center-counters variant", () => {
  test("[SI-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("center-counters"));
  });

  test("[SI-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "center-counters");
  });
});

describe("center-no-labels variant", () => {
  test("[SI-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("center-no-labels"));
  });

  test("[SI-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "center-no-labels");
  });
});

describe("center variant", () => {
  test("[SI-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("center"));
  });

  test("[SI-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "center");
  });
});

describe("counters-sm variant", () => {
  test("[SI-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("counters-sm"));
  });

  test("[SI-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "counters-sm");
  });
});

describe("counters variant", () => {
  test("[SI-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("counters"));
  });

  test("[SI-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "counters");
  });
});

describe("no-labels variant", () => {
  test("[SI-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("no-labels"));
  });

  test("[SI-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "no-labels");
  });
});

describe("short variant", () => {
  test("[SI-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("short"));
  });

  test("[SI-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "short");
  });
});

describe("consumer multi-step form example", () => {
  test("[SI-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "multi-step-form");
  });
});
