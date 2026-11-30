# LIFE-01 — F-04 lifecycle acceptance

Development parent 8adf45cbfd17ee9014524d1114b5e1546a4f878b / tree 661dce7fcf366ebd7dcd1efff51a6f016fef1d75. Owner accepts SEC-01 targeted security result and intermittent test 14 discrepancy; F-06 remains OPEN; historical evidence preserved. Prior run 45932259275: 170 PASS / 38 known FAIL. Current status LIFE-01 targeted PASS / CLOSED; full runtime FAIL; production NO-GO.

Pinned SDK 1.32.2 public upstream tag 1.32.2 commit 3b73021a0a2272c0c04c3917bcdb03398b3ec63f reviewed: Client.connect(transport, RequestOptions), ping/listTools/callTool accept timeout/signal; base start and notification do not. Client.connect can initiate close without awaiting; LifecycleClient joins the same close. SDK stdio close uses EOF, SIGTERM, SIGKILL with two 2000 ms waits; HTTP/SSE close aborts transport I/O. No private SDK API used. Executed installed behavior verified in four CI jobs (see terminal results). Exact source scope src/client.ts lifecycle only; SEC-01 transport config unchanged. Separate phase deadlines, maximum 5000 ms cleanup, no forced exit. Cleanup uncertainty is reported; remote effects, arbitrary descendants and event-loop stalls not guaranteed.

| Gate | Coverage | Result |
| --- | --- | --- |
| LIFE-01 | Default/global forwarding | PASS (4/4) |
| LIFE-02 | Longer override | PASS (4/4) |
| LIFE-03 | Shorter override | PASS (4/4) |
| LIFE-04 | HTTP init hang | PASS (4/4) |
| LIFE-05 | SSE start/init hang | PASS (4/4) |
| LIFE-06 | Stdio init hang | PASS (4/4) |
| LIFE-07 | HTTP operation hang | PASS (4/4) |
| LIFE-08 | SSE operation hang | PASS (4/4) |
| LIFE-09 | Stdio operation hang | PASS (4/4) |
| LIFE-10 | Ping fallback budget | PASS (4/4) |
| LIFE-11 | Client close rejection | PASS (4/4) |
| LIFE-12 | Client close hang | PASS (4/4) |
| LIFE-13 | Transport close rejection/hang | PASS (4/4) |
| LIFE-14 | Abort/timer/owned stubborn child | PASS (4/4) |
| LIFE-15 | Primary error/redaction/exit | PASS (4/4) |
| LIFE-16 | Stage/fixture/connection integrity | PASS (4/4) |

Acceptance: original #31 and all stable prior passing tests pass; only known original failures 6,7,11,12,14,15,26,27,28 allowed (14 intermittent); all 20 SEC and 16 LIFE cases pass per job. One isolated matrix run; full runtime not accepted. Close fault tests invoke real lifecycle helper with synthetic close adapters; actual transport tests run on loopback and owned child. No live credentials, source patch after CI, rerun, release or merge.

## Final acceptance — 2026-11-30

Run [45939297085](https://github.com/vibtoolshq/vib-mcp/actions/runs/45939297085), attempt 1, completed FAILURE due only to known non-target original tests. Tested SHA d851f93ac5695021f6a6db4e348e4e10421a48ef / tree 0740d951ffa5fdd5be00f9701daedb86b6ca1e4e. Terminal results reverified from all four logs.

| Job | Environment | Original PASS/FAIL | SEC PASS/FAIL | LIFE PASS/FAIL |
| --- | --- | --- | --- | --- |
| 140309662469 | Linux Node 20 | 24/8 | 20/0 | 16/0 |
| 140309662479 | Linux Node 22 | 24/8 | 20/0 | 16/0 |
| 140309662278 | Windows Node 20 | 24/8 | 20/0 | 16/0 |
| 140309662502 | Windows Node 22 | 24/8 | 20/0 | 16/0 |

272 executions: 240 PASS, 32 known FAIL, zero skipped/cancelled/todo. Original 96/128 PASS; SEC 80/80 PASS; LIFE 64/64 PASS; original #31 4/4 PASS. Exact original failed indices each job: 6,7,11,12,15,26,27,28. All stable prior passing cases retained. Original #14 passes all jobs this time; F-06 remains OPEN because concurrency behavior is intermittent and no mutation fix was implemented. Remaining F-05: 12 failures; F-06: 4; F-07: 8; F-08: 8. F-09–12 remain OPEN.

All four scope preflight, frozen install, typecheck, build, stage and tracked integrity steps PASS. LIFE-14 owned child and abort/timer tests, LIFE-16 fixture/connection cleanup and all close fault adapters PASS. Exact candidate 21 paths, 33 original files unchanged; prior 32+20 tests unchanged. Only src/client.ts application logic modified; transport configuration and truncation byte-identical as established in pre-push audit. No unrelated features/UI, no deps/spec changes. No post-CI source patch required by measured gates. Known-value redaction, cooperative remote cancellation, synthetic close adapter faults, owned child/socket cleanup are scoped evidence; arbitrary descendants, remote side effects, event-loop stalls and exhaustive leak absence not certified.

LIFE-01_TARGET_ACCEPTANCE_PASS; F-04 targeted CLOSED; full runtime FAIL; production NO-GO. Owner approved SEC-01 discrepancy previously, preserved historical reports. Next CORE-01 F-05–F-08 only, separate owner approval. Post-implementation review must stay scope locked; fix discovered in-scope defects before CI; after CI do not silently patch or rerun without approval. Record exact changes, benefits, unrelated-change check, evidence and next approval prompt. No main merge, backup sync, tag, release or deployment. This follow-up is Markdown-only.
