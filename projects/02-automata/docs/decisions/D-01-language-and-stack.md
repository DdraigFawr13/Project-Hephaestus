# D-01: Language and stack

- **Status:** Accepted (2026-11-29, Morgan, language comparison form)
- **Due:** M0
- **Date decided:** 2026-11-29

## Context

From CHARTER.md section 7. O-4 asks for a static page with no installation; AUT-NFR-001 asks for no server component.

## Options

- (a) TypeScript static app.
- (b) Python library with a notebook front end.
- Added in the comparison: (c) Python in the browser (Pyodide); (d) Rust compiled to WebAssembly with a TypeScript screen; (e) TypeScript as an installable web app (home-screen icon, offline use); a native app-store app was set aside.
- Comparison form, with measurements: https://claude.ai/artifact/TQfoy4Nrz8GdreH9YYFYqv

## Tradeoffs

Reach and no-install use (a) versus speed of numeric work (b).

## Recommendation

(a) TypeScript. Why:

- O-4 and AUT-NFR-001 ask for a browser tool with no server. Option (b) needs a notebook host or a Python-in-browser runtime, which adds a large download or an install.
- The M0 numeric work is small: 720 samples per revolution at 0.5°. The full M0 test suite runs in about 0.2 s (measured 2026-11-29), so numeric speed is not a constraint.
- One language for the library and the UI keeps AUT-NFR-002 (pure library) simple: `camwright/core/` is imported directly by the app.

Tooling built in M0: TypeScript 5.9.3 checked with `tsc --noEmit`, run directly by Node 22.23.5 type stripping, tested with the built-in `node:test` runner. No runtime dependencies. Proposed for M2: Vite for the static app build (a new dev dependency, to confirm then).

## Decision

(e) TypeScript as an installable web app.

- Language: TypeScript for the library and the app, as built in M0. No change to M0.
- The tool is a static web page that also installs to a phone home screen and works offline. Install support (manifest and offline cache) is added at M2, when the tool has a screen. The plain link keeps working without installing.
- Independent check: a separate Python calculation checks each milestone's worked example once, with the result recorded in that milestone's work log. It is not run in CI.
- M2 screen build approach (plain TypeScript or a UI framework): decided at M2, from an approved mock-up.

Why: the only options that open on a phone with no install are A, C, D and E. A and E download 2.5 KB of maths against 6.3 MB or more for C (measured 2026-11-29). E adds offline use for the workshop at small cost. A native app was set aside because it would lose the phone, which is where Morgan works, and E already gives offline use.
