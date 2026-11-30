# BASELINE-02 — Current development forensic freeze

**Snapshot date:** 2026-11-30 (UTC; CI timestamps).  
**Classification:** immutable evidence checkpoint of a pending qualification candidate, NOT final acceptance, NOT main or a release.  
**Resume decision:** STOP new feature/fix work. Audit existing REL-QA-01-A01 run to terminal state first. Publication NO-GO.

## 1. Exact identity and precedence

| Item | Value |
| --- | --- |
| Canonical | https://github.com/vibtoolshq/vib-mcp |
| Backup (tracked-tree mirror only) | https://github.com/JILLU-Games/vib-mcp-client |
| Working branch | qa/rel-qa-01 |
| Frozen candidate / tested SHA | `786686623436e6f7c79efa253f942dd6faebb3d9` |
| Frozen candidate Git tree | `71b849261a5063bb6c39ba22264b6d090bb5559f` |
| Candidate direct parent | `684a486963f12df4a52a3fdbfcaa36d873433c5f` |
| Parent tree | `f05a0c15d9c97ba009d5c2c1882cddcb44aca80a` |
| Last fully accepted technical candidate (four-job CORE/A01) | `0d4ae33fd4f5c23153c66019e77f461214b8f088` |
| Accepted CORE documentation head / tree | `4428a5ca0cddbcf158d8082654897f1f89886735` / `b5cb1996b99caf06116f8f3d824d986ea3894e0c` |
| Canonical main | `e43fefd1695103ce7f9d353adb2ea3f4060f7376` |
| Backup main | `aae15d850211072ee717c4afe4ce1de6e4add9dc` |
| Shared main tree | `457d0e304b1bcdfff46b9ab4a6bec785aa600e5c` |
| Frozen candidate inventory | 66 blobs, 15 directory tree entries, 81 recursive entries, not truncated |
| Main inventory | 33 blobs; complete path/mode/blob comparison exact across both repos |

The documentation-only freeze commit is a direct child of the candidate. Its own SHA/tree cannot be embedded in this file without self-reference; resolve it with git log for the first addition of project/BASELINE-02.md and verify its parent. Do not mistake the freeze commit for the CI-tested SHA. Use the latest authorized branch head as the next work base only after verifying any intervening commits. Read this checkpoint first for current state, then historical [BASELINE-01](BASELINE.md), [findings](FORENSIC-FINDINGS.md), [mission](MISSION.md), [locked specification](SPEC.md), [release rules](RELEASE.md), and phase evidence. Historical OPEN labels are dated observations, not current status. This snapshot is point-in-time; later CI outcomes must be read live, never inferred from this file.

## 2. Branches and delivery state

| Branch | Commit at freeze | Protection flag |
| --- | --- | --- |
| `fix/core-01` | `4428a5ca0cddbcf158d8082654897f1f89886735` | unprotected |
| `fix/life-01` | `8328e7386f4489c16ef9d1f27acd2faeada2a1d8` | unprotected |
| `fix/sec-01` | `8adf45cbfd17ee9014524d1114b5e1546a4f878b` | unprotected |
| `main` | `e43fefd1695103ce7f9d353adb2ea3f4060f7376` | unprotected |
| `qa/baseline-qa-01` | `6f1ab6290301272d9fbb4f8305e82f6ee9053496` | unprotected |
| `qa/rel-qa-01` | `786686623436e6f7c79efa253f942dd6faebb3d9` | unprotected |

Both main branches unprotected. Canonical tag refs and GitHub releases returned empty, open pulls returned empty (all-state query not supported by connector). No claim that no historical closed PRs exist. No tracked LICENSE or release directory in candidate. Main trees are equal, not equal to current development tree. No merge, mirror sync, branch enforcement or publication authorized by this freeze. No Git tag created. Dist is ignored; observed CI inventory is not an uploaded/released artifact.

## 3. Product and implementation contract

- Package vib-mcp-client@1.0.0, ESM, Node 20+ target, TypeScript strict ES2022/NodeNext/noEmit. CLI commands servers, list, describe, call, ping, add, remove; standalone help/version. Exit 0 success, 1 runtime, 2 usage. JSON stdout/stderr contract; --max-chars default 8000 call text only (0 disables); timeout default 30000 ms, integer 1–2147483647, per-server override; separate connection and operation budgets, shared ping fallback deadline, bounded cleanup max 5000 ms. No guarantee of overall process duration or remote side-effect cancellation.
- Supported MCP transports Streamable HTTP, legacy SSE, stdio. Stdio config trusted, not sandboxed; minimal default env plus explicit overrides, suppressed child stderr. Known credential variants sanitized; fixed JSON keys/types preserved, key collisions fail closed. Unknown secret detection not guaranteed.
- src/types.ts: typed server/global/resolved config contracts. src/config.ts: resolution, env parsing/interpolation, strict URL/timeout validation, known secret collection/masking, raw read/modify/write and async lock-owned atomic mutation. Canonical parent, regular singly linked target, preserve unrelated/root fields, same-name upsert replaces entry. Bounded single-operation EBUSY and Windows EPERM/EACCES retry (~750 ms), lock acquire ~5 s; never remove destination for rename or replay entire mutation. Crash may leave owned lock/temp; verify no writer and recover manually. No universal hostile-filesystem, remote FS, ACL or power-loss guarantee.
- src/client.ts: transport creation, abort-aware per-phase request deadlines, bounded close, ping fallback, full pagination (max 1000 pages; reject invalid/repeated cursors), describe full tool object, call and output truncation. src/cli.ts: strict arguments, safe target/structured output sanitization, usage errors and command routing.
- build.mjs: esbuild portable single ESM bundle for node20, one shebang, createRequire banner when needed; validate dist and template parent/files, reject unexpected staging entries and nonregular/linked targets, POSIX 0755. Requires exclusive staging control; no adversarial concurrent filesystem guarantee. Staging exactly dist/.vib-mcp/{vib-mcp.mjs,servers.json,.env.example}; no populated .env, source, node_modules or logs. Build never writes release/. Future release/vX.Y.Z/.vib-mcp/ immutable; separate authorization and licensing needed.
- Frozen npm lock v3, 148 package records including root, 147 registry records. SDK 1.32.2, @types/node 26.6.6, esbuild 0.28.2, tsx 4.23.15, TypeScript 7.0.2. No dependency or version change in REL/A01. Scripts npm run dev, npm run typecheck, npm run build. CI npm ci --engine-strict --no-audit --no-fund. No personal PC/VPS build. Source blob identity matches accepted CORE tree for all src/**.

## 4. Historical phase and CI register

| Phase | State at freeze | Historical measured result |
| --- | --- | --- |
| BASELINE-01 | Documentation freeze | main tree parity, static findings |
| BASELINE-QA-01 | Evidence collection complete, historical FAIL | 72/128 |
| SEC-01 / A01 | Targeted accepted, owner reconciliation recorded in LIFE-01 | 170/208, focused 80/80 |
| LIFE-01 | F-04 targeted CLOSED | 240/272, focused 64/64 |
| CORE-01 | Historical FAIL preserved | 366/368 |
| CORE-01-A01 | Targeted CLOSED on Linux/Windows | 400/400 |
| REL-QA-01 | Historical FAIL preserved | 630/648, audits 12/12 clean |
| REL-QA-01-A01 | Implementation complete; terminal acceptance PENDING | 540/540 completed, 108 NOT RUN at observation |
| FINAL-01 | NOT STARTED / not approved | No final sign-off |

| Run | Phase | Tested SHA | Run API status/conclusion | Attempt |
| --- | --- | --- | --- | --- |
| [46471086869](https://github.com/vibtoolshq/vib-mcp/actions/runs/46471086869) | REL-QA-01-A01 | `786686623436e6f7c79efa253f942dd6faebb3d9` | queued/none | 1 |
| [46469350437](https://github.com/vibtoolshq/vib-mcp/actions/runs/46469350437) | REL-QA-01 | `bfc23ce6fda57c5f64fc4a2e25b33af43d5d19eb` | completed/failure | 1 |
| [46465958571](https://github.com/vibtoolshq/vib-mcp/actions/runs/46465958571) | CORE-01-A01 | `0d4ae33fd4f5c23153c66019e77f461214b8f088` | completed/success | 1 |
| [46463963857](https://github.com/vibtoolshq/vib-mcp/actions/runs/46463963857) | CORE-01 | `de05e83bcfd0135b778ae7a872257fd36e8aa330` | completed/failure | 1 |
| [45939297085](https://github.com/vibtoolshq/vib-mcp/actions/runs/45939297085) | LIFE-01 | `d851f93ac5695021f6a6db4e348e4e10421a48ef` | completed/failure | 1 |
| [45932259275](https://github.com/vibtoolshq/vib-mcp/actions/runs/45932259275) | SEC-01 | `11e1e296f99f11674a4874cb78f9f4fa9f9e6d08` | completed/failure | 1 |
| [45928147183](https://github.com/vibtoolshq/vib-mcp/actions/runs/45928147183) | BASELINE-QA-01 | `bf9c3ec8a83f005eabce785c34cb61a0f666058c` | completed/failure | 1 |

Use historical evidence files [BASELINE-QA](BASELINE-QA-01-EVIDENCE.md), [SEC](SEC-01-EVIDENCE.md), [LIFE](LIFE-01-EVIDENCE.md), [CORE](CORE-01-EVIDENCE.md), [REL](REL-QA-01-EVIDENCE.md) for exact old job identities and measured limitations. Historical logs for those runs were audited in previous phases, not all re-downloaded in this freeze; run metadata reverified. No failed historical result erased.

## 5. Latest run — live observation at freeze

Run [46471086869](https://github.com/vibtoolshq/vib-mcp/actions/runs/46471086869), exact tested SHA/tree in section 1, attempt 1. Run API reports queued, conclusion null; job API independently reports five completed successes and one queued. Do not convert this into a terminal PASS or FAIL.

| Job ID | Runner | Node | Original / SEC / LIFE / CORE-A01 / REL | State |
| --- | --- | --- | --- | --- |
| 142032812423 | Linux x64 | 20.20.2 | 32/20/16/32/8 | 108/108 PASS |
| 142032813159 | Linux x64 | 22.23.5 | 32/20/16/32/8 | 108/108 PASS |
| 142032812907 | Windows x64 | 20.20.2 | 32/20/16/32/8 | 108/108 PASS |
| 142032812973 | Windows x64 | 22.23.5 | 32/20/16/32/8 | 108/108 PASS |
| 142032813129 | macOS arm64 | 22.23.5 | 32/20/16/32/8 | 108/108 PASS |
| 142032813041 | macOS | 20 requested | NOT RUN | QUEUED |

Completed logs independently read: 540/540 PASS, 0 fail/skipped/cancelled/todo among completed jobs; 108 planned outstanding. Scope, frozen install, typecheck, build, stage, all five suites, installed identities, runtime/full audits and tracked integrity PASS in five jobs. 10/10 audit reports exit 0, zero all severities, advisory lists empty. Final required 648/648 and 12/12 clean audits. No pending job counted as pass or failure.

Historical REL-08 line-wrap mismatch corrected by joining unchanged exit-code sentence; original REL-08 file unchanged. A01 fixture matcher now uses realpath of existing parent and basename; preserves all 108 top-level cases and original assertions. Five observed jobs: 54 ordinary baseline/candidate fault comparisons (Linux 12, Windows 36, macOS 6), 45 explicit alias comparisons (Linux 10, Windows 30, macOS 5), all explicit comparisons show positive baseline/candidate alias match counters, exactly one injected fault each; native workloads PASS. macOS Node22 normal post-canonicalization stages stat/lock-open/locked-read/rename/lock-unlink each show positive alias counters for baseline and candidate, supporting actual alias mechanism. Exact prior run path strings were not captured; do not claim retrospective proof of literal /var vs /private/var paths. Prior Windows EPERM rename reproduction recorded in CORE evidence; not proof of both earlier failures.

### Observed staged artifacts (five completed jobs, matching historical REL run)

| File | Platform | Bytes | SHA-256 |
| --- | --- | --- | --- |
| vib-mcp.mjs | All completed | 765619 | 3dfa7a89490e1edf26996201b231a0d6d54da91da0b0e489bd1002229d07c76d |
| .env.example | Linux/macOS | 30 | 9883b5cd6febf4aff881014a5b2e0610488f0d8685cac7a7c89d76846d9157f4 |
| servers.json | Linux/macOS | 429 | 1879949236da6f2038b383ffc943d9cc667bc2aee0e534d61c6e184580c726d1 |
| .env.example | Windows | 31 | 6db7b9f61900ba313c435bb2d0be2cd2bbaa15662db271078f2d0948f04ef974 |
| servers.json | Windows | 449 | 95fc814f0430f564055f04c8baa9fb73a80cb09b426673ce4fc5341539a93cae |

Bundle parity measured, template differences consistent with checkout line endings; not independently normalized. Exact local template parity and same-environment repeat-build PASS. No claim of universally reproducible builds.

## 6. Findings and remaining blockers

| Finding | State | Evidence / remaining condition |
| --- | --- | --- |
| F-01 known-value redaction | Targeted CLOSED | SEC + later regression; unknown secrets not guaranteed |
| F-02 JSON integrity | Targeted CLOSED | Structured sanitation, collision rejection |
| F-03 stdio boundary | Targeted CLOSED | Trusted config, env/stderr controls; not sandbox |
| F-04 lifecycle | Targeted CLOSED | LIFE cleanup and timeout evidence |
| F-05 pagination | Targeted CLOSED | CORE bounded traversal |
| F-06 mutation integrity | Targeted CLOSED on accepted four-job baseline; expanded qualification pending | Native concurrency and atomicity PASS; macOS Node20 remaining |
| F-07 input validation | Targeted CLOSED | CORE URL/timer boundary |
| F-08 CLI contract | Targeted CLOSED | CORE golden cases |
| F-09 build/release | Measured build/portability PASS; legal BLOCKED | No verified copyright holder/year; no tracked LICENSE; bundled third-party notice assessment unresolved |
| F-10 dependency | Measured PASS, current run incomplete | Prior 12/12; current 10/10 clean; final two pending |
| F-11 documentation | Corrected, terminal acceptance pending | REL-08 PASS five jobs |
| F-12 governance | OPEN for final delivery | Candidate workflow/policy present; actual PR qualification, protections, merge and sync not authorized |

License MIT metadata is not verified copyright attribution. Do not invent a holder from repo ownership or Git author. Establish holder/year and bundled dependency license/notice obligations before distribution; if extra release files necessary, seek explicit layout approval. No real credentials or live external MCP services tested. No universal security certification. Node20/22 matrix only, macOS arm64 measured in completed Node22 job. No claim of all Node versions/OS architectures. No fresh install/build or local fsck executed during this docs-only freeze; remote Git identity and existing CI logs are evidence.

## 7. Resume protocol (mandatory)

1. Read AGENTS.md, this snapshot, historical BASELINE.md and findings, MISSION/SPEC/RELEASE, latest notes/REL-QA-01.md and project/REL-QA-01-EVIDENCE.md. Verify repo/branch, exact freeze parent and tree, current live HEAD and all changed paths. Stop on unexpected drift; do not reset or force push.
2. Fetch existing run 46471086869 and all six job logs, attempt 1, exact tested candidate. For queued macOS Node20 check existing job 142032813041; no rerun, new workflow, or source patch. Verify run terminal success, 108/108 per job, 648/648 overall, zero fail/skip/cancel/todo, 12/12 clean audits, artifact hashes and alias diagnostics. If pending record pending; if failure record exact blocker and request corrective approval. No false closure.
3. Only after all gates pass, update REL evidence/notes and indexes with a Markdown-only technical acceptance commit. Verify all non-Markdown blob/mode identities against tested candidate, no new CI. Preserve this frozen snapshot as historical observation; create newer snapshot/explicit pointer if state changes.
4. Obtain owner-confirmed license attribution/year and third-party notice decision; reconcile legal gate and proposed FINAL-01 scope. Do not implement FINAL-01 without approval. Main merge, actual protection, backup sync, release/tag/publish/deploy each require explicit authorization. Do not infer approval from technical qualification.
5. For future approved fixes: freeze exact parent/tree; write scope note before source change; one focused CI; review all original assertions, source boundaries and exact diff; document actual pass/fail/blocked, then non-force remote verification. Use GitHub hosted runners only for qualification, no heavy personal PC/VPS. Never overwrite immutable release version or baseline evidence.

Read-only verification examples (use an authorized checkout or connector equivalent):

```sh
git rev-parse HEAD
git rev-parse 786686623436e6f7c79efa253f942dd6faebb3d9^{tree}
git ls-tree -r 786686623436e6f7c79efa253f942dd6faebb3d9
git diff --name-status 786686623436e6f7c79efa253f942dd6faebb3d9 HEAD
git log --format=%H --diff-filter=A -- project/BASELINE-02.md
```

## 8. Exact candidate file inventory

All 66 tracked blobs below are from the complete recursive Git tree of the **tested candidate**, not the self-referential documentation freeze commit. Byte count is Git blob bytes, not checkout size. Directory entries are represented by file paths. This inventory includes docs, tests, workflows, source and templates.

| Path | Mode | Bytes | Git blob SHA |
| --- | --- | ---: | --- |
| `.github/workflows/baseline-qa-01.yml` | 100644 | 2531 | `6f42d370f420d5d9fb822fbeea1da868575a5a46` |
| `.github/workflows/core01-ci.yml` | 100644 | 2620 | `471c7900f50cdfe2940951d99594e944a55b91c6` |
| `.github/workflows/life01-ci.yml` | 100644 | 2407 | `c5f3cc9c29ec4987fe43e2a5fbfffbf4fbb48998` |
| `.github/workflows/rel-qa01-ci.yml` | 100644 | 3008 | `5a2367ece885b0beccc50687693e8c0486a3374a` |
| `.github/workflows/sec01-ci.yml` | 100644 | 2230 | `f32889966698b90892be5f72e75fca2da29488fd` |
| `.gitignore` | 100644 | 55 | `de26ba69a3a3017b506196229d208de3d595ace3` |
| `AGENTS.md` | 100644 | 3762 | `ea48a11ff83d89fe7a9f42086b18c1b1f78d1d76` |
| `build.mjs` | 100644 | 3839 | `3d6ff7670b4437435c528878ed4ea531771c093b` |
| `docs/cli-commands.md` | 100644 | 6271 | `4391450e9ce7d1da963deafdec1157ca216a90d8` |
| `docs/configuration.md` | 100644 | 6791 | `03b043e90f866a67948ed5efc8c865979d36c0dc` |
| `docs/MANIFEST.md` | 100644 | 505 | `4db34455f0236f2b30c26fa7310008c7a056c524` |
| `docs/README.md` | 100644 | 1962 | `9f0360ffbf600f4dea17fecf5526b4a8443551a9` |
| `notes/2026-11-27-baseline-01.md` | 100644 | 2482 | `2cc3ef4fb79c9f8db06adf808404ab2db7640826` |
| `notes/BASELINE-QA-01.md` | 100644 | 2132 | `64015a29f3442d7240c8e59772e1e2d2d55a3ee8` |
| `notes/CORE-01.md` | 100644 | 10068 | `e6f8b63b426c0b99a3fc7633c3d3b23494045d64` |
| `notes/LIFE-01.md` | 100644 | 3918 | `d2282c6b33373b3122702dba4bb190d2a01f3611` |
| `notes/MANIFEST.md` | 100644 | 992 | `60530fd786504a486e65b37fefe01ecec3d1244a` |
| `notes/README.md` | 100644 | 1819 | `21f2f2f963204bd72bc13abf9d2b579426d95bbe` |
| `notes/REL-QA-01.md` | 100644 | 10789 | `3f509895343249d64cd1fe98efd7819d1bf2e808` |
| `notes/SEC-01.md` | 100644 | 2734 | `b61cae8398b35216feb648e361d00897e4f25ead` |
| `package-lock.json` | 100644 | 71501 | `2ace57a76af3b9d4d6c4d687d184377aaae171d1` |
| `package.json` | 100644 | 407 | `fdbdcd19cdcc65656f6c576939082b7b0072b84e` |
| `project/BASELINE-QA-01-EVIDENCE.md` | 100644 | 7267 | `eebbdae0850489c3f3a75557340b0ca3e4657683` |
| `project/BASELINE.md` | 100644 | 13315 | `f525d561209ad17af91fb3be5d81e4682f6f56d4` |
| `project/blueprint/data-flow.md` | 100644 | 5377 | `2a29eb455eb3e91876140d548587ec942844e0ed` |
| `project/blueprint/files.md` | 100644 | 5659 | `20d25a1d95efd2cc9aabeab03c6e2802a22e6fb2` |
| `project/blueprint/functions.md` | 100644 | 9190 | `ba64a78c8f2a5ef578d0cc63cd1592d3c9b28ca8` |
| `project/blueprint/MANIFEST.md` | 100644 | 799 | `7d092ef26af521ee505073a30829d48c231dda0a` |
| `project/blueprint/modules.md` | 100644 | 9412 | `e5c37f339956229cb2d0ad6725c06308b14ad75f` |
| `project/blueprint/README.md` | 100644 | 2129 | `18228242777a776a4542a5d1b62cb6b2497ace26` |
| `project/CORE-01-EVIDENCE.md` | 100644 | 9009 | `e0f7d8efbbc1ea112e24033a3c81fe42d9e6f04b` |
| `project/FORENSIC-FINDINGS.md` | 100644 | 9372 | `65014e1fc1e0d479042bb8b7cfc59666c3cd37f5` |
| `project/LIFE-01-EVIDENCE.md` | 100644 | 4965 | `fe5d146b6451337226164093e1c1d45eeb968c0b` |
| `project/MANIFEST.md` | 100644 | 1601 | `598feaa6bcf25d6107ec6226916102851ebaaa5d` |
| `project/MISSION.md` | 100644 | 9668 | `8682d0e68c687f20030ad3c8978b696bbb327d27` |
| `project/README.md` | 100644 | 2481 | `373339c269fe53e827eac7fbe4a3f47d0a71eea9` |
| `project/REL-QA-01-EVIDENCE.md` | 100644 | 10037 | `ad8be4a60b994ad70e16b9d94a44df3ab191ac27` |
| `project/RELEASE.md` | 100644 | 5490 | `1e4c75de8cf7d6277cb82efdc94b1c36614f91de` |
| `project/SEC-01-EVIDENCE.md` | 100644 | 4836 | `1d71fb629177a867447631a08eec958f6914122d` |
| `project/SPEC.md` | 100644 | 4149 | `27ae2fafacfc0caeaa419d3829d43a31382a4129` |
| `README.md` | 100644 | 4573 | `fe399c7198697592e755d9f80a09c1acf84a3852` |
| `src/cli.ts` | 100644 | 20622 | `8d436ac9d274e8c152fa154e4529ffd5f8f19052` |
| `src/client.ts` | 100644 | 9662 | `45204b7fae69089a52f47fe2e1a89e090d798c5a` |
| `src/config.ts` | 100644 | 19317 | `392e5b83e7f0ba705cc0db9357172fd45cfbff77` |
| `src/types.ts` | 100644 | 676 | `f1df1bb8c733f76a54a2429a3489c8807e968669` |
| `templates/.env.example` | 100644 | 30 | `7e7eef7cefeed6006d8ace94aed8c4b796ccdffd` |
| `templates/servers.json` | 100644 | 429 | `a64ca46fd4261c9d86880f28c19d6ec8d23fb98b` |
| `tests/baseline/cli.test.mjs` | 100644 | 2568 | `405851e4ab7ca662b307ea2a826dd595f4f55efb` |
| `tests/baseline/config.test.mjs` | 100644 | 3207 | `0f1cbd20359540422bb3858bc390fc428e75fc58` |
| `tests/baseline/fixtures/mock-mcp.mjs` | 100644 | 4233 | `9e8a93fbb10d0a7040aa37f9385a22d9fc8b7d1c` |
| `tests/baseline/helpers.mjs` | 100644 | 6425 | `2fe97bdfabb5d184c14de0edc871dd2002450786` |
| `tests/baseline/security.test.mjs` | 100644 | 2384 | `3d6760548b32d9e122cbaa130e89618dbd4a9a21` |
| `tests/baseline/transport.test.mjs` | 100644 | 4638 | `ddd95c0bc111b62cbe272626f9905b8e6602996c` |
| `tests/core/core01.test.mjs` | 100644 | 20326 | `ab7aed1716f8121fcdb450e60097b5b0006b535c` |
| `tests/core/mock-core.mjs` | 100644 | 4510 | `085cc6b0dd17b0bdb77cb0c939561f4ea6847843` |
| `tests/core/preflight.mjs` | 100644 | 1583 | `68500706621c2a8261ca70b1ddcec71daad32449` |
| `tests/lifecycle/life01.test.mjs` | 100644 | 6725 | `5933b610344d6325358c4adc601819ef43e27a1c` |
| `tests/lifecycle/mock-lifecycle.mjs` | 100644 | 3494 | `21ec379ec55fed96f91d40f08a0305fbef97d446` |
| `tests/lifecycle/preflight.mjs` | 100644 | 1401 | `3cb379cf9fce19bb937e523b7b372cdd0a29804a` |
| `tests/release/audit-dependencies.mjs` | 100644 | 2504 | `3fd4a31aa04ea9c2b415190d86ec22453447af09` |
| `tests/release/preflight.mjs` | 100644 | 1693 | `e82917b57a293a2310f0e64c3890c86cf300fb86` |
| `tests/release/rel-qa01.test.mjs` | 100644 | 8291 | `2f888d202541155f35ec78d14780ecd72714bbe7` |
| `tests/security/mock-security.mjs` | 100644 | 2129 | `f0c9e33f53963d444adcef3e3dfccb94a29b20e8` |
| `tests/security/preflight.mjs` | 100644 | 1405 | `ae22187f75c21c83853cfa6b92778076b4cacfcc` |
| `tests/security/sec01.test.mjs` | 100644 | 7242 | `a979131cb04297396170e123e9125de31db85918` |
| `tsconfig.json` | 100644 | 209 | `c67a02d78c629f09164fb7bdfee87c4b23af2ad0` |

## 9. Freeze provenance and publication boundaries

GitHub connector: live branch refs, commit parent/tree, complete recursive candidate and both main trees, prior phase metadata/evidence and exact source symbols, package/lock, CI run/jobs and five completed job logs. Scope check: candidate direct parent, exact 11 corrective paths, 55 unchanged; production source identical to accepted CORE. All historical reports and locked source remain unchanged by freeze. Documentation-only publication: new baseline and phase note, update agent resume pointer and notes/project indexes, append current partial CI observation to REL note/evidence. No source/build/test/workflow edits, no new CI, no release, merge or mirror. Snapshot creation does not establish new test acceptance. Post-publication readback must verify only the listed Markdown paths and unchanged non-Markdown tree. If any live CI status changes after this observation, the historical checkpoint remains valid but must not be treated as current live status.
