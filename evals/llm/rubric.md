# Rubric

Score each criterion from 1 to 5.

## components

Does each element use the MUI component that fits its job?

- 5: Every element uses the fitting MUI component: the Table family for tabular data, TextField or Select for inputs, Card or Paper for grouped content.
- 4: Every component does its job, but for one of them MUI has a better fit, such as two Buttons where a ToggleButtonGroup fits.
- 3: Mostly fitting, with one or two odd choices, such as a Grid of Typography standing in for a table.
- 2: Three or more odd choices, but the main content still uses fitting components.
- 1: Mostly generic Box or div, or wrong components.

## tokens

Do colors, spacing and type come from the theme? A literal is a color, spacing, font size or font weight written by hand, such as '#1976d2', '12px', fontSize: 14 or fontWeight: 600. Count every place one is used. Numbers in sx spacing props are theme steps, not literals. Widths and heights do not count. The validator's warnings list color and spacing literals but not font values, so look for those yourself.

- 5: All colors, spacing and type come from the theme.
- 4: One literal.
- 3: A few literals: two to four.
- 2: Five or more literals, but most values still come from the theme.
- 1: Literals throughout: most values are written by hand.

## accessibility

Can everyone use the screen, including with a keyboard or a screen reader? The recommended pattern's accessibility notes show what to look for. A major gap stops someone from finishing the task or from knowing what happened, such as an error that is never announced, meaning conveyed by color alone, or a control that works only with a mouse. Any other gap is minor, such as a skipped heading level.

- 5: No gaps: every input is labeled, icon buttons are named, the heading order is sound, any errors are announced, and nothing is conveyed by color alone.
- 4: One minor gap.
- 3: Two or more minor gaps, and no major gap.
- 2: One major gap.
- 1: Two or more major gaps.

## patternMatch

Does the layout follow the recommended pattern's layout notes? Look at structure and content, not exact wording. A note does not count against the screen when the request asks for something different.

- 5: The layout follows the layout notes.
- 4: One note is missed or only partly followed.
- 3: Partly: the main structure matches, but two or more notes are missed.
- 2: The main structure is different, and only a few notes are followed.
- 1: The layout ignores the notes.

## requirements

Is every requirement listed with the request there, and does it work? It works when the code does what the requirement says. A date filter that never changes the rows is broken. Mock data is fine.

- 5: Every listed requirement is present and works.
- 4: Every listed requirement is present and works, but one has a small flaw, such as a search that misses matches in a different letter case.
- 3: One is missing or broken.
- 2: Two are missing or broken, and at least one works.
- 1: Several are missing or broken: three or more, or all of them.
