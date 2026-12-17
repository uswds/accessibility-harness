// Proves each shared assertion helper once: it passes on a page that meets
// its check and fails on one that breaks it. The component suites rely on
// these helpers without repeating the proof.
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
} from "vitest";
import { chromium } from "playwright";
import {
  expectBorderContrast,
  expectFocusRingPainted,
  expectEachTextContrast,
  expectInputTextContrast,
  expectTextContrast,
} from "./color.mjs";
import {
  expectFocus,
  expectFocusMatches,
  expectFocusSequence,
} from "./focus.mjs";
import { expectForcedColorsApplied } from "./forced-colors.mjs";
import { expectInputPurpose } from "./forms.mjs";
import {
  expectFocusNotObscured,
  expectInViewAndUncovered,
  expectInsideViewport,
  expectTextUnclipped,
} from "./layout.mjs";
import { expectLabelsInNames } from "./pointer.mjs";
import { expectReadingOrder } from "./reading-order.mjs";
import { expectTouchReleaseDecides } from "./touch.mjs";

let browser;
let page;
beforeAll(async () => {
  browser = await chromium.launch();
});
afterAll(() => browser?.close());
beforeEach(async () => {
  page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  return () => page.close();
});
const show = (body, style = "") =>
  page.setContent(
    `<!doctype html><html lang="en"><head><style>body{margin:16px;font:16px/1.5 sans-serif}${style}</style></head><body>${body}</body></html>`,
  );

describe("text contrast", () => {
  test("Dark text on white passes the text contrast check", async () => {
    await show('<p id="t" style="color:#1b1b1b;background:#fff">Text</p>');
    await expectTextContrast(page.locator("#t"));
    await expectEachTextContrast(page.locator("p"));
  });

  test("Pale gray text on white fails the text contrast check", async () => {
    await show('<p id="t" style="color:#aaa;background:#fff">Text</p>');
    await expect(expectTextContrast(page.locator("#t"))).rejects.toThrow();
    await expect(expectEachTextContrast(page.locator("p"))).rejects.toThrow();
  });

  test("A field whose value is pale gray fails the input text contrast check", async () => {
    await show(
      '<input id="ok" value="Value" style="color:#1b1b1b;background:#fff"><input id="pale" value="Value" style="color:#bbb;background:#fff">',
    );
    await expectInputTextContrast(page.locator("#ok"));
    await expect(
      expectInputTextContrast(page.locator("#pale")),
    ).rejects.toThrow();
  });

  test("A pale border fails the border contrast check", async () => {
    await show(
      '<div id="ok" style="border:2px solid #565c65;background:#fff">Box</div><div id="pale" style="border:2px solid #ddd;background:#fff">Box</div>',
    );
    await expectBorderContrast(page.locator("#ok"));
    await expect(expectBorderContrast(page.locator("#pale"))).rejects.toThrow();
  });
});

describe("layout", () => {
  test("A box pushed past the right edge fails the inside viewport check", async () => {
    await show('<p class="t">Fits</p>');
    await expectInsideViewport(page, { selector: ".t", count: 1 });
    await show(
      '<p class="t" style="margin-left:1400px;white-space:nowrap">Past the edge</p>',
    );
    await expect(
      expectInsideViewport(page, { selector: ".t", count: 1 }),
    ).rejects.toThrow();
  });

  test("A box covered by another fails the in view and uncovered check", async () => {
    await show('<button id="b">Save</button>');
    await expectInViewAndUncovered(page.locator("#b"));
    await show(
      '<button id="b">Save</button><div style="position:fixed;inset:0;background:#fff"></div>',
    );
    await expect(
      expectInViewAndUncovered(page.locator("#b")),
    ).rejects.toThrow();
  });

  test("Text cut off by a hidden overflow fails the unclipped text check", async () => {
    await show('<p class="t">Readable text</p>');
    await expectTextUnclipped(page, ".t");
    await show(
      '<p class="t" style="width:30px;height:10px;overflow:hidden;white-space:nowrap">Readable text</p>',
    );
    await expect(expectTextUnclipped(page, ".t")).rejects.toThrow();
  });

  test("Boxes shown out of DOM order fail the reading order check", async () => {
    await show(
      '<div style="display:flex"><span class="r">One</span> <span class="r">Two</span></div>',
    );
    await expectReadingOrder(page.locator(".r"), { count: 2, lines: [2] });
    await show(
      '<div style="display:flex;flex-direction:row-reverse;justify-content:flex-end"><span class="r">One</span> <span class="r">Two</span></div>',
    );
    await expect(
      expectReadingOrder(page.locator(".r"), { count: 2, lines: [2] }),
    ).rejects.toThrow();
  });
});

describe("focus", () => {
  test("Focus on another element fails the focus checks", async () => {
    await show('<button id="a">A</button><button id="b">B</button>');
    await page.locator("#a").focus();
    await expectFocus(page, "a");
    await expectFocusMatches(page, "#a");
    await expect(expectFocus(page, "b")).rejects.toThrow();
    await expect(expectFocusMatches(page, "#b")).rejects.toThrow();
  });

  test("Tab order that skips an element fails the focus sequence check", async () => {
    await show(
      '<button id="a">A</button><button id="b">B</button><button id="c">C</button>',
    );
    await expectFocusSequence(page, "Tab", ["a", "b", "c"]);
    await show(
      '<button id="a">A</button><button id="b" tabindex="-1">B</button><button id="c">C</button>',
    );
    await expect(
      expectFocusSequence(page, "Tab", ["a", "b", "c"]),
    ).rejects.toThrow();
  });
});

describe("focus paint", () => {
  test("A focused control without an outline fails the focus ring check", async () => {
    await show(
      '<p><button id="ring">Ring</button></p><p><button id="none">None</button></p>',
      "#ring:focus{outline:3px solid #2491ff;outline-offset:2px}#none:focus{outline:none}",
    );
    await page.locator("#ring").focus();
    await expectFocusRingPainted(page, page.locator("#ring"));
    await page.locator("#none").focus();
    await expect(
      expectFocusRingPainted(page, page.locator("#none")),
    ).rejects.toThrow();
  });

  test("A focused control under a sticky header fails the focus not obscured check", async () => {
    await show(
      '<div style="height:1200px"></div><button id="b">Save</button><div style="height:1200px"></div>',
    );
    await page.locator("#b").focus();
    await expectFocusNotObscured(page, page.locator("#b"));
    await show(
      '<header style="position:fixed;inset:0 0 auto 0;height:800px;background:#fff">Header</header><button id="b">Save</button>',
    );
    await page.locator("#b").focus();
    await expect(
      expectFocusNotObscured(page, page.locator("#b")),
    ).rejects.toThrow();
  });
});

describe("names and purpose", () => {
  test("A field named without its visible label fails the label in name check", async () => {
    await show('<label for="f">Email</label><input id="f">');
    await expectLabelsInNames(page, {
      fields: ["Email"],
      buttons: page.getByRole("button"),
    });
    await show('<span>Email</span><input id="f" aria-label="Address">');
    await expect(
      expectLabelsInNames(page, {
        fields: ["Email"],
        buttons: page.getByRole("button"),
      }),
    ).rejects.toThrow();
  });

  test("A field without the expected autocomplete fails the input purpose check", async () => {
    await show('<input id="e" autocomplete="email"><input id="n">');
    await expectInputPurpose(page, { id: "e" }, ["email"]);
    await expect(
      expectInputPurpose(page, { id: "n" }, ["email"]),
    ).rejects.toThrow();
  });
});

describe("forced colors", () => {
  test("A page without emulated forced colors fails the forced colors prerequisite", async () => {
    await show('<p style="color:#005ea2;background:#fff">Text</p>');
    await expect(expectForcedColorsApplied(page)).rejects.toThrow();
    await page.emulateMedia({ forcedColors: "active" });
    await expectForcedColorsApplied(page);
  });
});

describe("touch release", () => {
  /** Shows a button that logs `event` into `window.log`, on a touch page. */
  async function touchButton(event) {
    const touchPage = await browser.newPage({
      hasTouch: true,
      viewport: { width: 412, height: 800 },
    });
    await touchPage.setContent(
      `<!doctype html><html lang="en"><body style="margin:16px"><button id="b" style="margin-left:100px;padding:16px">Save</button><script>window.log=[];document.querySelector("#b").addEventListener(${JSON.stringify(event)},()=>window.log.push("Save"))</script></body></html>`,
    );
    return touchPage;
  }
  const check = (touchPage, ending) =>
    expectTouchReleaseDecides(touchPage.locator("#b"), {
      ending,
      offTarget: "button",
      describe: "id",
      target: "b",
      state: (current) => current.evaluate(() => window.log),
      released: ["Save"],
    });

  test("A button that acts on release passes the touch release check", async () => {
    const touchPage = await touchButton("click");
    try {
      await check(touchPage, "release");
      await touchPage.evaluate(() => {
        window.log = [];
      });
      await check(touchPage, "away");
      await check(touchPage, "cancel");
    } finally {
      await touchPage.close();
    }
  });

  test("A button that acts on touch down fails the touch release check", async () => {
    const touchPage = await touchButton("touchstart");
    try {
      for (const ending of ["release", "away", "cancel"])
        await expect(check(touchPage, ending)).rejects.toThrow(
          "State while the finger is down",
        );
    } finally {
      await touchPage.close();
    }
  });

  test("A button that acts on any touch end fails the touch release check", async () => {
    const touchPage = await touchButton("touchend");
    try {
      await expect(check(touchPage, "away")).rejects.toThrow(
        "State after the away",
      );
    } finally {
      await touchPage.close();
    }
  });
});
