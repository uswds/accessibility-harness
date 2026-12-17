# Using the harness in another project

A project tests its own components with the harness by pinning a harness release and calling its lanes from its own CI, on its own runners. The harness never pins or runs the project. Its evidence, requirements report and OpenACR drafts appear on the project's own runs, and a new harness release reaches the project as a pull request that bumps the pin, whose run shows what the release changes.

This repository is the first such project: [`accessibility.yml`](../.github/workflows/accessibility.yml) calls the same lanes for USWDS with `engine: .`, because its engine is in the same checkout.

## What a project adds

| File | Contents |
| --- | --- |
| `package.json` | The engine, its peers, the `#support/*` alias and the `accessibilityHarness` configuration (below) |
| `.nvmrc` | The Node version, 24 or later; every job sets up Node from it |
| `vitest.accessibility.config.mjs`, `vitest.accessibility-native.config.mjs`, `vitest.accessibility-windows.config.mjs` | One line each, passing the engine's configuration to Vitest (below) |
| The adapter the configuration names | What every fixture page serves and loads; see [Design-system adapter](engine-boundary.md#design-system-adapter) |
| The check-ID prefixes the configuration names | A JSON object of each component's reserved prefix, such as `{ "widget": "XW" }` |
| One suite per component, under `components.root` | Test files named by concern and environment, a `fixture.mjs`, a `requirements.csv` and, when it has any, a `known-issues.mjs`; see [harness-conventions.md](harness-conventions.md) |
| A workflow | The call of the lanes (below) |

### package.json

```json
{
  "type": "module",
  "imports": {
    "#support/*": "@uswds/accessibility-harness/testing/support/*"
  },
  "accessibilityHarness": {
    "project": "Example",
    "components": { "root": "testing/components", "prefix": "x-" },
    "catalog": "docs/accessibility",
    "adapter": "testing/adapter.mjs",
    "checkIdPrefixes": "testing/check-id-prefixes.json",
    "trustedRepositories": ["example-org/example-project"]
  },
  "devDependencies": {
    "@uswds/accessibility-harness": "github:uswds/accessibility-harness#v0.1.0",
    "playwright": "1.63.0",
    "vitest": "5.0.5"
  }
}
```

- **Peers:** `playwright` and `vitest` must be the versions the release names as its peer dependencies, so the engine and the project share one runner and one browser build. The browser job's container image is that Playwright version.
- **Trusted repositories:** `trustedRepositories` names the project's own repository. The screen reader and Windows high contrast lanes start only on a disposable GitHub-hosted runner in a listed repository. When a workflow calls the lanes, the repository they check is the caller's.
- **Catalog:** `catalog` is read only by the requirements scaffold (`scaffold-component.mjs`), which starts a component's `requirements.csv` from the catalog's `criteria.csv` and `component-applicability.csv`. Copy `criteria.csv` from the harness release you pin; its columns are listed in the [catalog contract](engine-boundary.md#porting-steps-for-a-later-split).
- **The rest of the fields:** see [Configuration](engine-boundary.md#configuration).

### Vitest configurations

```js
// vitest.accessibility.config.mjs
import { defineConfig } from "vitest/config";
import { browserConfig } from "@uswds/accessibility-harness/testing/support/vitest-config.mjs";

export default defineConfig(browserConfig());
```

The native and Windows files are the same with `nativeConfig` and `windowsConfig`. Suites import shared helpers as `#support/<module>.mjs`, exactly as the USWDS suites do.

### Workflow

```yaml
name: Accessibility
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
jobs:
  accessibility:
    if: github.repository == 'example-org/example-project'
    uses: uswds/accessibility-harness/.github/workflows/test.yml@v0.1.0
    with:
      build: npm run build
      assets_artifact: dist
      assets_directory: dist/
      acr_prefix: example-
```

| Input | Default | Meaning |
| --- | --- | --- |
| `working_directory` | `.` | The project's directory in the checkout, holding its `package.json`, lockfile, `.nvmrc` and Vitest configurations; set it when the harness project lives beside other code, with dependencies of its own |
| `engine` | `node_modules/@uswds/accessibility-harness` | Where the engine is, relative to the project's directory |
| `setup` | none | A command run on every test machine after `npm ci`, to prepare the system under test |
| `build` | none | A command run once, before any lane, that builds the assets every machine serves |
| `assets_artifact`, `assets_directory` | none, `dist/` | The artifact the build keeps and every test machine unpacks into the directory, relative to the checkout, which the adapter's `assets` must serve |
| `acr_prefix` | none | The start of each OpenACR draft's file name, before the component |
| `run_known_bugs`, `test_pattern`, `components` | off, all, all | A run with known bugs switched on, a focused test-name pattern, and a comma-separated list of components |

- **Same release twice:** use the same release in `uses:` and in `package.json`, and bump both together. The workflow's Aloud pin and container image belong to the engine of that release.
- **Forks:** the repository condition keeps the lanes from running in a fork of the project. It does not stop a pull request from a fork, because such a pull request's `github.repository` is the project's, so do not call the lanes on `pull_request` events from forks.
- **Conventions:** the `conventions` job runs the engine's traceability test (`harness/conventions`) on the project's suites, the same rules the harness holds its own suites to: titles, check IDs, doc comments, known-issue tags, `requirements.csv` rows and README tables.
- **The gate:** the lanes end in `accessibility-gate`, which passes only when every job passed or was a lane with no components. Require it, or a gate of your own that needs it.

## Cost

The macOS and Windows screen reader lanes run on GitHub-hosted runners. They cost nothing on a public repository. A private repository pays the hosted rate, which for macOS is about ten times Linux. A private project might run the browser lanes on every change and the reader lanes nightly or before a release, by calling the lanes from two workflows with different triggers, or by narrowing a run with `components`.

## What a release promises

A release fixes the engine's modules, the lanes, the Aloud pin and the conventions the traceability test enforces. Its notes say which checks became stricter or new, so a bump pull request that fails reads as a new check rather than a regression.
