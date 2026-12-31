import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import * as fc from "fast-check";
import { describe, expect, it } from "vitest";
import { loadData } from "../../../src/data/load.js";
import { validate } from "../../../src/validate/index.js";
import { ValidationResult } from "../../../src/validate/issues.js";

const data = loadData(resolve("tests/fixtures/data"));

const corpus = readdirSync("tests/fixtures/code")
  .filter((file) => file.endsWith(".tsx"))
  .sort()
  .map((file) => readFileSync(`tests/fixtures/code/${file}`, "utf8"));

// FR-041: unknown-component case snippets (specs/06 §13).
corpus.push(
  "import { Buton } from '@mui/material';",
  "import Buton from '@mui/material/Buton';",
  "import { Button as B } from '@mui/material';",
  "import type { Foo } from '@mui/material';",
  "import { useTheme } from '@mui/material/styles';",
  "<Buton />",
  // FR-043: hardcoded-color case snippets (specs/06 §13).
  "<Box sx={{ color: '#fff' }} />",
  "<Box sx={{ '&:hover': { bgcolor: 'rgb(0, 0, 0)' } }} />",
  "<div style={{ border: '1px solid #ccc' }} />",
  "import { Typography } from '@mui/material';\n<Typography color=\"#333\" />",
  "<Box sx={(t) => ({ color: '#fff' })} />",
  "<Box sx={{ color: 'primary.main' }} />",
  "<Box sx={{ color: theme.palette.primary.main }} />",
  "<div className=\"#fff\" />",
  "<Box sx={{ color: `${c}` }} />",
  // FR-044: hardcoded-spacing case snippets (specs/06 §13).
  "<Box sx={{ p: '16px' }} />",
  "<Box sx={{ margin: '8px 16px' }} />",
  "<div style={{ padding: 16 }} />",
  "<Box sx={{ p: { xs: '8px' } }} />",
  "import { Stack } from '@mui/material';\n<Stack spacing=\"16px\" />",
  "<Box sx={{ p: 2 }} />",
  "<Box sx={{ width: '16px' }} />",
  "<div style={{ padding: 0 }} />",
  "<Box sx={{ p: '0px' }} />",
  "<Box sx={{ m: 'auto' }} />",
);

// FR-045: a11y-missing-label and a11y-icon-button-label case snippets (specs/06 §13).
corpus.push(
  "<TextField />",
  '<TextField label="" />',
  "<Select value={v} />",
  "<Checkbox />",
  '<input type="text" />',
  '<TextField label="Email" />',
  "<TextField label={t('email')} />",
  "<TextField slotProps={{ htmlInput: { 'aria-label': 'Email' } }} />",
  '<FormControlLabel control={<Checkbox />} label="Agree" />',
  '<div><label htmlFor="q">Name</label><input id="q" /></div>',
  "<label>Name <input /></label>",
  '<input type="hidden" />',
  "<TextField {...props} />",
  "<IconButton><DeleteIcon /></IconButton>",
  '<Tooltip title=""><IconButton /></Tooltip>',
  '<IconButton aria-label="Delete" />',
  '<Tooltip title="Delete"><IconButton /></Tooltip>',
  '<IconButton title="Delete" />',
  "<IconButton {...p} />",
  // FR-045 round 2: shapes that must not make the a11y rules throw.
  "<TextField inputProps={{ ...rest }} />",
  '<div><label {...p} htmlFor="q">Name</label><input id="q" /></div>',
  '<Tooltip {...p} title="Delete"><IconButton /></Tooltip>',
  '<div><Foo htmlFor="q">Name</Foo><input id="q" /></div>',
  '<div><Typography htmlFor="q">Name</Typography><input id="q" /></div>',
  "import { Input, OutlinedInput, FilledInput, InputBase } from '@mui/material';\n<Input />",
  "<TextField inputProps />",
  '<FormControlLabel label="x">{<Checkbox />}</FormControlLabel>',
);

// FR-042: unknown-prop and invalid-variant case snippets (specs/06 §13).
corpus.push(
  '<Button colour="x">Go</Button>',
  '<Button variantt="text">Go</Button>',
  "import { Button as B } from '@mui/material';\n<B colour=\"x\" />",
  "import * as M from '@mui/material';\n<M.Button colour=\"x\" />",
  '<Button variant="big">Go</Button>',
  "<Button variant={'big'}>Go</Button>",
  "<Button variant={`big`}>Go</Button>",
  '<Button size="huge">Go</Button>',
  "<Button component={Link} colour=\"x\" />",
  "<Button {...p} variant=\"text\" />",
  "<Button variant />",
);

interface Edit {
  readonly at: number;
  readonly deleteCount: number;
  readonly insert: string;
}

const editArb = fc.record({
  at: fc.nat(),
  deleteCount: fc.nat({ max: 10 }),
  insert: fc.string({ maxLength: 5 }),
});

function applyEdit(text: string, edit: Edit): string {
  const at = text.length === 0 ? 0 : edit.at % (text.length + 1);
  return text.slice(0, at) + edit.insert + text.slice(at + edit.deleteCount);
}

const snippetArb = fc
  .tuple(fc.constantFrom(...corpus), fc.array(editArb, { maxLength: 5 }))
  .map(([base, edits]) => edits.reduce(applyEdit, base));

describe("AC-VC-7 validate never throws and always returns a valid result", () => {
  it("AC-VC-7 validate never throws and its output passes the result schema", async () => {
    await fc.assert(
      fc.property(fc.oneof(fc.string({ maxLength: 200 }), snippetArb), (code) => {
        const result = validate(code, data);
        expect(ValidationResult.safeParse(result).success).toBe(true);
      }),
      { numRuns: 500 },
    );
  });
});
