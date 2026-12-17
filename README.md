# accessibility-harness

Accessibility test harness for design system components. Runs real browsers and screen readers and records evidence for each WCAG and Section 508 criterion.

It tests [USWDS](https://github.com/uswds/uswds) at the commit pinned in [`testing/uswds/source.json`](testing/uswds/source.json): each published component gets a suite under `testing/components/usa-<name>/` that renders USWDS's own Twig templates and compiled CSS and checks them in desktop and touch browsers, real browser zoom, VoiceOver, NVDA and Windows high contrast. The engine under `testing/support/` names no design system; USWDS is plugged in through [`testing/uswds/adapter.mjs`](testing/uswds/adapter.mjs). See [`testing/README.md`](testing/README.md) for an overview and [`docs/harness-conventions.md`](docs/harness-conventions.md) for the conventions.

## Run

Node 24 (`.nvmrc`).

```sh
npm ci
npx playwright install chromium firefox webkit
npm run setup:uswds        # check out and build the pinned USWDS into .uswds/
npm test                   # the harness's own unit and traceability checks
npm run test:accessibility -- --project "checkbox/*"   # one component
npm run report:accessibility -- test-results/all/evidence.json
```

macOS WebKit cannot Tab through links like Linux WebKit, so run WebKit with `npm run test:accessibility:linux -- --project "<component>/webkit"`. VoiceOver, NVDA and Windows contrast run only on disposable GitHub-hosted runners, never on a local desktop.

## Pins

- **USWDS**: `testing/uswds/source.json` names the repository and commit. `node testing/uswds/setup.mjs` checks it out into the ignored `.uswds/` and links `packages/` and `dist/` to it; `--build` also builds it. To test a newer USWDS, change the commit, run `npm run setup:uswds`, and update known issues for anything the new commit fixes or breaks.
- **Aloud**: the screen reader drivers, web checks and OpenACR engine come from [uswds/aloud](https://github.com/uswds/aloud) at the commit in `package.json`, `testing/support/native/driver.mjs` and `.github/workflows/accessibility.yml`. `docs/accessibility/SOURCES.md` records the review of that pin.

## CI

`.github/workflows/accessibility.yml` runs on each push to `main` that changes the harness or the USWDS pin, and when dispatched by hand. It never runs on a pull request, because the screen reader jobs take up to an hour on macOS and Windows runners. Each run joins every job's evidence into one requirements report and drafts an OpenACR per component; a draft is a starting point for a Section 508 office, not a conformance claim.

## Using it in another project

Another project tests its own components by pinning a harness release, `github:uswds/accessibility-harness#<release>`, and calling the same lanes, `.github/workflows/test.yml@<release>`, from its own CI on its own runners. See [`docs/adopting.md`](docs/adopting.md).

## License

See [LICENSE.md](LICENSE.md).
