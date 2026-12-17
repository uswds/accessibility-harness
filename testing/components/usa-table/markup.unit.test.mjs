import { describe, expect, test } from "vitest";
import { JSDOM } from "jsdom";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-table/fixture.mjs";
import { expectValidMarkup, expectValidResponse } from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { normalizeSpace } from "#support/text.mjs";

const server = useFixtureServer(startFixtureServer);

/** Parses `html` with JSDOM, runs `inspect` on its document and closes it. */
function inspectMarkup(html, inspect) {
  const dom = new JSDOM(html);
  try {
    return inspect(dom.window.document);
  } finally {
    dom.window.close();
  }
}

/**
 * Scenario: parse the original Twig output and inspect every table.
 * Expected: each table has a caption with text, every column header has
 * scope col, and every body row has one cell per column and starts with its
 * only header, a row header with scope row. In a stacked table every body
 * cell's data-label repeats its column header's text. Returns the problems
 * found.
 */
function headerStructureProblems(html) {
  return inspectMarkup(html, (document) => {
    const problems = [];
    const tables = [...document.querySelectorAll("table")];
    if (!tables.length) problems.push("No tables");
    for (const [tableIndex, table] of tables.entries()) {
      const label = `Table ${tableIndex + 1}`;
      const caption = table.querySelector(":scope > caption");
      if (!caption || !normalizeSpace(caption.textContent))
        problems.push(`${label} has no caption text`);
      const columns = [
        ...table.querySelectorAll(":scope > thead > tr > th"),
      ].map((header) => ({
        text: normalizeSpace(header.textContent),
        scope: header.getAttribute("scope"),
      }));
      if (!columns.length) problems.push(`${label} has no column headers`);
      for (const { text, scope } of columns)
        if (scope !== "col")
          problems.push(`${label} column header "${text}" has scope ${scope}`);
      const stacked = table.matches('[class*="usa-table--stacked"]');
      const rows = [...table.querySelectorAll(":scope > tbody > tr")];
      if (!rows.length) problems.push(`${label} has no body rows`);
      for (const [rowIndex, row] of rows.entries()) {
        const where = `${label} row ${rowIndex + 1}`;
        const cells = [...row.children];
        if (cells.length !== columns.length)
          problems.push(
            `${where} has ${cells.length} cells for ${columns.length} columns`,
          );
        const headers = cells.filter((cell) => cell.tagName === "TH");
        if (
          headers.length !== 1 ||
          cells[0] !== headers[0] ||
          headers[0].getAttribute("scope") !== "row"
        )
          problems.push(`${where} does not start with its one row header`);
        if (!stacked) continue;
        for (const [cellIndex, cell] of cells.entries()) {
          const cellLabel = cell.getAttribute("data-label");
          const column = columns[cellIndex]?.text;
          if (cellLabel !== column)
            problems.push(
              `${where} cell ${cellIndex + 1} label "${cellLabel}" differs from its column header "${column}"`,
            );
        }
      }
    }
    return problems;
  });
}

/**
 * Scenario: parse the original Twig output and inspect every table with a
 * sortable column.
 * Expected: the element right after the table is a polite announcement
 * region, where USWDS writes the sort announcement and which its script
 * requires. Returns the problems found.
 */
function announcementRegionProblems(html) {
  return inspectMarkup(html, (document) => {
    const problems = [];
    const tables = [...document.querySelectorAll("table")].filter((table) =>
      table.querySelector("th[data-sortable]"),
    );
    if (!tables.length) problems.push("No sortable tables");
    for (const [index, table] of tables.entries()) {
      const region = table.nextElementSibling;
      if (
        !region?.matches('.usa-table__announcement-region[aria-live="polite"]')
      )
        problems.push(
          `Sortable table ${index + 1} is not followed by a polite announcement region`,
        );
    }
    return problems;
  });
}

async function expectHeaderStructure(variant) {
  expect(
    headerStructureProblems(await rawMarkupFor(variant)),
    "Header structure problems",
  ).toEqual([]);
}

describe("default variant", () => {
  test("[TB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[TB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });

  test("[TB-M02] Each table has a caption and every body cell has a column and row header", async () => {
    await expectHeaderStructure("default");
  });
});

describe("borderless variant", () => {
  test("[TB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("borderless"));
  });

  test("[TB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "borderless");
  });

  test("[TB-M02] Each table has a caption and every body cell has a column and row header", async () => {
    await expectHeaderStructure("borderless");
  });
});

describe("striped variant", () => {
  test("[TB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("striped"));
  });

  test("[TB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "striped");
  });

  test("[TB-M02] Each table has a caption and every body cell has a column and row header", async () => {
    await expectHeaderStructure("striped");
  });
});

describe("sticky-header variant", () => {
  test("[TB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("sticky-header"));
  });

  test("[TB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "sticky-header");
  });

  test("[TB-M02] Each table has a caption and every body cell has a column and row header", async () => {
    await expectHeaderStructure("sticky-header");
  });
});

describe("sortable variant", () => {
  test("[TB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("sortable"));
  });

  test("[TB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "sortable");
  });

  test("[TB-M02] Each table has a caption and every body cell has a column and row header", async () => {
    await expectHeaderStructure("sortable");
  });

  test("[TB-M03] Each sortable table is followed by a polite announcement region", async () => {
    expect(
      announcementRegionProblems(await rawMarkupFor("sortable")),
      "Announcement region problems",
    ).toEqual([]);
  });
});

describe("scrollable variant", () => {
  test("[TB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("scrollable"));
  });

  test("[TB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "scrollable");
  });

  test("[TB-M02] Each table has a caption and every body cell has a column and row header", async () => {
    await expectHeaderStructure("scrollable");
  });
});

describe("scrollable-striped variant", () => {
  test("[TB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("scrollable-striped"));
  });

  test("[TB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "scrollable-striped");
  });

  test("[TB-M02] Each table has a caption and every body cell has a column and row header", async () => {
    await expectHeaderStructure("scrollable-striped");
  });
});

describe("scrollable-compact variant", () => {
  test("[TB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("scrollable-compact"));
  });

  test("[TB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "scrollable-compact");
  });

  test("[TB-M02] Each table has a caption and every body cell has a column and row header", async () => {
    await expectHeaderStructure("scrollable-compact");
  });
});

describe("scrollable-compact-striped variant", () => {
  test("[TB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("scrollable-compact-striped"));
  });

  test("[TB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "scrollable-compact-striped");
  });

  test("[TB-M02] Each table has a caption and every body cell has a column and row header", async () => {
    await expectHeaderStructure("scrollable-compact-striped");
  });
});

describe("stacked variant", () => {
  test("[TB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("stacked"));
  });

  test("[TB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "stacked");
  });

  test("[TB-M02] Each table has a caption and every body cell has a column and row header", async () => {
    await expectHeaderStructure("stacked");
  });
});

describe("stacked-borderless variant", () => {
  test("[TB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("stacked-borderless"));
  });

  test("[TB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "stacked-borderless");
  });

  test("[TB-M02] Each table has a caption and every body cell has a column and row header", async () => {
    await expectHeaderStructure("stacked-borderless");
  });
});

describe("stacked-header variant", () => {
  test("[TB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("stacked-header"));
  });

  test("[TB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "stacked-header");
  });

  test("[TB-M02] Each table has a caption and every body cell has a column and row header", async () => {
    await expectHeaderStructure("stacked-header");
  });
});

describe("stacked-header-borderless variant", () => {
  test("[TB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("stacked-header-borderless"));
  });

  test("[TB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "stacked-header-borderless");
  });

  test("[TB-M02] Each table has a caption and every body cell has a column and row header", async () => {
    await expectHeaderStructure("stacked-header-borderless");
  });
});

describe("consumer stacked page example", () => {
  test("[TB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "stacked-page");
  });
});

describe("consumer stacked header page example", () => {
  test("[TB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "stacked-header-page");
  });
});

describe("consumer sortable sticky example", () => {
  test("[TB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("sortable-sticky"));
  });

  test("[TB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "sortable-sticky");
  });

  test("[TB-M03] Each sortable table is followed by a polite announcement region", async () => {
    expect(
      announcementRegionProblems(await rawMarkupFor("sortable-sticky")),
      "Announcement region problems",
    ).toEqual([]);
  });
});

describe("consumer sticky links example", () => {
  test("[TB-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("sticky-links"));
  });

  test("[TB-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "sticky-links");
  });
});
