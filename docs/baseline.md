# Developer documentation baseline and validation

Date: 2026-12-01. Source baseline before documentation-only changes: canonical main ceffc199c02da36985f4b06f0caacb6e5a3b57af, tree 1416fb39c3917a3cb1c30f567eb34d77d98dfd4a; backup main 360f004d461fae0f37590ae5f6bbb454695278a8, same tree. 82 tracked files/100 entries. Scope locked in [PR #2](https://github.com/vibtoolshq/vib-mcp/pull/2#issuecomment-7307052227): docs/ Markdown only. Final documentation merge SHA/tree and backup parity must be read from the terminal PR comment and Git refs; a committed page cannot self-reference its own SHA/tree. Do not confuse the source baseline with the docs commit or the immutable release tag.

## Coverage and evidence

| Area | Source / acceptance evidence | Coverage |
| --- | --- | --- |
| CLI and defaults | src/cli.ts, existing CLI reference, SPEC, 32 baseline tests | 7 commands + help/version, all options, outputs/exits |
| Configuration and types | src/config.ts, src/types.ts, templates | 14 functions + constant, 6 declarations, all 3 types and config/env fields |
| MCP operations | src/client.ts | 10 functions, SDK transports, pagination, timeouts, close |
| Security and concurrency | SEC/LIFE/CORE source and test inventories | explicit known-secret boundary, locks and recovery |
| Build and dependency identity | build.mjs, package.json, lockfile, tsconfig.json, release inventory | exact ranges/locks, three-file bundle, MIT/legal inputs |
| Tests and CI | test source inventory, helpers, mock, rel-qa01 workflow, previous evidence | commands, 108 original tests, separate 14 provenance fixtures |
| Distribution | live release 464513490 and PR #2 closure | stable immutable tag, ZIP/asset integrity, manual recovery and corrected metadata |

The four runtime modules and build entry were implementation-reviewed; old docs/ four pages audited; test suites and relevant helper/mock/REL-08 contracts inspected, not every historical note or every transitive dependency source line. 31 source exports mapped, no supported importable package API; CLI and config are the public contract. Capability inventory: 7 command operations, three transports, two standalone introspection flags, configuration/credential interpolation, machine JSON/truncation, lifecycle and locked persistence (overlapping features, not an inflated independent count). Examples: exact released bundle SHA256 b12cead4e01375ab4d3e035343639cbc3b3fc616a7b8505e4fb005a0ea8d8ae0 verified before execution; disposable Windows Node v24.22.1 synthetic fixture test passed 10/10 (help/version/servers/list/describe/call/ping/add/remove/truncation), no local application build. The equivalent argv inputs were executed, not every literal guide snippet; no real external MCP endpoint tested. Documentation references checked against source and prior terminal evidence; fresh protected PR qualification is required before merging docs. Actual terminal results recorded on the PR.

## Current delivery evidence (before docs)

- Official qualification 46612266917: 648/648, 12/12 audits, zero reported vulnerabilities at test time; PR #1 merged; tag-triggered publication 46612927954 failed metadata assertion, manual verified publication recovered.
- Release ID 464513490; tag v1.0.0 = 7035b61af791a02d2b69e32e9c6c526101c33bbf; ZIP SHA256 beef74dfc6f936b8f26122f5fa8cfda696530f136889df94c1f7546d1e09901a; checksum SHA256 7a82a8d72e74dee48f8b852199df129fa9091486a7921cb40b9d1b8a8e2942b0. Immutable.
- Metadata correction PR #2 [terminal evidence](https://github.com/vibtoolshq/vib-mcp/pull/2#issuecomment-7306915743): 14/14 focused, actual historical replay, CI 46616162041 attempt 2 terminal success; 648/648 accepted matrix, 12 audits zero at test time. Attempt 1 Windows Node22 CORE-07 failure, targeted retry successful, not a confirmed application fix.
- FINAL-DELIVERY-01 scoped delivery and metadata correction closed. No new release, version, application implementation, or dependency change authorized by docs work.
- Current main validator fixed; existing tag retains historical failed workflow. No end-to-end corrected publication performed by design. New standalone provenance test not automatically invoked by unchanged PR workflow. Future reusable release automation and intermittent lock contention are explicitly unverified/out of scope.

Historical README, AGENTS, project/BASELINE-03 and older notes contain candidate-era language, older hashes and prior review requirements. They were intentionally preserved outside the docs-only scope; current terminal evidence and live refs take precedence. Reverify all refs/checks before any future work. No secrets are stored here.
