# sharadox-design-web-library: agent guide

Read the workspace guide first, [`../sharadox-tool/AGENTS.md`](https://github.com/Sharadox/sharadox-tool/blob/index/AGENTS.md): its rules are never broken, and its topic files in `../sharadox-tool/agent/topic/` (`library.md` and `engineering-standard.md` here) hold the details. This file holds only what is particular to this repository.

## What it is for

Sharadox's design system: accessible React components, styled from a single source of truth, open source and free for any website to use or adapt.

## Commands

`pnpm install`, then `pnpm verify` runs every quick check (format, lint, type check, unit tests, build); `ship` runs it before pushing. Also:

- **Test:** `pnpm test:unit` (Vitest, 100% coverage), `pnpm test:benchmark`.
- **Build:** `pnpm build`.
- **Documentation:** `pnpm documentation:build` (`documentation-generate`: `documentation.json`, `llms.txt` and the README from the JSDoc and `source/guide/index.md`; never edit those three by hand, `pnpm lint` fails while they are stale).

## Particular to it

- **New pieces come from design.sharadox.com first** (owner's rule, 2027-01-01): when a piece is needed, take the one
  already made in `sharadox-design-web-application` (design.sharadox.com, on hold, left untouched), bring it up to the
  current rules (one way, the floating pieces' 16/8/8, whole pixels, the styles, the naming), and use that, rather
  than writing a new one.

## Specialist

An agent opened here is this repository's specialist (the workspace guide's "Agents and worktrees"): it changes only this repository, ships with `ship`, `check` and `merge`, and reports back to the orchestrator.

## License

Sharadox Verifiable Source License (Licença de Código Verificável Sharadox), version 0.3.0 (`LICENSE.md`; see `license.md`).
