# LIFE-01 — approved scope lock

2026-11-27. Development parent 8adf45cbfd17ee9014524d1114b5e1546a4f878b; tree 661dce7fcf366ebd7dcd1efff51a6f016fef1d75. Canonical main e43fefd1695103ce7f9d353adb2ea3f4060f7376; backup aae15d850211072ee717c4afe4ce1de6e4add9dc; shared main tree 457d0e304b1bcdfff46b9ab4a6bec785aa600e5c. All refs and two prior single-attempt CI runs verified. Owner explicitly accepts SEC-01 targeted security PASS (45932259275), test #14 intermittent result and revised identity-based gate; F-06 stays OPEN. Preserve original evidence. No SEC rerun.

Exact writable paths (21):
- src/client.ts
- tests/lifecycle/life01.test.mjs
- tests/lifecycle/mock-lifecycle.mjs
- tests/lifecycle/preflight.mjs
- .github/workflows/life01-ci.yml
- notes/LIFE-01.md
- notes/README.md
- notes/MANIFEST.md
- project/LIFE-01-EVIDENCE.md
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

F-04 only. Separate connect/operation deadlines, effective server override, supported SDK cancellation, total cleanup budget <=5000 ms, no forced process exit/private SDK internals. Preserve security boundaries, existing 32+20 tests, output/spec/deps. Candidate branch fix/life-01 only, one CI Linux/Windows x Node20/22. Original #31 must pass; known non-target failure set 6,7,11,12,14,15,26,27,28 only; 20 security and 16 lifecycle tests all pass. No post-CI source patch, rerun, merge, backup sync, release or deployment. Stop on drift, unsupported API, infrastructure blocker or unexpected regression. Production NO-GO.

## Final checkpoint — 2026-11-30

Run [45939297085](https://github.com/vibtoolshq/vib-mcp/actions/runs/45939297085), attempt 1, completed FAILURE due only to known non-target original tests. Tested SHA d851f93ac5695021f6a6db4e348e4e10421a48ef / tree 0740d951ffa5fdd5be00f9701daedb86b6ca1e4e. Terminal results reverified from all four logs.

272 executions: 240 PASS, 32 known FAIL, zero skipped/cancelled/todo. Original 96/128 PASS; SEC 80/80 PASS; LIFE 64/64 PASS; original #31 4/4 PASS. Exact original failed indices each job: 6,7,11,12,15,26,27,28. All stable prior passing cases retained. Original #14 passes all jobs this time; F-06 remains OPEN because concurrency behavior is intermittent and no mutation fix was implemented. Remaining F-05: 12 failures; F-06: 4; F-07: 8; F-08: 8. F-09–12 remain OPEN.

All four scope preflight, frozen install, typecheck, build, stage and tracked integrity steps PASS. LIFE-14 owned child and abort/timer tests, LIFE-16 fixture/connection cleanup and all close fault adapters PASS. Exact candidate 21 paths, 33 original files unchanged; prior 32+20 tests unchanged. Only src/client.ts application logic modified; transport configuration and truncation byte-identical as established in pre-push audit. No unrelated features/UI, no deps/spec changes. No post-CI source patch required by measured gates. Known-value redaction, cooperative remote cancellation, synthetic close adapter faults, owned child/socket cleanup are scoped evidence; arbitrary descendants, remote side effects, event-loop stalls and exhaustive leak absence not certified.

LIFE-01_TARGET_ACCEPTANCE_PASS; F-04 targeted CLOSED; full runtime FAIL; production NO-GO. Owner approved SEC-01 discrepancy previously, preserved historical reports. Next CORE-01 F-05–F-08 only, separate owner approval. Post-implementation review must stay scope locked; fix discovered in-scope defects before CI; after CI do not silently patch or rerun without approval. Record exact changes, benefits, unrelated-change check, evidence and next approval prompt. No main merge, backup sync, tag, release or deployment. This follow-up is Markdown-only.
