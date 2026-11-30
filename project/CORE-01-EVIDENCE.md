# CORE-01 candidate evidence

Parent `8328e7386f4489c16ef9d1f27acd2faeada2a1d8`, tree `a2d89719c999026442300f22cff056c6338aef99`. F-05–F-08 only. LIFE-01 accepted. Candidate implementation: bounded pagination, async exclusive mutation lock, raw JSON preservation, same-directory flush/rename, shared URL/timer validation, CLI usage fixes. Pre-CI review corrected array-spread size risk and ambiguous URL normalization; deterministic fault/lock tests prepared. No unrelated feature/UI, dependency, spec or prior test changes intended. Scope verification before push mandatory.

| Gate | Intended coverage | Status |
| --- | --- | --- |
| CORE-01 | First page | NOT RUN |
| CORE-02 | Later pages | NOT RUN |
| CORE-03 | Missing tool | NOT RUN |
| CORE-04 | Repeated cursor | NOT RUN |
| CORE-05 | Invalid cursor/deadline | NOT RUN |
| CORE-06 | Page cap | NOT RUN |
| CORE-07 | Concurrent add | NOT RUN |
| CORE-08 | Concurrent remove | NOT RUN |
| CORE-09 | Mixed mutation | NOT RUN |
| CORE-10 | Extensions/upsert | NOT RUN |
| CORE-11 | Rename failure | NOT RUN |
| CORE-12 | Interrupted writer | NOT RUN |
| CORE-13 | Lock contention | NOT RUN |
| CORE-14 | Malformed/hardlink | NOT RUN |
| CORE-15 | Valid URL | NOT RUN |
| CORE-16 | Invalid URL | NOT RUN |
| CORE-17 | Config timer | NOT RUN |
| CORE-18 | CLI timer | NOT RUN |
| CORE-19 | Unknown options | NOT RUN |
| CORE-20 | Blank names | NOT RUN |
| CORE-21 | Arity/values | NOT RUN |
| CORE-22 | Help/version | NOT RUN |
| CORE-23 | Flags/JSON | NOT RUN |
| CORE-24 | Redaction/integrity | NOT RUN |

Acceptance: 32 original + 20 SEC + 16 LIFE + 24 CORE tests per job, four jobs, 368/368 PASS; no skipped/cancelled/todo. Current status NOT RUN. Limitations: cooperating local filesystem writers only; abrupt process death can leave lock/temp, no automatic stale takeover, no universal crash/power-loss guarantee. Prior security/lifecycle limitations retained. Production NO-GO pending remaining phases.
