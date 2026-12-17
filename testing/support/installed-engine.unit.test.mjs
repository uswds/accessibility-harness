// Proves the engine works installed in another project, as a project that
// pins a harness release gets it: the packed files only, in node_modules. The
// project's own configuration, suites and `#support/*` alias must be the
// ones the engine uses, and a suite must run and leave evidence of the
// project's commit.
import { execFile } from "node:child_process";
import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  realpath,
  rm,
  symlink,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { root } from "./harness-config.mjs";
import { childEnvironment } from "./scratch-project.mjs";

const run = promisify(execFile);
const packageName = "@uswds/accessibility-harness";
// Packing and a child Vitest run take a few seconds each.
const installTimeout = 60000;

let project;
const inProject = (command, args) =>
  run(command, args, {
    cwd: project,
    encoding: "utf8",
    env: childEnvironment({}),
  });

const files = {
  "package.json": JSON.stringify(
    {
      name: "example-project",
      private: true,
      type: "module",
      imports: { "#support/*": `${packageName}/testing/support/*` },
      accessibilityHarness: {
        project: "Example",
        components: { root: "suites", prefix: "x-" },
        catalog: "catalog",
        adapter: "adapter.mjs",
        checkIdPrefixes: "prefixes.json",
        trustedRepositories: ["example/project"],
      },
    },
    null,
    2,
  ),
  "prefixes.json": JSON.stringify({ widget: "XW" }),
  "adapter.mjs": [
    "export const assets = {};",
    "export const stylesheets = [];",
    "export const scripts = [];",
    "export const sassLoadPaths = [];",
    "export const componentSelector = (name) => `.x-${name}`;",
    'export const card = { container: "x-card", body: "x-card__body" };',
  ].join("\n"),
  "vitest.config.mjs": [
    'import { defineConfig } from "vitest/config";',
    `import { browserConfig } from "${packageName}/testing/support/vitest-config.mjs";`,
    "export default defineConfig(browserConfig());",
  ].join("\n"),
  "suites/x-widget/text.unit.test.mjs": [
    'import { expect, test } from "vitest";',
    'import { normalizeSpace } from "#support/text.mjs";',
    'test("[XW-S01] Spaces collapse", () => {',
    '  expect(normalizeSpace(" a  b ")).toBe("a b");',
    "});",
  ].join("\n"),
  ".gitignore": "node_modules/\ntest-results/\n",
};

beforeAll(async () => {
  project = await realpath(
    await mkdtemp(path.join(tmpdir(), "harness-installed-")),
  );
  const packed = await mkdtemp(path.join(tmpdir(), "harness-pack-"));
  const { stdout } = await run(
    "npm",
    ["pack", "--json", "--pack-destination", packed],
    { cwd: root, encoding: "utf8" },
  );
  const [{ filename }] = JSON.parse(stdout);
  const installed = path.join(project, "node_modules", packageName);
  await mkdir(installed, { recursive: true });
  await run("tar", [
    "-xzf",
    path.join(packed, filename),
    "-C",
    installed,
    "--strip-components=1",
  ]);
  await rm(packed, { recursive: true, force: true });
  // The engine's dependencies, as an install would place them beside it.
  for (const entry of await readdir(path.join(root, "node_modules")))
    if (entry !== "@uswds")
      await symlink(
        path.join(root, "node_modules", entry),
        path.join(project, "node_modules", entry),
        "junction",
      );
  await symlink(
    path.join(root, "node_modules/@uswds/aloud"),
    path.join(project, "node_modules/@uswds/aloud"),
    "junction",
  );
  for (const [name, content] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(project, name)), { recursive: true });
    await writeFile(path.join(project, name), `${content}\n`);
  }
  const git = ["-c", "user.name=Test", "-c", "user.email=test@example.com"];
  await inProject("git", ["init", "-q"]);
  await inProject("git", [...git, "add", "-A"]);
  await inProject("git", [
    ...git,
    "-c",
    "commit.gpgsign=false",
    "commit",
    "-qm",
    "Example project",
  ]);
}, installTimeout);
afterAll(() => project && rm(project, { recursive: true, force: true }));

describe("installed engine", () => {
  test("ships the engine and its documentation, without the suites", async () => {
    const shipped = await readdir(
      path.join(project, "node_modules", packageName),
      {
        recursive: true,
      },
    );
    const top = new Set(shipped.map((file) => file.split(path.sep)[0]));
    expect([...top].sort()).toEqual([
      "LICENSE.md",
      "README.md",
      "docs",
      "package.json",
      "testing",
    ]);
    expect(
      shipped.filter((file) =>
        /^testing[\\/](components|uswds)([\\/]|$)/.test(file),
      ),
    ).toEqual([]);
  });

  test("reads the project's configuration, not its own package's", async () => {
    const { stdout } = await inProject("node", [
      "--input-type=module",
      "-e",
      `const { root, config } = await import("${packageName}/testing/support/harness-config.mjs");
       console.log(JSON.stringify({ root, project: config.project, trusted: config.trustedRepositories }));`,
    ]);
    expect(JSON.parse(stdout)).toEqual({
      root: project,
      project: "Example",
      trusted: ["example/project"],
    });
  });

  test(
    "offers the project the conventions check from inside node_modules",
    async () => {
      const { stdout } = await inProject("node", [
        path.join("node_modules", "vitest", "vitest.mjs"),
        "list",
        "--config",
        "vitest.config.mjs",
        "--project",
        "harness/conventions",
        "--filesOnly",
      ]);
      expect(stdout).toContain(
        path.join(
          "node_modules",
          packageName,
          "testing/support/traceability.unit.test.mjs",
        ),
      );
    },
    installTimeout,
  );

  test(
    "runs the project's suite through its #support alias and records the project's commit",
    async () => {
      await inProject("node", [
        path.join("node_modules", "vitest", "vitest.mjs"),
        "run",
        "--config",
        "vitest.config.mjs",
        "--project",
        "widget/unit",
      ]);
      const evidence = JSON.parse(
        await readFile(
          path.join(project, "test-results/all/evidence.json"),
          "utf8",
        ),
      );
      const { stdout: commit } = await inProject("git", ["rev-parse", "HEAD"]);
      expect(evidence.provenance.commit).toBe(commit.trim());
      expect(
        evidence.tests.map(({ project: name, file, ids, state }) => ({
          name,
          file,
          ids,
          state,
        })),
      ).toEqual([
        {
          name: "widget/unit",
          file: "suites/x-widget/text.unit.test.mjs",
          ids: ["XW-S01"],
          state: "passed",
        },
      ]);
    },
    installTimeout,
  );
});
