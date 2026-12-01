# Release Structure and Rules

This document governs versioned portable artifacts. The current build output
is staged under `dist/.vib-mcp/`; no versioned release is created until the
forensic audit and bug-fix pass is complete and a release is explicitly
authorized.

## Release Folder Structure

Each release is a versioned snapshot under `release/<version>/`. The only
published files are the portable bundle and its safe configuration templates:

```text
release/
├── v1.0.0/
│   └── .vib-mcp/
│       ├── vib-mcp.mjs
│       ├── servers.json
│       └── .env.example
└── v1.1.1/
    └── .vib-mcp/
        ├── vib-mcp.mjs
        ├── servers.json
        └── .env.example
```

The version directories above illustrate the required layout. Do not create
them until the release gate has been satisfied.

## Strict Release Rules

- **No premature release:** Do not create `release/` or any versioned release
  artifact before the full forensic audit and bug-fix pass is complete and
  release creation is explicitly authorized.
- **Semantic versioning:** Name each version directory `vMAJOR.MINOR.PATCH`.
  Never overwrite or modify an existing version folder after publication.
- **Mandatory pre-release gate:** All of these checks must pass before a
  release is created:
  1. `npm run typecheck` completes with zero errors.
  2. `npm run build` succeeds cleanly.
  3. The full forensic audit and bug-fix verification are complete.
  4. The bundle is tested outside `node_modules/` with `--help`, `--version`,
     `servers`, `add`, `remove`, and live or mock MCP calls.
  5. The release contents are confirmed to contain no `.env` or other secret
     files, and no real tokens.
- **Portable contents only:** Include exactly `.vib-mcp/vib-mcp.mjs`,
  `.vib-mcp/servers.json`, and `.vib-mcp/.env.example`. Do not include source,
  `node_modules/`, real `.env` files, logs, or unrelated files.
- **Never stage or publish secrets:** `servers.json` may contain environment
  placeholders, but credentials belong only in the consumer's ignored
  `.vib-mcp/.env` or process environment. Never copy a populated `.env` or
  real token into `dist/` or `release/`.
- **Keep versions immutable:** Never replace the contents of an existing
  version directory. Use a new version directory for a new release.
- **Preserve layout:** The bundle and both configuration files must be inside
  the `.vib-mcp/` directory at the root of each version directory.
- **Keep staging separate:** `dist/.vib-mcp/` is build output, not a release.
  The build command must not create or modify any files under `release/`.
- **No automatic release creation:** Normal development and build commands
  must never create or populate `release/vX.Y.Z/`. Create release folders only
  after the gate above and explicit user authorization.

## Release Gate

Before a release is cut, record completion of the forensic review, resolve
confirmed defects, satisfy every pre-release gate above, inspect the portable
contents for accidental secrets or dependencies, and obtain explicit
authorization to create the versioned artifact. Until then, changes remain in
the source tree and `dist/` only.

## REL-QA-01 delivery policy (candidate; enforcement separately authorized)

- Build with `npm ci --engine-strict`, typecheck, clean staging qualification and standalone synthetic MCP smoke on Linux, Windows and macOS with Node 20/22. A build must fail on unexpected staging files or links without deleting unrelated data; repeat-build byte identity is measured within the same environment. Record SHA-256 and byte length of the exact three staged files, not a publication artifact.
- Audit runtime and full installed dependencies with actual registry reports; require zero advisories or separately approved remediation and new evidence. Unavailable evidence is BLOCKED. Record toolchain and locked package identities. No dependency changes in this phase.
- Legal gate: package metadata declares MIT, but no verified copyright attribution or complete bundled third-party notice assessment is present. Do not invent ownership. Require owner-verified attribution, applicable LICENSE and required third-party license/notice handling before distribution. The three-file portable layout remains unchanged; if obligations require extra release files or notices, obtain explicit contract approval first.
- Candidate qualification must use exact immutable parent/tree, pinned Actions, read-only workflow permissions and required all-job success, with prior regressions retained. Proposed future canonical main protection: require PR review, current-head successful qualification checks, no force pushes/deletion and no bypass without owner authorization; use a separately approved PR-triggered gate before enforcement (candidate workflow alone does not establish main PR protection).
- Final acceptance must verify exact source/tree, reconcile open findings, obtain merge approval and verify canonical main readback. Only after explicit sync approval mirror the accepted tracked tree canonical → backup with non-force commits and verify every path/mode/blob. Never assume commit histories match. Do not create release dirs/tags or publish during qualification.
- Canonical and backup main were verified unprotected at REL-QA-01 planning. This policy does not change settings. Actual protection, merge, synchronization and publication remain separately approved gates.

## FINAL-01 notice and delivery qualification

The three-file portable layout is unchanged. During development build, esbuild metafile input identities map to exact frozen package-lock paths; installed manifests and license files supply verbatim normalized notice text, embedded as JavaScript line comments after the bundle. Independent CI audit discovers inputs again, checks installed versions/license metadata, enumerates named legal files and verifies each text hash and presence. No additional staged file. Project LICENSE, when actually verified and present, is also embedded. Missing project attribution is explicitly marked non-distributable in development builds; technical success does not waive this gate. Do not publish a bundle with missing attribution. Actual license-text review and any nonstandard embedded notices must be reconciled before distribution. No notice claim based solely on SPDX metadata.

Delivery governance proposal: a future separately approved PR-triggered qualification workflow must test the actual intended merge tree or exact head plus base reconciliation, retain all six environments/checks, use read-only permissions, and never require secrets. The current branch-scoped push workflow is not a main required check. Configure required reviews/checks and disallow force/deletion only with owner authorization; merge canonical first, verify exact tree, then separately sync backup. Publication requires owner attribution, actual notice compliance and explicit approval. No enforcement or merge in FINAL-01.

### FINAL-01 terminal licensing update

Owner confirmed Copyright (c) 2026 VibTools and MIT. [LICENSE](../LICENSE) and [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md) now record the project license and measured dependency inventory. Run 46485422403 passed 648/648 and 12/12 audits, including notice checks in six environments, before the LICENSE addition. The next distribution candidate must verify the actual LICENSE-inclusive bundle; the prior SHA-256 does not apply. No automatic extra CI, merge, enforcement or release. See FINAL-01-EVIDENCE.md for exact evidence and limitations.

## FINAL-DELIVERY-01 — Qualification preparation

Approved baseline `17a1f28d82a36d78196adf8c00483ecccd147232`, tree `6ee5ad79a3467e4e47ddb9b9de95d618a585b9c2`. Canonical main remains `e43fefd1695103ce7f9d353adb2ea3f4060f7376`. Existing FINAL-01 evidence retained. PR-only workflow checks actual merge SHA/tree and event parents; initial delivery requires exact frozen parent and scope, source/build/test assertions unchanged. Future PRs still verify actual merge identity rather than hardcoding the initial parent forever. Mandatory MIT embedding and exact committed notice index equality added to independent audit. Pinned upload-artifact v4.6.2 retains each successful environment's exact dist/ tree including hidden .vib-mcp/.env.example. No artifact published until verified. One PR run only. Main protection, review, merge, release commit/tag, backup sync and BASELINE-03 terminal freeze remain pending. The connected GitHub interface exposes no admin protection or release/tag write operation; artifact ZIP must be independently retrieved and verified. If adding tracked release/docs changes would stale the PR checks, STOP; do not bypass review/current-head qualification or automatically run another CI. No runtime behavior changes.

## Official v1.0.0 release candidate — prequalification freeze

Existing run [46491034985](https://github.com/vibtoolshq/vib-mcp/actions/runs/46491034985) terminal SUCCESS; head `24f2ba288ca2d29b5e904dec7d5c52d323f9cbd7`, synthetic merge `bd4e98070184fffe2a72a1fc0ea4cb0fa1301575`, tree `9d052602434649a510870a4556dea6f3289298a5`, 648/648 and 12/12, six environments, 18 dependency texts/262 inputs plus project MIT. Independently reverified actual six downloaded ZIPs, CRC, three regular files, all embedded notice hashes and normalized template parity. Selected Ubuntu Node22 artifact 15411373538, ZIP SHA256 `02f469434486e438f08abcfc32ddaa585472aec88069c04e454d1b92ce8219f0`; release files are exact bytes (bundle executable mode 100755).

| File | Bytes | SHA256 | Git blob |
| --- | ---: | --- | --- |
| `.env.example` | 30 | `9883b5cd6febf4aff881014a5b2e0610488f0d8685cac7a7c89d76846d9157f4` | `7e7eef7cefeed6006d8ace94aed8c4b796ccdffd` |
| `servers.json` | 429 | `1879949236da6f2038b383ffc943d9cc667bc2aee0e534d61c6e184580c726d1` | `a64ca46fd4261c9d86880f28c19d6ec8d23fb98b` |
| `vib-mcp.mjs` | 793420 | `500b80a2921699b879328574fc3133040adc3c3b3dfd1c54698edebb31e2adc2` | `5b5fdb6b2d3f2698faa59edc3c66c7094f39cd6a` |

Approved expanded 18-file scope. One new PR qualification is authorized, exact direct child of previously qualified head. Prior preflight scope remains checked; all original 108 tests unchanged. Fresh builds must match tracked release snapshot, Windows template CRLF normalized only. New main-only publication workflow checks actual merged PR, exact head/base/tree, six passing current checks, all terminal job counts/audits/license/notice and artifact hashes, independent current-head review; protected-main and immutable-release admin-read gate before publication. Use classic main branch protection with strict six GitHub Actions checks (app 15368), at least one independent approval, dismiss stale approvals, enforce admins, no bypass/force/deletion. Owner must enable immutable releases and configure repository-scoped Administration **read-only** fine-grained token as `RELEASE_POLICY_READ_TOKEN` for policy verification only. No token in PR workflow or logs. Publication job has contents write only for release operations and actions read for retained artifact; no rebuild, duplicate tag/release or overwrite. Draft asset bytes verified before publication. Actual terminal qualification, merge, publication and backup parity are pending, not claimed. Record terminal evidence in PR/release metadata without modifying qualified Git tree. No new development phase.

## FINAL-DELIVERY-01 — approved native tag release simplification

Frozen parent `0a8fd795b8ad2d48260312949eb4b4d4615d4c23`, tree `dfb29f89f2230d96550588f1287107f503982b6a`; run 46512751656 attempt 1: 648/648 tests, 12/12 clean audits, all six jobs PASS. Owner authorized replacing the custom administration policy secret with native GITHUB_TOKEN and a tag-push trigger. Exact five-path scope: `.github/workflows/release-v100.yml`, `tests/release/final01-preflight.mjs`, `notes/FINAL-01.md`, `project/FINAL-01-EVIDENCE.md`, `project/RELEASE.md`. All remaining paths and original 108 tests, source, dependencies and release files are immutable. Preserve historical acceptance records. One fresh six-job PR qualification is necessary for the new HEAD under strict branch protection; no redundant run. Before merge/tag, verify actual main protection, independent current-head approval, immutable releases and exact artifact bytes using existing authenticated administration access. Push a lightweight `v1.0.0` tag from authenticated Git CLI pointing to the actual accepted main merge; the tag triggers the native workflow, not a workflow-generated tag. Workflow verifies merged PR, current qualification, tag/main/merge identity and protected main, retained original ZIP and current artifact; publication uses only built-in token with narrowly scoped permissions, verifies draft assets before publishing and immutable release after publication. No custom PAT, no source change, no rebuild at publication, no self-approval, no overwrite. The preceding historical main-push/PAT instructions are superseded for this delivery only. Final evidence via PR and release metadata. Implementation and new qualification are pending until verified; no release claimed.

## FINAL-DELIVERY-01 — security preparation accepted; final candidate pending

Preparation run [46608521071](https://github.com/vibtoolshq/vib-mcp/actions/runs/46608521071), head 02a40815d0f9eaef72732bf1ccecba803eb5a2e7, tree 70f1bbe3921e9a541bf100cad1870cef3299ca50: Linux and Windows Node 22 terminal SUCCESS, direct and Windows batch compatibility PASS, four dependency audits zero vulnerabilities, 18 packages/18 notice files/262 inputs, matching bundle SHA256 b12cead4e01375ab4d3e035343639cbc3b3fc616a7b8505e4fb005a0ea8d8ae0. Selected artifact 15466638191, ZIP digest 0c925e2ed9a9b8fec4f3ef596619883660c53378f75c1445a9dd64d6febe2072; independently downloaded through authorized RDP CLI, CRC, regular three-file layout, executable mode, original template hashes and bundle verified; 795198 bytes, Git blob 9b0dd3893abdf7c1da9c85c4ea18e1de0cec1bf2. No local build. Scope maximum 11 paths against 0dd747bd52ba421474618655a9a61681e110ff2f. Final candidate restores six required names and all 108 tests, strict notice and committed artifact equality; added focused compatibility check. Publication must use final accepted Ubuntu Node 22 ZIP only; original vulnerable ZIP remains historical, forbidden for publication. No new PAT, independent approval and protection/immutable policy verification still required. No merge/tag/release until final qualification passes; terminal evidence via PR/release metadata.

## FINAL-DELIVERY-01 — owner-authorized solo-maintainer policy

The owner selected Option B explicitly, replacing mandatory independent PR approval for this solo-maintainer repository with owner-authorized normal merge after all six current-head checks pass. Recorded prior to changes in PR #1 comment 7306067773. Frozen parent 7a3bc945b4f5661e4512907e6e2ae61729f82c44, tree 8499c4babdbf9f6fe3fe51fd144e1cb2ec345f95; run 46609036328 terminal SUCCESS: 648/648 regressions, 12/12 audits zero vulnerabilities, all six compatibility and legal checks; prior archive 15466938679 independently verified. Exact five-path policy amendment only: .github/workflows/release-v100.yml, notes/FINAL-01.md, project/FINAL-01-EVIDENCE.md, project/RELEASE.md, tests/release/final01-preflight.mjs. All other files and three release bytes/modes unchanged. No fake review or self-approval; unresolved changes requests still block publication. Keep strict six required checks (GitHub Actions app 15368), admin enforcement, no force/deletion, immutable releases and current-head provenance. One necessary fresh qualification after this change; only then remove mandatory review protection via authenticated administrative API, verify policy, merge normally without admin override, push v1.0.0 tag and verify automatic publication of final qualified Ubuntu Node22 ZIP. No new phase, branch, PR, custom PAT, local build or redundant CI. Previous mandatory independent approval instructions are superseded only by this explicit owner policy amendment. Final delivery remains pending until terminal publication and backup parity are verified.

## FINAL-DELIVERY-01 — publication metadata correction (post-release maintenance)

Owner-approved exact five-path Scope Lock recorded in PR #1 comment 7306634083. Baseline 7035b61af791a02d2b69e32e9c6c526101c33bbf, tree ebe9b9f6604c634fe8651b5ad4637d4cfd5bc567; immutable release 464513490 published 2026-12-01, tag unchanged. Automatic run 46612927954 failed on transient post-merge Actions association: run 46612266917 now returns pull_requests: []. Manual publication recovered using six durable log identities and exact merge parent/tree plus all other technical and artifact checks. Corrected validator now runs after those durable checks and requires six exact identities, exact synthetic merge parents/tree, and rejects every contradictory or malformed nonempty association. Empty or omitted association accepted only with durable evidence. New focused test executes the exact embedded Python validator, including absent/valid/conflicting metadata and missing/mismatched durable evidence. Existing six required check workflow and all 108 original tests unchanged; separate focused test is necessary because the existing matrix does not discover the new file. One protected PR qualification for this maintenance commit, not a new release build or version. Do not rerun historical publication, move tag, edit immutable assets or generalize version-specific workflow. Record actual test and merge evidence in PR comments after acceptance to avoid stale qualification. No new phase. Existing v1.0.0 tag remains on the published commit; this is a main-branch source correction, not a retroactive change to historical tag workflow.
