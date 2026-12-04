# Audit checklist

Generic checks distilled from a real 69-finding audit of a large Next.js app. Each line says
what to look for and how to find it fast. Record evidence as `path:line` plus a count or ratio.

## Map

- [ ] Screens/routes and which UI generation each renders (if several coexist)
- [ ] Style sources: global sheets, CSS modules, utility classes, inline `style={{}}` (count them)
- [ ] Base components and how many parallel implementations exist (modals, buttons, selects)
- [ ] Dead files: components with zero importers still shipping or still linted

## Values (count distinct values; near-duplicates are the finding)

- [ ] Font sizes (`grep -ohE 'font-size:\s*[^;]+'`), including half-pixel steps and sizes < 11px
- [ ] Colours: literals vs tokens; second palettes living beside the main one
- [ ] Spacing literals vs the spacing scale (is the scale actually used?)
- [ ] Radii, shadows, z-index literals (a z-index above 1000 is a smell)
- [ ] Breakpoints: distinct `@media` widths, near-duplicates (899/900, 1023/1024), JS copies
- [ ] Motion durations/easings; the same curve written several ways
- [ ] Font weights authored that the loaded font files can't render
- [ ] **Undefined tokens**: every `var(--x)` without a definition (fails silently)

## Accessibility

- [ ] Inputs that set `outline: none` and draw no replacement focus style
- [ ] Status/semantic colours used as **text** in dark mode (often pass on light, fail on dark)
- [ ] Pill/badge text on its own tint at small sizes
- [ ] Labels on brand-colour fills (buttons) below 4.5:1
- [ ] Input borders and focus rings below 3:1
- [ ] `aria-modal="true"` without moving and trapping focus; multiple modal implementations
- [ ] Captions rendered as `<span>` instead of `<label for>`; "required" shown by colour only
- [ ] Field errors not tied with `aria-describedby` / `aria-invalid`
- [ ] `role="menu"`, `tablist`, `listbox`, `slider` without their APG keyboard model
- [ ] Mouse-only widgets (div sliders without `tabindex`/keys); hover-only actions
- [ ] Missing skip link; pages with no `h1` or two
- [ ] Many native `title=` tooltips carrying information keyboard/touch users never get
- [ ] JS smooth scrolling that ignores reduced motion
- [ ] Lint: which `jsx-a11y` (or equivalent) rules actually run in CI

## Performance

- [ ] Fonts from a render-blocking third-party stylesheet; JS hiding content during font swap
- [ ] Size of global CSS shipped on every route
- [ ] Images without intrinsic width/height (CLS); oversized source images; ignored quality settings
- [ ] Heavy libraries bundled statically into the shell or a rarely used route (chat, markdown, spreadsheet parsers); check CVEs on old versions
- [ ] Data fetched only client-side after hydration where server prefetch is available
- [ ] Very large client components with no memoisation or compiler
- [ ] Layout-property transitions (`width`, `grid-template-columns`)

## Phone (390px)

- [ ] Horizontal page scroll; grids with `minmax(320px, 1fr)` in narrow containers
- [ ] Tables without a scroll wrapper
- [ ] Inputs under 16px (iOS zoom on focus)
- [ ] Tap targets under 24px (fail) and under 44px (below target)
- [ ] Fixed elements (chat launchers, FABs, toasts) covering primary actions such as Send
- [ ] `100vh` instead of `100dvh`; `env(safe-area-inset-*)` without `viewport-fit=cover`
- [ ] Sticky offsets hard-coded to a desktop header height
- [ ] Page gutters that don't shrink with the header
- [ ] Folders/screens with zero responsive rules at all
- [ ] Specificity bugs that collapse a panel only inside a media query

## Components and states

- [ ] Each base component: hover, focus-visible, active, disabled, loading, error, empty
- [ ] Disabled buttons that still lift on hover; buttons with no loading state
- [ ] No danger variant, so destructive buttons are hand-styled several ways
- [ ] Loading idioms (skeleton vs spinner vs "Loading…") and missing empty-state component
- [ ] Toasts themed by a provider that isn't mounted, so they follow the OS instead of the app
- [ ] Unlayered global CSS beating utility classes unpredictably; `:global()` overrides in modules
- [ ] UI-kit components (e.g. shadcn) mixed with the app's own on one surface, giving double focus rings

## Keep list

Note what is already right (a good token naming scheme, a correct focus ring, reduced-motion
handling) so the upgrade doesn't churn it.
