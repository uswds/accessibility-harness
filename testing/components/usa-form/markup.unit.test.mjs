import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-form/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

describe("mailing address variant", () => {
  test("[FM-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("mailing-address"));
  });

  test("[FM-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "mailing-address");
  });
});

describe("name variant", () => {
  test("[FM-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("name"));
  });

  test("[FM-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "name");
  });
});

describe("reset password variant", () => {
  /**
   * The title legend sits directly in the form, where a legend is not
   * permitted.
   * Scenario: validate the reset password story's Twig output as raw text.
   * Expected: no rule fails.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/templates/usa-password-reset-form.twig
   */
  test(
    "[FM-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing",
    { tags: ["FM-RESET-LEGEND-UNGROUPED"] },
    async () => {
      await expectValidMarkup(
        await rawMarkupFor("reset-password"),
        "A legend directly in a form names no group",
      );
    },
  );

  /**
   * The served page carries the same title legend outside any fieldset.
   * Scenario: fetch the reset password page and validate it.
   * Expected: no rule fails.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/templates/usa-password-reset-form.twig
   */
  test(
    "[FM-M01] The rendered response has valid structure and unique IDs",
    { tags: ["FM-RESET-LEGEND-UNGROUPED"] },
    async () => {
      await expectValidResponse(server.url, "reset-password", {
        label: "A legend directly in a form names no group",
      });
    },
  );
});

describe("sign in variant", () => {
  test("[FM-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("sign-in"));
  });

  test("[FM-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "sign-in");
  });
});

describe("spanish sign in variant", () => {
  test("[FM-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("sign-in-spanish"));
  });

  test("[FM-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "sign-in-spanish");
  });
});

describe("multiple sign in variant", () => {
  /**
   * The unescaped placeholder description opens a <Here’s> element that
   * never closes.
   * Scenario: validate the multiple sign-in story's Twig output as raw text.
   * Expected: no rule fails.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/templates/usa-sign-in/includes/_value-props.twig
   */
  test(
    "[FM-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing",
    { tags: ["FM-VALUE-PROPS-UNESCAPED"] },
    async () => {
      await expectValidMarkup(
        await rawMarkupFor("sign-in-multiple"),
        "The value proposition description must print as text",
      );
    },
  );

  /**
   * The served page carries the same unclosed element.
   * Scenario: fetch the multiple sign-in page and validate it.
   * Expected: no rule fails.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/templates/usa-sign-in/includes/_value-props.twig
   */
  test(
    "[FM-M01] The rendered response has valid structure and unique IDs",
    { tags: ["FM-VALUE-PROPS-UNESCAPED"] },
    async () => {
      await expectValidResponse(server.url, "sign-in-multiple", {
        label: "The value proposition description must print as text",
      });
    },
  );
});

describe("spanish multiple sign in variant", () => {
  /**
   * The Spanish story shares the unescaped placeholder description.
   * Scenario: validate the Spanish multiple sign-in story's Twig output as
   * raw text.
   * Expected: no rule fails.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/templates/usa-sign-in/includes/_value-props.twig
   */
  test(
    "[FM-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing",
    { tags: ["FM-VALUE-PROPS-UNESCAPED"] },
    async () => {
      await expectValidMarkup(
        await rawMarkupFor("sign-in-multiple-spanish"),
        "The value proposition description must print as text",
      );
    },
  );

  /**
   * The served page carries the same unclosed element.
   * Scenario: fetch the Spanish multiple sign-in page and validate it.
   * Expected: no rule fails.
   * Source: https://github.com/uswds/uswds/blob/develop/packages/templates/usa-sign-in/includes/_value-props.twig
   */
  test(
    "[FM-M01] The rendered response has valid structure and unique IDs",
    { tags: ["FM-VALUE-PROPS-UNESCAPED"] },
    async () => {
      await expectValidResponse(server.url, "sign-in-multiple-spanish", {
        label: "The value proposition description must print as text",
      });
    },
  );
});

describe("disabled variant", () => {
  test("[FM-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("disabled"));
  });

  test("[FM-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "disabled");
  });
});

describe("error variant", () => {
  test("[FM-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("error"));
  });

  test("[FM-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "error");
  });
});

describe("consumer validation example", () => {
  test("[FM-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "validation");
  });
});

describe("consumer review example", () => {
  test("[FM-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "review");
  });
});

describe("consumer sticky header example", () => {
  test("[FM-M01-consumer] The composed page has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "mailing-address", {
      query: { layout: "sticky" },
    });
  });
});
