# D-01: Language and stack

- **Status:** Proposed (2026-11-29), awaiting Morgan
- **Due:** M0
- **Date decided:** not decided

## Context

From CHARTER.md section 7. O-4 asks for a static page with no installation; AUT-NFR-001 asks for no server component.

## Options

- (a) TypeScript static app.
- (b) Python library with a notebook front end.

## Tradeoffs

Reach and no-install use (a) versus speed of numeric work (b).

## Recommendation

(a) TypeScript. Why:

- O-4 and AUT-NFR-001 ask for a browser tool with no server. Option (b) needs a notebook host or a Python-in-browser runtime, which adds a large download or an install.
- The M0 numeric work is small: 720 samples per revolution at 0.5°. The full M0 test suite runs in about 0.2 s (measured 2026-11-29), so numeric speed is not a constraint.
- One language for the library and the UI keeps AUT-NFR-002 (pure library) simple: `camwright/core/` is imported directly by the app.

Tooling built in M0: TypeScript 5.9.3 checked with `tsc --noEmit`, run directly by Node 22.23.5 type stripping, tested with the built-in `node:test` runner. No runtime dependencies. Proposed for M2: Vite for the static app build (a new dev dependency, to confirm then).

## Decision

Not decided.
