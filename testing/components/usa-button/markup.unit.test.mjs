import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-button/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

describe("default variant", () => {
  test("[BT-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[BT-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("secondary variant", () => {
  test("[BT-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("secondary"));
  });

  test("[BT-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "secondary");
  });
});

describe("accent-cool variant", () => {
  test("[BT-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("accent-cool"));
  });

  test("[BT-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "accent-cool");
  });
});

describe("accent-warm variant", () => {
  test("[BT-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("accent-warm"));
  });

  test("[BT-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "accent-warm");
  });
});

describe("base variant", () => {
  test("[BT-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("base"));
  });

  test("[BT-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "base");
  });
});

describe("outline variant", () => {
  test("[BT-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("outline"));
  });

  test("[BT-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "outline");
  });
});

describe("outline-inverse variant", () => {
  test("[BT-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("outline-inverse"));
  });

  test("[BT-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "outline-inverse");
  });
});

describe("big variant", () => {
  test("[BT-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("big"));
  });

  test("[BT-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "big");
  });
});

describe("unstyled variant", () => {
  test("[BT-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("unstyled"));
  });

  test("[BT-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "unstyled");
  });
});

describe("icon variant", () => {
  test("[BT-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("icon"));
  });

  test("[BT-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "icon");
  });
});

describe("links variant", () => {
  test("[BT-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("links"));
  });

  test("[BT-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "links");
  });
});

describe("consumer links outline-inverse example", () => {
  test("[BT-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("links-outline-inverse"));
  });

  test("[BT-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "links-outline-inverse");
  });
});

describe("consumer form example", () => {
  test("[BT-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("form"));
  });

  test("[BT-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "form");
  });
});
