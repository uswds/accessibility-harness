// Proves the rerun decision for a run whose VoiceOver jobs were refused by
// their machines, and the reading of jobs and logs behind it.
import { describe, expect, test } from "vitest";
import { SETUP_UNAVAILABLE } from "./native/setup-attempts.mjs";
import {
  decide,
  rerunDecision,
  retrying,
  summary,
} from "./setup-unavailable-rerun.mjs";

const refusedLog = `Screen reader setup attempt failed {"attempt":1}\n${SETUP_UNAVAILABLE}: this machine refuses Apple events to System Events\n`;
const passed = (name) => ({ name, conclusion: "success" });
const refused = (name) => ({ name, conclusion: "failure", log: refusedLog });
const failed = (name, log = "AssertionError: expected 0 to be 1\n") => ({
  name,
  conclusion: "failure",
  log,
});
const gate = (conclusion) => ({ name: "accessibility-gate", conclusion });

// What GitHub reports for a run of this repository's own workflow.
const trustedRun = {
  path: ".github/workflows/accessibility.yml",
  head_repository: { full_name: "example/project" },
  event: "workflow_dispatch",
};

describe("rerun decision", () => {
  test("reruns when every failed job is a reader job that printed the marker", () => {
    expect(
      rerunDecision({
        attempt: 1,
        attempts: 3,
        jobs: [
          passed("browser (alert)"),
          refused("screen-reader (modal, macos-voiceover)"),
          refused("screen-reader (card, macos-voiceover)"),
          passed("report"),
          gate("failure"),
        ],
      }),
    ).toEqual({
      rerun: true,
      reason: `every failed job is a reader job the machine failed, and attempt 1 of 3 leaves room`,
      refused: [
        "screen-reader (modal, macos-voiceover)",
        "screen-reader (card, macos-voiceover)",
      ],
      other: [],
    });
  });

  test("leaves a run with any other failure alone", () => {
    const decision = rerunDecision({
      attempt: 1,
      attempts: 3,
      jobs: [
        refused("screen-reader (modal, macos-voiceover)"),
        failed("browser (alert)"),
        gate("failure"),
      ],
    });
    expect(decision.rerun).toBe(false);
    expect(decision.reason).toBe(
      `1 of 2 failed jobs were not reader jobs the machine failed`,
    );
    expect(decision.other).toEqual(["browser (alert)"]);
  });

  test("counts a reader job that failed without the marker as another failure", () => {
    const decision = rerunDecision({
      attempt: 1,
      attempts: 3,
      jobs: [failed("screen-reader (modal, macos-voiceover)")],
    });
    expect(decision.rerun).toBe(false);
    expect(decision.other).toEqual(["screen-reader (modal, macos-voiceover)"]);
  });

  test("counts a cancelled or timed out job as another failure, log or not", () => {
    for (const conclusion of ["cancelled", "timed_out"]) {
      const decision = rerunDecision({
        attempt: 1,
        attempts: 3,
        jobs: [
          refused("screen-reader (modal, macos-voiceover)"),
          { name: "browser (side-navigation)", conclusion },
          {
            name: "screen-reader (card, macos-voiceover)",
            conclusion,
            log: refusedLog,
          },
        ],
      });
      expect(decision.rerun, conclusion).toBe(false);
      expect(decision.other, conclusion).toEqual([
        "browser (side-navigation)",
        "screen-reader (card, macos-voiceover)",
      ]);
    }
  });

  test("ignores the marker in a job that is not a reader job", () => {
    const decision = rerunDecision({
      attempt: 1,
      attempts: 3,
      jobs: [failed("browser (alert)", refusedLog)],
    });
    expect(decision.rerun).toBe(false);
    expect(decision.other).toEqual(["browser (alert)"]);
  });

  // From real runs: Guidepup could not start VoiceOver for one test, and a
  // key press hung, after which every later test refused to start a reader.
  test("reruns a reader job whose reader would not start or hung, with no failed assertion", () => {
    const wouldNotStart =
      " ×  [CB-N10] Returning to an invalid checkbox announces the error\n   → VoiceOver cannot be started\n Tests  1 failed | 18 passed\n";
    const hung =
      " ×  [CX-N03] ArrowDown announces the option\n   → Test timed out in 180000ms.\n ×  [CX-N04] Enter announces the value\n   → VoiceOver press timed out; capture is incomplete\n   → VoiceOver cleanup failed; disposable desktop needs recovery\n ×  [CX-N02] Tab announces the value\n   → a native operation timed out; refusing to start another reader in this process\n";
    const decision = rerunDecision({
      attempt: 1,
      attempts: 3,
      jobs: [
        failed("screen-reader (checkbox, macos-voiceover)", wouldNotStart),
        failed("screen-reader (combo-box, macos-voiceover)", hung),
      ],
    });
    expect(decision.rerun).toBe(true);
    expect(decision.refused).toEqual([
      "screen-reader (checkbox, macos-voiceover)",
      "screen-reader (combo-box, macos-voiceover)",
    ]);
  });

  // From real runs: the prerequisite of summary-box and of link failed when
  // the machine stalled during Aloud's search for the VoiceOver process.
  test("reruns a reader job whose machine stalled while looking for VoiceOver", () => {
    const stalled =
      " ×  [LK-N00] A plain link announces its name and link role\n   → Command failed: /bin/ps -axo pid=,lstart=,comm=\nSerialized Error: { code: null, killed: true, signal: 'SIGTERM' }\n";
    const decision = rerunDecision({
      attempt: 1,
      attempts: 3,
      jobs: [failed("screen-reader (link, macos-voiceover)", stalled)],
    });
    expect(decision.rerun).toBe(true);
  });

  test("leaves a reader job alone when an assertion failed beside the machine failure", () => {
    const mixed =
      " ×  [CX-N03] ArrowDown announces the option\n   → AssertionError: After ArrowDown, expected Apple to be spoken\n ×  [CX-N04] Enter announces the value\n   → VoiceOver cannot be started\n";
    const decision = rerunDecision({
      attempt: 1,
      attempts: 3,
      jobs: [failed("screen-reader (combo-box, macos-voiceover)", mixed)],
    });
    expect(decision.rerun).toBe(false);
    expect(decision.other).toEqual([
      "screen-reader (combo-box, macos-voiceover)",
    ]);
  });

  test("stops at the last allowed attempt", () => {
    const jobs = [refused("screen-reader (modal, macos-voiceover)")];
    expect(rerunDecision({ attempt: 2, attempts: 3, jobs }).rerun).toBe(true);
    const last = rerunDecision({ attempt: 3, attempts: 3, jobs });
    expect(last.rerun).toBe(false);
    expect(last.reason).toBe("attempt 3 is the last of 3");
  });

  test("does nothing for a run where no job failed, gate included", () => {
    const decision = rerunDecision({
      attempt: 1,
      attempts: 3,
      jobs: [passed("browser (alert)"), gate("success")],
    });
    expect(decision).toEqual({
      rerun: false,
      reason: "no job failed",
      refused: [],
      other: [],
    });
  });

  test("reads the job names of lanes a workflow calls", () => {
    const decision = rerunDecision({
      attempt: 1,
      attempts: 3,
      jobs: [
        refused("test / screen-reader (modal, macos-voiceover)"),
        { ...gate("failure"), name: "test / accessibility-gate" },
        gate("failure"),
      ],
    });
    expect(decision).toMatchObject({
      rerun: true,
      refused: ["test / screen-reader (modal, macos-voiceover)"],
      other: [],
    });
  });

  test("never counts the gate as a failure of its own", () => {
    const decision = rerunDecision({
      attempt: 1,
      attempts: 3,
      jobs: [gate("failure")],
    });
    expect(decision.rerun).toBe(false);
    expect(decision.reason).toBe("no job failed");
  });
});

describe("reading a run", () => {
  // A gh that answers the three routes the decision reads, recording calls.
  // `escapeFlag` is whether this gh knows --allow-escape-sequences.
  function fakeGh({ latest = 1, jobs, logs = {}, escapeFlag = true }) {
    const calls = [];
    const gh = async (args) => {
      calls.push(args);
      const route = args[1];
      if (!escapeFlag && args.includes("--allow-escape-sequences"))
        throw new Error(
          "Command failed: gh api\nunknown flag: --allow-escape-sequences",
        );
      if (/^repos\/[^/]+\/[^/]+\/actions\/runs\/\d+$/.test(route))
        return JSON.stringify({ run_attempt: latest, ...trustedRun });
      const listed = route.match(/\/attempts\/(\d+)\/jobs\?per_page=\d+$/);
      if (listed)
        return jobs[Number(listed[1])]
          .map((job) => JSON.stringify(job))
          .join("\n");
      const log = route.match(/\/actions\/jobs\/(\d+)\/logs$/);
      if (log) return logs[Number(log[1])] ?? "";
      throw new Error(`unexpected route ${route}`);
    };
    return { gh, calls };
  }

  test("reads the latest attempt's jobs and only the failed reader jobs' logs", async () => {
    const { gh, calls } = fakeGh({
      latest: 2,
      jobs: {
        2: [
          { id: 1, name: "browser (alert)", conclusion: "success" },
          {
            id: 2,
            name: "screen-reader (modal, macos-voiceover)",
            conclusion: "failure",
          },
          {
            id: 3,
            name: "screen-reader (card, windows-nvda)",
            conclusion: "success",
          },
          { id: 4, name: "accessibility-gate", conclusion: "failure" },
        ],
      },
      logs: { 2: refusedLog },
    });
    const decision = await decide({
      gh,
      repository: "example/project",
      run: "42",
      attempts: 3,
    });
    expect(decision).toEqual({
      run: 42,
      attempt: 2,
      latest: 2,
      rerun: true,
      reason: `every failed job is a reader job the machine failed, and attempt 2 of 3 leaves room`,
      refused: ["screen-reader (modal, macos-voiceover)"],
      other: [],
    });
    expect(calls.map((args) => args[1])).toEqual([
      "repos/example/project/actions/runs/42",
      "repos/example/project/actions/runs/42/attempts/2/jobs?per_page=100",
      "repos/example/project/actions/jobs/2/logs",
    ]);
    expect(calls[1]).toContain("--paginate");
    // The log keeps the test runner's colors, which gh prints only when asked.
    expect(calls[2]).toContain("--allow-escape-sequences");
  });

  test("reads a log through a gh that does not know the escape sequence flag", async () => {
    const { gh, calls } = fakeGh({
      jobs: {
        1: [
          {
            id: 2,
            name: "screen-reader (modal, macos-voiceover)",
            conclusion: "failure",
          },
        ],
      },
      logs: { 2: refusedLog },
      escapeFlag: false,
    });
    const decision = await decide({
      gh,
      repository: "example/project",
      run: "42",
      attempts: 3,
    });
    expect(decision.rerun).toBe(true);
    expect(calls.slice(2)).toEqual([
      [
        "api",
        "repos/example/project/actions/jobs/2/logs",
        "--allow-escape-sequences",
      ],
      ["api", "repos/example/project/actions/jobs/2/logs"],
    ]);
  });

  test("inspects an earlier attempt without rerunning it", async () => {
    const { gh } = fakeGh({
      latest: 3,
      jobs: {
        1: [
          {
            id: 2,
            name: "screen-reader (modal, macos-voiceover)",
            conclusion: "failure",
          },
        ],
      },
      logs: { 2: refusedLog },
    });
    const decision = await decide({
      gh,
      repository: "example/project",
      run: "42",
      attempt: 1,
      attempts: 3,
    });
    expect(decision.rerun).toBe(false);
    expect(decision.reason).toBe("attempt 1 is not the latest, 3");
    expect(decision.refused).toEqual([
      "screen-reader (modal, macos-voiceover)",
    ]);
  });

  test("summarizes the decision for the job summary", () => {
    expect(
      summary({
        run: 42,
        attempt: 1,
        rerun: false,
        reason: `1 of 2 failed jobs were not reader jobs the machine failed`,
        refused: ["screen-reader (modal, macos-voiceover)"],
        other: ["browser (alert)"],
      }),
    ).toBe(
      [
        "## Rerun decision for run 42, attempt 1",
        "",
        `Not rerunning: 1 of 2 failed jobs were not reader jobs the machine failed.`,
        "",
        `- Reader jobs the machine failed (${SETUP_UNAVAILABLE}, or a reader that would not start or hung): \`screen-reader (modal, macos-voiceover)\``,
        "- Other failed jobs: `browser (alert)`",
        "",
      ].join("\n"),
    );
  });
});

describe("transient GitHub errors", () => {
  const serverError = (code) =>
    new Error(
      `Command failed: gh api repos/x/y/actions/runs/1\ngh: Server Error (HTTP ${code})`,
    );

  test("tries a 5xx answer again and then reads the run", async () => {
    const jobs = {
      1: [
        {
          id: 2,
          name: "screen-reader (modal, macos-voiceover)",
          conclusion: "failure",
        },
      ],
    };
    let answered = 0;
    const slept = [];
    const gh = retrying(
      async (args) => {
        answered += 1;
        if (answered <= 2) throw serverError(502);
        const route = args[1];
        if (/\/actions\/runs\/\d+$/.test(route))
          return JSON.stringify({ run_attempt: 1, ...trustedRun });
        if (/\/attempts\/1\/jobs/.test(route))
          return jobs[1].map((job) => JSON.stringify(job)).join("\n");
        return refusedLog;
      },
      { sleep: async (ms) => slept.push(ms) },
    );
    const decision = await decide({
      gh,
      repository: "example/project",
      run: "42",
      attempts: 3,
    });
    expect(decision.rerun).toBe(true);
    expect(slept).toEqual([5000, 10000]);
  });

  test("doubles the pause between tries up to its limit", async () => {
    const slept = [];
    const always = retrying(
      async () => {
        throw serverError(502);
      },
      { sleep: async (ms) => slept.push(ms) },
    );
    await expect(always(["api", "x"])).rejects.toThrow("HTTP 502");
    expect(slept).toEqual([5000, 10000, 20000, 40000, 60000]);
  });

  test("lists the jobs in smaller pages when the 100 job pages keep failing", async () => {
    const routes = [];
    const gh = async (args) => {
      const route = args[1];
      routes.push(route);
      if (/\/actions\/runs\/\d+$/.test(route))
        return JSON.stringify({ run_attempt: 1, ...trustedRun });
      if (route.endsWith("per_page=100")) throw serverError(502);
      if (route.endsWith("per_page=30"))
        return JSON.stringify({
          id: 2,
          name: "screen-reader (modal, macos-voiceover)",
          conclusion: "failure",
        });
      return refusedLog;
    };
    const decision = await decide({
      gh,
      repository: "example/project",
      run: "42",
      attempts: 3,
    });
    expect(decision.rerun).toBe(true);
    expect(routes).toContain(
      "repos/example/project/actions/runs/42/attempts/1/jobs?per_page=30",
    );
  });

  test("gives up after the last attempt and throws any other error at once", async () => {
    let tries = 0;
    const always = retrying(
      async () => {
        tries += 1;
        throw serverError(504);
      },
      { attempts: 3, sleep: async () => {} },
    );
    await expect(always(["api", "x"])).rejects.toThrow("HTTP 504");
    expect(tries).toBe(3);
    let calls = 0;
    const other = retrying(
      async () => {
        calls += 1;
        throw new Error("gh: Not Found (HTTP 404)");
      },
      { sleep: async () => {} },
    );
    await expect(other(["api", "x"])).rejects.toThrow("HTTP 404");
    expect(calls).toBe(1);
  });
});

describe("untrusted runs", () => {
  // A run that another workflow, repository or event started is never rerun,
  // even when its jobs would qualify; its jobs are not read.
  const decideFor = (details) =>
    decide({
      gh: async (args) => {
        if (args[1].endsWith("/actions/runs/7"))
          return JSON.stringify({ run_attempt: 1, ...trustedRun, ...details });
        throw new Error(`unexpected request ${args[1]}`);
      },
      repository: "example/project",
      run: "7",
      attempt: 0,
      attempts: 5,
    });

  test("refuses a run from a fork, another workflow or another event", async () => {
    const reason =
      "run 7 is not .github/workflows/accessibility.yml from example/project on push or workflow_dispatch or pull_request";
    for (const details of [
      { head_repository: { full_name: "fork/project" } },
      { event: "pull_request", head_repository: { full_name: "fork/project" } },
      { path: ".github/workflows/copy.yml" },
      { event: "pull_request_target" },
      { event: "schedule" },
    ])
      expect(await decideFor(details)).toMatchObject({
        rerun: false,
        reason,
      });
  });

  test("accepts a push run of the watched workflow", async () => {
    await expect(decideFor({ event: "push" })).rejects.toThrow(
      "unexpected request",
    );
  });

  test("accepts a pull request run from a branch of the repository", async () => {
    await expect(decideFor({ event: "pull_request" })).rejects.toThrow(
      "unexpected request",
    );
  });

  test("watches the workflow a calling repository names", async () => {
    const named = (details) =>
      decide({
        gh: async (args) => {
          if (args[1].endsWith("/actions/runs/7"))
            return JSON.stringify({
              run_attempt: 1,
              ...trustedRun,
              ...details,
            });
          throw new Error(`unexpected request ${args[1]}`);
        },
        repository: "example/project",
        run: "7",
        attempt: 0,
        attempts: 5,
        workflow: ".github/workflows/a11y.yml",
      });
    await expect(named({ path: ".github/workflows/a11y.yml" })).rejects.toThrow(
      "unexpected request",
    );
    expect(await named({})).toMatchObject({ rerun: false });
  });
});
