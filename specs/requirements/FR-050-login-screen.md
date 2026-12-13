# FR-050: Login screen

## Track
F

## Goal
Build `LoginScreen` following the `login` pattern of specs/09 §2.1, using the login API.

## Spec references
- specs/10 §2, §3, §4
- specs/09 §2.1

## Scope
Create or change:
- `example-app/src/screens/LoginScreen.tsx`: replaces the placeholder with the layout, components and accessibility of specs/09 §2.1; calls `POST /api/login`; on success navigates to `#/dashboard`; on 401 shows the error Alert.
- `example-app/tests/login.spec.ts` (test location agreed in PQ-12).

Out of scope:
- Other screens and baselines (FR-055).

## Acceptance criteria
- Extends **AC-APP-1** (owned by FR-047): the app still builds and typechecks.
- **FR-050-1**: The screen shows exactly one `h1`, an Email field (`type="email"`, `autocomplete="email"`), a Password field (`type="password"`, `autocomplete="current-password"`), a "Remember me" checkbox, a full-width sign-in button and a "Forgot password?" link, each found by its accessible name, and `screen-ready`.
- **FR-050-2**: Pressing Enter in the password field with the password `wrong` shows an Alert with `role="alert"` and the text `Email or password is incorrect.`, and focus moves to it.
- **FR-050-3**: Submitting any other password navigates to `#/dashboard`, and no console errors occur during the flow.

## Tests
- `example-app/tests/login.spec.ts`: `FR-050-1 login fields and controls`, `FR-050-2 wrong password shows the focused error alert`, `FR-050-3 successful sign-in navigates to the dashboard`

## Depends on
FR-048, FR-049

## Review
agent

## Visual changes
none

## Size
~220 changed lines.
