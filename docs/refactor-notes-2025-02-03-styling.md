# Refactor: Styling and branding centralisation

**Date:** 2025-02-03

## Reason

Styling and branding were scattered (repeated gradients, hardcoded hex in Logo/charts, status colours only in Tailwind, no dark theme, unused App.css). This refactor centralises tokens and utilities so branding and theme can be maintained and changed in one place.

## Changes

### 1. `src/index.css`

- **Documentation:** Added a short header describing the file as the single source for theme and brand tokens.
- **Brand variables:** `--brand-primary`, `--brand-primary-dark`, `--brand-gradient-start`, `--brand-gradient-end`, `--brand-accent-cyan`, `--brand-accent-purple`, and dark splash variants (`--brand-gradient-dark-*`). Used by Logo and hero gradients.
- **Status variables:** Replaced hardcoded hex in Tailwind with `--status-planned`, `--status-taught`, `--status-revision`, `--status-practice`, `--status-exam` (HSL values). Editable here for theming/dark mode.
- **Sidebar variables:** `--sidebar`, `--sidebar-foreground`, `--sidebar-border`, `--sidebar-accent`, `--sidebar-accent-foreground`, `--sidebar-ring` so the shadcn sidebar is themed from CSS.
- **Dark theme:** Added a `.dark` block with overrides for all semantic, sidebar, status, and chart variables when `class="dark"` is applied (e.g. on `html`).
- **Typography:** Single `--font-sans`; `body` uses `font-family: var(--font-sans)`.
- **Chart tokens:** `--chart-1`, `--chart-2` for chart series colours (used by SubjectPerformanceChart).
- **Component classes:** `.brand-gradient` (hero strip: horizontal gradient + white text) and `.brand-gradient-cover` (full-cover splash gradient). Both use the new brand variables.

### 2. `tailwind.config.ts`

- **Sidebar colours:** `theme.extend.colors.sidebar` now references the new CSS variables (DEFAULT, foreground, border, accent, accent-foreground, ring).
- **Status colours:** `status-planned`, `status-taught`, etc. now use `hsl(var(--status-*))` instead of hex.
- **Font:** `fontFamily.sans` uses `var(--font-sans)`; removed unused `fontFamily` import from `tailwindcss/defaultTheme`.

### 3. `src/App.css`

- **Stripped:** Removed Vite boilerplate (`#root` max-width, `.logo`, `.card`, `@keyframes logo-spin`, `.read-the-docs`, hardcoded colours). File was not imported in `main.tsx`; left as a short comment file for future app-level overrides only.

### 4. Hero gradient replacement

Replaced repeated `bg-gradient-to-r from-blue-600 to-purple-600 text-white` (and similar) with the shared class `brand-gradient` or `brand-gradient-cover` in:

- `src/pages/TopicPage.tsx`
- `src/components/dashboard/MobileDashboard.tsx`
- `src/components/topic/MobileAIRevisionChat.tsx`
- `src/components/topic/MobileTopicPractice.tsx`
- `src/components/topic/MobileTopicRevision.tsx`
- `src/components/dashboard/MobileLessonsView.tsx`
- `src/components/dashboard/MobileTopicsListView.tsx`
- `src/components/ui/SplashScreen.tsx` (uses `brand-gradient-cover`)
- `src/pages/platform-admin/LanguageSettingsPage.tsx`

### 5. `src/components/ui/Logo.tsx`

- Logo SVG now uses CSS variables for brand colours via a `<style>` block inside the SVG: `.logo-bg-start` / `.logo-bg-end` for the radial gradient (`--brand-primary`, `--brand-primary-dark`), and `.logo-arc-cyan` / `.logo-arc-purple` for the arcs (`--brand-accent-cyan`, `--brand-accent-purple`). Changing brand colours in `index.css` updates the logo without code changes.

### 6. Chart and category components

- **SubjectPerformanceChart:** Chart config now uses `hsl(var(--chart-1))` and `hsl(var(--chart-2))` for completion and target series so chart colours follow design tokens and dark mode.
- **question-category-badge (SimpleCategoryBadge):** Fallback category colour changed from `#6B7280` to `hsl(var(--muted-foreground))`.
- **question-category-filter:** Selected state text colour uses Tailwind token via `className="text-primary-foreground"` and no longer sets `color: '#fff'` in style when selected.

## How to change branding / theme going forward

- **Brand colours (logo, hero gradient, splash):** Edit `:root` in `src/index.css` (`--brand-*`).
- **Hero gradient look:** Adjust `--brand-gradient-start` and `--brand-gradient-end` (and `--brand-gradient-dark-*` for splash).
- **Status colours:** Edit `--status-*` in `src/index.css`; no need to touch Tailwind.
- **Sidebar:** Edit `--sidebar*` in `src/index.css` (and `.dark` if using dark mode).
- **Dark mode:** Ensure a parent (e.g. `html`) has `class="dark"` when dark mode is active; all semantic, sidebar, status, and chart variables are overridden in `.dark`.

## Files touched

- `src/index.css` (extended)
- `tailwind.config.ts` (sidebar, status, font)
- `src/App.css` (stripped)
- `src/components/ui/Logo.tsx`
- `src/components/dashboard/SubjectPerformanceChart.tsx`
- `src/components/ui/question-category-badge.tsx`
- `src/components/ui/question-category-filter.tsx`
- Multiple pages/components for `brand-gradient` / `brand-gradient-cover` (listed above).
