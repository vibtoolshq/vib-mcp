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

## Terminal CI audit — 2026-11-30

Run [46463963857](https://github.com/vibtoolshq/vib-mcp/actions/runs/46463963857), attempt 1, completed FAILURE. Tested SHA de05e83bcfd0135b778ae7a872257fd36e8aa330, tree 4b06228996163855c22d41e99bd813782b947b87. Four jobs reverified.

| Job | Environment | Original | SEC | LIFE | CORE |
| --- | --- | --- | --- | --- | --- |
| 142007441795 | Linux Node 20 | 32/32 | 20/20 | 16/16 | 24/24 |
| 142007442298 | Linux Node 22 | 32/32 | 20/20 | 16/16 | 24/24 |
| 142007442280 | Windows Node 20 | 32/32 | 20/20 | 16/16 | 23/24 |
| 142007442411 | Windows Node 22 | 32/32 | 20/20 | 16/16 | 23/24 |

366/368 PASS, 2 FAIL, zero skipped/cancelled/todo tests. All four scope preflight, install, typecheck, build, stage, tracked integrity PASS. Original 128/128, SEC 80/80, LIFE 64/64, CORE 94/96. F-05, F-07, F-08 measured target cases pass; F-06 remains OPEN. Formal CORE-01 acceptance BLOCKED. Original test #14 passes all jobs but does not override focused failures.

- Windows Node 20 CORE-09 mixed adds/removes: unexpected exit 1 instead of 0, duration 1010.6205 ms, core01.test.mjs:65. 
- Windows Node 22 CORE-08 concurrent removes: unexpected exit 1 instead of 0, duration 708.1745 ms, core01.test.mjs:62.
- Both tests assert child exit before final state checks; failing child stderr and final config state are absent from logs. Actual errno, failed operation and data-loss status UNKNOWN. Do not call a hypothesized fix confirmed.
- Static audit: CLI collectConfigSecrets reads config before mutation lock; mutationPath checks target before lock; exclusive open handles only EEXIST; rename and unlink are one-shot. Windows sharing/rename/delete-pending contention or pre-lock read/stat race are plausible hypotheses, not verified RCA. Need safe synthetic per-child diagnostic stage/errno, final state reconciliation even on failure, deterministic transient fault tests, bounded retries only on confirmed transient failures, preserve security and atomicity. Never reapply committed mutation blindly; never unlink destination as rename workaround or steal lock.
- Original candidate 23 paths (37 old files unchanged, 60 tracked files). Existing 68 tests and SEC/LIFE source boundaries preserved. No post-CI source patch, no rerun, no unrelated modifications. Production NO-GO.

Next proposed CORE-01-A01: Windows F-06 mutation compatibility and diagnostic recovery only; owner approval required before any source or test change/new CI. Keep REL-QA-01 blocked until 368/368 gate and any new focused recovery gates pass. Preserve historical run and assertions.

## CORE-01-A01 approved scope lock

Parent cb72d2e8b7442a09fab9f4849f9f5937562fdfc1 / tree 41a26858ef226beb3959df783f5e590ce8a73000. Canonical/backup main parity, all four historical single-attempt runs verified. Preserve Run 46463963857 (366/368). Only F-06 Windows concurrency. Exact 18 permitted paths (conditional CLI only for demonstrated pre-lock/diagnostic issue; subset permitted):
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
- project/blueprint/modules.md
- project/blueprint/functions.md
- project/blueprint/data-flow.md
- docs/configuration.md

Original Windows errno unknown; deterministic baseline fault injection and native concurrency diagnostics required. Preserve all 92 original cases and assertions, prior SEC/LIFE boundaries, atomic rename (never delete destination), no unsafe stale lock takeover or whole mutation replay. Bounded retry only on demonstrated transient operations and allowlisted codes; terminal failure diagnostics sanitized. Exactly one fresh four-job CI on existing fix/core-01; no automatic rerun or source patch afterward. Require all 368 original executions plus new recovery gates PASS; otherwise BLOCKED. No main/backup/release/deploy. Production NO-GO.

## CORE-01-A01 implementation checkpoint

Candidate corrective scope: F-06 only. Historical run 46463963857 failed CORE-08/09 with exit 1 and no child errno; exact historical RCA remains unverified. Static failure paths: pre-lock security read, pre-lock stat, exclusive open, locked read, one-shot rename and lock unlink. Candidate uses single-operation bounded retry (EBUSY; Windows EPERM/EACCES) with 750 ms retry budget; exclusive lock acquisition 5 s; target checked under lock; strict mutation-only secret collection; same flushed temp for rename; await lock ownership through I/O; do not retry entire mutation or delete destination. Error after possible commit reports need to inspect state. No stale lock takeover. Nonmutation collection and SEC/LIFE behavior retained.

Pre-CI review: tests CORE-07/08/09 retain all success and final-state assertions, with sanitized child diagnostics and reconciliation before assertion. All prior 92 cases preserved; add A01-01..08. Six deterministic fault comparisons use actual frozen config source and candidate; permanent/exhausted rename failure verifies original bytes and cleanup; native frozen CLI bundle and repaired CLI each run repeated mixed/remove stress. Native baseline failure is observational, not required to happen on every run; synthetic faults prove only the injected failure mechanisms. No actual execution claimed before hosted CI. Expected 100 tests/job, 400/400 PASS, including original 368 and 32 additional. One authorized fresh four-job run only; preserve historical result. No source change after run or automatic rerun. Production NO-GO pending acceptance.
