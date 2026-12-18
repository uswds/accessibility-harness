# AGENTS.md

Guidance for agents working in this repository. See `README.md` for setup and `testing/README.md` for the layout.

## Runtime

- **Node**: v24 (`.nvmrc`). Dependencies are pinned exactly; prefer versions published at least 7 days ago.
- **USWDS under test**: pinned in `testing/uswds/source.json`. Run `npm run setup:uswds` after cloning and after the pin changes. `packages/` and `dist/` are links into the ignored `.uswds/` checkout; never edit them.
- **Checks**: `npm test` (harness unit and traceability checks), `npm run lint`, `npm run prettier:check`.

## Accessibility test harness

The Vitest and Playwright accessibility harness under `testing/` produces requirement-level evidence per component. See [testing/README.md](testing/README.md) for an overview.

- [docs/harness-conventions.md](docs/harness-conventions.md): layout and shared helpers, projects, flat tests, check IDs, tags, known issues, evidence and report, commands, CI, requirements files, suite modules and READMEs. Read it before adding or changing tests.
- [docs/native-readers.md](docs/native-readers.md): how the VoiceOver and NVDA lanes drive readers and how native tests assert speech.
- `testing/components/usa-<name>/AGENTS.md`: notes for one component's suite. Record component learnings there, never in this root file; a convention every suite follows goes in `docs/harness-conventions.md`.
- **Commands**: install the locked browsers with `npx playwright install chromium firefox webkit`. `npm run test:accessibility` runs every browser project; add `-- --project "checkbox/*"` for one component, or `-- --project "checkbox/chromium" -t CB-K02` for one check. `npm run report:accessibility` summarizes requirements coverage. macOS WebKit cannot Tab through links, so run WebKit with `npm run test:accessibility:linux`.
- **Testing only**: harness changes never change USWDS: the pinned checkout in `.uswds/` stays clean, and the setup script refuses one that is not. Render actual upstream Twig and CSS; do not patch component behavior in setup to turn a failing example green, and label consumer examples separately. A defect a test finds is registered in the known-issue registry described in `docs/harness-conventions.md`; unclassified failures and runner errors stay failures until investigated. Skipped tests never establish coverage, and component tests never establish whole-site conformance.
- **Research catalog**: `docs/accessibility/` holds the criterion catalog, applicability matrix, component procedures, Section 508 scope ledger and historical checklist crosswalk. Preserve stable IDs, standard and profile distinctions, source revisions and conditional scope. Never enter passes into planning files or treat AI judgments as release approval. A component's `reviews.csv` holds only reviews a person recorded themselves; never add or change a row for them.
- **Native readers and Windows contrast** start only on disposable GitHub-hosted runners in a trusted repository, one listed in `accessibilityHarness.trustedRepositories` or the one a workflow calling `test.yml` names as itself with `trusted_repository`, never on a developer's computer; do not change local accessibility preferences. Pin Aloud and Guidepup, use a fresh reader and browser for each test and close both on failure. Capture speech during the test and assert it immediately; empty or ambiguous speech fails. `accessibility.yml` runs on pushes to `main` and on manual dispatch, never on pull requests; its `test_pattern` input focuses a debugging run, and an empty pattern is a complete run.
- **Browser behavior**: keep tests offline apart from fixture localhost resources. Observe additional browsing contexts as well as the page URL for context-change assertions. Do not rely on `document.hasFocus()` in browser projects, where Playwright always reports true. Use real Tab and Space for keyboard behavior; never force focus onto product controls or rewrite `tabindex`. Test real browser zoom separately from narrow viewports. Output stays in the ignored `test-results/`.


## Git

- **Default branch**: `main`.
- **Commit signatures**: commits must be signed (GPG or SSH) and show as verified on GitHub.
