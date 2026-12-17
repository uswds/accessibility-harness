#!/usr/bin/env node
// Proposes moving the pin of the system under test to the head of the
// upstream branch it follows, and starts a full run of the proposal. The pin
// is a JSON file naming `repository` and `commit`, such as
// testing/uswds/source.json.
//
//   node testing/support/follow-upstream.mjs --source <pin file>
//     --branch <upstream branch> --proposal <harness branch>
//     [--base main] [--workflow accessibility.yml]
//
// When the upstream branch has moved past the pin, the proposal branch gets a
// commit that sets the pin to the new head, an open pull request into the
// base shows it, and the workflow is dispatched on the proposal branch. While
// that pull request is open, each new upstream commit adds a commit to it, so
// nothing a person pushed there is lost. With no open pull request, a branch
// left over from a merged proposal starts again from the base; one with
// commits the base lacks is left for a person. Commits go through the
// contents API, so GitHub signs them. Reads and writes through the gh CLI
// with GH_TOKEN and GITHUB_REPOSITORY from the workflow, prints the outcome
// as JSON and appends it to the job summary. Uses only Node builtins and gh,
// so its job needs no npm install.
import { execFile } from "node:child_process";
import { readFile, appendFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parseArgs, promisify } from "node:util";
import { retrying } from "./setup-unavailable-rerun.mjs";

const short = (sha) => sha.slice(0, 7);

// Whether a failed gh call is GitHub saying the thing does not exist.
const notFound = (error) => /HTTP 404|Not Found/.test(error.message ?? "");

// What `gh` refuses when the repository does not let GitHub Actions open
// pull requests.
const pullRequestsRefused = (error) =>
  /not permitted to create or approve pull requests|HTTP 403/.test(
    error.message ?? "",
  );

// The outcome for one check of `upstreamBranch`, read and written through
// `gh`: `gh(args)` resolves to the stdout of `gh <args>`. `pin` is the pin
// file's parsed content and `pinPath` its path in `repository`.
export async function followUpstream({
  gh,
  repository,
  pin,
  pinPath,
  upstreamBranch,
  proposal,
  base = "main",
  workflow = "accessibility.yml",
}) {
  const api = (route, ...flags) => gh(["api", route, ...flags]);
  const json = async (route, ...flags) =>
    JSON.parse(await api(route, ...flags));
  const head = (
    await api(
      `repos/${pin.repository}/commits/${upstreamBranch}`,
      "--jq",
      ".sha",
    )
  ).trim();
  const outcome = {
    upstream: `${pin.repository}@${upstreamBranch}`,
    pinned: pin.commit,
    head,
  };
  if (head === pin.commit)
    return { ...outcome, action: "current", reason: "the pin is the head" };

  const [owner] = repository.split("/");
  const openPulls = await json(
    `repos/${repository}/pulls?head=${owner}:${proposal}&base=${base}&state=open`,
  );
  let pull = openPulls[0]?.number ?? null;
  const readPin = async (ref) => {
    try {
      const file = await json(
        `repos/${repository}/contents/${pinPath}?ref=${ref}`,
      );
      return {
        sha: file.sha,
        pin: JSON.parse(Buffer.from(file.content, "base64").toString("utf8")),
      };
    } catch (error) {
      if (notFound(error)) return null;
      throw error;
    }
  };
  let proposed = await readPin(proposal);
  if (pull && proposed?.pin.commit === head)
    return {
      ...outcome,
      action: "proposed",
      reason: `pull request #${pull} already proposes ${short(head)}`,
      pull,
    };

  if (!pull) {
    const baseSha = (
      await api(
        `repos/${repository}/git/ref/heads/${base}`,
        "--jq",
        ".object.sha",
      )
    ).trim();
    if (proposed) {
      const ahead = Number(
        (
          await api(
            `repos/${repository}/compare/${base}...${proposal}`,
            "--jq",
            ".ahead_by",
          )
        ).trim(),
      );
      if (ahead > 0)
        return {
          ...outcome,
          action: "blocked",
          reason: `${proposal} has ${ahead} commits ${base} lacks and no open pull request; a person must merge, close or delete it`,
        };
      await api(
        `repos/${repository}/git/refs/heads/${proposal}`,
        "-X",
        "PATCH",
        "-f",
        `sha=${baseSha}`,
        "-F",
        "force=true",
      );
    } else
      await api(
        `repos/${repository}/git/refs`,
        "-X",
        "POST",
        "-f",
        `ref=refs/heads/${proposal}`,
        "-f",
        `sha=${baseSha}`,
      );
    proposed = await readPin(proposal);
  }

  const next = `${JSON.stringify({ ...proposed.pin, commit: head }, null, 2)}\n`;
  await api(
    `repos/${repository}/contents/${pinPath}`,
    "-X",
    "PUT",
    "-f",
    `message=build(a11y): test ${pin.repository} ${upstreamBranch} at ${short(head)}`,
    "-f",
    `content=${Buffer.from(next).toString("base64")}`,
    "-f",
    `sha=${proposed.sha}`,
    "-f",
    `branch=${proposal}`,
  );
  await api(
    `repos/${repository}/actions/workflows/${workflow}/dispatches`,
    "-X",
    "POST",
    "-f",
    `ref=${proposal}`,
  );

  const compare = `https://github.com/${pin.repository}/compare/${pin.commit}...${head}`;
  let refused = false;
  if (!pull)
    try {
      pull = (
        await json(
          `repos/${repository}/pulls`,
          "-X",
          "POST",
          "-f",
          `title=build(a11y): test ${pin.repository} ${upstreamBranch} at ${short(head)}`,
          "-f",
          `head=${proposal}`,
          "-f",
          `base=${base}`,
          "-f",
          `body=Moves the pin in \`${pinPath}\` to the head of \`${upstreamBranch}\`: [upstream changes](${compare}). A full ${workflow} run of this branch was dispatched; merge when it passes, or register what it finds first.`,
        )
      ).number;
    } catch (error) {
      if (!pullRequestsRefused(error)) throw error;
      refused = true;
    }
  return {
    ...outcome,
    action: "dispatched",
    reason: refused
      ? `GitHub Actions may not open pull requests here; open one from ${proposal}`
      : `pull request #${pull} proposes ${short(head)}`,
    pull,
    compare,
    open: refused
      ? `https://github.com/${repository}/compare/${base}...${proposal}?expand=1`
      : null,
  };
}

export function summary(outcome) {
  const lines = [
    `### ${outcome.upstream}`,
    "",
    `- Pinned: \`${short(outcome.pinned)}\`, head: \`${short(outcome.head)}\``,
    `- ${outcome.action}: ${outcome.reason}`,
  ];
  if (outcome.compare) lines.push(`- [Upstream changes](${outcome.compare})`);
  if (outcome.open) lines.push(`- [Open the pull request](${outcome.open})`);
  return `${lines.join("\n")}\n`;
}

async function main(argv) {
  const { values } = parseArgs({
    args: argv,
    options: {
      source: { type: "string" },
      branch: { type: "string" },
      proposal: { type: "string" },
      base: { type: "string", default: "main" },
      workflow: { type: "string", default: "accessibility.yml" },
    },
  });
  for (const name of ["source", "branch", "proposal"])
    if (!values[name]) throw new Error(`--${name} is required`);
  const repository = process.env.GITHUB_REPOSITORY;
  if (!repository)
    throw new Error("GITHUB_REPOSITORY must name the repository");
  const gh = retrying(
    async (args) =>
      (await promisify(execFile)("gh", args, { encoding: "utf8" })).stdout,
  );
  const outcome = await followUpstream({
    gh,
    repository,
    pin: JSON.parse(await readFile(values.source, "utf8")),
    pinPath: values.source,
    upstreamBranch: values.branch,
    proposal: values.proposal,
    base: values.base,
    workflow: values.workflow,
  });
  process.stdout.write(`${JSON.stringify(outcome)}\n`);
  if (process.env.GITHUB_STEP_SUMMARY)
    await appendFile(process.env.GITHUB_STEP_SUMMARY, summary(outcome));
  if (outcome.action === "blocked") process.exitCode = 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url))
  await main(process.argv.slice(2));
