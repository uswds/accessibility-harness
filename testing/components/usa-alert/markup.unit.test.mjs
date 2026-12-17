import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-alert/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

// Each story is checked twice: the original Twig string before any DOM parser
// can repair it, then the HTTP response the browser tests load.
describe("default variant", () => {
  test("[AL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[AL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("emergency variant", () => {
  test("[AL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("emergency"));
  });

  test("[AL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "emergency");
  });
});

describe("error variant", () => {
  test("[AL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("error"));
  });

  test("[AL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "error");
  });
});

describe("info variant", () => {
  test("[AL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("info"));
  });

  test("[AL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "info");
  });
});

describe("no-header variant", () => {
  test("[AL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("no-header"));
  });

  test("[AL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "no-header");
  });
});

describe("no-icon variant", () => {
  test("[AL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("no-icon"));
  });

  test("[AL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "no-icon");
  });
});

describe("slim variant", () => {
  test("[AL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("slim"));
  });

  test("[AL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "slim");
  });
});

describe("success variant", () => {
  test("[AL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("success"));
  });

  test("[AL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "success");
  });
});

describe("warning variant", () => {
  test("[AL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("warning"));
  });

  test("[AL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "warning");
  });
});

describe("test variant", () => {
  test("[AL-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("test"));
  });

  test("[AL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "test");
  });
});

describe("consumer form example", () => {
  test("[AL-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "form");
  });
});
