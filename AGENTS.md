# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

# Voltio

Simulators and study notes for **Electrotecnia II** (UTN FRBA, Ingeniería en Energía Eléctrica). Same shape as its sibling projects LeBlanc Lab (`../leblanclab`) and Resonara (`../resonara`). Next.js 16 (App Router, static export), React 19, TypeScript strict, Tailwind v4, KaTeX, Vitest. The previous content of this repo (Electrotécnica I labs: resonance, coupled circuits, three-phase, polyharmonics) lives in `../resonara`; it is still in the git history before the `electrotecnia-2` rewrite.

## Commands

```bash
npm run dev            # dev server
npm run build          # production build (static export, must stay clean)
npm run lint           # ESLint
npm run typecheck      # next typegen + tsc --noEmit
npm run format         # prettier --write . (also sorts Tailwind classes)
npm run format:check   # prettier --check .
npm test               # vitest run — unit tests colocated as src/**/*.test.ts
npm run check          # format:check + lint + typecheck + test, same as CI
```

Run `npm run check` before pushing.

## Language rules

- **Code and comments are in English**: identifiers, types, file names under `src/`, test names, commit messages.
- **Everything the visitor reads is in Spanish** (rioplatense, «vos»): UI text, page titles/metadata, chart labels. The top-level route segments are in English: `/notes`, `/simulators`, `/labs`, `/exams`; the labels in the menu and the titles stay «Apuntes», «Simuladores», «Labs» and «Exámenes». Everything below them has Spanish slugs.
- Physical symbols keep the course notation: `p` or `s` for the Laplace variable (the course uses both; notes use `s`), `a` for the 120° operator, `\underline{U}` for phasors, `Z_0, Z_1, Z_2` for sequence impedances, `\omega_n`, `\delta` for the relative damping factor (the course uses δ, not ζ), `K_B` for the Bode gain.

## Architecture

- `src/lib/*.ts`: pure math, no React, no DOM, one file per subject (`complex.ts`, `transient.ts`, `bode.ts`, `sequence.ts`, `twoport.ts`, …). Every function that encodes a formula from the course notes has a colocated `*.test.ts`, with the cases taken from the course material and exams.
- `src/components/simulators/*`: one client component per simulator; the page under `src/app/simulators/<slug>/page.tsx` is a thin server shell (metadata + the component).
- `src/components/diagrams/*`: figures for the notes. Circuits and block schemes are static SVG; curves and phasors are computed with `src/lib/*` (the same code as the simulators) and are examples, never exam data, so their captions say so. A server page cannot pass function props (`xFmt`, `yFmt`) to a client component: define the formatters inside a client wrapper and pass only serializable props from the page.
- `src/lib/catalog.ts` is the single list of notes and simulators (`ENTRIES`) and of labs (`LABS`), grouped by `TOPICS`. Both index pages and the home read it. Add a page there once.
- `src/content/exam-theory/<topic>.ts`: questions and exercises asked in exams (`DefenseQuestion[]`, one file per topic), shown by `/exams/<topic-slug>`. Statements are re-written as text, never copied from the exam, and never carry student names or file numbers.
- `src/components/Tex.tsx`: KaTeX. Inline math goes between `$...$` inside strings passed to `Rich`/`P` and in the `label` of `NumField` and `Slider` and the `label` and `hint` of `Stat`; `NumField` `unit` and `Slider` `display` are plain text. Inside KaTeX, write decimal commas as `{,}` (see `texNum` in `lib/format.ts`).
- SVG text cannot render KaTeX: use Unicode there (`U₂`, `ωₙ`, `Z₀`).
- Colors are CSS tokens in `globals.css` (`--accent`, `--border`, …) with dark mode; do not hard-code colors.
- Math inside JSX: only `Rich`/`Tex`/`P` render `$...$`. Plain JSX text, `<th>`, `<Pill>` children and `<figcaption>` do not, so wrap them in `<Rich text="..." />`. Use `String.raw` for any string with backslashes.
- SVG coordinates that come from `sin`, `cos`, `exp`, `log` or `hypot` go through `r2()` (`src/lib/svg.ts`): Node and the browser differ in the last digit and React reports a hydration mismatch.
- Inputs are uncontrolled (`NumField`); remount with `key` to reset them.
- Formatting numbers: `fmt(n, d)` (decimal comma, `—` for non-finite). Use it for every derived value.

## Sources

`docs/` holds course material (class slides, exams with student names, lab reports, copyrighted books) and is git-ignored. Never publish it or copy it into `public/`. Re-write exam statements as text before using them on the site.
