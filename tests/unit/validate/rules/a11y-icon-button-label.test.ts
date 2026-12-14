import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { loadData } from "../../../../src/data/load.js";
import { validate } from "../../../../src/validate/index.js";
import { a11yIconButtonLabel } from "../../../../src/validate/rules/a11y-icon-button-label.js";

const data = loadData(resolve("tests/fixtures/data"));
const run = (code: string) => validate(code, data, [a11yIconButtonLabel]).issues;

describe("a11y-icon-button-label", () => {
  it.each([
    ["icon child only", "<IconButton><DeleteIcon /></IconButton>"],
    ["Tooltip with empty title", '<Tooltip title=""><IconButton /></Tooltip>'],
    ["empty aria-label", '<IconButton aria-label="" />'],
    ["empty title", '<IconButton title="" />'],
    ["whitespace text child", "<IconButton>   </IconButton>"],
    ["empty string container child", "<IconButton>{''}</IconButton>"],
    ["Tooltip with two child elements", '<Tooltip title="Delete"><IconButton /><span /></Tooltip>'],
    ["Tooltip with non-whitespace text sibling", '<Tooltip title="Delete">x<IconButton /></Tooltip>'],
    ["Tooltip without title", "<Tooltip><IconButton /></Tooltip>"],
    ["Tooltip with empty string title", "<Tooltip title={''}><IconButton /></Tooltip>"],
    ["Tooltip not MUI", "<Foo title=\"Delete\"><IconButton /></Foo>"],
    ["IconButton inside a plain element", '<Tooltip title="Delete"><div><IconButton /></div></Tooltip>'],
    ["IconButton inside a non Tooltip MUI parent with title", '<Button title="Delete"><IconButton /></Button>'],
    ["IconButton with non-literal expression child", "<IconButton>{icon}</IconButton>"],
  ])("AC-VC-4 a11y-icon-button-label reported: %s", (_n, code) => {
    const issues = run(code);
    expect(issues).toHaveLength(1);
    expect(issues[0]?.rule).toBe("a11y-icon-button-label");
  });

  it.each([
    ["aria-label", '<IconButton aria-label="Delete" />'],
    ["title", '<IconButton title="Delete" />'],
    ["Tooltip with title", '<Tooltip title="Delete"><IconButton /></Tooltip>'],
    ["spread", "<IconButton {...p} />"],
    ["Tooltip with whitespace around the only child", '<Tooltip title="Delete">\n  <IconButton />\n</Tooltip>'],
    ["text child", "<IconButton>Delete</IconButton>"],
    ["string container child", "<IconButton>{'Delete'}</IconButton>"],
    ["aria-labelledby literal", '<IconButton aria-labelledby="x" />'],
    ["aria-label expression", "<IconButton aria-label={label} />"],
    ["aria-labelledby expression", "<IconButton aria-labelledby={id} />"],
    ["title expression", "<IconButton title={t} />"],
    ["Tooltip title expression", "<Tooltip title={t}><IconButton /></Tooltip>"],
    ["text child with whitespace around", "<IconButton>  Delete  </IconButton>"],
    ["not an IconButton", "<Button />"],
    ["unknown component", "<Foo />"],
    ["Tooltip with a spread before title", '<Tooltip {...p} title="Delete"><IconButton /></Tooltip>'],
  ])("AC-VC-4 a11y-icon-button-label not reported: %s", (_n, code) => {
    expect(run(code)).toEqual([]);
  });

  it("FR-045-2 name conditions, position, message and fix", () => {
    expect(run("<Box><IconButton><DeleteIcon /></IconButton></Box>")).toEqual([
      {
        rule: "a11y-icon-button-label",
        severity: "error",
        line: 1,
        column: 6,
        message: "IconButton has no accessible name.",
        fix: 'Add aria-label describing the action, for example aria-label="Delete transaction", or wrap it in a Tooltip with a title.',
      },
    ]);
    expect(run("<div>\n  <IconButton />\n</div>")[0]).toEqual({
      rule: "a11y-icon-button-label",
      severity: "error",
      line: 2,
      column: 3,
      message: "IconButton has no accessible name.",
      fix: 'Add aria-label describing the action, for example aria-label="Delete transaction", or wrap it in a Tooltip with a title.',
    });
  });
});
