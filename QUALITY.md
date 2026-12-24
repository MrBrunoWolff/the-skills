# Quality validation

Run `node scripts/quality.mjs` before committing or opening a PR. CI runs the
same dependency-free metadata and syntax checks and existing helper tests. No application build or package audit applies
to this repository. Use Bun 1.5.0 for helper tests and Node 24 for scripts.

The code stage runs Bun lint with warnings denied on first-party scripts and tests, including skill helpers. These dependency-free repositories have no package graph or React application to scan.
