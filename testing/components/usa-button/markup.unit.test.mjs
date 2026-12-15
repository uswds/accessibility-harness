import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-button/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

for (const variant of [
  "default",
  "secondary",
  "accent-cool",
  "accent-warm",
  "base",
  "outline",
  "outline-inverse",
  "big",
  "unstyled",
  "icon",
  "links",
]) {
  describe(`${variant} variant`, () => {
    test("[BT-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
      await expectValidMarkup(await rawMarkupFor(variant));
    });

    test("[BT-M01] The rendered response has valid structure and unique IDs", async () => {
      await expectValidResponse(server.url, variant);
    });
  });
}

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
