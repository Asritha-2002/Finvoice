# Frontend Rules

## Scope
These rules apply to all code in `CA-FRONT-END-DEV`.

## React & JSX
- Keep components focused and avoid deeply nested render logic.
- Do not wrap JSX in unnecessary fragments or IIFEs when a local variable can be used.
- Keep conditional rendering explicit and easy to trace.
- Use controlled inputs for form fields.

## Form Validation
- Validation source of truth must match where values are stored.
- Required-field checks should be section-specific and deterministic.
- For step forms, log blocked progression with missing field identifiers.

## State Management
- Keep derived state inside `useMemo`/selectors when possible.
- Avoid duplicate state for the same value across sections.
- When field dependencies exist (e.g., tenure-based logic), update state in one place.

## UI/UX Behavior
- Disable action buttons only with clear validation conditions.
- Show actionable validation feedback near controls.
- Avoid silent failures; provide console warnings in development.

## Styling
- Follow existing Tailwind patterns and component conventions.
- Reuse existing spacing, typography, and button styles.
- Do not introduce random hard-coded design tokens.

## Quality Gates
- Run lint/compile checks for edited files before merging.
- Fix root cause, not just symptoms.
- Keep changes minimal and scoped to the issue.
