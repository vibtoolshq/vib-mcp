# CORE-01 — approved scope lock

Development parent 8328e7386f4489c16ef9d1f27acd2faeada2a1d8; tree a2d89719c999026442300f22cff056c6338aef99. Canonical/backup refs and shared main tree verified. LIFE-01 targeted accepted 240/272, prior SEC/LIFE suites 80/80 and 64/64. F-06 intermittent #14 not fixed.

Exact 23 writable paths:
- src/client.ts
- src/config.ts
- src/cli.ts
- tests/core/core01.test.mjs
- tests/core/mock-core.mjs
- tests/core/preflight.mjs
- .github/workflows/core01-ci.yml
- notes/CORE-01.md
- notes/README.md
- notes/MANIFEST.md
- project/CORE-01-EVIDENCE.md
- project/README.md
- project/MANIFEST.md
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

F-05–08 only. Shared operation deadline, max 1000 pages, repeated/invalid cursor rejection. Cross-process exclusive lock (5s bounded acquisition, no unsafe stale takeover), same-directory temp flush/rename, preserve raw root/unrelated server fields; same-name replacement. HTTP(S) URL and 1..2147483647 ms integer timeout validation, usage exit2/runtime exit1, standalone help/version. Preserve existing SEC/LIFE code boundaries, 68 tests, dependencies/spec. Pre-CI focused source/diff review, fix in-scope defects before one CI. Four hosted jobs Linux/Windows Node20/22, 92 tests/job; require 368/368 PASS. No source patch after CI or automatic rerun; docs-only evidence; no main/backup/release/deploy. Production NO-GO.
