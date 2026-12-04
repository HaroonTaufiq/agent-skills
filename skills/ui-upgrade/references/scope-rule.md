# Local vs global

Tag every UI decision before implementing it.

**Rule of thumb:** if a second app would reasonably need it, it is global. If it only makes
sense inside this app's domain, it is local. When unsure, keep it local and promote it once a
second use appears.

## Global (all of the user's apps)

- Design tokens: colour, type scale, spacing, radius, elevation, motion, z-index
- Base components: buttons, inputs, selects, modals, toasts, tables, form layouts, nav shells
- Accessibility rules: focus styles, contrast minimums, keyboard behaviour, reduced motion
- Responsive breakpoints and phone-first layout rules
- Writing rules for UI text: tone, casing, error-message structure

## Local (this app only)

- Product-specific components and screens
- Copy, empty states and domain labels
- Layouts tied to this app's data or workflows
- Anything that depends on this app's backend or permission model
- Brand values (a specific palette or typeface) unless the user says they span apps

## Scope file format

```markdown
# Scope: <app>

## Global
- <item>: <one-line reason a second app would need it>

## Local
- <item>: <one-line reason it is domain-specific>

## Undecided (question for the user)
- <item>: <what would decide it>
```

The user confirms the split before anything moves into a shared layer. A global item does not
move to a shared package automatically; it is first built to be portable (semantic names, no
app imports), then promoted when a second app uses it.
