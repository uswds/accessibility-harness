// Proves the upstream follower proposes a new pin only when the upstream
// branch moved, adds to an open proposal instead of rewriting it, and never
// resets a branch holding commits the base lacks.
import { describe, expect, test } from "vitest";
import { followUpstream, summary } from "./follow-upstream.mjs";

const pinPath = "testing/system/source.json";
const pinned = "a".repeat(40);
const head = "b".repeat(40);
const encode = (pin) =>
  Buffer.from(`${JSON.stringify(pin, null, 2)}\n`).toString("base64");

// A gh over a fake GitHub: the upstream branch head, the harness branches
// with the pin each holds, the open pull requests and how far the proposal
// branch is ahead of the base. Records every write.
function fakeGitHub({
  upstreamHead = head,
  branches = { main: pinned },
  pulls = [],
  ahead = 0,
  refusePulls = false,
}) {
  const writes = [];
  const gh = async (args) => {
    const route = args[1];
    const method = args[args.indexOf("-X") + 1];
    const writing = args.includes("-X");
    const field = (name) =>
      args.find((arg) => arg.startsWith(`${name}=`))?.slice(name.length + 1);
    if (route === "repos/upstream/system/commits/develop")
      return `${upstreamHead}\n`;
    if (route.startsWith("repos/org/harness/pulls?"))
      return JSON.stringify(pulls);
    const contents = route.match(/\/contents\/.+\?ref=(.+)$/);
    if (contents) {
      if (!(contents[1] in branches))
        throw new Error("gh: Not Found (HTTP 404)");
      return JSON.stringify({
        sha: `blob-${contents[1]}`,
        content: encode({
          repository: "upstream/system",
          commit: branches[contents[1]],
        }),
      });
    }
    if (route === "repos/org/harness/git/ref/heads/main") return "main-sha\n";
    if (route === "repos/org/harness/compare/main...proposal")
      return `${ahead}\n`;
    if (writing) {
      writes.push({
        method,
        route,
        ...Object.fromEntries(
          ["sha", "ref", "branch", "head", "content"]
            .filter((name) => field(name) !== undefined)
            .map((name) => [name, field(name)]),
        ),
      });
      if (route === "repos/org/harness/git/refs") branches.proposal = pinned;
      if (route.endsWith("/git/refs/heads/proposal"))
        branches.proposal = pinned;
      if (route === "repos/org/harness/pulls") {
        if (refusePulls)
          throw new Error(
            "GitHub Actions is not permitted to create or approve pull requests (HTTP 403)",
          );
        return JSON.stringify({ number: 7 });
      }
      return "{}";
    }
    throw new Error(`unexpected route ${route}`);
  };
  return { gh, writes };
}

const follow = (gh) =>
  followUpstream({
    gh,
    repository: "org/harness",
    pin: { repository: "upstream/system", commit: pinned },
    pinPath,
    upstreamBranch: "develop",
    proposal: "proposal",
  });

const pinIn = (write) =>
  JSON.parse(Buffer.from(write.content, "base64").toString("utf8")).commit;

describe("following the upstream branch", () => {
  test("does nothing while the pin is the upstream head", async () => {
    const { gh, writes } = fakeGitHub({ upstreamHead: pinned });
    expect((await follow(gh)).action).toBe("current");
    expect(writes).toEqual([]);
  });

  test("branches from the base, moves the pin, dispatches the run and opens a pull request", async () => {
    const { gh, writes } = fakeGitHub({});
    const outcome = await follow(gh);
    expect(outcome).toMatchObject({ action: "dispatched", pull: 7 });
    expect(writes.map(({ method, route }) => `${method} ${route}`)).toEqual([
      "POST repos/org/harness/git/refs",
      `PUT repos/org/harness/contents/${pinPath}`,
      "POST repos/org/harness/actions/workflows/accessibility.yml/dispatches",
      "POST repos/org/harness/pulls",
    ]);
    expect(writes[0]).toMatchObject({
      ref: "refs/heads/proposal",
      sha: "main-sha",
    });
    expect(writes[1]).toMatchObject({
      branch: "proposal",
      sha: "blob-proposal",
    });
    expect(pinIn(writes[1])).toBe(head);
    expect(writes[2]).toMatchObject({ ref: "proposal" });
  });

  test("adds a commit to an open proposal without moving its branch", async () => {
    const { gh, writes } = fakeGitHub({
      branches: { main: pinned, proposal: "c".repeat(40) },
      pulls: [{ number: 5 }],
      ahead: 3,
    });
    expect(await follow(gh)).toMatchObject({ action: "dispatched", pull: 5 });
    expect(writes.map(({ method, route }) => `${method} ${route}`)).toEqual([
      `PUT repos/org/harness/contents/${pinPath}`,
      "POST repos/org/harness/actions/workflows/accessibility.yml/dispatches",
    ]);
    expect(pinIn(writes[0])).toBe(head);
  });

  test("leaves an open proposal of the same head alone", async () => {
    const { gh, writes } = fakeGitHub({
      branches: { main: pinned, proposal: head },
      pulls: [{ number: 5 }],
    });
    expect(await follow(gh)).toMatchObject({ action: "proposed", pull: 5 });
    expect(writes).toEqual([]);
  });

  test("starts a merged proposal's branch again from the base", async () => {
    const { gh, writes } = fakeGitHub({
      branches: { main: pinned, proposal: "c".repeat(40) },
      ahead: 0,
    });
    expect((await follow(gh)).action).toBe("dispatched");
    expect(writes[0]).toMatchObject({
      method: "PATCH",
      route: "repos/org/harness/git/refs/heads/proposal",
      sha: "main-sha",
    });
  });

  test("never resets a branch with commits the base lacks and no open pull request", async () => {
    const { gh, writes } = fakeGitHub({
      branches: { main: pinned, proposal: "c".repeat(40) },
      ahead: 2,
    });
    const outcome = await follow(gh);
    expect(outcome.action).toBe("blocked");
    expect(outcome.reason).toContain("2 commits main lacks");
    expect(writes).toEqual([]);
  });

  test("still dispatches the run and links a new pull request when Actions may not open one", async () => {
    const { gh } = fakeGitHub({ refusePulls: true });
    const outcome = await follow(gh);
    expect(outcome).toMatchObject({ action: "dispatched", pull: null });
    expect(outcome.open).toBe(
      "https://github.com/org/harness/compare/main...proposal?expand=1",
    );
    expect(summary(outcome)).toContain("[Open the pull request]");
  });
});
