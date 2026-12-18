# Using the harness in another project

A repository tests with the harness by pinning a harness release and calling its lanes, [`test.yml`](../.github/workflows/test.yml), from its own CI, on its own runners. The harness never pins or runs the repository. Its evidence, requirements report and OpenACR drafts appear on the repository's own runs, and a new harness release reaches it as a pull request that bumps the pin, whose run shows what the release changes.

There are two ways in:

- **A repository that uses USWDS** (USWDS itself, or a site or app built on it, with its own version, theme and tokens) runs the USWDS suites from a harness release against its own USWDS source and build. It adds one workflow file and nothing else; see [USWDS suites on your USWDS](#uswds-suites-on-your-uswds).
- **Another design system** writes suites for its own components and runs them on the pinned engine; see [What a project adds](#what-a-project-adds).

This repository runs its own suites the same way: [`accessibility.yml`](../.github/workflows/accessibility.yml) calls the lanes with `engine: .`, because its engine is in the same checkout.

## USWDS suites on your USWDS

```yaml
name: Accessibility
on:
  push:
    branches: [main]
  pull_request:
  workflow_dispatch:
permissions:
  contents: read
jobs:
  accessibility:
    # Never for a pull request from a fork: the screen reader and Windows
    # lanes change desktop settings on the hosted runners.
    if: github.repository == 'example-org/example-site' && (github.event_name != 'pull_request' || github.event.pull_request.head.repo.full_name == github.repository)
    uses: uswds/accessibility-harness/.github/workflows/test.yml@v0.2.0
    with:
      suites_repository: uswds/accessibility-harness
      suites_ref: v0.2.0
      engine: .
      # Your USWDS source and the build to test, linked where the suites
      # read them.
      setup: node testing/uswds/setup.mjs --packages "$GITHUB_WORKSPACE/node_modules/@uswds/uswds/packages" --dist "$GITHUB_WORKSPACE/dist"
      build: cd "$GITHUB_WORKSPACE" && npm ci --no-audit --no-fund && npm run build
      assets_artifact: site-uswds
      assets_directory: dist/
      acr_prefix: example-site-
      trusted_repository: example-org/example-site
      screen_readers: true
      windows_contrast: true
```

- **The suites:** `suites_repository` and `suites_ref` run the USWDS suites, adapter and requirements from that harness release, checked out at `.accessibility-suites/`. Use the same release in `uses:` and in `suites_ref`.
- **Your USWDS:** `setup` links `packages/` to the USWDS source the suites render, which for a site is the `packages/` of its installed `@uswds/uswds`. It links `dist/` to the build to test. The build must have USWDS's layout, with `css/uswds.css` and `js/uswds.min.js`, so a theme compiled with its own tokens is what the visual, contrast and reflow checks measure. USWDS itself links `$GITHUB_WORKSPACE/packages` and builds with `npm ci --ignore-scripts && npm run build`.
- **Trust:** `trusted_repository` names the calling repository. The screen reader and Windows high contrast lanes run only where it is the repository running, and only on disposable GitHub-hosted runners, so a fork or a copy of the workflow cannot start them.
- **Lanes:** the browser, touch and zoom lanes always run. `screen_readers` and `windows_contrast` add VoiceOver, NVDA and Windows high contrast; see [Cost](#cost).
- **Known issues:** the release's known issues, which record defects in stock USWDS, stay switched off. A check that fails on your build alone points at your version or theme.

## Re-running refused screen readers

Some hosted Macs refuse VoiceOver setup or stall before a test reaches a verdict, and only a fresh machine helps. A second small workflow re-runs such jobs, through the harness's [`rerun.yml`](../.github/workflows/rerun.yml), up to five attempts in all. It leaves any other failure for a person.

```yaml
name: Rerun refused screen readers
on:
  workflow_run:
    workflows: [Accessibility]
    types: [completed]
permissions:
  contents: read
jobs:
  rerun:
    if: github.event.workflow_run.conclusion == 'failure'
    permissions:
      actions: write
      contents: read
    uses: uswds/accessibility-harness/.github/workflows/rerun.yml@v0.2.0
    with:
      run_id: ${{ github.event.workflow_run.id }}
      attempt: ${{ github.event.workflow_run.run_attempt }}
      workflow: .github/workflows/accessibility.yml
      harness_ref: v0.2.0
```

- **Names:** `workflows:` names the accessibility workflow by its `name:`, and `workflow` gives its path.
- **What it re-runs:** it re-runs a run only of that workflow, in this repository, started by a push, by hand or by a pull request from one of its branches. A fork's pull request is never re-run.
- **Default branch only:** GitHub starts `workflow_run` workflows only from the default branch, so the re-run works once this file is on it.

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
    "@uswds/accessibility-harness": "github:uswds/accessibility-harness#v0.2.0",
    "playwright": "1.63.0",
    "vitest": "5.0.5"
  }
}
```

- **Peers:** `playwright` and `vitest` must be the versions the release names as its peer dependencies, so the engine and the project share one runner and one browser build. The browser job's container image is that Playwright version.
- **Trusted repositories:** the screen reader and Windows high contrast lanes start only on a disposable GitHub-hosted runner in a trusted repository: one `trustedRepositories` lists, or the one the calling workflow names as itself with `trusted_repository`.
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
    uses: uswds/accessibility-harness/.github/workflows/test.yml@v0.2.0
    with:
      build: npm run build
      assets_artifact: dist
      assets_directory: dist/
      acr_prefix: example-
```

| Input | Default | Meaning |
| --- | --- | --- |
| `suites_repository`, `suites_ref` | none | A repository whose suites to run instead of your own, and the release or commit to run |
| `trusted_repository` | none | Your repository's own name, which lets the screen reader and Windows high contrast lanes run there |
| `screen_readers`, `windows_contrast` | off | Add the VoiceOver and NVDA lanes, and the Windows high contrast lanes |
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
