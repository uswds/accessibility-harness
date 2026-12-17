import { describe, expect, test } from "vitest";
import { JSDOM } from "jsdom";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-accordion/fixture.mjs";
import { createMarkupChecks } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

/**
 * Validate original Twig output and the HTTP response as separately scoped
 * checks. no-missing-references also catches an aria-controls value that names
 * no element.
 */
const { expectValidMarkup, expectValidResponse } = createMarkupChecks({
  "no-missing-references": "error",
});

const server = useFixtureServer(startFixtureServer);

/**
 * Scenario: parse the original Twig output and follow each button's
 * aria-controls.
 * Expected: it names exactly one element, that element is the panel directly
 * after the button's heading, and no two buttons share a panel. Returns the
 * problems found.
 */
function panelReferenceProblems(html) {
  const dom = new JSDOM(html);
  try {
    const { document } = dom.window;
    const problems = [];
    const buttons = [...document.querySelectorAll(".usa-accordion__button")];
    if (!buttons.length) problems.push("No accordion buttons");
    const controlled = buttons.map((button) =>
      button.getAttribute("aria-controls"),
    );
    if (new Set(controlled).size !== controlled.length)
      problems.push(`Buttons share a panel: ${controlled.join(", ")}`);
    for (const [index, id] of controlled.entries()) {
      const matches = document.querySelectorAll(`[id="${id}"]`);
      if (matches.length !== 1)
        problems.push(`Button ${index + 1} names ${matches.length} elements`);
      const heading = buttons[index].parentElement;
      if (heading.nextElementSibling !== matches[0])
        problems.push(`Panel ${id} does not follow its heading`);
    }
    return problems;
  } finally {
    dom.window.close();
  }
}

describe("default variant", () => {
  test("[AC-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[AC-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });

  test("[AC-M02] Each button controls one unique panel that follows its heading", async () => {
    expect(
      panelReferenceProblems(await rawMarkupFor("default")),
      "Panel reference problems",
    ).toEqual([]);
  });
});

describe("bordered variant", () => {
  test("[AC-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("bordered"));
  });

  test("[AC-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "bordered");
  });

  test("[AC-M02] Each button controls one unique panel that follows its heading", async () => {
    expect(
      panelReferenceProblems(await rawMarkupFor("bordered")),
      "Panel reference problems",
    ).toEqual([]);
  });
});

describe("multiselectable variant", () => {
  test("[AC-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("multiselectable"));
  });

  test("[AC-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "multiselectable");
  });

  test("[AC-M02] Each button controls one unique panel that follows its heading", async () => {
    expect(
      panelReferenceProblems(await rawMarkupFor("multiselectable")),
      "Panel reference problems",
    ).toEqual([]);
  });
});

describe("icon-start variant", () => {
  test("[AC-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("icon-start"));
  });

  test("[AC-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "icon-start");
  });

  test("[AC-M02] Each button controls one unique panel that follows its heading", async () => {
    expect(
      panelReferenceProblems(await rawMarkupFor("icon-start")),
      "Panel reference problems",
    ).toEqual([]);
  });
});

describe("icon-end variant", () => {
  test("[AC-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("icon-end"));
  });

  test("[AC-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "icon-end");
  });

  test("[AC-M02] Each button controls one unique panel that follows its heading", async () => {
    expect(
      panelReferenceProblems(await rawMarkupFor("icon-end")),
      "Panel reference problems",
    ).toEqual([]);
  });
});

describe("consumer panel link example", () => {
  test("[AC-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("linked"));
  });

  test("[AC-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "linked");
  });
});
