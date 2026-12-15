import { describe } from "vitest";
import { test, expect } from "#components/usa-pagination/browser.mjs";
import {
  layouts,
  navs,
  overflowLabel,
} from "#components/usa-pagination/pagination.mjs";

/** Playwright quotes text that would otherwise read as a number. */
const snapshotText = (text) => (/^\d+$/.test(text) ? `"${text}"` : text);

/**
 * The accessibility tree the layout implies: a named navigation holding one
 * list, each control in a list item named by its aria-label, and each
 * overflow item named by its own aria-label.
 */
function expectedTree({ name, element, items }) {
  const lines = [`- navigation "${name}":`, "  - list:"];
  for (const { kind, label, text } of items) {
    if (kind === "overflow") lines.push(`    - listitem "${label}": ${text}`);
    else if (element === "button")
      lines.push(
        "    - listitem:",
        `      - button "${label}": ${snapshotText(text)}`,
      );
    else
      lines.push(
        "    - listitem:",
        `      - link "${label}":`,
        "        - /url: javascript:void(0);",
        `        - text: ${snapshotText(text)}`,
      );
  }
  return lines.join("\n");
}

/**
 * Scenario: read the accessibility tree of each pagination at 1280px, where
 * the arrows are shown.
 * Expected: each is a navigation landmark with its story's name holding one
 * list, with each arrow and page a link or button named for its page and
 * each overflow item named as hidden pages.
 * Source: https://designsystem.digital.gov/components/pagination/
 */
async function expectNamedListTree(page, variant) {
  for (const [index, nav] of layouts[variant].entries())
    expect(
      await page.locator(navs).nth(index).ariaSnapshot(),
      `The tree of navigation ${index + 1}`,
    ).toBe(expectedTree(nav));
}

/**
 * Scenario: read aria-current and the usa-current class on every control of
 * each pagination.
 * Expected: the page styled as current is the only control with
 * aria-current, and its value is page.
 * Source: https://www.w3.org/TR/wai-aria-1.2/#aria-current
 */
async function expectCurrentPageExposed(page, variant) {
  for (const [index, { items }] of layouts[variant].entries()) {
    const states = await page
      .locator(navs)
      .nth(index)
      .locator("a, button")
      .evaluateAll((controls) =>
        controls.map((control) => ({
          label: control.getAttribute("aria-label").trim(),
          styled: control.classList.contains("usa-current"),
          current: control.getAttribute("aria-current") ?? "none",
        })),
      );
    expect(states, `Current state in navigation ${index + 1}`).toEqual(
      items
        .filter(({ kind }) => kind !== "overflow")
        .map(({ label, current = false }) => ({
          label,
          styled: current,
          current: current ? "page" : "none",
        })),
    );
  }
}

/**
 * The language each element's text resolves to, from the nearest lang
 * attribute, with that text: the aria-label when it has one.
 */
const resolvedLanguages = (locator) =>
  locator.evaluateAll((elements) =>
    elements.map((element) => ({
      text: (element.getAttribute("aria-label") ?? element.textContent).trim(),
      lang: element.closest("[lang]")?.getAttribute("lang") ?? null,
    })),
  );

/**
 * Scenario: resolve the language of each Spanish navigation's name and of
 * every arrow and page name inside a consumer wrapper marked as Spanish.
 * Expected: each name resolves to Spanish, so screen readers read it in a
 * Spanish voice.
 * Source: https://html.spec.whatwg.org/multipage/dom.html#the-lang-and-xml:lang-attributes
 */
async function expectSpanishNamesInSpanish(page) {
  const named = page.locator(`${navs}, ${navs} :is(a, button)`);
  expect(await resolvedLanguages(named), "Spanish name languages").toEqual(
    layouts["spanish-wrapper"].flatMap(({ name, items }) => [
      { text: name, lang: "es" },
      ...items
        .filter(({ kind }) => kind !== "overflow")
        .map(({ label }) => ({ text: label, lang: "es" })),
    ]),
  );
}

/** The primary subtag of a language tag, so "en-US" counts as English. */
const primaryLanguage = (lang) => lang?.split("-")[0].toLowerCase() ?? null;

/**
 * Scenario: resolve the language of each overflow item's name inside a
 * consumer wrapper marked as Spanish. USWDS names every overflow item
 * "ellipsis indicating non-visible pages" in English; any other name is a
 * translation written for the Spanish story.
 * Expected: each name resolves to the language it is written in, the
 * English name to English and a translated name to Spanish, so screen
 * readers read it in a matching voice.
 * Source: https://html.spec.whatwg.org/multipage/dom.html#the-lang-and-xml:lang-attributes
 */
async function expectOverflowNamesInOwnLanguage(page) {
  const names = await resolvedLanguages(
    page.locator(".usa-pagination__overflow"),
  );
  expect(names.length, "Overflow items").toBe(
    layouts["spanish-wrapper"]
      .flatMap(({ items }) => items)
      .filter(({ kind }) => kind === "overflow").length,
  );
  expect(
    names.map(({ text, lang }) => ({ text, lang: primaryLanguage(lang) })),
    "Overflow name languages",
  ).toEqual(
    names.map(({ text }) => ({
      text,
      lang: text === overflowLabel ? "en" : "es",
    })),
  );
}

describe("default variant", () => {
  test("[PG-S01] The navigation landmark holds the pages as a named list", async ({
    page,
    openPagination,
  }) => {
    await openPagination("default");
    await expectNamedListTree(page, "default");
  });

  test("[PG-S02] Only the current page carries aria-current", async ({
    page,
    openPagination,
  }) => {
    await openPagination("default");
    await expectCurrentPageExposed(page, "default");
  });
});

describe("unbounded variant", () => {
  test("[PG-S01] The navigation landmark holds the pages as a named list", async ({
    page,
    openPagination,
  }) => {
    await openPagination("unbounded");
    await expectNamedListTree(page, "unbounded");
  });

  test("[PG-S02] Only the current page carries aria-current", async ({
    page,
    openPagination,
  }) => {
    await openPagination("unbounded");
    await expectCurrentPageExposed(page, "unbounded");
  });
});

describe("buttons variant", () => {
  test("[PG-S01] The navigation landmark holds the pages as a named list", async ({
    page,
    openPagination,
  }) => {
    await openPagination("buttons");
    await expectNamedListTree(page, "buttons");
  });

  test("[PG-S02] Only the current page carries aria-current", async ({
    page,
    openPagination,
  }) => {
    await openPagination("buttons");
    await expectCurrentPageExposed(page, "buttons");
  });
});

describe("spanish variant", () => {
  test("[PG-S01] The navigation landmark holds the pages as a named list", async ({
    page,
    openPagination,
  }) => {
    await openPagination("spanish");
    await expectNamedListTree(page, "spanish");
  });

  test("[PG-S02] Only the current page carries aria-current", async ({
    page,
    openPagination,
  }) => {
    await openPagination("spanish");
    await expectCurrentPageExposed(page, "spanish");
  });
});

describe("spanish-unbounded variant", () => {
  test("[PG-S01] The navigation landmark holds the pages as a named list", async ({
    page,
    openPagination,
  }) => {
    await openPagination("spanish-unbounded");
    await expectNamedListTree(page, "spanish-unbounded");
  });

  test("[PG-S02] Only the current page carries aria-current", async ({
    page,
    openPagination,
  }) => {
    await openPagination("spanish-unbounded");
    await expectCurrentPageExposed(page, "spanish-unbounded");
  });
});

describe("test variant", () => {
  test("[PG-S01] The navigation landmark holds the pages as a named list", async ({
    page,
    openPagination,
  }) => {
    await openPagination("test");
    await expectNamedListTree(page, "test");
  });

  test("[PG-S02] Only the current page carries aria-current", async ({
    page,
    openPagination,
  }) => {
    await openPagination("test");
    await expectCurrentPageExposed(page, "test");
  });
});

describe("test-elements variant", () => {
  test("[PG-S01] The navigation landmark holds the pages as a named list", async ({
    page,
    openPagination,
  }) => {
    await openPagination("test-elements");
    await expectNamedListTree(page, "test-elements");
  });

  test("[PG-S02] Only the current page carries aria-current", async ({
    page,
    openPagination,
  }) => {
    await openPagination("test-elements");
    await expectCurrentPageExposed(page, "test-elements");
  });
});

describe("consumer spanish wrapper example", () => {
  test("[PG-S01] The navigation landmark holds the pages as a named list", async ({
    page,
    openPagination,
  }) => {
    await openPagination("spanish-wrapper");
    await expectNamedListTree(page, "spanish-wrapper");
  });

  test("[PG-S03] Spanish navigation and page names resolve to Spanish", async ({
    page,
    openPagination,
  }) => {
    await openPagination("spanish-wrapper");
    await expectSpanishNamesInSpanish(page);
  });

  /**
   * Scenario: put both Spanish stories inside a consumer wrapper marked as
   * Spanish and resolve the language of each overflow item's name.
   * Expected: each name resolves to the language it is written in, so an
   * English name is not read as the Spanish of the section around it.
   */
  test(
    "[PG-S04] Overflow names resolve to the language they are written in",
    { tags: ["PG-ELLIPSIS-NAME-LANGUAGE"] },
    async ({ page, openPagination }) => {
      await openPagination("spanish-wrapper");
      await expectOverflowNamesInOwnLanguage(page);
    },
  );
});
