# REL-QA-01 — approved scope lock

Baseline 4428a5ca0cddbcf158d8082654897f1f89886735 / b5cb1996b99caf06116f8f3d824d986ea3894e0c; CORE-01/A01 400/400 PASS. Canonical/backup main exact tree parity verified. F-09–12 only. Exact 25 allowed paths (LICENSE conditional):
- build.mjs
- LICENSE
- README.md
- .github/workflows/rel-qa01-ci.yml
- tests/release/rel-qa01.test.mjs
- tests/release/preflight.mjs
- tests/release/audit-dependencies.mjs
- notes/REL-QA-01.md
- notes/README.md
- notes/MANIFEST.md
- project/REL-QA-01-EVIDENCE.md
- project/README.md
- project/MANIFEST.md
- project/RELEASE.md
- project/SPEC.md
- project/blueprint/README.md
- project/blueprint/MANIFEST.md
- project/blueprint/files.md
- project/blueprint/modules.md
- project/blueprint/functions.md
- project/blueprint/data-flow.md
- docs/README.md
- docs/MANIFEST.md
- docs/cli-commands.md
- docs/configuration.md

Preserve src/**, prior 100 cases, lock/deps/version/templates, existing workflows and historical reports. Build reject unexpected/nonregular staging entries without deletion; regular safe output files only; POSIX executable. Test disposable stale/symlink/hardlink fixtures, repeat build and hashes, standalone safe synthetic smoke, Markdown contract tables. Audit installed versions/engines and runtime/full npm advisories, fail closed on nonzero advisory or unavailable/malformed evidence. One push-triggered six-job Ubuntu/Windows/macOS Node20/22 CI, 108 tests/job, 648 PASS required. MIT declaration verified; actual copyright ownership must be established independently before LICENSE creation, not inferred from account/commit author. Branch policy design only; no settings changes, main merge, backup sync, release/tag/deploy or automatic rerun. Production NO-GO. No personal PC/VPS builds.

## Pre-CI implementation review

Build validates dist and .vib-mcp directory identities and allowlists (unexpected sibling entries rejected too), validates template parent/files, rejects links/nonregular outputs and sets mode 0755 on POSIX. Repeated validation before writes and after staging; exclusive directory control assumed, no destructive cleanup. Test REL-02 additionally covers outer dist stale content. Eight new tests and one six-job workflow prepared. Static Markdown table/command checks PASS; exact existing source/test/dependency preservation to be verified before push. Full checkout permits frozen CORE A01 comparison; engine-strict npm ci, npm ls and runtime/full audit required. MIT copyright attribution unavailable, no LICENSE created; legal/notice gate remains explicitly BLOCKED even if technical CI passes. No legal ownership inferred from repository login. No application changes or actual governance enforcement.
