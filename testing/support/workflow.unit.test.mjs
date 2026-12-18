// The lanes every project calls, .github/workflows/test.yml, and this
// repository's call of them, accessibility.yml, repeat a few settings the
// engine and the harness configuration hold, because a workflow cannot
// import them. These tests keep each copy in step, and the re-run workflow in
// step with the run it watches.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { adapter } from "./adapter.mjs";
import { config, root } from "./harness-config.mjs";
import {
  ALOUD_COMMIT,
  ALOUD_DIRECTORY,
  ALOUD_REPOSITORY,
} from "./native/driver.mjs";
import { contrastStateFile } from "./windows-contrast.mjs";

const workflows = path.join(root, ".github/workflows");
const workflow = await readFile(
  path.join(workflows, "accessibility.yml"),
  "utf8",
);
const lanes = await readFile(path.join(workflows, "test.yml"), "utf8");
const calledRerun = await readFile(path.join(workflows, "rerun.yml"), "utf8");
const rerunWorkflow = await readFile(
  path.join(workflows, "rerun-unavailable-readers.yml"),
  "utf8",
);
// This repository's own workflows, which may start hosted readers; test.yml
// runs only when one of them, or another project's workflow, calls it.
const harnessWorkflows = {
  "accessibility.yml": workflow,
  "rerun-unavailable-readers.yml": rerunWorkflow,
};
// A setting of the lanes, from their top-level env block.
const setting = (name) =>
  lanes.match(new RegExp(`^  ${name}: (.+)$`, "m"))?.[1];
// What accessibility.yml passes the lanes.
const called = (name) =>
  workflow.match(new RegExp(`^      ${name}: (.+)$`, "m"))?.[1];
// Each step's text, from its `name:` when it has one.
const steps = lanes.split(/^\s+- /m);
const stepName = (step) => step.match(/^name: (.+)\n/)?.[1];
// A step's `with:` inputs, among its other one-line settings.
const inputs = (step) =>
  Object.fromEntries(
    [...step.matchAll(/^\s+(\w[\w-]*): (.+)$/gm)].map(([, key, value]) => [
      key,
      value,
    ]),
  );

describe("hosted workflow", () => {
  test("runs only in a repository the harness configuration trusts", () => {
    expect(Object.keys(harnessWorkflows)).toContain("accessibility.yml");
    for (const [file, text] of Object.entries(harnessWorkflows)) {
      const named = [...text.matchAll(/github\.repository == '([^']*)'/g)].map(
        ([, repository]) => repository,
      );
      expect(named, file).not.toEqual([]);
      for (const repository of named)
        expect(config.trustedRepositories, file).toContain(repository);
    }
  });

  test("checks out the Aloud source the native driver loads", () => {
    expect(setting("ALOUD_REPOSITORY")).toBe(ALOUD_REPOSITORY);
    expect(setting("ALOUD_COMMIT")).toBe(ALOUD_COMMIT);
    // Every checkout of another repository is Aloud, the screen reader jobs'
    // driver and the report job's, which drafts the OpenACRs, or the suites a
    // caller names, which every job that runs them checks out at its pin.
    const others = steps.filter((step) => /^\s+repository: /m.test(step));
    const suites = others.filter(
      (step) => stepName(step) === "Check out the suites",
    );
    expect(suites).not.toEqual([]);
    for (const step of suites)
      expect(inputs(step)).toMatchObject({
        if: "inputs.suites_repository != ''",
        repository: "${{ inputs.suites_repository }}",
        ref: "${{ inputs.suites_ref }}",
        path: ".accessibility-suites",
      });
    const checkouts = others.filter((step) => !suites.includes(step));
    expect(checkouts.map(stepName)).toEqual([
      "Check out pinned Aloud driver",
      "Check out pinned Aloud",
    ]);
    for (const step of checkouts)
      expect(inputs(step)).toMatchObject({
        repository: "${{ env.ALOUD_REPOSITORY }}",
        ref: "${{ env.ALOUD_COMMIT }}",
        // Under the project's directory, where the driver loads it from.
        path: `\${{ env.PROJECT }}/${ALOUD_DIRECTORY}`,
      });
    // Aloud's VoiceOver driver has a guard of its own, which the screen
    // reader job opts into beside the harness's.
    expect(lanes).toContain('ALOUD_ALLOW_NATIVE_DESKTOP: "1"');
    expect(lanes).toContain(`node ${ALOUD_DIRECTORY}/bin/aloud.mjs acr `);
  });

  test("unpacks the build where the design-system adapter serves it from", () => {
    expect(setting("ASSETS_DIRECTORY")).toBe("${{ inputs.assets_directory }}");
    const unpacked = path.resolve(root, called("assets_directory"));
    for (const directory of Object.values(adapter.assets))
      expect(path.resolve(root, directory)).toBe(unpacked);
  });

  test("restores saved Windows contrast settings where the engine saves them", () => {
    expect(contrastStateFile("checkbox", "runner")).toBe(
      path.join("runner", "accessibility-checkbox-contrast-state.json"),
    );
    const restored = path.basename(contrastStateFile("$($env:COMPONENT)"));
    expect(lanes).toContain(`-StateFile "$env:RUNNER_TEMP\\${restored}"`);
  });

  test("runs the browser jobs in the image of the locked Playwright version", async () => {
    const lock = JSON.parse(
      await readFile(path.join(root, "package-lock.json"), "utf8"),
    );
    const images = [
      ...lanes.matchAll(/^\s+image: mcr\.microsoft\.com\/playwright:(.+)$/gm),
    ].map(([, tag]) => tag);
    // The tag names the locked version, and a digest pins the exact image.
    expect(
      images.map((image) => image.replace(/@sha256:[0-9a-f]{64}$/, "")),
    ).toEqual([`v${lock.packages["node_modules/playwright"].version}-noble`]);
    expect(images[0]).toMatch(/@sha256:[0-9a-f]{64}$/);
  });
});

describe("called lanes", () => {
  test("start only when a workflow calls them", () => {
    const on = lanes.match(/^on:\n((?: {2}.*\n)+)/m)?.[1] ?? "";
    expect(on.match(/^ {2}(\w+):/gm)).toEqual(["  workflow_call:"]);
  });

  test("are called by this repository with its own engine", () => {
    expect(workflow).toContain("uses: ./.github/workflows/test.yml\n");
    expect(called("engine")).toBe(".");
  });
});

describe("called re-run", () => {
  test("starts only when a workflow calls it", () => {
    const on = calledRerun.match(/^on:\n((?: {2}.*\n)+)/m)?.[1] ?? "";
    expect(on.match(/^ {2}(\w+):/gm)).toEqual(["  workflow_call:"]);
  });

  test("runs the decision script of the harness release the caller names", () => {
    expect(calledRerun).toContain("repository: uswds/accessibility-harness\n");
    expect(calledRerun).toContain("ref: ${{ inputs.harness_ref }}\n");
    expect(calledRerun).toContain(
      'node .accessibility-harness/testing/support/setup-unavailable-rerun.mjs "$RUN_ID" ',
    );
    expect(calledRerun).toContain('--workflow "$WORKFLOW"');
  });
});

describe("re-run workflow", () => {
  test("watches the hosted workflow by its name", () => {
    const name = workflow.match(/^name: (.+)$/m)[1];
    expect(rerunWorkflow).toContain(`\n    workflows: [${name}]\n`);
  });

  test("runs the engine's decision script with at least one re-run", async () => {
    const script = rerunWorkflow.match(
      /node (testing\/support\/setup-unavailable-rerun\.mjs) /,
    )?.[1];
    expect(script).toBeDefined();
    await expect(readFile(path.join(root, script), "utf8")).resolves.toContain(
      "rerun-failed-jobs",
    );
    expect(
      Number(rerunWorkflow.match(/^ {2}RERUN_ATTEMPTS: "(\d+)"$/m)?.[1]),
    ).toBeGreaterThanOrEqual(2);
  });
});
