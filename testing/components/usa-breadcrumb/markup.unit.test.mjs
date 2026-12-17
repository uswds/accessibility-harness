import { describe, test } from "vitest";
import {
  startFixtureServer,
  rawMarkupFor,
} from "#components/usa-breadcrumb/fixture.mjs";
import {
  createMarkupChecks,
  expectValidMarkup,
  expectValidResponse,
} from "#support/markup.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";

const server = useFixtureServer(startFixtureServer);

// The metadata template ends each item with <meta property="position">.
// HTML+RDFa 1.1 makes a meta element with a property attribute flow content,
// as HTML makes one with itemprop, and html5 metadata in html-validate knows
// only itemprop. The metadata integration alone is checked with both
// attributes allowed and keeps every rule.
const metaInBody = (node) =>
  node.hasAttribute("itemprop") || node.hasAttribute("property");
const withRdfa = createMarkupChecks(
  {},
  { elements: [{ meta: { flow: metaInBody, phrasing: metaInBody } }] },
);

// Each shipped story and the metadata template is checked twice: the
// original Twig string before any DOM parser can repair it, then the HTTP
// response the browser tests load.
describe("default variant", () => {
  test("[BC-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("default"));
  });

  test("[BC-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "default");
  });
});

describe("truncate variant", () => {
  test("[BC-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await expectValidMarkup(await rawMarkupFor("truncate"));
  });

  test("[BC-M01] The rendered response has valid structure and unique IDs", async () => {
    await expectValidResponse(server.url, "truncate");
  });
});

describe("metadata integration", () => {
  test("[BC-M01-template] Original Twig markup has valid structure and unique IDs before DOM parsing", async () => {
    await withRdfa.expectValidMarkup(await rawMarkupFor("metadata"));
  });

  test("[BC-M01] The rendered response has valid structure and unique IDs", async () => {
    await withRdfa.expectValidResponse(server.url, "metadata");
  });
});
