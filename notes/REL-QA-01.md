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

## Terminal CI forensic audit — 2026-11-30

Run [46469350437](https://github.com/vibtoolshq/vib-mcp/actions/runs/46469350437), attempt 1, completed FAILURE. Tested SHA bfc23ce6fda57c5f64fc4a2e25b33af43d5d19eb, tree d336f540e9aef57c35244da6f9ccdb36fef3a107. All six terminal job logs independently reviewed.

| Job | Environment | Original | SEC | LIFE | CORE/A01 | REL |
| --- | --- | --- | --- | --- | --- | --- |
| 142026676004 | Linux x64 Node 20.20.2 | 32/32 | 20/20 | 16/16 | 32/32 | 7/8 |
| 142026676007 | Linux x64 Node 22.23.5 | 32/32 | 20/20 | 16/16 | 32/32 | 7/8 |
| 142026675730 | Windows x64 Node 20.20.2 | 32/32 | 20/20 | 16/16 | 32/32 | 7/8 |
| 142026675881 | Windows x64 Node 22.23.5 | 32/32 | 20/20 | 16/16 | 32/32 | 7/8 |
| 142026675234 | macOS arm64 Node 20.20.2 | 32/32 | 20/20 | 16/16 | 26/32 | 7/8 |
| 142026675732 | macOS arm64 Node 22.23.5 | 32/32 | 20/20 | 16/16 | 26/32 | 7/8 |

630/648 PASS, 18 FAIL, zero test skipped/cancelled/todo. All six scope preflight, engine-strict frozen install, typecheck, build, staging allowlist, dependency identity/audit and tracked integrity PASS. Original 192/192, SEC 120/120, LIFE 96/96, CORE/A01 180/192, REL 42/48. REL-01..07 all 6/6; original CORE-01 24/24 and A01-08 native contention both macOS jobs PASS. Prior four-job CORE-01/A01 acceptance remains historical PASS; expanded macOS fault qualification BLOCKED.

REL-08 fails all six at tests/release/rel-qa01.test.mjs:107 (regex /2.*invalid CLI usage/i). The exact SPEC sentence wraps between 'on' and 'invalid CLI usage'; dot does not match newline. Read-only evaluation of exact tested SPEC gives false, with newline normalized gives true. Confirmed documentation/test formatting mismatch, not wrong CLI exit code. Pre-CI static table review did not evaluate this assertion; record this oversight. Proposed fix: place the unchanged exit-code sentence on one line, preserve REL-08 assertion and CLI golden outputs.

macOS A01-02..07 each fail at core01.test.mjs:164:204 (assert.ok(report.injected>=1); Node22 generic false == true at same location). Six per OS/Node job. Fault matcher in mock-core.mjs uses lexical resolve(), while application mutationPath resolves parent with realpathSync(). macOS /var vs /private/var aliases are the leading hypothesis consistent with pre-lock security-read PASS and post-canonicalization fault misses. Actual path pair was not logged, so exact historical alias mismatch is not runtime-confirmed. Corrective proposal: normalize fixture parent via realpath and basename (also absent lock/temp path, no target dereference); explicit deterministic alias subcase, diagnostic counters and sanitized equality outcome, preserve all baseline/candidate injected-fault assertions and native checks. No production source patch justified by present evidence.

Dependency identity: all six npm ci --engine-strict and npm ls PASS; 147 registry lock entries. Direct versions: SDK 1.32.2, @types/node 26.6.6, esbuild 0.28.2, tsx 4.23.15, TypeScript 7.0.2. Runtime and full npm audit each PASS 6/6, exit 0, info/low/moderate/high/critical/total all zero, advisories empty. F-10 measured PASS; no universal security assurance.

Artifact inventory observed in all six logs:

| File | Platform | Bytes | SHA-256 |
| --- | --- | --- | --- |
| vib-mcp.mjs | All six | 765619 | 3dfa7a89490e1edf26996201b231a0d6d54da91da0b0e489bd1002229d07c76d |
| .env.example | Linux/macOS | 30 | 9883b5cd6febf4aff881014a5b2e0610488f0d8685cac7a7c89d76846d9157f4 |
| servers.json | Linux/macOS | 429 | 1879949236da6f2038b383ffc943d9cc667bc2aee0e534d61c6e184580c726d1 |
| .env.example | Windows | 31 | 6db7b9f61900ba313c435bb2d0be2cd2bbaa15662db271078f2d0948f04ef974 |
| servers.json | Windows | 449 | 95fc814f0430f564055f04c8baa9fb73a80cb09b426673ce4fc5341539a93cae |

Bundle hash equal across six jobs; template byte differences consistent with checkout line endings (not independently byte-normalized; per-job exact template parity PASS). Same-environment repeat build and direct POSIX execution PASS. Technical F-09 build/portability gates PASS; legal gate remains BLOCKED, copyright attribution and bundled notice obligations unverified. No LICENSE fabricated. F-11 documentation gate BLOCKED. F-12 candidate workflow/policy present, actual enforcement and all-job green qualification pending. No release authorization.

Scope reverified 24 approved changes (6 added, 18 modified), 42 original files unchanged, 66 tracked files. No application source, original 100 tests, dependencies, version, templates or existing workflows changed. Canonical and backup main refs unchanged. No post-CI code/test patch, rerun, merge, sync, protection enforcement, tag, release or deployment. REL-QA-01 BLOCKED; production NO-GO.

Proposed REL-QA-01-A01 corrective scope (requires explicit approval): tests/core/mock-core.mjs, tests/core/core01.test.mjs (alias diagnostics and deterministic subcase only), tests/release/preflight.mjs, .github/workflows/rel-qa01-ci.yml (fresh run only), project/SPEC.md (formatting only), notes/REL-QA-01.md, notes/README.md, notes/MANIFEST.md, project/REL-QA-01-EVIDENCE.md, project/README.md, project/MANIFEST.md. Preserve all 108 top-level cases and original assertions; six-job 648/648 plus dependency audits; no application source, build or lockfile changes. License/notice decision remains separate mandatory distribution gate; no unverified holder. FINAL-01 cannot be declared fully ready before reconciliation.

## REL-QA-01-A01 approved scope lock

Parent 684a486963f12df4a52a3fdbfcaa36d873433c5f / f05a0c15d9c97ba009d5c2c1882cddcb44aca80a. Historical REL run 46469350437 preserved (630/648, 12/12 clean audits). Exact 11 writable paths:
- tests/core/mock-core.mjs
- tests/core/core01.test.mjs
- tests/release/preflight.mjs
- .github/workflows/rel-qa01-ci.yml
- project/SPEC.md
- notes/REL-QA-01.md
- notes/README.md
- notes/MANIFEST.md
- project/REL-QA-01-EVIDENCE.md
- project/README.md
- project/MANIFEST.md

Fixture-only canonical parent matching, preserve final basename and absent lock paths; deterministic alias reproduction with frozen lexical matcher and unchanged production mutation source, both baseline and candidate, sanitized path-equivalence diagnostics. Preserve existing 108 top-level tests and all assertions. SPEC formatting-only sentence join, existing REL-08 immutable. One fresh six-job CI on existing qa/rel-qa-01, 648/648 and 12/12 audits required. All application source/build/deps/lock/version/templates/other workflows immutable; no main/backup/protection/release/deploy or automatic rerun. License and notice gate BLOCKED. Technical closure only after actual evidence.

## REL-QA-01-A01 implementation and pre-CI review

Only test fixture parent identity matching changes: use captured realpathSync on existing parent and preserve basename, never dereference target or absent lock; Windows lexical case handling retained. Explicit synthetic directory alias (symlink/junction) demonstrates different lexical paths and same canonical parent for frozen and candidate source across stat, lock-open, locked-read, rename and lock-unlink; all original injected fault, error-code, final-state and cleanup assertions retained. Each comparison logs sanitized match/injection counters, no private paths. Normal unaliased cases remain unchanged except added diagnostics. Historical macOS actual path pair was absent; CI counters will determine whether natural alias matches occur. All 32 CORE/A01 top-level tests remain; 108 per job, 648 total. SPEC exit sentence joined across the single newline; whitespace-normalized contract identical, all three existing regex assertions statically PASS. REL-08 itself untouched. Workflow only fresh phase names; six-job matrix, pinned Actions, full checkout, engine-strict install and audit gates retained. No application source/build/dependency/version/template change. Runtime evidence NOT RUN until new CI. Legal attribution and bundled notice assessment BLOCKED; no LICENSE or release. Main/backup protection unchanged, no automatic rerun or publication.

## BASELINE-02 freeze observation

Existing A01 run 46471086869, attempt 1, tested SHA 786686623436e6f7c79efa253f942dd6faebb3d9, tree 71b849261a5063bb6c39ba22264b6d090bb5559f: run API queued/conclusion null; five terminal job logs independently verified 540/540 PASS, zero failed/skipped/cancelled/todo, 10/10 clean audits. macOS Node20 job 142032813041 queued, 108 planned tests and two audits outstanding. Normal macOS Node22 canonical/lexical mismatch counters positive in post-lock fault stages; all 45 explicit alias comparisons in five completed jobs passed. Exact historical path strings absent. No formal closure. See project/BASELINE-02.md for full immutable observation and exact resume protocol. Legal gate BLOCKED. No CI rerun or source modification.

## REL-QA-01/A01 formal technical closure — 2026-11-30

Existing [run 46471086869](https://github.com/vibtoolshq/vib-mcp/actions/runs/46471086869), attempt 1, exact SHA `786686623436e6f7c79efa253f942dd6faebb3d9`, tree `71b849261a5063bb6c39ba22264b6d090bb5559f`, terminal SUCCESS at 17:25:50Z. All six job logs and steps reverified before FINAL-01. Linux20 142032812423; Linux22 142032813159; Windows20 142032812907; Windows22 142032812973; macOS20 142032813041; macOS22 142032813129. Each 32 original +20 SEC +16 LIFE +32 CORE/A01 +8 REL =108/108; total 648/648, zero fail/skipped/cancelled/todo. Twelve runtime/full audits exit 0 with all counts zero. All scope/install/typecheck/build/stage/tracked checks PASS. Bundle 765619 bytes, SHA256 `3dfa7a89490e1edf26996201b231a0d6d54da91da0b0e489bd1002229d07c76d` all six. 60 ordinary and 50 explicit alias paired comparisons PASS, natural mismatch counters positive on both macOS jobs for five post-canonicalization stages. Exact historical path strings absent; mechanism supported, no retrospective literal-pair claim. REL-08 PASS all six. Prior 630/648 FAILURE remains historical. BASELINE-02 queued observation remains immutable. Freeze head `7d5aee6af5cd6651f68f3ce9ded9d19381352529` contains only 9 Markdown changes from tested SHA. **REL-QA technical CLOSED**; F09 legal and F12 enforcement not closed. FINAL-01 changes create a new candidate and require new evidence; do not reuse old artifact hash as final.
