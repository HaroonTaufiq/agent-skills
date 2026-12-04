# Standards: the bar every change is measured against

Sources: [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/),
[web.dev Core Web Vitals](https://web.dev/articles/vitals). Check current versions before quoting.

## Accessibility (WCAG 2.2 AA minimum)

| Rule | Threshold | SC |
| --- | --- | --- |
| Body text contrast | ≥ 4.5:1 | 1.4.3 |
| Large text (≥ 24px, or ≥ 18.66px bold) | ≥ 3:1 | 1.4.3 |
| UI component boundaries, icons, input borders, focus indicators | ≥ 3:1 against adjacent colours | 1.4.11 |
| Colour is not the only signal (status, required, error) | text or icon as well | 1.4.1 |
| Reflow at 320 CSS px without two-way scrolling (tables/maps excepted) | no horizontal page scroll | 1.4.10 |
| Text spacing overrides don't break layout | no clipping | 1.4.12 |
| Content on hover/focus is dismissible, hoverable, persistent | Esc closes tooltips | 1.4.13 |
| Everything works with a keyboard; no traps | — | 2.1.1, 2.1.2 |
| Skip link or landmarks to bypass repeated nav | — | 2.4.1 |
| Logical focus order | — | 2.4.3 |
| Focus visible | always on keyboard focus | 2.4.7 |
| Focused element not hidden by sticky/fixed content | at least partly visible | 2.4.11 |
| Target size | ≥ 24×24 CSS px (or spacing); aim for 44×44 on touch | 2.5.8 |
| Dragging has a single-pointer alternative | — | 2.5.7 |
| Labels/instructions for inputs; error identified in text | programmatic label; `aria-describedby` | 3.3.1, 3.3.2 |
| Name, role, value for custom controls | ARIA roles carry their keyboard model (APG) | 4.1.2 |
| Status messages announced without focus | `role="status"` / live region | 4.1.3 |

Also: one `h1` per page and no skipped heading levels; `alt` on meaningful images (`alt=""` on
decorative ones); modals move focus in, trap it, restore it on close (prefer native `<dialog>`
with `showModal()`); honour `prefers-reduced-motion` in CSS **and** JS scrolling/animation.

## Tokens

- Semantic names describe purpose (`--color-text-muted`, `--space-4`, `--radius-control`), never
  the raw value.
- A primitive layer (palette) may exist, but components consume the semantic layer only.
- Every token used is defined; an undefined `var(--x)` fails silently. Grep for them.
- Type scale: 5 to 7 steps, in `rem`, one ratio (1.125 to 1.25 for dense apps). Body ≥ 16px on
  mobile form inputs (stops iOS zoom).
- Spacing: a 4px base scale; layout uses the scale, not literals.
- One z-index scale with named layers (base, sticky, dropdown, overlay, modal, toast).
- Motion: duration and easing tokens; animate `transform`/`opacity`, not layout properties.
- Breakpoints: named, few (e.g. 640 / 900 / 1200), shared by CSS and JS.

## Components

Every interactive component defines: default, hover, focus-visible, active, disabled, loading,
error, empty (where they apply). Disabled controls don't react to hover. Loading keeps the
button's width and announces state. Destructive actions have their own variant.

## Performance (Core Web Vitals, "good" at p75)

LCP ≤ 2.5s · INP ≤ 200ms · CLS ≤ 0.1. In UI terms: give images intrinsic size; self-host fonts
or use the framework's font loader with `font-display`; don't hide content with JS while fonts
load; lazy-load heavy panels and libraries; keep global render-blocking CSS small (cascade
layers help utilities win predictably).

## Responsive

Phone-first; check 390px. Use `100dvh`/`svh`, not `100vh`, for full-height mobile layouts. Wide
tables scroll inside a wrapper, not the page. Fixed/sticky elements never cover primary actions;
respect `env(safe-area-inset-*)` (needs `viewport-fit=cover`). Hover-only affordances also
appear on `:focus-within` and on touch.

## UI text

Sentence case. Errors say what happened and what to do next. Buttons name the action ("Save
client", not "OK"). Empty states say why it's empty and offer the next step.
