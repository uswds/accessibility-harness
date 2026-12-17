import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-radio/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

describe("default variant", () => {
  test("[RB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[RB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("tile variant", () => {
  test("[RB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("tile"));
  });

  test("[RB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "tile");
  });
});

describe("disabled variant", () => {
  test("[RB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("disabled"));
  });

  test("[RB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "disabled");
  });
});

describe("disabled tile variant", () => {
  test("[RB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("disabled-tile"));
  });

  test("[RB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "disabled-tile");
  });
});

describe("aria-disabled variant", () => {
  test("[RB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("aria-disabled"));
  });

  test("[RB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "aria-disabled");
  });
});

describe("aria-disabled tile variant", () => {
  test("[RB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("aria-disabled-tile"));
  });

  test("[RB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "aria-disabled-tile");
  });
});

describe("unselected variant", () => {
  test("[RB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("unselected"));
  });

  test("[RB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "unselected");
  });
});

describe("unselected tile variant", () => {
  test("[RB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("unselected-tile"));
  });

  test("[RB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "unselected-tile");
  });
});

describe("consumer hint example", () => {
  test("[RB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("hint"));
  });

  test("[RB-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "hint");
  });
});

describe("consumer validation example", () => {
  test("[RB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("validation"));
  });

  test("[RB-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "validation");
  });
});

describe("consumer asynchronous status example", () => {
  test("[RB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("status"));
  });

  test("[RB-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "status");
  });
});

describe("consumer purchase example", () => {
  test("[RB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("transaction"));
  });

  test("[RB-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "transaction");
  });
});

describe("default and tile examples on one page", () => {
  test("[RB-M01-template] Two template groups have valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("pair"));
  });

  test("[RB-M01-consumer] Two composed groups have valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "pair");
  });
});
