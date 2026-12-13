import { describe, expect, it } from "vitest";
import {
  checkBaselineGuard,
  isScreenshot,
  parseCommits,
  parseVisualChanges,
  screenshotName,
} from "../../../scripts/check-baseline-guard.mjs";

const SHOT = "example-app/tests/__screenshots__/home-desktop.png";
const SHOT2 = "example-app/tests/__screenshots__/login-mobile.png";

describe("check-baseline-guard", () => {
  it("AC-CI-3 allows a PR that changes no screenshots", () => {
    const commits = [{ subject: "FR-005: thing", files: ["src/a.ts", "docs/x.md"] }];
    expect(checkBaselineGuard({ commits, prBody: "" })).toEqual([]);
  });

  it("AC-CI-3 allows a chore(baselines) commit that touches only declared screenshots", () => {
    const commits = [{ subject: "chore(baselines): update home-desktop", files: [SHOT] }];
    expect(checkBaselineGuard({ commits, prBody: "Visual-Changes: home-desktop" })).toEqual([]);
  });

  it("AC-CI-3 rejects a screenshot change in a commit without the chore(baselines): subject", () => {
    const commits = [{ subject: "FR-009: new screen", files: [SHOT] }];
    expect(checkBaselineGuard({ commits, prBody: "Visual-Changes: home-desktop" })).toEqual([
      'commit "FR-009: new screen" changes screenshots but its subject does not start with "chore(baselines): "',
    ]);
  });

  it("AC-CI-3 rejects a chore(baselines) commit that also touches other files", () => {
    const commits = [{ subject: "chore(baselines): update home-desktop", files: [SHOT, "src/a.ts"] }];
    expect(checkBaselineGuard({ commits, prBody: "Visual-Changes: home-desktop" })).toEqual([
      'commit "chore(baselines): update home-desktop" touches screenshots and other files: src/a.ts',
    ]);
  });

  it("AC-CI-3 rejects a changed screenshot not named in Visual-Changes", () => {
    const commits = [{ subject: "chore(baselines): update home-desktop", files: [SHOT, SHOT2] }];
    expect(checkBaselineGuard({ commits, prBody: "Visual-Changes: home-desktop" })).toEqual([
      'screenshot "login-mobile" changed but not named in Visual-Changes',
    ]);
  });

  it("FR-002-3 parses Visual-Changes lines and screenshot names", () => {
    expect(parseVisualChanges("Summary\nVisual-Changes:  home-desktop , login-mobile \n")).toEqual([
      "home-desktop",
      "login-mobile",
    ]);
    expect(parseVisualChanges("Visual-Changes: none")).toEqual([]);
    expect(parseVisualChanges("no such line")).toEqual([]);
    expect(parseVisualChanges(undefined)).toEqual([]);
    expect(screenshotName(SHOT)).toBe("home-desktop");
    expect(isScreenshot(SHOT)).toBe(true);
    expect(isScreenshot("example-app/src/home.tsx")).toBe(false);
    expect(parseCommits("\x1eFR-001: a\n\nsrc/a.ts\n\x1echore(baselines): b\n\n" + SHOT + "\n")).toEqual([
      { subject: "FR-001: a", files: ["src/a.ts"] },
      { subject: "chore(baselines): b", files: [SHOT] },
    ]);
  });
});
