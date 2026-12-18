// Puts the pinned USWDS source where the suites read it. The suites render
// USWDS's own Twig templates and story data from `packages/` and load its
// build from `dist/`, both relative to the project root, so this checks the
// commit in testing/uswds/source.json out into .uswds/ and links `packages`
// and `dist` to it. With --build it also installs USWDS's dependencies and
// builds `dist/`. CI builds once and unpacks the build into `dist/` on every
// test machine; see .github/workflows/accessibility.yml. A repository that
// runs these suites against a USWDS of its own, through
// .github/workflows/test.yml, names that USWDS instead: its source with
// `packages/` and its build, which are linked as they are.
//
//   node testing/uswds/setup.mjs          check out and link
//   node testing/uswds/setup.mjs --build  check out, link and build
//   node testing/uswds/setup.mjs --packages <dir> --dist <dir>
//                                         link another USWDS
import { execFileSync } from "node:child_process";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
} from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { root } from "#support/harness-config.mjs";

export const source = JSON.parse(
  readFileSync(new URL("./source.json", import.meta.url), "utf8"),
);
export const SOURCE_DIRECTORY = ".uswds";
export const linkedDirectories = ["packages", "dist"];

const sourceDirectory = path.join(root, SOURCE_DIRECTORY);
const git = (...args) =>
  execFileSync("git", ["-C", sourceDirectory, ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
const run = (command, args) =>
  execFileSync(command, args, {
    cwd: sourceDirectory,
    stdio: "inherit",
    shell: process.platform === "win32",
  });

export function checkOut() {
  if (!existsSync(path.join(sourceDirectory, ".git"))) {
    mkdirSync(sourceDirectory, { recursive: true });
    git("init", "-q");
  }
  if (currentCommit() !== source.commit) {
    git(
      "fetch",
      "-q",
      "--depth",
      "1",
      `https://github.com/${source.repository}.git`,
      source.commit,
    );
    git("checkout", "-q", "--detach", "FETCH_HEAD");
  }
  if (
    git("rev-parse", "HEAD") !== source.commit ||
    git("status", "--porcelain", "--untracked-files=no") !== ""
  )
    throw new Error(
      `${SOURCE_DIRECTORY} must be a clean checkout of ${source.repository} at ${source.commit}`,
    );
}

// Links `packages` and `dist` under the project root to `targets`, by default
// the pinned checkout's.
export function link(
  targets = Object.fromEntries(
    linkedDirectories.map((name) => [name, path.join(sourceDirectory, name)]),
  ),
) {
  for (const name of linkedDirectories) {
    const target = path.resolve(targets[name]);
    const linkPath = path.join(root, name);
    mkdirSync(target, { recursive: true });
    if (existsSync(linkPath) || isLink(linkPath)) {
      if (!isLink(linkPath))
        throw new Error(
          `${name}/ is a directory, not a link to ${target}; move it away first`,
        );
      rmSync(linkPath);
    }
    symlinkSync(target, linkPath, "junction");
  }
}

function currentCommit() {
  try {
    return git("rev-parse", "-q", "--verify", "HEAD");
  } catch {
    return "";
  }
}

function isLink(file) {
  try {
    return lstatSync(file).isSymbolicLink();
  } catch {
    return false;
  }
}

export function build() {
  run("npm", ["ci", "--ignore-scripts", "--no-audit", "--no-fund"]);
  run("npm", ["run", "build"]);
}

if (
  process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url
) {
  const { values } = parseArgs({
    options: {
      build: { type: "boolean", default: false },
      packages: { type: "string" },
      dist: { type: "string" },
    },
  });
  if (values.packages || values.dist) {
    if (!values.packages || !values.dist || values.build)
      throw new Error(
        "--packages and --dist name another USWDS together, without --build",
      );
    if (!existsSync(path.join(values.packages, "uswds-core")))
      throw new Error(`${values.packages} must hold USWDS's packages`);
    link({ packages: values.packages, dist: values.dist });
    console.log(
      `USWDS from ${path.resolve(values.packages)} and its build in ${path.resolve(values.dist)} are linked`,
    );
  } else {
    checkOut();
    link();
    if (values.build) build();
    console.log(
      `USWDS ${source.commit} from ${source.repository} is in ${path.relative(root, sourceDirectory)}/`,
    );
  }
}
