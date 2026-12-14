import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { loadData } from "../../../../src/data/load.js";
import { validate } from "../../../../src/validate/index.js";
import { a11yMissingLabel } from "../../../../src/validate/rules/a11y-missing-label.js";

const data = loadData(resolve("tests/fixtures/data"));
const run = (code: string) => validate(code, data, [a11yMissingLabel]).issues;

const IMPORTS = "import { Radio, Switch, FormLabel } from '@mui/material';\n";
const INPUTS = "import { Input, OutlinedInput, FilledInput, InputBase } from '@mui/material';\n";

describe("a11y-missing-label", () => {
  it.each([
    ["TextField without label", "<TextField />"],
    ["TextField with empty label", '<TextField label="" />'],
    ["Select without labelId", "<Select value={v} />"],
    ["Checkbox alone", "<Checkbox />"],
    ["intrinsic input of type text", '<input type="text" />'],
    ["NativeSelect alone", "import { NativeSelect } from '@mui/material';\n<NativeSelect />"],
    ["Radio alone", `${IMPORTS}<Radio />`],
    ["Switch alone", `${IMPORTS}<Switch />`],
    ["intrinsic select", "<select />"],
    ["intrinsic textarea", "<textarea />"],
    ["intrinsic input without type", "<input />"],
    ["TextField with empty aria-label", '<TextField aria-label="" />'],
    ["TextField with aria-labelledby empty", '<TextField aria-labelledby="" />'],
    ["TextField labelId is not a label", '<TextField labelId="x" />'],
    ["Select with label prop only", '<Select label="x" />'],
    ["Checkbox wrapped in FormControlLabel with empty label", '<FormControlLabel control={<Checkbox />} label="" />'],
    ["Checkbox inside FormControlLabel without label", "<FormControlLabel control={<Checkbox />} />"],
    ["Checkbox as a child not control", '<FormControlLabel label="x"><Checkbox /></FormControlLabel>'],
    ["Checkbox in control of non FormControlLabel", '<Foo control={<Checkbox />} label="x" />'],
    ["input with id matching no label", '<div><label htmlFor="z">Name</label><input id="q" /></div>'],
    ["input id non literal", '<div><label htmlFor="q">Name</label><input id={q} /></div>'],
    ["input with label as sibling of other element", '<div><label>Name</label><input id="q" /></div>'],
    ["TextField inside a label", "<label>Name <TextField /></label>"],
    ["input with empty htmlFor label match", '<div><label htmlFor="">Name</label><input id="q" /></div>'],
    ["props object with too deep aria-label", "<TextField inputProps={{ a: { b: { c: { 'aria-label': 'x' } } } }} />"],
    ["props attribute not object", "<TextField inputProps={props} />"],
    ["props string attribute", "<TextField InputProps=\"x\" />"],
    ["props object with non aria key", "<TextField slotProps={{ htmlInput: { id: 'x' } }} />"],
    ["Checkbox in icon attribute of labeled FormControlLabel", '<FormControlLabel label="x" icon={<Checkbox />} />'],
    ["Checkbox in control of non FormControlLabel MUI parent", '<Button control={<Checkbox />} label="x" />'],
    ["Slider in control of labeled FormControlLabel", "import { Slider } from '@mui/material';\n<FormControlLabel control={<Slider />} label=\"x\" />"],
    ["label-like span with htmlFor is not a label", '<div><span htmlFor="q">Name</span><input id="q" /></div>'],
    ["TextField with type hidden is not exempt", '<TextField type="hidden" />'],
    ["select with type hidden is not exempt", '<select type="hidden" />'],
    ["Input alone", `${INPUTS}<Input />`],
    ["OutlinedInput alone", `${INPUTS}<OutlinedInput />`],
    ["FilledInput alone", `${INPUTS}<FilledInput />`],
    ["InputBase alone", `${INPUTS}<InputBase />`],
    ["htmlFor on a MUI component that is not a label", '<div><Typography htmlFor="q">Name</Typography><input id="q" /></div>'],
    ["htmlFor on an element that does not resolve", '<div><Foo htmlFor="q">Name</Foo><input id="q" /></div>'],
    ["spread inside a props object", "<TextField inputProps={{ ...rest }} />"],
    ["props attribute without a value", "<TextField inputProps />"],
    ["aria key in an attribute that is not a props attribute", "<TextField InputLabelProps={{ 'aria-label': 'Email' }} />"],
    ["Checkbox in an expression child of a labeled FormControlLabel", '<FormControlLabel label="x">{<Checkbox />}</FormControlLabel>'],
  ])("AC-VC-4 a11y-missing-label reported: %s", (_n, code) => {
    const issues = run(code);
    expect(issues).toHaveLength(1);
    expect(issues[0]?.rule).toBe("a11y-missing-label");
  });

  it.each([
    ["TextField with label", '<TextField label="Email" />'],
    ["TextField with label expression", "<TextField label={t('email')} />"],
    ["TextField slotProps htmlInput aria-label", "<TextField slotProps={{ htmlInput: { 'aria-label': 'Email' } }} />"],
    ["FormControlLabel wrapping Checkbox", '<FormControlLabel control={<Checkbox />} label="Agree" />'],
    ["input with matching label htmlFor", '<div><label htmlFor="q">Name</label><input id="q" /></div>'],
    ["label wrapping input", "<label>Name <input /></label>"],
    ["hidden input", '<input type="hidden" />'],
    ["submit input", '<input type="submit" />'],
    ["button input", '<input type="button" />'],
    ["reset input", '<input type="reset" />'],
    ["image input", '<input type="image" />'],
    ["spread attributes", "<TextField {...props} />"],
    ["aria-label expression", "<TextField aria-label={name} />"],
    ["aria-labelledby literal", '<TextField aria-labelledby="x" />'],
    ["labelId on Select", '<Select labelId="x" />'],
    ["unrelated Button is not checked", "<Button />"],
    ["unknown component is not checked", "<Foo />"],
    ["props object with aria key at depth three", "<TextField inputProps={{ a: { b: { 'aria-label': 'x' } } }} />"],
    ["InputProps with aria-labelledby", "<TextField InputProps={{ 'aria-labelledby': id }} />"],
    ["Select with aria-label", '<Select aria-label="x" />'],
    ["Checkbox aria-label", '<Checkbox aria-label="Agree" />'],
    ["FormControlLabel label expression", "<FormControlLabel control={<Checkbox />} label={x} />"],
    ["Switch wrapped in FormControlLabel", `${IMPORTS}<FormControlLabel control={<Switch />} label="On" />`],
    ["Radio wrapped in FormControlLabel", `${IMPORTS}<FormControlLabel control={<Radio />} label="A" />`],
    ["input with id matching InputLabel htmlFor", '<div><InputLabel htmlFor="q">Name</InputLabel><input id="q" /></div>'],
    ["input with id matching FormLabel htmlFor", `${IMPORTS}<div><FormLabel htmlFor="q">Name</FormLabel><input id="q" /></div>`],
    ["select inside a label", "<label>Name <select /></label>"],
    ["textarea inside a label", "<label>Name <textarea /></label>"],
    ["props htmlInput aria-label beside other keys", "<TextField slotProps={{ htmlInput: { id: 'e', 'aria-label': 'Email' } }} />"],
    ["label with a spread before htmlFor", '<div><label {...p} htmlFor="q">Name</label><input id="q" /></div>'],
  ])("AC-VC-4 a11y-missing-label not reported: %s", (_n, code) => {
    expect(run(code)).toEqual([]);
  });

  it.each(["hidden", "submit", "button", "reset", "image"])(
    "FR-045-1 intrinsic input of type %s is not checked",
    (type) => {
      expect(run(`<input type="${type}" />`)).toEqual([]);
    },
  );

  it("FR-045-1 checked elements, label conditions, position, message and fix", () => {
    expect(run("<TextField />")).toEqual([
      {
        rule: "a11y-missing-label",
        severity: "error",
        line: 1,
        column: 1,
        message: "TextField has no accessible label.",
        fix: 'Add a label prop, for example label="Email".',
      },
    ]);
    expect(run("<Box><TextField /></Box>")).toEqual([
      {
        rule: "a11y-missing-label",
        severity: "error",
        line: 1,
        column: 6,
        message: "TextField has no accessible label.",
        fix: 'Add a label prop, for example label="Email".',
      },
    ]);
    expect(run("<div>\n  <Select value={v} />\n</div>")).toEqual([
      {
        rule: "a11y-missing-label",
        severity: "error",
        line: 2,
        column: 3,
        message: "Select has no accessible label.",
        fix: "Add an InputLabel with an id and pass it as labelId.",
      },
    ]);
    expect(run("<Checkbox />")).toEqual([
      {
        rule: "a11y-missing-label",
        severity: "error",
        line: 1,
        column: 1,
        message: "Checkbox has no accessible label.",
        fix: "Wrap it in FormControlLabel with a label, or add aria-label.",
      },
    ]);
    expect(run(`${IMPORTS}<Radio />`)).toEqual([
      {
        rule: "a11y-missing-label",
        severity: "error",
        line: 2,
        column: 1,
        message: "Radio has no accessible label.",
        fix: "Wrap it in FormControlLabel with a label, or add aria-label.",
      },
    ]);
    expect(run('<input type="text" />')).toEqual([
      {
        rule: "a11y-missing-label",
        severity: "error",
        line: 1,
        column: 1,
        message: "input has no accessible label.",
        fix: "Add aria-label, or an InputLabel with htmlFor matching this input's id.",
      },
    ]);
    expect(run("import { NativeSelect } from '@mui/material';\n<NativeSelect />")[0]?.fix).toBe(
      "Add aria-label, or an InputLabel with htmlFor matching this input's id.",
    );
    for (const name of ["Input", "OutlinedInput", "FilledInput", "InputBase"]) {
      expect(run(`${INPUTS}<${name} />`)).toEqual([
        {
          rule: "a11y-missing-label",
          severity: "error",
          line: 2,
          column: 1,
          message: `${name} has no accessible label.`,
          fix: "Add aria-label, or an InputLabel with htmlFor matching this input's id.",
        },
      ]);
    }
  });
});
