import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-checkbox/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

describe("default variant", () => {
  test("[CB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[CB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("tile variant", () => {
  test("[CB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("tile"));
  });

  test("[CB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "tile");
  });
});

describe("disabled variant", () => {
  test("[CB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("disabled"));
  });

  test("[CB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "disabled");
  });
});

describe("disabled tile variant", () => {
  test("[CB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("disabled-tile"));
  });

  test("[CB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "disabled-tile");
  });
});

describe("aria-disabled variant", () => {
  test("[CB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("aria-disabled"));
  });

  test("[CB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "aria-disabled");
  });
});

describe("aria-disabled tile variant", () => {
  test("[CB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("aria-disabled-tile"));
  });

  test("[CB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "aria-disabled-tile");
  });
});

describe("indeterminate variant", () => {
  test("[CB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("indeterminate"));
  });

  test("[CB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "indeterminate");
  });
});

describe("indeterminate tile variant", () => {
  test("[CB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("indeterminate-tile"));
  });

  test("[CB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "indeterminate-tile");
  });
});

describe("test pattern", () => {
  test("[CB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("test"));
  });

  test("[CB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "test");
  });
});

describe("consumer hint example", () => {
  test("[CB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("hint"));
  });

  test("[CB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "hint");
  });
});

describe("consumer validation example", () => {
  test("[CB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("validation"));
  });

  test("[CB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "validation");
  });
});

describe("consumer purchase example", () => {
  test("[CB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("transaction"));
  });

  test("[CB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "transaction");
  });
});

describe("consumer asynchronous status example", () => {
  test("[CB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("status"));
  });

  test("[CB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "status");
  });
});

describe("default and tile examples on one page", () => {
  test("[CB-M01-consumer] Two composed groups have valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "pair");
  });
});

describe("consumer repeated group example", () => {
  test("[CB-M01-consumer] Two composed groups have valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "repeated");
  });
});

describe("consumer sticky header example", () => {
  test("[CB-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default", {
      query: { layout: "sticky" },
    });
  });
});

describe("consumer card example, tile variant", () => {
  test("[CB-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "tile", {
      query: { layout: "card" },
    });
  });
});

describe("inverse theme, tile variant", () => {
  test("[CB-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "tile", {
      query: { theme: "inverse" },
    });
  });
});
