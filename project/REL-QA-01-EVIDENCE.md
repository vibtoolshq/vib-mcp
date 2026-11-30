# REL-QA-01 qualification evidence

Accepted parent `4428a5ca0cddbcf158d8082654897f1f89886735`, tree `b5cb1996b99caf06116f8f3d824d986ea3894e0c`. CORE-01/A01 400/400. F-09–F-12 only. Exact 25-file allowlist; 24 planned changes, LICENSE conditional withheld. Canonical and backup main unprotected and shared main tree identical. No settings changes.

| Gate | Verification | Status |
| --- | --- | --- |
| REL-01 | Fresh staging, exact files, template parity | NOT RUN |
| REL-02 | Stale directory/file and private env rejection | NOT RUN |
| REL-03 | Linked/nonregular target rejection | NOT RUN |
| REL-04 | Repeat build hashes and executable mode | NOT RUN |
| REL-05 | Standalone local CLI golden outputs | NOT RUN |
| REL-06 | HTTP/SSE/stdio synthetic smoke/redaction | NOT RUN |
| REL-07 | SHA-256/size inventory, credential exclusion, direct POSIX execution | NOT RUN |
| REL-08 | Markdown table and command/exit contract | NOT RUN |
| F-10 | Engine-strict frozen install, installed identities, runtime/full audit | NOT RUN |
| F-12 | Candidate qualification and proposed PR/canonical-first delivery policy | Candidate, enforcement not authorized |
| F-09 legal | Owner attribution and bundled third-party license obligations | BLOCKED; no LICENSE created |

One fresh six-job hosted matrix Linux/Windows/macOS Node20/22, 108 cases per job (32 baseline + 20 SEC + 16 LIFE + 32 CORE/A01 + 8 REL), target 648/648 PASS. Dependency audits separate gates, zero known advisories required by proposed policy. No source, prior tests, dependencies, version or template change. Exact same-environment repeat build bytes, not cross-platform binary reproducibility. Build assumes exclusive control of staging; no automatic deletion, no release materialization. No claim of arbitrary secret discovery. MIT metadata exists but canonical and backup API license fields null, no tracked LICENSE or verified holder; repository owner/commit author is not ownership proof. Resolve attribution and bundled third-party notice obligations with owner before publication. No branch protection enforcement, main merge, backup sync, rerun, release/tag/deploy. Production NO-GO.

## Pre-CI implementation review

Build validates dist and .vib-mcp directory identities and allowlists (unexpected sibling entries rejected too), validates template parent/files, rejects links/nonregular outputs and sets mode 0755 on POSIX. Repeated validation before writes and after staging; exclusive directory control assumed, no destructive cleanup. Test REL-02 additionally covers outer dist stale content. Eight new tests and one six-job workflow prepared. Static Markdown table/command checks PASS; exact existing source/test/dependency preservation to be verified before push. Full checkout permits frozen CORE A01 comparison; engine-strict npm ci, npm ls and runtime/full audit required. MIT copyright attribution unavailable, no LICENSE created; legal/notice gate remains explicitly BLOCKED even if technical CI passes. No legal ownership inferred from repository login. No application changes or actual governance enforcement.
