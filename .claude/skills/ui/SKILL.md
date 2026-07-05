---
name: ui
description: UI conventions for LeagueCircuit — shadcn/ui usage, theme tokens, esports look. Use when building any page, component, form, table, bracket, or chart.
---

# UI conventions (LeagueCircuit)

## Stack
- shadcn/ui (base-nova style) in `src/components/ui/` — always check there before hand-rolling; add missing ones with `npx shadcn@latest add <name>`.
- Tailwind v4, theme tokens in `src/app/globals.css`. Themes via next-themes (`ThemeProvider` in root layout, `ThemeToggle` component); dark is the default, design dark-first but verify light.
- Icons: lucide-react. Toasts: sonner (`<Toaster />` + `toast()`). Fonts: Space Grotesk (body), Chakra Petch (`font-heading`, auto on h1-h4 + big numbers).
- Motion utilities in globals.css: `.stagger` (children cascade in), `.animate-rise`, `.card-lift` (hover), `.glow-live`, `.text-gradient`. Respect them instead of ad-hoc animation.

## Theme
- Primary = championship gold, secondary metal = silver (from the brand logo: gold C + silver L on black). Use semantic tokens (`bg-primary`, `text-muted-foreground`, `border-border`) — never raw colors.
- Charts use `--chart-1..5` (gold, silver-blue, emerald, orange, red). Winners/positive = chart-3 (emerald), eliminated/negative = destructive.

## Patterns
- Shared components live in `src/components/` (e.g. `bracket/`, `scorecard/`, `standings/`); page-only pieces colocate with the page.
- Tables (standings, scorecards): shadcn `Table` inside a `Card`; rank column first, team/player with `Avatar`, numbers right-aligned with `tabular-nums`.
- Status everywhere via `Badge`: LIVE = destructive + pulse, COMPLETED = secondary, SCHEDULED = outline.
- Forms: keep them short — only name required, everything else optional/collapsible. Label + Input + inline error; zod on the server.
- Empty states: centered muted icon + one-line hint + primary CTA.
- Images (avatars/logos/banners) come from Cloudinary URLs; always render with `next/image` + fallback initials in `Avatar`.
- Mobile matters: single-column form grids on phones (`sm:grid-cols-*`), admin nav collapses to a Sheet (`src/app/admin/mobile-nav.tsx`), tables scroll horizontally via the base Table container.
