# Report templates

## Tools inventory

| Name | Lives | Useful here for | Won't do | Use? |
| --- | --- | --- | --- | --- |

## Finding

| ID | Finding | Severity | Scope | Evidence | User impact |
| --- | --- | --- | --- | --- | --- |
| A-01 | One sentence | high / medium / low | local / global | `path:line`, count or ratio | Who is blocked or misled, how |

Severity: **high** = blocks or misleads users, or fails WCAG AA on a main path; **medium** =
works but costs users or maintainers regularly; **low** = cleanup with small user impact.

Group findings as **Broken**, **Inconsistent**, **Dated**, then a **Keep** list.

## Upgrade target

```markdown
### T<n>: <area>
- **Current:** pattern, with evidence (finding IDs)
- **Problem:** what fails, for whom
- **Upgrade:** the better pattern and why it is better, not just different
- **Scope:** local / global
- **Risk:** what could break, which screens; how it will be checked
```

## Contrast table

| Text token | Background token | Light ratio | Dark ratio | Pass (AA) |
| --- | --- | --- | --- | --- |

## Batch report

```markdown
### Batch <n>: <screen or component family>
- **Changed files:** …
- **Behaviour changes:** none / listed separately
- **Renders:** before/after at 390 / 768 / 1280, light and dark
- **Keyboard:** walkthrough result
- **Contrast:** changed pairs and ratios
- **Names:** new/changed controls and their accessible names
- **Reduced motion:** checked / n/a
- **Code checks:** typecheck ✓ lint ✓ tests ✓ build ✓ (and what was NOT run)
- **Regression:** other screens checked that use these components
- **Left half-done:** …
```
