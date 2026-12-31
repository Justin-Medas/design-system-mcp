# FR-072: Fix: login success Alert stays next to field errors

## Track
D

## Goal
Make the `login` pattern's `exampleCode` clear its signed-in state on every submit that does not sign in, so the success Alert never shows together with a field error.

## Spec references
- specs/09 §2.1, §3, §4
- specs/02 §4

## Scope
This fixes FR-035 (#114), which Justin rejected on 2026-12-31:

> /reject After a successful sign-in, submitting an invalid email or an empty password leaves the "You are signed in." Alert on screen next to the field errors, because handleSubmit returns early on a validation error without calling setSignedIn(false). Clear signedIn on every submit that does not sign in, and add a test that fails if the success Alert and a field error can show together.

Change:
- `data/patterns/login.json`: in `exampleCode`, `handleSubmit` sets `signedIn` to `false` on every submit that does not sign in, including the early return on a validation error. `status` stays `"draft"`. No other change to the file.
- `tests/data/patterns/login.test.ts`: add the FR-072 tests. They run the `exampleCode` component's behavior: for example, transpile it with the `typescript` devDependency and evaluate it with test-only stand-ins for `react` (`useState`, `useRef`, `useEffect`), `react/jsx-runtime` and the `@mui/material` components, then call the `form` element's `onSubmit` and inspect the next render. A helper may go in `tests/helpers/` if it is only used by tests.

Out of scope:
- Any new dependency: `package.json` and the lockfile do not change.
- Other behavior of the pattern (the error Alert, its focus, the field checks), its name, summary, triggers, keywords, `components`, `layoutNotes` and `a11yNotes`; other patterns; the example app's `LoginScreen` (FR-050), which has no success Alert; setting `status: "approved"` (specs/09 §4).

## Acceptance criteria
- Extends **AC-PAT-1**, **AC-PAT-2**, **AC-PAT-3**, **AC-VC-5**, **AC-DATA-4**, **AC-RP-1** and **FR-035-1** (owned by FR-035): the existing tests in `tests/data/patterns/login.test.ts` still pass, unchanged, against the fixed `login.json`.
- **FR-072-1**: After a submit with the mock account's email and password (the success `Alert`, `severity="success"`, with the text `You are signed in.`, is rendered), each of these next submits leaves no success `Alert` in the next render: (a) an email that fails the email check, with the email `TextField` showing `error` and the `helperText` `Enter a valid email address.`; (b) an empty password, with the password `TextField` showing `error` and the `helperText` `Enter your password.`; (c) a well-formed email and non-empty password that do not match the mock account, with the error `Alert` (`role="alert"`) rendered.
- **FR-072-2**: Over every sequence of up to three submits drawn from {valid credentials, invalid email, empty password, invalid email and empty password, wrong credentials}, no render after a submit contains both the success `Alert` (`You are signed in.`) and a `TextField` with `error` set or a non-empty `helperText`.
- **FR-072-3**: The FR-072-1 and FR-072-2 tests fail when the fix is undone (the validation-error path of `handleSubmit` returns without setting `signedIn` to `false`), as listed in the PR's Break checks table (specs/02 §4).

## Tests
- `tests/data/patterns/login.test.ts`: `FR-072-1 a submit that does not sign in removes the success Alert`, `FR-072-2 the success Alert never shows with a field error`
- FR-072-3 is shown by the PR's Break checks table, not a separate test.

## Depends on
FR-035

## Review
human

## Visual changes
none

## Size
~145 changed lines: ~5 lines of source in the `login` `exampleCode` and ~140 lines of tests and test helper.
