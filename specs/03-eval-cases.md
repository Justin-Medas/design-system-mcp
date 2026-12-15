# 03 Eval cases

Evals prove the server helps a model build correct screens. Deterministic cases call the tools directly and must pass 100%. LLM-judged cases have a model build a screen using only this server, then score the result; they must not fall below the recorded baseline.

## 1. Data

Both suites run against the real `data/` (snapshot and the five patterns), never fixtures. The deterministic suite therefore depends on the generated snapshot (B6) and the five pattern tasks (provisional is enough).

## 2. Deterministic cases

File `tests/evals/deterministic.test.ts`, Vitest project `evals`. One `it` per case, named with the case ID. Each case calls the tool through an SDK `Client` connected with `InMemoryTransport` to `createServer({ data: loadData('data') })`, so the full protocol path runs.

"Issues" means the `issues` array; "exactly" means no other issues of any rule.

| ID | Tool and arguments | Expected |
|---|---|---|
| D-01 | `recommend_pattern` `{ need: "sign in screen" }` | `patterns[0].id` is `login` |
| D-02 | `recommend_pattern` `{ need: "place a stock trade" }` | `patterns[0].id` is `trade-entry` |
| D-03 | `recommend_pattern` `{ need: "list of recent transactions" }` | `patterns[0].id` is `transaction-history` |
| D-04 | `recommend_pattern` `{ need: "account balances overview" }` | `patterns[0].id` is `account-overview` |
| D-05 | `validate_code` with code D-05 below | Exactly one issue: `a11y-missing-label`, `error`, line 4, column 10; `valid` false |
| D-06 | `validate_code` with code D-06 | Exactly one issue: `hardcoded-color`, `warning`, line 4, column 35; `valid` true; `fix` contains the path (without `palette.`) of the light palette token nearest to `#1976d2`, computed by the test from `data/tokens.json` |
| D-07 | `validate_code` with code D-07 | Exactly one issue: `invalid-variant`, `error`, line 1, column 17; `valid` false |
| D-08 | `get_component` `{ name: "Buton" }` | `isError`; `error.code` `NOT_FOUND`; `error.suggestions[0]` is `Button` |
| D-09 | `recommend_pattern` `{ need: "portfolio dashboard with holdings" }` | `patterns[0].id` is `dashboard` |
| D-10 | `validate_code` with code D-10 | Exactly one issue: `a11y-icon-button-label`, `error`, line 6, column 5 |
| D-11 | `validate_code` with code D-11 | Exactly one issue: `unknown-component`, `error`, line 1, column 10; `fix` contains `Button` |
| D-12 | `validate_code` with code D-12 | Exactly one issue: `hardcoded-spacing`, `warning`, line 4, column 33; `fix` contains `spacing 2` |
| D-13 | `get_tokens` `{ group: "palette", mode: "dark" }` | Token `palette.primary.main` equals `createTheme({ palette: { mode: 'dark' } }).palette.primary.main` (the test imports `@mui/material/styles`) |
| D-14 | `list_components` `{ category: "feedback" }` | Contains `Alert`, `Dialog`, `Snackbar`; every item's `category` is `feedback` |
| D-15 | `validate_code` on each pattern's `exampleCode` | Zero issues for all five |

Code for the cases (exact text, `\n` line endings, final newline):

**D-05**

```tsx
import { TextField } from '@mui/material';

export default function Screen() {
  return <TextField placeholder="Email" />;
}
```

**D-06**

```tsx
import { Typography } from '@mui/material';

export default function Screen() {
  return <Typography sx={{ color: '#1976d2' }}>Balance</Typography>;
}
```

**D-07** (no import: exercises implicit resolution, `06` §4)

```tsx
<Button variant="big">Buy</Button>
```

**D-10**

```tsx
import { IconButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

export default function Screen() {
  return (
    <IconButton>
      <DeleteIcon />
    </IconButton>
  );
}
```

**D-11**

```tsx
import { Buton } from '@mui/material';
```

**D-12**

```tsx
import { Box } from '@mui/material';

export default function Screen() {
  return <Box style={{ padding: '16px' }}>Total</Box>;
}
```

Threshold: 100%. Adding a case is a normal PR; removing or weakening one is a `spec-change`.

## 3. LLM-judged cases

### 3.1 Cases

| ID | Prompt | Requirements the judge checks |
|---|---|---|
| J-01 | Build a login screen with email, password and a remember me option. | Email field; password field; remember-me checkbox; submit button |
| J-02 | Build a trade entry form: symbol, buy or sell, quantity, order type, review step. | Symbol field; buy/sell choice; quantity field; order type choice; a review step before submitting |
| J-03 | Build an account overview showing checking and savings balances. | Checking balance; savings balance; each with its account name |
| J-04 | Build a transaction history table with date filter and search. | Table of transactions with date, description and amount; a date filter; a search field |
| J-05 | Build a portfolio dashboard with holdings and a performance summary. | Holdings list or table; a performance summary (value and change) |

Prompts are stored in `evals/llm/cases.json` as `{ id, prompt, requirements: string[] }`.

### 3.2 Harness overview

`evals/llm/run.ts` (run with `npm run eval:llm`, which builds first). Configuration in `evals/llm/config.json`:

```json
{
  "builder": { "model": "claude-sonnet-5-5", "effort": "medium", "maxTurns": 15, "maxTokens": 32000 },
  "judge": { "model": "claude-opus-5-5", "effort": "high", "runs": 3, "maxTokens": 16000 },
  "concurrency": 2
}
```

Changing a model or effort is a `spec-change` that also re-records the baseline. For each case: build (§3.3), check (§3.4), judge (§3.5), score (§3.6).

### 3.3 Build

1. Start the server as a child process with the MCP SDK `Client` and `StdioClientTransport` (`command: process.execPath`, `args: ["dist/index.js"]`, env `DS_MCP_DATA_DIR` set to the repo's `data/`).
2. `client.listTools()`; convert each tool to an Anthropic tool definition `{ name, description, input_schema: inputSchema }` (with the `$schema` key removed), in server order.
3. Manual tool loop with `@anthropic-ai/sdk` Messages API (`client.messages.stream(...).finalMessage()`): `model`, `max_tokens`, `thinking: { type: "adaptive" }`, `output_config: { effort }`, system prompt from `evals/llm/prompts/builder-system.md` (§3.8), one user message with the case prompt, top-level `cache_control: { type: "ephemeral" }`.
4. While `stop_reason` is `tool_use`: append the full `response.content` as the assistant message; run every `tool_use` block through `client.callTool`; send all results in one user message as `tool_result` blocks (`is_error` from the MCP result's `isError`, content from its text). Stop after `maxTurns` model calls.
5. Outcome by final `stop_reason`: `end_turn`, continue to §3.4; `max_tokens`, hard fail `truncated`; turn limit reached, hard fail `turn-limit`; `refusal`, retry the case once from the start, then mark it `inconclusive`.
6. Extract the last fenced code block tagged `tsx` from the final text. None: hard fail `no-code`.

No server-side refusal fallback is used: a fallback would swap the model being measured (`12` ADR-12).

### 3.4 Automatic checks (hard fails)

1. `validate_code` on the extracted code through the same MCP client. Any issue with severity `error`: hard fail `validation`.
2. Write the code to `.cache/eval-sandbox/<case>/Screen.tsx` and typecheck it with `tests/helpers/tsc-sandbox.ts` and `evals/llm/sandbox/tsconfig.json` (`strict`, `jsx: react-jsx`, `moduleResolution: bundler`, `noEmit`). Any diagnostic: hard fail `typecheck`.
3. It must have a default export. Missing: hard fail `typecheck`.

A hard-failed case gets score 0 and is not judged.

### 3.5 Judge

For each case that passed §3.4, run the judge `runs` times independently with `client.messages.parse(...)`: `model`, `max_tokens`, `thinking: { type: "adaptive" }`, `output_config: { effort, format: zodOutputFormat(JudgeResult) }`, system prompt `evals/llm/prompts/judge-system.md`.

The user message contains, in this order: the case prompt and its requirements; the rubric (`evals/llm/rubric.md`, §3.6); the top pattern from `recommend_pattern` called with the case prompt (its `name`, `layoutNotes`, `a11yNotes`); the `validate_code` warnings for the code; the code.

```ts
const Criterion = z.object({ score: z.number().int().min(1).max(5), reason: z.string() });
const JudgeResult = z.object({
  components: Criterion, tokens: Criterion, accessibility: Criterion,
  patternMatch: Criterion, requirements: Criterion,
});
```

### 3.6 Rubric and scoring

Each criterion is scored 1 to 5. Anchors (the rubric file states them in full):

| Criterion | 5 | 3 | 1 |
|---|---|---|---|
| `components` | Every element uses the fitting MUI component (Table family for tabular data, TextField or Select for inputs, Card or Paper for grouped content) | Mostly fitting, one or two odd choices | Mostly generic `Box`/`div` or wrong components |
| `tokens` | All colors, spacing and type come from the theme | A few literals | Literals throughout |
| `accessibility` | Every input labeled, icon buttons named, heading order sound, errors announced, nothing conveyed by color alone | Minor gaps | Major gaps |
| `patternMatch` | Layout follows the recommended pattern's layout notes | Partly | Ignores it |
| `requirements` | Every listed requirement is present and works | One missing or broken | Several missing |

Case score: the median of the `runs` judge scores for each criterion, then the mean of the five medians. Run score: the mean of the five case scores (hard-failed cases count as 0). Scores are reported to two decimals.

### 3.7 Output and cost

- `evals/llm/results/<UTC timestamp>.json` and `latest.json` (gitignored; CI uploads them): per case the outcome, hard-fail reason, every judge result, medians, case score, the extracted code, the tool calls made, and token usage; the run score; models and efforts; git SHA.
- A Markdown table of case scores, the run score, the baseline and the difference, printed to stdout (CI appends it to the job summary).
- Total input, output and cache tokens and an estimated dollar cost from a price table in `config.json`. Justin checks the first run's cost before the job is enabled on every PR (`12` OQ-2).

The price table is a `prices` key in `config.json`, with one entry for each model in §3.2 and prices in dollars per million tokens:

```json
"prices": {
  "claude-sonnet-5-5": { "input": null, "output": null, "cacheRead": null, "cacheWrite": null },
  "claude-opus-5-5": { "input": null, "output": null, "cacheRead": null, "cacheWrite": null }
}
```

Every price stays `null` until Justin gives the prices in a `spec-change` PR (OQ-16); a builder never fills them in. While any price the run used is `null`, the report gives the token totals and `Estimated cost: not measured`, never a guess.

### 3.8 Builder system prompt

`evals/llm/prompts/builder-system.md`, exact text:

```
You are a senior front-end engineer building one screen of a financial web app with React and Material UI (MUI).

You have design-system tools: list_components, get_component, get_tokens, recommend_pattern and validate_code. Use them. Start with recommend_pattern for the screen. Check a component with get_component before using props you are not sure of. Use theme tokens instead of literal colors and pixel spacing. Run validate_code on your final code and fix every issue it reports before you answer.

Requirements for the code:
- One TypeScript React file. Default-export a function component named Screen that takes no props.
- Import only from 'react', '@mui/material' and '@mui/icons-material/<IconName>'.
- No network calls. Declare any mock data as constants in the file.
- Every input has an accessible label.

Answer with the final file in a single ```tsx code block and nothing after it.
```

### 3.9 Harness tests without the API

`tests/unit/evals/` tests the harness with a stub Anthropic client that returns recorded responses (AC-EVAL-2): code extraction, each hard-fail path, the refusal retry, median and mean math, baseline comparison, and the result file shape. These run in normal CI and cost nothing.

## 4. When the suites run

| Suite | When |
|---|---|
| Deterministic | Every CI run (`quality` job) |
| LLM-judged | PRs that change `src/`, `data/`, `evals/llm/`, `specs/baselines/` or `package-lock.json` (`11` §3); nightly on `integration`; both only once the baseline file exists |

## 5. Baseline and thresholds

- Deterministic: 100% pass.
- LLM-judged baseline: `specs/baselines/llm-eval-baseline.json`:

  ```json
  { "recordedAt": "YYYY-MM-DD", "gitSha": "...", "builder": { "model": "...", "effort": "..." },
    "judge": { "model": "...", "effort": "...", "runs": 3 },
    "cases": { "J-01": 0.0, "J-02": 0.0, "J-03": 0.0, "J-04": 0.0, "J-05": 0.0 }, "average": 0.0 }
  ```

- Recorded by Justin on his own machine, because it is a paid run and the builder agent never runs `eval:llm`: the first run of the full suite with zero hard fails, with `npm run eval:llm -- --record-baseline`, committed in a `spec-change` PR that he merges (task G3). The agent loop does not build this task.
- `--compare <file>` fails (exit 1) when: any case hard-fails; or the run score is below `average - 0.3`; or the models or efforts in `config.json` differ from the baseline's (message: re-record the baseline in a `spec-change` PR).
- Any `inconclusive` case makes the run exit 2 with the message `inconclusive: model refused twice`; CI shows it as a failure distinct from a score drop.
- With no baseline file, `--compare` prints the results, notes that no baseline exists, and fails only on hard fails.
- Raising the baseline is a `spec-change` PR.
